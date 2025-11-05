import { Button } from '@/components/ui/button';
import { Users, Calendar, Trash2 } from 'lucide-react';

const TeamCard = ({ team, currentUserId, onJoin, onLeave, onDelete }) => {
  const isMember = team.current_members.some(m => m.user_id === currentUserId);
  const isCreator = team.creator_id === currentUserId;
  const isFull = team.current_members.length >= team.max_members;

  return (
    <div className="glass-card team-card p-6" data-testid={`team-card-${team.id}`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h4 className="text-xl font-bold mb-1" style={{fontFamily: 'Space Grotesk'}} data-testid="team-name">
            {team.name}
          </h4>
          <p className="text-sm text-gray-400 flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            {team.hackathon_name}
          </p>
        </div>
        {isCreator && (
          <button
            onClick={() => onDelete(team.id)}
            data-testid="delete-team-btn"
            className="p-2 hover:bg-red-500/10 rounded-lg transition-colors text-red-500"
            title="Delete team"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      <p className="text-gray-300 text-sm mb-4 line-clamp-2" data-testid="team-description">
        {team.description}
      </p>

      <div className="mb-4">
        <p className="text-xs text-gray-500 mb-2">Skills Needed:</p>
        <div className="flex flex-wrap gap-2">
          {team.skills_needed.map((skill, idx) => (
            <span key={idx} className="skill-badge" data-testid="team-skill">
              {skill}
            </span>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-gray-800">
        <div className="flex items-center gap-2 text-gray-400">
          <Users className="w-4 h-4" />
          <span className="text-sm" data-testid="team-member-count">
            {team.current_members.length}/{team.max_members} Members
          </span>
        </div>

        {isMember ? (
          isCreator ? (
            <span className="text-sm px-3 py-1.5 bg-blue-500/10 text-blue-500 rounded-lg font-medium" data-testid="creator-badge">
              Creator
            </span>
          ) : (
            <Button
              onClick={() => onLeave(team.id)}
              data-testid="leave-team-btn"
              variant="outline"
              size="sm"
              className="border-red-700 text-red-500 hover:bg-red-500/10"
            >
              Leave
            </Button>
          )
        ) : (
          <Button
            onClick={() => onJoin(team.id)}
            data-testid="join-team-btn"
            disabled={isFull}
            size="sm"
            className="bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isFull ? 'Full' : 'Join Team'}
          </Button>
        )}
      </div>
    </div>
  );
};

export default TeamCard;
