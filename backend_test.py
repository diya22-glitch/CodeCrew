import requests
import sys
import json
from datetime import datetime

class TeamFlowAPITester:
    def __init__(self, base_url="https://hackcrew.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
        
        result = {
            "test": name,
            "success": success,
            "details": details,
            "timestamp": datetime.now().isoformat()
        }
        self.test_results.append(result)
        
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} - {name}")
        if details:
            print(f"    Details: {details}")

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, params=data)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers)

            success = response.status_code == expected_status
            details = f"Status: {response.status_code}"
            
            if not success:
                details += f" (expected {expected_status})"
                try:
                    error_data = response.json()
                    details += f", Error: {error_data.get('detail', 'Unknown error')}"
                except:
                    details += f", Response: {response.text[:100]}"
            
            self.log_test(name, success, details)
            
            return success, response.json() if success and response.text else {}

        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return False, {}

    def test_user_registration(self):
        """Test user registration"""
        timestamp = datetime.now().strftime('%H%M%S')
        user_data = {
            "email": f"testuser{timestamp}@example.com",
            "password": "TestPass123!",
            "name": f"Test User {timestamp}",
            "skills": ["React", "Python", "JavaScript"],
            "bio": "Test user for API testing",
            "experience_level": "Intermediate"
        }
        
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data=user_data
        )
        
        if success and 'access_token' in response:
            self.token = response['access_token']
            self.user_id = response['user']['id']
            self.test_email = user_data['email']
            return True
        return False

    def test_user_login(self):
        """Test user login with registered credentials"""
        if not hasattr(self, 'test_email'):
            self.log_test("User Login", False, "No registered user to test login")
            return False
            
        login_data = {
            "email": self.test_email,
            "password": "TestPass123!"
        }
        
        success, response = self.run_test(
            "User Login",
            "POST",
            "auth/login",
            200,
            data=login_data
        )
        
        if success and 'access_token' in response:
            self.token = response['access_token']
            return True
        return False

    def test_get_user_profile(self):
        """Test getting current user profile"""
        success, response = self.run_test(
            "Get User Profile",
            "GET",
            "users/me",
            200
        )
        return success

    def test_update_user_profile(self):
        """Test updating user profile"""
        update_data = {
            "name": "Updated Test User",
            "skills": ["React", "Python", "TypeScript", "Node.js"],
            "bio": "Updated bio for testing",
            "experience_level": "Advanced"
        }
        
        success, response = self.run_test(
            "Update User Profile",
            "PUT",
            "users/me",
            200,
            data=update_data
        )
        return success

    def test_create_team(self):
        """Test creating a new team"""
        timestamp = datetime.now().strftime('%H%M%S')
        team_data = {
            "name": f"Test Team {timestamp}",
            "description": "A test team for API testing",
            "hackathon_name": "Test Hackathon 2025",
            "skills_needed": ["React", "Python", "Design"],
            "max_members": 4
        }
        
        success, response = self.run_test(
            "Create Team",
            "POST",
            "teams",
            200,
            data=team_data
        )
        
        if success and 'id' in response:
            self.team_id = response['id']
            return True
        return False

    def test_get_teams(self):
        """Test getting all teams"""
        success, response = self.run_test(
            "Get All Teams",
            "GET",
            "teams",
            200
        )
        return success

    def test_search_teams(self):
        """Test searching teams"""
        success, response = self.run_test(
            "Search Teams by Name",
            "GET",
            "teams",
            200,
            data={"search": "Test"}
        )
        return success

    def test_filter_teams_by_skill(self):
        """Test filtering teams by skill"""
        success, response = self.run_test(
            "Filter Teams by Skill",
            "GET",
            "teams",
            200,
            data={"skill": "React"}
        )
        return success

    def test_get_team_by_id(self):
        """Test getting a specific team"""
        if not hasattr(self, 'team_id'):
            self.log_test("Get Team by ID", False, "No team created to test")
            return False
            
        success, response = self.run_test(
            "Get Team by ID",
            "GET",
            f"teams/{self.team_id}",
            200
        )
        return success

    def test_update_team(self):
        """Test updating team (creator only)"""
        if not hasattr(self, 'team_id'):
            self.log_test("Update Team", False, "No team created to test")
            return False
            
        update_data = {
            "name": "Updated Test Team",
            "description": "Updated description for testing",
            "max_members": 5
        }
        
        success, response = self.run_test(
            "Update Team",
            "PUT",
            f"teams/{self.team_id}",
            200,
            data=update_data
        )
        return success

    def test_join_team_as_different_user(self):
        """Test joining team as a different user"""
        # Create another user first
        timestamp = datetime.now().strftime('%H%M%S')
        user_data = {
            "email": f"testuser2_{timestamp}@example.com",
            "password": "TestPass123!",
            "name": f"Test User 2 {timestamp}",
            "skills": ["JavaScript", "CSS"],
            "bio": "Second test user",
            "experience_level": "Beginner"
        }
        
        success, response = self.run_test(
            "Register Second User",
            "POST",
            "auth/register",
            200,
            data=user_data
        )
        
        if not success:
            return False
            
        # Store original token
        original_token = self.token
        self.token = response['access_token']
        
        # Try to join the team
        if hasattr(self, 'team_id'):
            success, response = self.run_test(
                "Join Team as Different User",
                "POST",
                f"teams/{self.team_id}/join",
                200
            )
        else:
            success = False
            self.log_test("Join Team as Different User", False, "No team to join")
        
        # Restore original token
        self.token = original_token
        return success

    def test_leave_team(self):
        """Test leaving a team (non-creator)"""
        if not hasattr(self, 'team_id'):
            self.log_test("Leave Team", False, "No team to test leaving")
            return False
            
        # This should fail since creator cannot leave
        success, response = self.run_test(
            "Leave Team (Creator - Should Fail)",
            "POST",
            f"teams/{self.team_id}/leave",
            400  # Expecting failure
        )
        return success

    def test_delete_team(self):
        """Test deleting a team (creator only)"""
        if not hasattr(self, 'team_id'):
            self.log_test("Delete Team", False, "No team created to delete")
            return False
            
        success, response = self.run_test(
            "Delete Team",
            "DELETE",
            f"teams/{self.team_id}",
            200
        )
        return success

    def test_invalid_login(self):
        """Test login with invalid credentials"""
        invalid_data = {
            "email": "nonexistent@example.com",
            "password": "wrongpassword"
        }
        
        success, response = self.run_test(
            "Invalid Login (Should Fail)",
            "POST",
            "auth/login",
            401  # Expecting failure
        )
        return success

    def test_unauthorized_access(self):
        """Test accessing protected endpoint without token"""
        original_token = self.token
        self.token = None
        
        success, response = self.run_test(
            "Unauthorized Access (Should Fail)",
            "GET",
            "users/me",
            401  # Expecting failure
        )
        
        self.token = original_token
        return success

    def run_all_tests(self):
        """Run all tests in sequence"""
        print("🚀 Starting TeamFlow API Tests")
        print("=" * 50)
        
        # Authentication tests
        print("\n📝 Authentication Tests")
        self.test_user_registration()
        self.test_user_login()
        self.test_invalid_login()
        self.test_unauthorized_access()
        
        # User profile tests
        print("\n👤 User Profile Tests")
        self.test_get_user_profile()
        self.test_update_user_profile()
        
        # Team management tests
        print("\n🏆 Team Management Tests")
        self.test_create_team()
        self.test_get_teams()
        self.test_search_teams()
        self.test_filter_teams_by_skill()
        self.test_get_team_by_id()
        self.test_update_team()
        
        # Team membership tests
        print("\n👥 Team Membership Tests")
        self.test_join_team_as_different_user()
        self.test_leave_team()
        self.test_delete_team()
        
        # Print summary
        print("\n" + "=" * 50)
        print(f"📊 Test Summary: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return 0
        else:
            print("⚠️  Some tests failed. Check the details above.")
            return 1

def main():
    tester = TeamFlowAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())