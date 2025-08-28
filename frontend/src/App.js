import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import axios from 'axios';
import './App.css';

// Import UI components
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Input } from './components/ui/input';
import { Textarea } from './components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { Badge } from './components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './components/ui/dialog';
import { Label } from './components/ui/label';
import { Progress } from './components/ui/progress';
import { Switch } from './components/ui/switch';
import { Separator } from './components/ui/separator';
import { ScrollArea } from './components/ui/scroll-area';
import { toast } from 'sonner';

// Import icons
import { 
  PlusIcon, 
  FileTextIcon, 
  GlobeIcon, 
  UploadIcon, 
  DownloadIcon,
  BrainIcon,
  SearchIcon,
  SettingsIcon,
  ChevronRightIcon,
  CheckIcon,
  CopyIcon,
  RefreshCwIcon,
  SparklesIcon,
  BookOpenIcon,
  TrendingUpIcon,
  TargetIcon
} from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// SEO Guide Component
const SEOGuide = () => {
  const [currentStep, setCurrentStep] = useState(0);
  
  const seoSteps = [
    {
      title: "1. Analyze Your Generated Content",
      description: "Review the AI-generated content structure and key elements",
      details: [
        "✅ Check if the main question is answered in the first 2-3 sentences",
        "✅ Verify that headings (H2, H3) are properly structured", 
        "✅ Ensure FAQ sections address common user queries",
        "✅ Confirm entity coverage matches your target keywords"
      ],
      actionable: "Use the 'Generated Content' section to review structure and readability."
    },
    {
      title: "2. Implement Schema Markup",
      description: "Add the generated JSON-LD schema to your webpage",
      details: [
        "✅ Copy the Schema Markup from your results",
        "✅ Paste it in the <head> section of your HTML page",
        "✅ Test with Google's Rich Results Test tool",
        "✅ Validate schema syntax using Schema.org validator"
      ],
      actionable: "Copy schema from 'Schema Markup' section and add to your site's <head>."
    },
    {
      title: "3. Optimize FAQ Structure",
      description: "Implement FAQ schema for enhanced search visibility",
      details: [
        "✅ Use the generated FAQ pairs on your page",
        "✅ Format as expandable accordions for better UX",
        "✅ Ensure questions match actual user search queries",
        "✅ Keep answers concise (2-3 sentences maximum)"
      ],
      actionable: "Copy FAQ structure and implement as HTML accordion or list format."
    },
    {
      title: "4. Apply SEO Suggestions",
      description: "Implement the AI-generated SEO recommendations",
      details: [
        "✅ Follow each suggestion in the 'SEO Suggestions' section",
        "✅ Add internal links to related content on your site",
        "✅ Optimize meta title and description",
        "✅ Include target keywords naturally in content"
      ],
      actionable: "Review and implement each suggestion from the 'SEO Suggestions' list."
    },
    {
      title: "5. Enhance with Key Entities",
      description: "Ensure comprehensive coverage of related topics",
      details: [
        "✅ Review the 'Key Entities & Keywords' section",
        "✅ Add missing entities naturally throughout your content",
        "✅ Create internal links to pages covering these entities",
        "✅ Use entities in image alt text and captions"
      ],
      actionable: "Use entities list to enhance content depth and topical authority."
    },
    {
      title: "6. Content Publishing Strategy",
      description: "Deploy your AEO-optimized content effectively",
      details: [
        "✅ Publish content on your primary domain first",
        "✅ Create variations for Medium, LinkedIn, and industry forums",
        "✅ Build internal links from existing content",
        "✅ Submit updated sitemap to search engines"
      ],
      actionable: "Follow a strategic publishing sequence across multiple platforms."
    },
    {
      title: "7. Monitor & Optimize",
      description: "Track performance and make data-driven improvements",
      details: [
        "✅ Set up Google Search Console monitoring",
        "✅ Track featured snippet opportunities",
        "✅ Monitor FAQ rich results appearance",
        "✅ A/B test different content variations"
      ],
      actionable: "Use analytics tools to measure AEO performance and iterate."
    }
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpenIcon className="w-6 h-6" />
            Step-by-Step SEO Implementation Guide
          </CardTitle>
          <CardDescription>
            Follow these steps to maximize the SEO impact of your generated content
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Progress</span>
              <span className="text-sm text-gray-600">{currentStep + 1} of {seoSteps.length}</span>
            </div>
            <Progress value={((currentStep + 1) / seoSteps.length) * 100} className="h-2" />
          </div>
          
          {/* Step Navigation */}
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2 mb-6">
            {seoSteps.map((step, index) => (
              <Button
                key={index}
                variant={index === currentStep ? "default" : "outline"}
                size="sm"
                onClick={() => setCurrentStep(index)}
                className={`text-xs h-8 ${index <= currentStep ? 'opacity-100' : 'opacity-50'}`}
              >
                Step {index + 1}
              </Button>
            ))}
          </div>

          {/* Current Step Content */}
          <Card className="border-2 border-blue-200">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg text-blue-700">
                {seoSteps[currentStep].title}
              </CardTitle>
              <CardDescription className="text-base">
                {seoSteps[currentStep].description}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                {seoSteps[currentStep].details.map((detail, index) => (
                  <div key={index} className="flex items-start gap-2">
                    <CheckIcon className="w-4 h-4 mt-0.5 text-green-500 flex-shrink-0" />
                    <span className="text-sm">{detail}</span>
                  </div>
                ))}
              </div>
              
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-semibold text-blue-800 mb-2">💡 Action Required:</h4>
                <p className="text-blue-700 text-sm">{seoSteps[currentStep].actionable}</p>
              </div>

              <div className="flex justify-between pt-4">
                <Button
                  variant="outline"
                  onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                  disabled={currentStep === 0}
                >
                  Previous Step
                </Button>
                <Button
                  onClick={() => setCurrentStep(Math.min(seoSteps.length - 1, currentStep + 1))}
                  disabled={currentStep === seoSteps.length - 1}
                  className="bg-gradient-to-r from-blue-600 to-purple-600"
                >
                  Next Step
                  <ChevronRightIcon className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Quick Reference Card */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <TrendingUpIcon className="w-5 h-5" />
                Quick Reference Checklist
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <TargetIcon className="w-4 h-4" />
                    Technical SEO:
                  </h4>
                  <ul className="text-sm space-y-2 text-gray-600">
                    <li className="flex items-start gap-2">
                      <CheckIcon className="w-3 h-3 mt-1 text-green-500 flex-shrink-0" />
                      Add JSON-LD schema to &lt;head&gt;
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckIcon className="w-3 h-3 mt-1 text-green-500 flex-shrink-0" />
                      Optimize page load speed
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckIcon className="w-3 h-3 mt-1 text-green-500 flex-shrink-0" />
                      Ensure mobile responsiveness
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckIcon className="w-3 h-3 mt-1 text-green-500 flex-shrink-0" />
                      Create XML sitemap entry
                    </li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <FileTextIcon className="w-4 h-4" />
                    Content SEO:
                  </h4>
                  <ul className="text-sm space-y-2 text-gray-600">
                    <li className="flex items-start gap-2">
                      <CheckIcon className="w-3 h-3 mt-1 text-green-500 flex-shrink-0" />
                      Answer questions in first paragraph
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckIcon className="w-3 h-3 mt-1 text-green-500 flex-shrink-0" />
                      Use structured headings (H1, H2, H3)
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckIcon className="w-3 h-3 mt-1 text-green-500 flex-shrink-0" />
                      Implement FAQ sections
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckIcon className="w-3 h-3 mt-1 text-green-500 flex-shrink-0" />
                      Add internal/external links
                    </li>
                  </ul>
                </div>
              </div>
              
              <Separator className="my-4" />
              
              <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-lg p-4">
                <h4 className="font-semibold text-yellow-800 mb-2">🚀 Pro Tips for Maximum Impact:</h4>
                <ul className="text-sm text-yellow-700 space-y-1">
                  <li>• Test your schema markup with Google's Rich Results Test before publishing</li>
                  <li>• Monitor Google Search Console for featured snippet opportunities</li>
                  <li>• Create topic clusters linking to your AEO-optimized content</li>
                  <li>• Update content regularly based on performance analytics</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </div>
  );
};

