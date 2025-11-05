import { useState, useContext } from 'react';
import axios from 'axios';
import { API, AuthContext } from '@/App';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { X } from 'lucide-react';

const CreateTeamModal = ({ onClose, onSuccess }) => {
  const { token } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    hackathon_name: '',
    skills_needed: '',
    max_members: 5
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        ...formData,
        skills_needed: formData.skills_needed.split(',').map(s => s.trim()).filter(s => s)
      };

      await axios.post(`${API}/teams`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      toast.success('Team created successfully!');
      onSuccess();
    } catch (error) {
      toast.error('Failed to create team');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50" data-testid="create-team-modal">
      <div className="glass-card p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold" style={{fontFamily: 'Space Grotesk'}}>
            Create New Team
          </h3>
          <button
            onClick={onClose}
            data-testid="close-modal-btn"
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <Label htmlFor="team-name" className="text-sm font-medium text-gray-300">Team Name</Label>
            <Input
              id="team-name"
              data-testid="team-name-input"
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="mt-1.5 bg-[#141416] border-gray-800 text-white focus:border-blue-500"
              placeholder="Frontend Avengers"
            />
          </div>

          <div>
            <Label htmlFor="description" className="text-sm font-medium text-gray-300">Description</Label>
            <textarea
              id="description"
              data-testid="team-description-input"
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="mt-1.5 w-full px-3 py-2 bg-[#141416] border border-gray-800 rounded-md text-white focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              placeholder="Tell others about your team and what you're building..."
              rows={3}
            />
          </div>

          <div>
            <Label htmlFor="hackathon" className="text-sm font-medium text-gray-300">Hackathon Name</Label>
            <Input
              id="hackathon"
              data-testid="hackathon-input"
              type="text"
              required
              value={formData.hackathon_name}
              onChange={(e) => setFormData({ ...formData, hackathon_name: e.target.value })}
              className="mt-1.5 bg-[#141416] border-gray-800 text-white focus:border-blue-500"
              placeholder="TechCrunch Disrupt 2025"
            />
          </div>

          <div>
            <Label htmlFor="skills" className="text-sm font-medium text-gray-300">Skills Needed (comma-separated)</Label>
            <Input
              id="skills"
              data-testid="team-skills-input"
              type="text"
              required
              value={formData.skills_needed}
              onChange={(e) => setFormData({ ...formData, skills_needed: e.target.value })}
              className="mt-1.5 bg-[#141416] border-gray-800 text-white focus:border-blue-500"
              placeholder="React, TypeScript, Figma"
            />
          </div>

          <div>
            <Label htmlFor="max-members" className="text-sm font-medium text-gray-300">Max Members</Label>
            <Input
              id="max-members"
              data-testid="max-members-input"
              type="number"
              required
              min={2}
              max={10}
              value={formData.max_members}
              onChange={(e) => setFormData({ ...formData, max_members: parseInt(e.target.value) })}
              className="mt-1.5 bg-[#141416] border-gray-800 text-white focus:border-blue-500"
            />
          </div>

          <div className="flex gap-4 pt-4">
            <Button
              type="submit"
              data-testid="create-team-submit-btn"
              disabled={loading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg"
            >
              {loading ? 'Creating...' : 'Create Team'}
            </Button>
            <Button
              type="button"
              onClick={onClose}
              data-testid="cancel-create-btn"
              variant="outline"
              className="flex-1 border-gray-700 text-gray-300 hover:bg-gray-800"
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTeamModal;
