from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Form
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import json
import uuid
import aiofiles
import magic
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime, timezone
from groq import Groq
from openai import OpenAI
import requests
from bs4 import BeautifulSoup
import pypdf as PyPDF2
import docx
import markdown
import io
import tempfile

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# AI Clients
groq_client = Groq(api_key=os.environ.get("GROQ_API_KEY"))
openrouter_client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=os.environ.get("OPENROUTER_API_KEY")
)

# Create the main app
app = FastAPI(title="AEO Content Hub", version="1.0.0")
api_router = APIRouter(prefix="/api")

# Pydantic Models
class ContentRequest(BaseModel):
    topic: str
    content_type: str = "qa_article"  # qa_article, how_to, comparison, list
    target_audience: str = "general"
    tone: str = "professional"
    include_schema: bool = True
    word_count: int = 800

class URLScrapeRequest(BaseModel):
    url: str
    optimize_for_aeo: bool = True

class ContentProject(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    content: str
    schema_markup: Optional[Dict] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    content_type: str
    status: str = "draft"  # draft, published, archived

class GeneratedContent(BaseModel):
    content: str
    schema_markup: Dict
    faq_structure: List[Dict]
    seo_suggestions: List[str]
    word_count: int
    entities: List[str]

# Utility Functions
def generate_schema_markup(content_type: str, title: str, content: str, faqs: List[Dict] = None) -> Dict:
    """Generate JSON-LD schema markup for different content types"""
    base_schema = {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": title,
        "description": content[:160] + "..." if len(content) > 160 else content,
        "datePublished": datetime.now(timezone.utc).isoformat(),
        "dateModified": datetime.now(timezone.utc).isoformat(),
        "author": {
            "@type": "Organization",
            "name": "AEO Content Hub"
        }
    }
    
    if faqs and len(faqs) > 0:
        faq_schema = {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
                {
                    "@type": "Question",
                    "name": faq["question"],
                    "acceptedAnswer": {
                        "@type": "Answer",
                        "text": faq["answer"]
                    }
                } for faq in faqs
            ]
        }
        return [base_schema, faq_schema]
    
    return base_schema

async def generate_aeo_content(topic: str, content_type: str, target_audience: str, tone: str, word_count: int) -> GeneratedContent:
    """Generate AEO-optimized content using GROQ"""
    try:
        prompt = f"""
        Create an AEO (Answer Engine Optimization) optimized {content_type} about "{topic}".
        
        Requirements:
        - Target audience: {target_audience}
        - Tone: {tone}
        - Word count: approximately {word_count} words
        - Include direct answers to common questions
        - Use structured format with headings, bullet points, and numbered lists
        - Focus on semantic SEO and entity coverage
        - Include E-E-A-T signals (expertise, authority, trustworthiness)
        
        Structure the content with:
        1. Main answer/overview (first 2-3 sentences)
        2. Detailed explanation with subheadings
        3. Common questions and direct answers
        4. Key takeaways or summary
        
        Also provide:
        - 5-7 FAQ pairs related to the topic
        - List of important entities/keywords covered
        - SEO optimization suggestions
        
        Format your response as a structured article with clear sections.
        """
        
        response = groq_client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model="llama3-8b-8192",
            temperature=0.7,
            max_tokens=2000
        )
        
        content = response.choices[0].message.content
        
        # Generate FAQs
        faq_prompt = f"""
        Based on the topic "{topic}", generate 6 frequently asked questions and their direct, concise answers.
        Format as JSON array with objects containing "question" and "answer" fields.
        Make answers 2-3 sentences maximum, optimized for AI search engines.
        """
        
        faq_response = groq_client.chat.completions.create(
            messages=[{"role": "user", "content": faq_prompt}],
            model="llama3-8b-8192",
            temperature=0.5,
            max_tokens=800
        )
        
        try:
            faq_text = faq_response.choices[0].message.content
            # Extract JSON from response
            start_idx = faq_text.find('[')
            end_idx = faq_text.rfind(']') + 1
            if start_idx != -1 and end_idx != -1:
                faq_json = faq_text[start_idx:end_idx]
                faqs = json.loads(faq_json)
            else:
                faqs = []
        except:
            faqs = []
        
        # Generate entities and SEO suggestions using OpenRouter for better analysis
        analysis_prompt = f"""
        Analyze this content for SEO optimization:
        "{content[:500]}..."
        
        Provide:
        1. List of 10-15 important entities/keywords covered
        2. 5 SEO improvement suggestions
        
        Format as JSON with "entities" and "seo_suggestions" arrays.
        """
        
        try:
            analysis_response = openrouter_client.chat.completions.create(
                model="openai/gpt-4o",
                messages=[{"role": "user", "content": analysis_prompt}],
                temperature=0.3,
                max_tokens=500
            )
            
            analysis_text = analysis_response.choices[0].message.content
            start_idx = analysis_text.find('{')
            end_idx = analysis_text.rfind('}') + 1
            if start_idx != -1 and end_idx != -1:
                analysis_json = analysis_text[start_idx:end_idx]
                analysis_data = json.loads(analysis_json)
                entities = analysis_data.get("entities", [])
                seo_suggestions = analysis_data.get("seo_suggestions", [])
            else:
                entities = []
                seo_suggestions = []
        except:
            entities = []
            seo_suggestions = []
        
        # Generate schema markup
        schema = generate_schema_markup(content_type, topic, content, faqs)
        
        return GeneratedContent(
            content=content,
            schema_markup=schema,
            faq_structure=faqs,
            seo_suggestions=seo_suggestions,
            word_count=len(content.split()),
            entities=entities
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Content generation failed: {str(e)}")

async def scrape_url_content(url: str) -> str:
    """Scrape content from URL"""
    try:
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
        response = requests.get(url, headers=headers, timeout=10)
        response.raise_for_status()
        
        soup = BeautifulSoup(response.content, 'html.parser')
        
        # Remove script and style elements
        for script in soup(["script", "style", "nav", "footer", "aside"]):
            script.decompose()
        
        # Extract main content
        content_selectors = ['main', 'article', '.content', '#content', '.post-content', '.entry-content']
        main_content = None
        
        for selector in content_selectors:
            main_content = soup.select_one(selector)
            if main_content:
                break
        
        if not main_content:
            main_content = soup.find('body')
        
        if main_content:
            text = main_content.get_text()
            # Clean up text
            lines = (line.strip() for line in text.splitlines())
            chunks = (phrase.strip() for line in lines for phrase in line.split("  "))
            text = ' '.join(chunk for chunk in chunks if chunk)
            return text[:5000]  # Limit to 5000 chars
        
        return "Unable to extract content from the provided URL"
        
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to scrape URL: {str(e)}")

async def process_uploaded_file(file: UploadFile) -> str:
    """Process uploaded files and extract text content"""
    content = ""
    
    try:
        file_content = await file.read()
        
        if file.content_type == "application/pdf":
            pdf_reader = PyPDF2.PdfReader(io.BytesIO(file_content))
            for page in pdf_reader.pages:
                content += page.extract_text() + "\n"
                
        elif file.content_type in ["application/vnd.openxmlformats-officedocument.wordprocessingml.document"]:
            doc = docx.Document(io.BytesIO(file_content))
            for paragraph in doc.paragraphs:
                content += paragraph.text + "\n"
                
        elif file.content_type in ["text/plain", "text/markdown"]:
            content = file_content.decode('utf-8')
            
        else:
            # Try to decode as text
            try:
                content = file_content.decode('utf-8')
            except UnicodeDecodeError:
                raise HTTPException(status_code=400, detail="Unsupported file type")
        
        return content[:10000]  # Limit content length
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"File processing failed: {str(e)}")

