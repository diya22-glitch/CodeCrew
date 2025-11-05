import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Users, Calendar, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import JoinDomainModal from './JoinDomainModal';

const HackathonCard = ({ hackathon, currentUserId, onDelete, onJoin }) => {
  const [expanded, setExpanded] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const isCreator = hackathon.creator_id === currentUserId;
  
  // Check if user is in any domain
  const userDomains = hackathon.domains.filter(domain => 
    domain.current_members.some(m => m.user_id === currentUserId)
  );
  const isParticipant = userDomains.length > 0;

  const totalMembers = hackathon.domains.reduce((sum, d) => sum + d.current_members.length, 0);
  const totalCapacity = hackathon.domains.reduce((sum, d) => sum + d.max_members, 0);

  return (
    <>
      <div className="glass-card team-card p-6" data-testid={`hackathon-card-${hackathon.id}`}>
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h4 className="text-xl font-bold mb-1" style={{fontFamily: 'Space Grotesk'}} data-testid="hackathon-name">
              {hackathon.name}
            </h4>
            <p className="text-sm text-gray-400 flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              {hackathon.domains.length} domain{hackathon.domains.length !== 1 ? 's' : ''}
            </p>
          </div>
          {isCreator && (
            <button
              onClick={() => onDelete(hackathon.id)}
              data-testid="delete-hackathon-btn"
              className="p-2 hover:bg-red-500/10 rounded-lg transition-colors text-red-500"
              title="Delete hackathon"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="mb-4">
          <button
            onClick={() => setExpanded(!expanded)}
            data-testid="toggle-domains-btn"
            className="flex items-center gap-2 text-sm text-blue-500 hover:text-blue-400"
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            {expanded ? 'Hide' : 'View'} Domains
          </button>
          
          {expanded && (
            <div className="mt-3 space-y-2">
              {hackathon.domains.map((domain, idx) => {
                const isMemberOfDomain = domain.current_members.some(m => m.user_id === currentUserId);
                const isFull = domain.current_members.length >= domain.max_members;
                
                return (
                  <div key={idx} className="bg-[#0f0f10] p-3 rounded-lg" data-testid={`domain-${idx}`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-sm">{domain.name}</p>
                        <p className="text-xs text-gray-500">
                          {domain.current_members.length}/{domain.max_members} members
                        </p>
                      </div>
                      {isMemberOfDomain && (
                        <span className="text-xs px-2 py-1 bg-blue-500/10 text-blue-500 rounded" data-testid="joined-badge">
                          Joined
                        </span>
                      )}
                      {!isMemberOfDomain && isFull && (
                        <span className="text-xs px-2 py-1 bg-gray-500/10 text-gray-500 rounded">
                          Full
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-gray-800">
          <div className="flex items-center gap-2 text-gray-400">
            <Users className="w-4 h-4" />
            <span className="text-sm" data-testid="hackathon-member-count">
              {totalMembers}/{totalCapacity} Total Members
            </span>
          </div>

          {isCreator ? (
            <span className="text-sm px-3 py-1.5 bg-blue-500/10 text-blue-500 rounded-lg font-medium" data-testid="host-badge">
              Host
            </span>
          ) : isParticipant ? (
            <span className="text-sm px-3 py-1.5 bg-green-500/10 text-green-500 rounded-lg font-medium" data-testid="participant-badge">
              Participant
            </span>
          ) : (
            <Button
              onClick={() => setShowJoinModal(true)}
              data-testid="join-hackathon-btn"
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              Join Hackathon
            </Button>
          )}
        </div>
      </div>

      {showJoinModal && (
        <JoinDomainModal
          hackathon={hackathon}
          onClose={() => setShowJoinModal(false)}
          onSuccess={(domainName) => {
            setShowJoinModal(false);
            onJoin(hackathon.id, domainName);
          }}
        />
      )}
    </>
  );
};

export default HackathonCard;
