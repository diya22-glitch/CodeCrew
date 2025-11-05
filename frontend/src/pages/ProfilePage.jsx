import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API, AuthContext } from '@/App';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { ArrowLeft, Save, Users } from 'lucide-react';

const ProfilePage = () => {
  const { user, token, setUser } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: user?.name || '',
    skills: user?.skills?.join(', ') || '',
    bio: user?.bio || '',
    experience_level: user?.experience_level || 'Beginner'
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        name: formData.name,
        skills: formData.skills.split(',').map(s => s.trim()).filter(s => s),
        bio: formData.bio,
        experience_level: formData.experience_level
      };

      const response = await axios.put(`${API}/users/me`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setUser(response.data);
      toast.success('Profile updated successfully!');
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0b]">
      {/* Header */}
      <header className="border-b border-gray-800 bg-[#0f0f10]/80 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <Button
              onClick={() => navigate('/')}
              data-testid="back-btn"
              variant="ghost"
              className="text-gray-300 hover:text-white hover:bg-gray-800"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back
            </Button>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/10 rounded-xl">
                <Users className="w-6 h-6 text-blue-500" />
              </div>
              <h1 className="text-2xl font-bold" style={{fontFamily: 'Space Grotesk'}}>
                CodeCrew
              </h1>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h2 className="text-4xl font-bold mb-2" style={{fontFamily: 'Space Grotesk'}} data-testid="profile-title">
            Edit Profile
          </h2>
          <p className="text-gray-400">Update your information and skills</p>
        </div>

        <div className="glass-card p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="email" className="text-sm font-medium text-gray-300">Email</Label>
              <Input
                id="email"
                type="email"
                value={user?.email}
                disabled
                className="mt-1.5 bg-[#0f0f10] border-gray-800 text-gray-500 cursor-not-allowed"
              />
              <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
            </div>

            <div>
              <Label htmlFor="name" className="text-sm font-medium text-gray-300">Full Name</Label>
              <Input
                id="name"
                data-testid="profile-name-input"
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="mt-1.5 bg-[#141416] border-gray-800 text-white focus:border-blue-500"
              />
            </div>

            <div>
              <Label htmlFor="skills" className="text-sm font-medium text-gray-300">Skills (comma-separated)</Label>
              <Input
                id="skills"
                data-testid="profile-skills-input"
                type="text"
                value={formData.skills}
                onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                className="mt-1.5 bg-[#141416] border-gray-800 text-white focus:border-blue-500"
                placeholder="React, Python, Design"
              />
            </div>

            <div>
              <Label htmlFor="bio" className="text-sm font-medium text-gray-300">Bio</Label>
              <textarea
                id="bio"
                data-testid="profile-bio-input"
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                className="mt-1.5 w-full px-3 py-2 bg-[#141416] border border-gray-800 rounded-md text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                placeholder="Tell us about yourself..."
                rows={4}
              />
            </div>

            <div>
              <Label htmlFor="experience" className="text-sm font-medium text-gray-300">Experience Level</Label>
              <select
                id="experience"
                data-testid="profile-experience-select"
                value={formData.experience_level}
                onChange={(e) => setFormData({ ...formData, experience_level: e.target.value })}
                className="mt-1.5 w-full px-3 py-2 bg-[#141416] border border-gray-800 rounded-md text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Expert">Expert</option>
              </select>
            </div>

            <div className="flex gap-4 pt-4">
              <Button
                type="submit"
                data-testid="save-profile-btn"
                disabled={loading}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg"
              >
                <Save className="w-5 h-5 mr-2" />
                {loading ? 'Saving...' : 'Save Changes'}
              </Button>
              <Button
                type="button"
                data-testid="cancel-btn"
                onClick={() => navigate('/')}
                variant="outline"
                className="flex-1 border-gray-700 text-gray-300 hover:bg-gray-800"
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default ProfilePage;