// Content Generator Component
const ContentGenerator = ({ onContentGenerated }) => {
  const [formData, setFormData] = useState({
    topic: '',
    content_type: 'qa_article',
    target_audience: 'general',
    tone: 'professional',
    word_count: 800,
    include_schema: true
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.topic.trim()) {
      toast.error('Please enter a topic');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API}/content/generate`, formData);
      onContentGenerated(response.data);
      toast.success('Content generated successfully!');
    } catch (error) {
      toast.error('Failed to generate content: ' + (error.response?.data?.detail || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BrainIcon className="w-5 h-5" />
          AI Content Generator
        </CardTitle>
        <CardDescription>Generate AEO-optimized content with schema markup</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Label htmlFor="topic">Topic or Question</Label>
              <Input
                id="topic"
                value={formData.topic}
                onChange={(e) => setFormData(prev => ({ ...prev, topic: e.target.value }))}
                placeholder="What is machine learning?"
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="content_type">Content Type</Label>
              <Select
                value={formData.content_type}
                onValueChange={(value) => setFormData(prev => ({ ...prev, content_type: value }))}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="qa_article">Q&A Article</SelectItem>
                  <SelectItem value="how_to">How-To Guide</SelectItem>
                  <SelectItem value="comparison">Comparison</SelectItem>
                  <SelectItem value="list">List Article</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="target_audience">Target Audience</Label>
              <Select
                value={formData.target_audience}
                onValueChange={(value) => setFormData(prev => ({ ...prev, target_audience: value }))}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="general">General</SelectItem>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="expert">Expert</SelectItem>
                  <SelectItem value="business">Business</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="tone">Tone</Label>
              <Select
                value={formData.tone}
                onValueChange={(value) => setFormData(prev => ({ ...prev, tone: value }))}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="professional">Professional</SelectItem>
                  <SelectItem value="casual">Casual</SelectItem>
                  <SelectItem value="authoritative">Authoritative</SelectItem>
                  <SelectItem value="friendly">Friendly</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="word_count">Word Count</Label>
              <Input
                id="word_count"
                type="number"
                value={formData.word_count}
                onChange={(e) => setFormData(prev => ({ ...prev, word_count: parseInt(e.target.value) || 800 }))}
                min="200"
                max="2000"
                className="mt-1"
              />
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="include_schema"
              checked={formData.include_schema}
              onCheckedChange={(checked) => setFormData(prev => ({ ...prev, include_schema: checked }))}
            />
            <Label htmlFor="include_schema">Include Schema Markup</Label>
          </div>

          <Button 
            type="submit" 
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
            disabled={loading}
          >
            {loading ? (
              <RefreshCwIcon className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <SparklesIcon className="w-4 h-4 mr-2" />
            )}
            {loading ? 'Generating...' : 'Generate Content'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

// URL Scraper Component
const URLScraper = ({ onContentGenerated }) => {
  const [url, setUrl] = useState('');
  const [optimizeForAeo, setOptimizeForAeo] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!url.trim()) {
      toast.error('Please enter a URL');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API}/content/scrape`, {
        url: url.trim(),
        optimize_for_aeo: optimizeForAeo
      });
      onContentGenerated(response.data);
      toast.success('Content scraped successfully!');
    } catch (error) {
      toast.error('Failed to scrape URL: ' + (error.response?.data?.detail || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GlobeIcon className="w-5 h-5" />
          URL Content Scraper
        </CardTitle>
        <CardDescription>Extract and optimize content from any webpage</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="url">Website URL</Label>
            <Input
              id="url"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/article"
              className="mt-1"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="optimize"
              checked={optimizeForAeo}
              onCheckedChange={setOptimizeForAeo}
            />
            <Label htmlFor="optimize">Optimize for AEO</Label>
          </div>

          <Button 
            type="submit" 
            className="w-full bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700"
            disabled={loading}
          >
            {loading ? (
              <RefreshCwIcon className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <SearchIcon className="w-4 h-4 mr-2" />
            )}
            {loading ? 'Scraping...' : 'Scrape Content'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

// File Upload Component
const FileUploader = ({ onContentGenerated }) => {
  const [file, setFile] = useState(null);
  const [optimize, setOptimize] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please select a file');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('optimize', optimize);

      const response = await axios.post(`${API}/content/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      onContentGenerated(response.data);
      toast.success('File processed successfully!');
    } catch (error) {
      toast.error('Failed to process file: ' + (error.response?.data?.detail || error.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UploadIcon className="w-5 h-5" />
          File Upload
        </CardTitle>
        <CardDescription>Upload documents (PDF, DOC, TXT, MD) for content optimization</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="file">Choose File</Label>
            <Input
              id="file"
              type="file"
              onChange={handleFileChange}
              accept=".pdf,.doc,.docx,.txt,.md"
              className="mt-1"
            />
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="optimize-file"
              checked={optimize}
              onCheckedChange={setOptimize}
            />
            <Label htmlFor="optimize-file">Optimize for AEO</Label>
          </div>

          <Button 
            type="submit" 
            className="w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700"
            disabled={loading || !file}
          >
            {loading ? (
              <RefreshCwIcon className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <UploadIcon className="w-4 h-4 mr-2" />
            )}
            {loading ? 'Processing...' : 'Upload & Process'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

// Content Display Component
const ContentDisplay = ({ content, onNavigateToGuide }) => {
  const [copiedSection, setCopiedSection] = useState(null);

  const copyToClipboard = async (text, section) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSection(section);
      toast.success(`${section} copied to clipboard!`);
      setTimeout(() => setCopiedSection(null), 2000);
    } catch (err) {
      toast.error('Failed to copy to clipboard');
    }
  };

  if (!content) return null;

  return (
    <div className="space-y-6">
      {/* Action Banner */}
      <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-green-800 mb-2">
                🎉 Content Generated Successfully!
              </h3>
              <p className="text-green-700 mb-3">
                Your AEO-optimized content is ready. Follow our step-by-step guide to maximize SEO impact.
              </p>
            </div>
            <Button
              onClick={() => onNavigateToGuide()}
              className="bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700 text-white"
            >
              <SearchIcon className="w-4 h-4 mr-2" />
              View SEO Guide
            </Button>
          </div>
        </CardContent>
      </Card>
      {/* Generated Content */}
      {content.content && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Generated Content</CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyToClipboard(content.content, 'Content')}
              >
                {copiedSection === 'Content' ? (
                  <CheckIcon className="w-4 h-4" />
                ) : (
                  <CopyIcon className="w-4 h-4" />
                )}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-64 w-full rounded border p-4">
              <pre className="whitespace-pre-wrap text-sm">{content.content}</pre>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {/* Optimized Content */}
      {content.optimized_content && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>AEO-Optimized Content</CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyToClipboard(content.optimized_content, 'Optimized Content')}
              >
                {copiedSection === 'Optimized Content' ? (
                  <CheckIcon className="w-4 h-4" />
                ) : (
                  <CopyIcon className="w-4 h-4" />
                )}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-64 w-full rounded border p-4">
              <pre className="whitespace-pre-wrap text-sm">{content.optimized_content}</pre>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {/* Schema Markup */}
      {content.schema_markup && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Schema Markup (JSON-LD)</CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyToClipboard(JSON.stringify(content.schema_markup, null, 2), 'Schema')}
              >
                {copiedSection === 'Schema' ? (
                  <CheckIcon className="w-4 h-4" />
                ) : (
                  <CopyIcon className="w-4 h-4" />
                )}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-32 w-full rounded border p-4">
              <pre className="text-xs">{JSON.stringify(content.schema_markup, null, 2)}</pre>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {/* FAQ Structure */}
      {content.faq_structure && content.faq_structure.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>FAQ Structure</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {content.faq_structure.map((faq, index) => (
                <div key={index} className="border rounded-lg p-3">
                  <h4 className="font-semibold text-sm mb-2">{faq.question}</h4>
                  <p className="text-sm text-gray-600">{faq.answer}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* SEO Suggestions */}
      {content.seo_suggestions && content.seo_suggestions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>SEO Optimization Suggestions</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {content.seo_suggestions.map((suggestion, index) => (
                <li key={index} className="flex items-start gap-2">
                  <ChevronRightIcon className="w-4 h-4 mt-0.5 text-blue-500" />
                  <span className="text-sm">{suggestion}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Entities */}
      {content.entities && content.entities.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Key Entities & Keywords</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {content.entities.map((entity, index) => (
                <Badge key={index} variant="secondary">{entity}</Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Content Stats */}
      {content.word_count && (
        <Card>
          <CardHeader>
            <CardTitle>Content Statistics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{content.word_count}</div>
                <div className="text-sm text-gray-600">Words</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{content.faq_structure?.length || 0}</div>
                <div className="text-sm text-gray-600">FAQs</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{content.entities?.length || 0}</div>
                <div className="text-sm text-gray-600">Entities</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">{content.seo_suggestions?.length || 0}</div>
                <div className="text-sm text-gray-600">SEO Tips</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

// SEO Guide Component
const SEOGuide = () => {
  const [currentStep, setCurrentStep] = useState(0);
  
  const seoSteps = [
    {
      title: "1. Analyze Your Generated Content",
      description: "Review the AI-generated content structure and key elements",
      details: [
        "✅ Check if the main question is answered in the first 2-3 sentences",
        "✅ Verify that headings (H2, H3) are properly structured", 
        "✅ Ensure FAQ sections address common user queries",
        "✅ Confirm entity coverage matches your target keywords"
      ],
      actionable: "Use the 'Generated Content' section to review structure and readability."
    },
    {
      title: "2. Implement Schema Markup",
      description: "Add the generated JSON-LD schema to your webpage",
      details: [
        "✅ Copy the Schema Markup from your results",
        "✅ Paste it in the <head> section of your HTML page",
        "✅ Test with Google's Rich Results Test tool",
        "✅ Validate schema syntax using Schema.org validator"
      ],
      actionable: "Copy schema from 'Schema Markup' section and add to your site's <head>."
    },
    {
      title: "3. Optimize FAQ Structure",
      description: "Implement FAQ schema for enhanced search visibility",
      details: [
        "✅ Use the generated FAQ pairs on your page",
        "✅ Format as expandable accordions for better UX",
        "✅ Ensure questions match actual user search queries",
        "✅ Keep answers concise (2-3 sentences maximum)"
      ],
      actionable: "Copy FAQ structure and implement as HTML accordion or list format."
    },
    {
      title: "4. Apply SEO Suggestions",
      description: "Implement the AI-generated SEO recommendations",
      details: [
        "✅ Follow each suggestion in the 'SEO Suggestions' section",
        "✅ Add internal links to related content on your site",
        "✅ Optimize meta title and description",
        "✅ Include target keywords naturally in content"
      ],
      actionable: "Review and implement each suggestion from the 'SEO Suggestions' list."
    },
    {
      title: "5. Enhance with Key Entities",
      description: "Ensure comprehensive coverage of related topics",
      details: [
        "✅ Review the 'Key Entities & Keywords' section",
        "✅ Add missing entities naturally throughout your content",
        "✅ Create internal links to pages covering these entities",
        "✅ Use entities in image alt text and captions"
      ],
      actionable: "Use entities list to enhance content depth and topical authority."
    },
    {
      title: "6. Content Publishing Strategy",
      description: "Deploy your AEO-optimized content effectively",
      details: [
        "✅ Publish content on your primary domain first",
        "✅ Create variations for Medium, LinkedIn, and industry forums",
        "✅ Build internal links from existing content",
        "✅ Submit updated sitemap to search engines"
      ],
      actionable: "Follow a strategic publishing sequence across multiple platforms."
    },
    {
      title: "7. Monitor & Optimize",
      description: "Track performance and make data-driven improvements",
      details: [
        "✅ Set up Google Search Console monitoring",
        "✅ Track featured snippet opportunities",
        "✅ Monitor FAQ rich results appearance",
        "✅ A/B test different content variations"
      ],
      actionable: "Use analytics tools to measure AEO performance and iterate."
    }
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <SearchIcon className="w-6 h-6" />
            Step-by-Step SEO Implementation Guide
          </CardTitle>
          <CardDescription>
            Follow these steps to maximize the SEO impact of your generated content
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Progress</span>
              <span className="text-sm text-gray-600">{currentStep + 1} of {seoSteps.length}</span>
            </div>
            <Progress value={((currentStep + 1) / seoSteps.length) * 100} className="h-2" />
          </div>
          
          {/* Step Navigation */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2 mb-6">
            {seoSteps.map((step, index) => (
              <Button
                key={index}
                variant={index === currentStep ? "default" : "outline"}
                size="sm"
                onClick={() => setCurrentStep(index)}
                className={`text-xs h-8 ${index <= currentStep ? 'opacity-100' : 'opacity-50'}`}
              >
                Step {index + 1}
              </Button>
            ))}
          </div>

          {/* Current Step Content */}
          <Card className="border-2 border-blue-200">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg text-blue-700">
                {seoSteps[currentStep].title}
              </CardTitle>
              <CardDescription className="text-base">
                {seoSteps[currentStep].description}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                {seoSteps[currentStep].details.map((detail, index) => (
                  <div key={index} className="flex items-start gap-2">
                    <CheckIcon className="w-4 h-4 mt-0.5 text-green-500 flex-shrink-0" />
                    <span className="text-sm">{detail}</span>
                  </div>
                ))}
              </div>
              
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-semibold text-blue-800 mb-2">💡 Action Required:</h4>
                <p className="text-blue-700 text-sm">{seoSteps[currentStep].actionable}</p>
              </div>

              <div className="flex justify-between pt-4">
                <Button
                  variant="outline"
                  onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                  disabled={currentStep === 0}
                >
                  Previous Step
                </Button>
                <Button
                  onClick={() => setCurrentStep(Math.min(seoSteps.length - 1, currentStep + 1))}
                  disabled={currentStep === seoSteps.length - 1}
                  className="bg-gradient-to-r from-blue-600 to-purple-600"
                >
                  Next Step
                  <ChevronRightIcon className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Quick Reference Card */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="text-lg">🚀 Quick Reference Checklist</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold mb-2">Technical SEO:</h4>
                  <ul className="text-sm space-y-1 text-gray-600">
                    <li>• Add JSON-LD schema to &lt;head&gt;</li>
                    <li>• Optimize page load speed</li>
                    <li>• Ensure mobile responsiveness</li>
                    <li>• Create XML sitemap entry</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Content SEO:</h4>
                  <ul className="text-sm space-y-1 text-gray-600">
                    <li>• Answer questions in first paragraph</li>
                    <li>• Use structured headings (H1, H2, H3)</li>
                    <li>• Implement FAQ sections</li>
                    <li>• Add internal/external links</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </div>
  );
};

// Main Dashboard Component
const Dashboard = () => {
  const [generatedContent, setGeneratedContent] = useState(null);
  const [activeTab, setActiveTab] = useState("generate");

  const handleContentGenerated = (content) => {
    setGeneratedContent(content);
    // Auto-redirect to Results tab with smooth transition
    toast.success('Content generated successfully! Redirecting to results...');
    setTimeout(() => {
      setActiveTab("results");
    }, 1000);
  };

  const handleNavigateToGuide = () => {
    setActiveTab("seo-guide");
    toast.success('Navigating to SEO Guide...');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <div className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <BrainIcon className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  AEO Content Hub
                </h1>
                <p className="text-sm text-gray-600">AI-Powered Answer Engine Optimization</p>
              </div>
            </div>
            <Button variant="outline" size="sm">
              <SettingsIcon className="w-4 h-4 mr-2" />
              Settings
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-5 mb-8">
            <TabsTrigger value="generate" data-tab="generate">Generate</TabsTrigger>
            <TabsTrigger value="scrape" data-tab="scrape">Scrape URL</TabsTrigger>
            <TabsTrigger value="upload" data-tab="upload">Upload File</TabsTrigger>
            <TabsTrigger value="results" data-tab="results">Results</TabsTrigger>
            <TabsTrigger value="seo-guide" data-tab="seo-guide">SEO Guide</TabsTrigger>
          </TabsList>

          <TabsContent value="generate" className="space-y-6">
            <ContentGenerator onContentGenerated={handleContentGenerated} />
          </TabsContent>

          <TabsContent value="scrape" className="space-y-6">
            <URLScraper onContentGenerated={handleContentGenerated} />
          </TabsContent>

          <TabsContent value="upload" className="space-y-6">
            <FileUploader onContentGenerated={handleContentGenerated} />
          </TabsContent>

          <TabsContent value="results" className="space-y-6">
            {generatedContent ? (
              <ContentDisplay content={generatedContent} onNavigateToGuide={handleNavigateToGuide} />
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <FileTextIcon className="w-12 h-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No content generated yet</h3>
                  <p className="text-gray-600 text-center max-w-md">
                    Generate content using the AI generator, scrape a URL, or upload a file to see results here.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="seo-guide" className="space-y-6">
            <SEOGuide />
          </TabsContent>
        </Tabs>
      </div>

      {/* Footer */}
      <div className="border-t bg-white/50 backdrop-blur-sm mt-16">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="text-sm text-gray-600 mb-4 md:mb-0">
              © 2025 AEO Content Hub. Powered by GROQ & OpenRouter AI.
            </div>
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <span>API Status: ✅ Online</span>
              <Separator orientation="vertical" className="h-4" />
              <span>Generated with AI</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Dashboard />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;