import { useState, useContext } from 'react';
import axios from 'axios';
import { API, AuthContext } from '@/App';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { X, Plus, Trash2 } from 'lucide-react';

const HostHackathonModal = ({ onClose, onSuccess }) => {
  const { token } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [hackathonName, setHackathonName] = useState('');
  const [domains, setDomains] = useState([{ name: '', max_members: 5 }]);

  const addDomain = () => {
    setDomains([...domains, { name: '', max_members: 5 }]);
  };

  const removeDomain = (index) => {
    if (domains.length > 1) {
      setDomains(domains.filter((_, i) => i !== index));
    }
  };

  const updateDomain = (index, field, value) => {
    const newDomains = [...domains];
    newDomains[index][field] = field === 'max_members' ? parseInt(value) : value;
    setDomains(newDomains);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!hackathonName.trim()) {
      toast.error('Please enter hackathon name');
      return;
    }
    
    if (domains.some(d => !d.name.trim())) {
      toast.error('Please fill all domain names');
      return;
    }
    
    setLoading(true);

    try {
      const payload = {
        name: hackathonName,
        domains: domains
      };

      await axios.post(`${API}/hackathons`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      toast.success('Hackathon created successfully!');
      onSuccess();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create hackathon');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50" data-testid="host-hackathon-modal">
      <div className="glass-card p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold" style={{fontFamily: 'Space Grotesk'}}>
            Host a Hackathon
          </h3>
          <button
            onClick={onClose}
            data-testid="close-host-modal-btn"
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Label htmlFor="hackathon-name" className="text-sm font-medium text-gray-300">Hackathon Name</Label>
            <Input
              id="hackathon-name"
              data-testid="hackathon-name-input"
              type="text"
              required
              value={hackathonName}
              onChange={(e) => setHackathonName(e.target.value)}
              className="mt-1.5 bg-[#141416] border-gray-800 text-white focus:border-blue-500"
              placeholder="TechCrunch Disrupt 2025"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <Label className="text-sm font-medium text-gray-300">Domains</Label>
              <Button
                type="button"
                onClick={addDomain}
                data-testid="add-domain-btn"
                size="sm"
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add Domain
              </Button>
            </div>

            <div className="space-y-4">
              {domains.map((domain, index) => (
                <div key={index} className="glass-card p-4" data-testid={`domain-item-${index}`}>
                  <div className="flex items-start gap-3">
                    <div className="flex-1 space-y-3">
                      <div>
                        <Label htmlFor={`domain-name-${index}`} className="text-xs text-gray-400">Domain Name</Label>
                        <Input
                          id={`domain-name-${index}`}
                          data-testid={`domain-name-input-${index}`}
                          type="text"
                          required
                          value={domain.name}
                          onChange={(e) => updateDomain(index, 'name', e.target.value)}
                          className="mt-1 bg-[#0f0f10] border-gray-700 text-white focus:border-blue-500"
                          placeholder="e.g., Frontend, Backend, Design"
                        />
                      </div>
                      <div>
                        <Label htmlFor={`domain-members-${index}`} className="text-xs text-gray-400">Max Members</Label>
                        <Input
                          id={`domain-members-${index}`}
                          data-testid={`domain-members-input-${index}`}
                          type="number"
                          required
                          min={1}
                          max={50}
                          value={domain.max_members}
                          onChange={(e) => updateDomain(index, 'max_members', e.target.value)}
                          className="mt-1 bg-[#0f0f10] border-gray-700 text-white focus:border-blue-500"
                        />
                      </div>
                    </div>
                    {domains.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeDomain(index)}
                        data-testid={`remove-domain-btn-${index}`}
                        className="p-2 hover:bg-red-500/10 rounded-lg transition-colors text-red-500 mt-6"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <Button
              type="submit"
              data-testid="create-hackathon-submit-btn"
              disabled={loading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg"
            >
              {loading ? 'Creating...' : 'Create Hackathon'}
            </Button>
            <Button
              type="button"
              onClick={onClose}
              data-testid="cancel-host-btn"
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

export default HostHackathonModal;
