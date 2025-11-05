import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { X } from 'lucide-react';

const JoinDomainModal = ({ hackathon, onClose, onSuccess }) => {
  const [selectedDomain, setSelectedDomain] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedDomain) {
      onSuccess(selectedDomain);
    }
  };

  const availableDomains = hackathon.domains.filter(d => 
    d.current_members.length < d.max_members
  );

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50" data-testid="join-domain-modal">
      <div className="glass-card p-8 max-w-md w-full">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold" style={{fontFamily: 'Space Grotesk'}}>
            Select Domain
          </h3>
          <button
            onClick={onClose}
            data-testid="close-join-modal-btn"
            className="p-2 hover:bg-gray-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-gray-400 text-sm mb-4">
          Choose which domain you'd like to join for <strong>{hackathon.name}</strong>
        </p>

        {availableDomains.length === 0 ? (
          <p className="text-center text-gray-500 py-8">All domains are full</p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              {availableDomains.map((domain, idx) => (
                <label
                  key={idx}
                  data-testid={`domain-option-${idx}`}
                  className={`flex items-center justify-between p-4 border rounded-lg cursor-pointer transition-colors ${
                    selectedDomain === domain.name
                      ? 'border-blue-500 bg-blue-500/10'
                      : 'border-gray-700 hover:border-gray-600'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="domain"
                      value={domain.name}
                      checked={selectedDomain === domain.name}
                      onChange={(e) => setSelectedDomain(e.target.value)}
                      className="w-4 h-4 text-blue-600"
                    />
                    <div>
                      <p className="font-medium">{domain.name}</p>
                      <p className="text-xs text-gray-500">
                        {domain.current_members.length}/{domain.max_members} members
                      </p>
                    </div>
                  </div>
                </label>
              ))}
            </div>

            <div className="flex gap-4 pt-4">
              <Button
                type="submit"
                data-testid="confirm-join-btn"
                disabled={!selectedDomain}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Join Domain
              </Button>
              <Button
                type="button"
                onClick={onClose}
                data-testid="cancel-join-btn"
                variant="outline"
                className="flex-1 border-gray-700 text-gray-300 hover:bg-gray-800"
              >
                Cancel
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default JoinDomainModal;
