import requests
import sys
import json
import time
from datetime import datetime

class AEOContentHubTester:
    def __init__(self, base_url="https://ai-answer-hub.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0

    def run_test(self, name, method, endpoint, expected_status, data=None, files=None, timeout=30):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'} if not files else {}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=timeout)
            elif method == 'POST':
                if files:
                    response = requests.post(url, data=data, files=files, timeout=timeout)
                else:
                    response = requests.post(url, json=data, headers=headers, timeout=timeout)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    if isinstance(response_data, dict):
                        print(f"   Response keys: {list(response_data.keys())}")
                except:
                    print(f"   Response length: {len(response.text)} chars")
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Error: {response.text[:200]}...")

            return success, response.json() if success and response.text else {}

        except requests.exceptions.Timeout:
            print(f"❌ Failed - Request timeout after {timeout}s")
            return False, {}
        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_health_check(self):
        """Test health check endpoint"""
        return self.run_test("Health Check", "GET", "health", 200)

    def test_content_generation(self):
        """Test AI content generation"""
        test_data = {
            "topic": "What is machine learning?",
            "content_type": "qa_article",
            "target_audience": "general",
            "tone": "professional",
            "word_count": 800,
            "include_schema": True
        }
        
        print("   ⏳ This may take 10-30 seconds due to AI processing...")
        success, response = self.run_test(
            "AI Content Generation", 
            "POST", 
            "content/generate", 
            200, 
            data=test_data,
            timeout=60
        )
        
        if success:
            # Validate response structure
            required_fields = ['content', 'schema_markup', 'faq_structure', 'seo_suggestions', 'word_count', 'entities']
            missing_fields = [field for field in required_fields if field not in response]
            if missing_fields:
                print(f"   ⚠️  Missing fields in response: {missing_fields}")
            else:
                print(f"   ✅ All required fields present")
                print(f"   📊 Word count: {response.get('word_count', 0)}")
                print(f"   📝 FAQs: {len(response.get('faq_structure', []))}")
                print(f"   🏷️  Entities: {len(response.get('entities', []))}")
        
        return success, response

    def test_url_scraping(self):
        """Test URL content scraping"""
        test_data = {
            "url": "https://example.com",
            "optimize_for_aeo": False  # Start with simple scraping
        }
        
        success, response = self.run_test(
            "URL Scraping (Simple)", 
            "POST", 
            "content/scrape", 
            200, 
            data=test_data,
            timeout=30
        )
        
        if success and 'content' in response:
            print(f"   📄 Scraped content length: {len(response['content'])} chars")
        
        return success, response

    def test_url_scraping_with_optimization(self):
        """Test URL scraping with AEO optimization"""
        test_data = {
            "url": "https://example.com",
            "optimize_for_aeo": True
        }
        
        print("   ⏳ This may take 15-45 seconds due to AI optimization...")
        success, response = self.run_test(
            "URL Scraping with AEO", 
            "POST", 
            "content/scrape", 
            200, 
            data=test_data,
            timeout=90
        )
        
        if success:
            expected_fields = ['original_content', 'optimized_content', 'schema_markup', 'faq_structure']
            present_fields = [field for field in expected_fields if field in response]
            print(f"   ✅ Present fields: {present_fields}")
        
        return success, response

    def test_file_upload_simulation(self):
        """Test file upload endpoint with text content"""
        # Create a simple text file content
        test_content = "This is a test document about artificial intelligence and machine learning."
        
        files = {
            'file': ('test.txt', test_content, 'text/plain')
        }
        data = {
            'optimize': 'false'  # Start with simple upload
        }
        
        success, response = self.run_test(
            "File Upload (Simple)", 
            "POST", 
            "content/upload", 
            200, 
            data=data,
            files=files,
            timeout=30
        )
        
        if success and 'content' in response:
            print(f"   📄 Extracted content length: {len(response['content'])} chars")
        
        return success, response

    def test_projects_crud(self):
        """Test project CRUD operations"""
        # Test GET projects (should work even if empty)
        success, projects = self.run_test("Get Projects", "GET", "projects", 200)
        if success:
            print(f"   📁 Found {len(projects)} existing projects")
        
        # Test creating a project
        test_project = {
            "title": "Test Project",
            "content": "This is test content for the project",
            "content_type": "qa_article",
            "status": "draft"
        }
        
        create_success, created_project = self.run_test(
            "Create Project", 
            "POST", 
            "projects", 
            200, 
            data=test_project
        )
        
        if create_success and 'id' in created_project:
            project_id = created_project['id']
            print(f"   🆔 Created project with ID: {project_id}")
            
            # Test getting specific project
            get_success, _ = self.run_test(
                "Get Specific Project", 
                "GET", 
                f"projects/{project_id}", 
                200
            )
            
            return create_success and get_success
        
        return create_success

def main():
    print("🚀 Starting AEO Content Hub API Testing...")
    print("=" * 60)
    
    tester = AEOContentHubTester()
    
    # Test sequence
    tests = [
        ("Health Check", tester.test_health_check),
        ("Content Generation", tester.test_content_generation),
        ("URL Scraping", tester.test_url_scraping),
        ("URL Scraping with AEO", tester.test_url_scraping_with_optimization),
        ("File Upload", tester.test_file_upload_simulation),
        ("Projects CRUD", tester.test_projects_crud),
    ]
    
    results = {}
    
    for test_name, test_func in tests:
        print(f"\n{'='*20} {test_name} {'='*20}")
        try:
            success, response = test_func()
            results[test_name] = "✅ PASSED" if success else "❌ FAILED"
        except Exception as e:
            print(f"❌ Test failed with exception: {str(e)}")
            results[test_name] = "❌ FAILED (Exception)"
    
    # Print final results
    print(f"\n{'='*60}")
    print("📊 FINAL TEST RESULTS")
    print(f"{'='*60}")
    
    for test_name, result in results.items():
        print(f"{result} {test_name}")
    
    print(f"\n📈 Overall: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed! Backend is working correctly.")
        return 0
    else:
        print("⚠️  Some tests failed. Check the details above.")
        return 1

if __name__ == "__main__":
    sys.exit(main())