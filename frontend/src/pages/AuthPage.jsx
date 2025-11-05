import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API, AuthContext } from '@/App';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Users, Zap } from 'lucide-react';

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    skills: '',
    bio: '',
    experience_level: 'Beginner'
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register';
      const payload = isLogin
        ? { email: formData.email, password: formData.password }
        : {
            email: formData.email,
            password: formData.password,
            name: formData.name,
            skills: formData.skills.split(',').map(s => s.trim()).filter(s => s),
            bio: formData.bio,
            experience_level: formData.experience_level
          };

      const response = await axios.post(`${API}${endpoint}`, payload);
      login(response.data.access_token, response.data.user);
      toast.success(isLogin ? 'Welcome back!' : 'Account created successfully!');
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0b] flex items-center justify-center p-4">
      <div className="w-full max-w-6xl grid lg:grid-cols-2 gap-8 items-center">
        {/* Left Side - Hero */}
        <div className="hidden lg:block space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-500/10 rounded-2xl">
              <Users className="w-8 h-8 text-blue-500" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
              TeamFlow
            </h1>
          </div>
          <h2 className="text-5xl font-bold leading-tight" style={{fontFamily: 'Space Grotesk'}}>
            Find Your Perfect
            <span className="block text-blue-500">Hackathon Team</span>
          </h2>
          <p className="text-lg text-gray-400">
            Connect with talented developers, designers, and innovators.
            Join existing teams or create your own dream squad.
          </p>
          <div className="flex gap-4 pt-4">
            <div className="glass-card p-4 flex-1">
              <Zap className="w-6 h-6 text-blue-500 mb-2" />
              <p className="text-sm font-medium">Quick Match</p>
              <p className="text-xs text-gray-500">Find teams by skills</p>
            </div>
            <div className="glass-card p-4 flex-1">
              <Users className="w-6 h-6 text-blue-500 mb-2" />
              <p className="text-sm font-medium">Build Teams</p>
              <p className="text-xs text-gray-500">Create & manage</p>
            </div>
          </div>
        </div>

        {/* Right Side - Auth Form */}
        <div className="glass-card p-8 lg:p-10" data-testid="auth-container">
          <div className="mb-8">
            <h3 className="text-3xl font-bold mb-2" style={{fontFamily: 'Space Grotesk'}}>
              {isLogin ? 'Welcome Back' : 'Join TeamFlow'}
            </h3>
            <p className="text-gray-400">
              {isLogin ? 'Sign in to your account' : 'Create your account'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {!isLogin && (
              <div>
                <Label htmlFor="name" className="text-sm font-medium text-gray-300">Full Name</Label>
                <Input
                  id="name"
                  data-testid="name-input"
                  type="text"
                  required={!isLogin}
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="mt-1.5 bg-[#141416] border-gray-800 text-white focus:border-blue-500"
                  placeholder="John Doe"
                />
              </div>
            )}

            <div>
              <Label htmlFor="email" className="text-sm font-medium text-gray-300">Email</Label>
              <Input
                id="email"
                data-testid="email-input"
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="mt-1.5 bg-[#141416] border-gray-800 text-white focus:border-blue-500"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <Label htmlFor="password" className="text-sm font-medium text-gray-300">Password</Label>
              <Input
                id="password"
                data-testid="password-input"
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="mt-1.5 bg-[#141416] border-gray-800 text-white focus:border-blue-500"
                placeholder="••••••••"
              />
            </div>

            {!isLogin && (
              <>
                <div>
                  <Label htmlFor="skills" className="text-sm font-medium text-gray-300">Skills (comma-separated)</Label>
                  <Input
                    id="skills"
                    data-testid="skills-input"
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
                    data-testid="bio-input"
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    className="mt-1.5 w-full px-3 py-2 bg-[#141416] border border-gray-800 rounded-md text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    placeholder="Tell us about yourself..."
                    rows={3}
                  />
                </div>

                <div>
                  <Label htmlFor="experience" className="text-sm font-medium text-gray-300">Experience Level</Label>
                  <select
                    id="experience"
                    data-testid="experience-select"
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
              </>
            )}

            <Button
              type="submit"
              data-testid="submit-btn"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg"
            >
              {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <button
              type="button"
              data-testid="toggle-auth-btn"
              onClick={() => setIsLogin(!isLogin)}
              className="text-blue-500 hover:text-blue-400 text-sm font-medium"
            >
              {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
