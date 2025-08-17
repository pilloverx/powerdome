#!/usr/bin/env python3
"""
Comprehensive Backend API Testing for Personal Digital Butler
Tests all authentication, AI assistant, file management, notification, project, task, and dashboard endpoints
"""

import requests
import json
import os
import tempfile
import time
from datetime import datetime, timezone
from typing import Dict, Any, Optional
import logging

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class PersonalDigitalButlerAPITester:
    def __init__(self):
        # Get backend URL from frontend .env file
        self.base_url = self._get_backend_url()
        self.api_url = f"{self.base_url}/api"
        self.session = requests.Session()
        self.auth_token = None
        self.test_user_id = None
        self.test_results = {
            'passed': 0,
            'failed': 0,
            'errors': []
        }
        
        # Test data
        self.test_user = {
            'email': 'sarah.johnson@example.com',
            'name': 'Sarah Johnson',
            'password': 'SecurePassword123!'
        }
        
        self.test_project_id = None
        self.test_file_id = None
        self.test_notification_id = None
        self.test_task_id = None
    
    def _get_backend_url(self) -> str:
        """Get backend URL from frontend .env file"""
        try:
            with open('/app/frontend/.env', 'r') as f:
                for line in f:
                    if line.startswith('REACT_APP_BACKEND_URL='):
                        return line.split('=', 1)[1].strip()
        except Exception as e:
            logger.error(f"Could not read backend URL from .env: {e}")
        
        # Fallback
        return "http://localhost:8001"
    
    def _make_request(self, method: str, endpoint: str, data: Optional[Dict] = None, 
                     files: Optional[Dict] = None, headers: Optional[Dict] = None) -> requests.Response:
        """Make HTTP request with proper error handling"""
        url = f"{self.api_url}{endpoint}"
        
        # Add auth header if token exists
        if self.auth_token and headers is None:
            headers = {'Authorization': f'Bearer {self.auth_token}'}
        elif self.auth_token and headers:
            headers['Authorization'] = f'Bearer {self.auth_token}'
        
        try:
            if method.upper() == 'GET':
                response = self.session.get(url, params=data, headers=headers)
            elif method.upper() == 'POST':
                if files:
                    response = self.session.post(url, data=data, files=files, headers=headers)
                else:
                    response = self.session.post(url, json=data, headers=headers)
            elif method.upper() == 'PUT':
                response = self.session.put(url, json=data, headers=headers)
            elif method.upper() == 'DELETE':
                response = self.session.delete(url, headers=headers)
            else:
                raise ValueError(f"Unsupported HTTP method: {method}")
            
            return response
        except Exception as e:
            logger.error(f"Request failed: {method} {url} - {e}")
            raise
    
    def _assert_response(self, response: requests.Response, expected_status: int, 
                        test_name: str, check_json: bool = True) -> Optional[Dict]:
        """Assert response status and return JSON data"""
        try:
            if response.status_code != expected_status:
                error_msg = f"{test_name} - Expected status {expected_status}, got {response.status_code}"
                if response.text:
                    error_msg += f" - Response: {response.text}"
                self.test_results['errors'].append(error_msg)
                self.test_results['failed'] += 1
                logger.error(error_msg)
                return None
            
            if check_json:
                try:
                    data = response.json()
                    self.test_results['passed'] += 1
                    logger.info(f"✅ {test_name} - PASSED")
                    return data
                except json.JSONDecodeError:
                    error_msg = f"{test_name} - Invalid JSON response"
                    self.test_results['errors'].append(error_msg)
                    self.test_results['failed'] += 1
                    logger.error(error_msg)
                    return None
            else:
                self.test_results['passed'] += 1
                logger.info(f"✅ {test_name} - PASSED")
                return {}
                
        except Exception as e:
            error_msg = f"{test_name} - Assertion error: {e}"
            self.test_results['errors'].append(error_msg)
            self.test_results['failed'] += 1
            logger.error(error_msg)
            return None
    
    def test_health_check(self):
        """Test API health check endpoint"""
        logger.info("Testing API health check...")
        response = self._make_request('GET', '/')
        data = self._assert_response(response, 200, "API Health Check")
        
        if data and 'message' in data:
            logger.info(f"API Version: {data.get('version', 'Unknown')}")
    
    def test_user_registration(self):
        """Test user registration"""
        logger.info("Testing user registration...")
        response = self._make_request('POST', '/auth/register', self.test_user)
        data = self._assert_response(response, 200, "User Registration")
        
        if data:
            self.test_user_id = data.get('id')
            logger.info(f"User registered with ID: {self.test_user_id}")
    
    def test_user_login(self):
        """Test user login"""
        logger.info("Testing user login...")
        login_data = {
            'email': self.test_user['email'],
            'password': self.test_user['password']
        }
        
        # Use form data for login as expected by the endpoint
        headers = {'Content-Type': 'application/x-www-form-urlencoded'}
        response = self.session.post(
            f"{self.api_url}/auth/login", 
            data=login_data,
            headers=headers
        )
        data = self._assert_response(response, 200, "User Login")
        
        if data:
            self.auth_token = data.get('access_token')
            user_data = data.get('user', {})
            logger.info(f"Login successful - Token: {self.auth_token[:20]}...")
            logger.info(f"User: {user_data.get('name')} ({user_data.get('email')})")
    
    def test_get_profile(self):
        """Test getting user profile"""
        logger.info("Testing get user profile...")
        response = self._make_request('GET', '/auth/profile')
        data = self._assert_response(response, 200, "Get User Profile")
        
        if data:
            logger.info(f"Profile: {data.get('name')} - {data.get('email')}")
    
    def test_update_profile(self):
        """Test updating user profile"""
        logger.info("Testing update user profile...")
        update_data = {
            'name': 'Sarah Johnson Updated',
            'assistant_settings': {
                'assistant_name': 'My Personal Butler',
                'proactive_mode': True,
                'voice_enabled': True
            }
        }
        
        response = self._make_request('PUT', '/auth/profile', update_data)
        data = self._assert_response(response, 200, "Update User Profile")
        
        if data:
            logger.info(f"Updated profile: {data.get('name')}")
    
    def test_ai_assistant_chat(self):
        """Test AI assistant chat functionality"""
        logger.info("Testing AI assistant chat...")
        
        # Test different types of messages
        test_messages = [
            {
                'message': 'Hello, can you help me organize my day?',
                'message_type': 'user'
            },
            {
                'message': 'What files do I have in my workspace?',
                'message_type': 'user'
            },
            {
                'message': 'Give me a status update on my projects',
                'message_type': 'user'
            }
        ]
        
        for i, msg_data in enumerate(test_messages):
            response = self._make_request('POST', '/assistant/chat', msg_data)
            data = self._assert_response(response, 200, f"AI Chat Message {i+1}")
            
            if data:
                logger.info(f"AI Response: {data.get('response', 'No response')[:100]}...")
                logger.info(f"Response time: {data.get('response_time', 0):.2f}s")
    
    def test_get_conversations(self):
        """Test getting conversation history"""
        logger.info("Testing get conversations...")
        response = self._make_request('GET', '/assistant/conversations', {'limit': 10})
        data = self._assert_response(response, 200, "Get Conversations")
        
        if data and isinstance(data, list):
            logger.info(f"Retrieved {len(data)} conversations")
    
    def test_create_project(self):
        """Test creating a project"""
        logger.info("Testing create project...")
        project_data = {
            'name': 'Digital Marketing Campaign',
            'description': 'Q1 2024 digital marketing campaign for product launch',
            'status': 'active',
            'deadline': '2024-03-31T23:59:59Z'
        }
        
        response = self._make_request('POST', '/projects', project_data)
        data = self._assert_response(response, 200, "Create Project")
        
        if data:
            self.test_project_id = data.get('id')
            logger.info(f"Project created with ID: {self.test_project_id}")
    
    def test_get_projects(self):
        """Test getting projects"""
        logger.info("Testing get projects...")
        response = self._make_request('GET', '/projects')
        data = self._assert_response(response, 200, "Get Projects")
        
        if data and isinstance(data, list):
            logger.info(f"Retrieved {len(data)} projects")
    
    def test_update_project(self):
        """Test updating a project"""
        if not self.test_project_id:
            logger.warning("Skipping project update test - no project ID")
            return
        
        logger.info("Testing update project...")
        update_data = {
            'progress': 25,
            'status': 'active'
        }
        
        response = self._make_request('PUT', f'/projects/{self.test_project_id}', update_data)
        data = self._assert_response(response, 200, "Update Project")
        
        if data:
            logger.info(f"Project updated - Progress: {data.get('progress')}%")
    
    def test_create_task(self):
        """Test creating a task"""
        logger.info("Testing create task...")
        task_data = {
            'title': 'Design landing page mockups',
            'description': 'Create wireframes and mockups for the new product landing page',
            'project_id': self.test_project_id,
            'priority': 'high',
            'due_date': '2024-02-15T17:00:00Z'
        }
        
        response = self._make_request('POST', '/tasks', task_data)
        data = self._assert_response(response, 200, "Create Task")
        
        if data:
            self.test_task_id = data.get('id')
            logger.info(f"Task created with ID: {self.test_task_id}")
    
    def test_get_tasks(self):
        """Test getting tasks"""
        logger.info("Testing get tasks...")
        response = self._make_request('GET', '/tasks')
        data = self._assert_response(response, 200, "Get Tasks")
        
        if data and isinstance(data, list):
            logger.info(f"Retrieved {len(data)} tasks")
    
    def test_update_task(self):
        """Test updating a task"""
        if not self.test_task_id:
            logger.warning("Skipping task update test - no task ID")
            return
        
        logger.info("Testing update task...")
        update_data = {
            'completed': True
        }
        
        response = self._make_request('PUT', f'/tasks/{self.test_task_id}', update_data)
        data = self._assert_response(response, 200, "Update Task")
        
        if data:
            logger.info(f"Task updated - Completed: {data.get('completed')}")
    
    def test_file_upload(self):
        """Test file upload"""
        logger.info("Testing file upload...")
        
        # Create a test file
        test_content = b"This is a test document for the Personal Digital Butler system.\nIt contains sample content for testing file upload functionality."
        
        with tempfile.NamedTemporaryFile(suffix='.txt', delete=False) as temp_file:
            temp_file.write(test_content)
            temp_file_path = temp_file.name
        
        try:
            with open(temp_file_path, 'rb') as f:
                files = {'file': ('test_document.txt', f, 'text/plain')}
                data = {'project_id': self.test_project_id} if self.test_project_id else {}
                
                response = self._make_request('POST', '/files/upload', data=data, files=files)
                result = self._assert_response(response, 200, "File Upload")
                
                if result:
                    self.test_file_id = result.get('id')
                    logger.info(f"File uploaded with ID: {self.test_file_id}")
                    logger.info(f"File size: {result.get('file_size')} bytes")
        finally:
            os.unlink(temp_file_path)
    
    def test_get_files(self):
        """Test getting files"""
        logger.info("Testing get files...")
        response = self._make_request('GET', '/files')
        data = self._assert_response(response, 200, "Get Files")
        
        if data and isinstance(data, list):
            logger.info(f"Retrieved {len(data)} files")
    
    def test_download_file(self):
        """Test file download"""
        if not self.test_file_id:
            logger.warning("Skipping file download test - no file ID")
            return
        
        logger.info("Testing file download...")
        response = self._make_request('GET', f'/files/{self.test_file_id}/download')
        
        if response.status_code == 200:
            self.test_results['passed'] += 1
            logger.info("✅ File Download - PASSED")
            logger.info(f"Downloaded {len(response.content)} bytes")
        else:
            error_msg = f"File Download - Expected status 200, got {response.status_code}"
            self.test_results['errors'].append(error_msg)
            self.test_results['failed'] += 1
            logger.error(error_msg)
    
    def test_create_notification(self):
        """Test creating a notification"""
        logger.info("Testing create notification...")
        notification_data = {
            'title': 'Project Deadline Reminder',
            'content': 'Your Digital Marketing Campaign project is due in 3 days. Please review the progress and ensure all tasks are on track.',
            'type': 'task',
            'priority': 'high',
            'action_url': '/projects/view',
            'metadata': {
                'project_id': self.test_project_id,
                'days_remaining': 3
            }
        }
        
        response = self._make_request('POST', '/notifications', notification_data)
        data = self._assert_response(response, 200, "Create Notification")
        
        if data:
            self.test_notification_id = data.get('id')
            logger.info(f"Notification created with ID: {self.test_notification_id}")
    
    def test_get_notifications(self):
        """Test getting notifications"""
        logger.info("Testing get notifications...")
        response = self._make_request('GET', '/notifications')
        data = self._assert_response(response, 200, "Get Notifications")
        
        if data and isinstance(data, list):
            logger.info(f"Retrieved {len(data)} notifications")
    
    def test_mark_notification_read(self):
        """Test marking notification as read"""
        if not self.test_notification_id:
            logger.warning("Skipping notification read test - no notification ID")
            return
        
        logger.info("Testing mark notification read...")
        response = self._make_request('PUT', f'/notifications/{self.test_notification_id}/read')
        data = self._assert_response(response, 200, "Mark Notification Read")
        
        if data:
            logger.info("Notification marked as read")
    
    def test_mark_all_notifications_read(self):
        """Test marking all notifications as read"""
        logger.info("Testing mark all notifications read...")
        response = self._make_request('PUT', '/notifications/mark-all-read')
        data = self._assert_response(response, 200, "Mark All Notifications Read")
        
        if data:
            logger.info("All notifications marked as read")
    
    def test_get_notification_summary(self):
        """Test getting notification summary"""
        logger.info("Testing get notification summary...")
        response = self._make_request('GET', '/notifications/summary')
        data = self._assert_response(response, 200, "Get Notification Summary")
        
        if data:
            logger.info(f"Notification summary - Total: {data.get('total', 0)}, Unread: {data.get('unread', 0)}")
    
    def test_dashboard_stats(self):
        """Test getting dashboard statistics"""
        logger.info("Testing dashboard stats...")
        response = self._make_request('GET', '/dashboard/stats')
        data = self._assert_response(response, 200, "Dashboard Stats")
        
        if data:
            logger.info(f"Dashboard stats - Tasks: {data.get('completed_tasks', 0)}/{data.get('total_tasks', 0)}")
            logger.info(f"Files: {data.get('total_files', 0)}, Projects: {data.get('active_projects', 0)}")
    
    def test_recent_files(self):
        """Test getting recent files"""
        logger.info("Testing recent files...")
        response = self._make_request('GET', '/dashboard/recent-files', {'limit': 5})
        data = self._assert_response(response, 200, "Recent Files")
        
        if data and isinstance(data, list):
            logger.info(f"Retrieved {len(data)} recent files")
    
    def test_voice_report(self):
        """Test generating voice report"""
        logger.info("Testing voice report...")
        report_data = {
            'include_tasks': True,
            'include_notifications': True,
            'include_files': True,
            'include_projects': True
        }
        
        response = self._make_request('POST', '/dashboard/voice-report', report_data)
        data = self._assert_response(response, 200, "Voice Report")
        
        if data:
            logger.info(f"Voice report generated - {len(data.get('report_text', ''))} characters")
            logger.info(f"Summary points: {len(data.get('summary_points', []))}")
    
    def test_error_handling(self):
        """Test error handling for invalid requests"""
        logger.info("Testing error handling...")
        
        # Test unauthorized access (without token)
        old_token = self.auth_token
        self.auth_token = None
        
        response = self._make_request('GET', '/auth/profile')
        self._assert_response(response, 401, "Unauthorized Access Test", check_json=False)
        
        # Restore token
        self.auth_token = old_token
        
        # Test invalid endpoints
        response = self._make_request('GET', '/invalid-endpoint')
        if response.status_code == 404:
            self.test_results['passed'] += 1
            logger.info("✅ Invalid Endpoint Test - PASSED")
        else:
            self.test_results['failed'] += 1
            logger.error(f"Invalid Endpoint Test - Expected 404, got {response.status_code}")
    
    def cleanup_test_data(self):
        """Clean up test data"""
        logger.info("Cleaning up test data...")
        
        # Delete test file
        if self.test_file_id:
            response = self._make_request('DELETE', f'/files/{self.test_file_id}')
            if response.status_code == 200:
                logger.info("Test file deleted")
        
        # Delete test notification
        if self.test_notification_id:
            response = self._make_request('DELETE', f'/notifications/{self.test_notification_id}')
            if response.status_code == 200:
                logger.info("Test notification deleted")
        
        # Delete test project (this will also delete associated tasks)
        if self.test_project_id:
            response = self._make_request('DELETE', f'/projects/{self.test_project_id}')
            if response.status_code == 200:
                logger.info("Test project deleted")
    
    def run_all_tests(self):
        """Run all backend API tests"""
        logger.info("=" * 80)
        logger.info("STARTING PERSONAL DIGITAL BUTLER BACKEND API TESTS")
        logger.info("=" * 80)
        logger.info(f"Backend URL: {self.base_url}")
        logger.info(f"API URL: {self.api_url}")
        
        try:
            # Core API tests
            self.test_health_check()
            
            # Authentication tests
            self.test_user_registration()
            self.test_user_login()
            self.test_get_profile()
            self.test_update_profile()
            
            # AI Assistant tests
            self.test_ai_assistant_chat()
            self.test_get_conversations()
            
            # Project management tests
            self.test_create_project()
            self.test_get_projects()
            self.test_update_project()
            
            # Task management tests
            self.test_create_task()
            self.test_get_tasks()
            self.test_update_task()
            
            # File management tests
            self.test_file_upload()
            self.test_get_files()
            self.test_download_file()
            
            # Notification tests
            self.test_create_notification()
            self.test_get_notifications()
            self.test_mark_notification_read()
            self.test_mark_all_notifications_read()
            self.test_get_notification_summary()
            
            # Dashboard tests
            self.test_dashboard_stats()
            self.test_recent_files()
            self.test_voice_report()
            
            # Error handling tests
            self.test_error_handling()
            
        except Exception as e:
            logger.error(f"Test execution error: {e}")
            self.test_results['failed'] += 1
            self.test_results['errors'].append(f"Test execution error: {e}")
        
        finally:
            # Cleanup
            self.cleanup_test_data()
            
            # Print results
            self.print_test_results()
    
    def print_test_results(self):
        """Print comprehensive test results"""
        logger.info("=" * 80)
        logger.info("BACKEND API TEST RESULTS")
        logger.info("=" * 80)
        
        total_tests = self.test_results['passed'] + self.test_results['failed']
        success_rate = (self.test_results['passed'] / total_tests * 100) if total_tests > 0 else 0
        
        logger.info(f"Total Tests: {total_tests}")
        logger.info(f"Passed: {self.test_results['passed']}")
        logger.info(f"Failed: {self.test_results['failed']}")
        logger.info(f"Success Rate: {success_rate:.1f}%")
        
        if self.test_results['errors']:
            logger.info("\nERRORS:")
            for i, error in enumerate(self.test_results['errors'], 1):
                logger.error(f"{i}. {error}")
        
        logger.info("=" * 80)
        
        if self.test_results['failed'] == 0:
            logger.info("🎉 ALL TESTS PASSED! Backend API is working correctly.")
        else:
            logger.warning(f"⚠️  {self.test_results['failed']} tests failed. Please review the errors above.")

def main():
    """Main test execution"""
    tester = PersonalDigitalButlerAPITester()
    tester.run_all_tests()

if __name__ == "__main__":
    main()