# API Routes
@api_router.post("/content/generate", response_model=GeneratedContent)
async def generate_content(request: ContentRequest):
    """Generate AEO-optimized content"""
    content = await generate_aeo_content(
        topic=request.topic,
        content_type=request.content_type,
        target_audience=request.target_audience,
        tone=request.tone,
        word_count=request.word_count
    )
    return content

@api_router.post("/content/scrape")
async def scrape_content(request: URLScrapeRequest):
    """Scrape and optionally optimize content from URL"""
    scraped_content = await scrape_url_content(request.url)
    
    if request.optimize_for_aeo:
        # Optimize scraped content
        optimized = await generate_aeo_content(
            topic=f"Optimize this content: {scraped_content[:500]}",
            content_type="optimized_article",
            target_audience="general",
            tone="professional",
            word_count=800
        )
        return {
            "original_content": scraped_content,
            "optimized_content": optimized.content,
            "schema_markup": optimized.schema_markup,
            "faq_structure": optimized.faq_structure
        }
    
    return {"content": scraped_content}

@api_router.post("/content/upload")
async def upload_content(file: UploadFile = File(...), optimize: bool = Form(True)):
    """Upload and process files for content optimization"""
    extracted_content = await process_uploaded_file(file)
    
    if optimize:
        # Generate optimized content from uploaded file
        optimized = await generate_aeo_content(
            topic=f"Create AEO content based on: {extracted_content[:500]}",
            content_type="optimized_article",
            target_audience="general",
            tone="professional",
            word_count=800
        )
        return {
            "original_content": extracted_content,
            "optimized_content": optimized.content,
            "schema_markup": optimized.schema_markup,
            "faq_structure": optimized.faq_structure
        }
    
    return {"content": extracted_content}

@api_router.post("/projects", response_model=ContentProject)
async def create_project(project: ContentProject):
    """Create a new content project"""
    project_dict = project.dict()
    await db.projects.insert_one(project_dict)
    return project

@api_router.get("/projects", response_model=List[ContentProject])
async def get_projects():
    """Get all content projects"""
    projects = await db.projects.find().to_list(1000)
    return [ContentProject(**project) for project in projects]

@api_router.get("/projects/{project_id}", response_model=ContentProject)
async def get_project(project_id: str):
    """Get specific project"""
    project = await db.projects.find_one({"id": project_id})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return ContentProject(**project)

@api_router.put("/projects/{project_id}", response_model=ContentProject)
async def update_project(project_id: str, project: ContentProject):
    """Update existing project"""
    project.updated_at = datetime.now(timezone.utc)
    project_dict = project.dict()
    
    result = await db.projects.replace_one({"id": project_id}, project_dict)
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Project not found")
    
    return project

@api_router.delete("/projects/{project_id}")
async def delete_project(project_id: str):
    """Delete project"""
    result = await db.projects.delete_one({"id": project_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Project not found")
    
    return {"message": "Project deleted successfully"}

@api_router.get("/export/{project_id}")
async def export_project(project_id: str, format: str = "json"):
    """Export project in various formats"""
    project = await db.projects.find_one({"id": project_id})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    if format == "json":
        return JSONResponse(content=project)
    elif format == "html":
        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <title>{project['title']}</title>
            <script type="application/ld+json">
            {json.dumps(project.get('schema_markup', {}), indent=2)}
            </script>
        </head>
        <body>
            <h1>{project['title']}</h1>
            <div>{project['content']}</div>
        </body>
        </html>
        """
        return JSONResponse(content={"html": html_content})
    else:
        raise HTTPException(status_code=400, detail="Unsupported export format")

# Health check
@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now(timezone.utc).isoformat()}

# Include router
app.include_router(api_router)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()