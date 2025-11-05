import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { API, AuthContext } from '@/App';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Users, Search, Plus, Filter, LogOut, UserCircle, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import CreateTeamModal from '@/components/CreateTeamModal';
import HostHackathonModal from '@/components/HostHackathonModal';
import TeamCard from '@/components/TeamCard';
import HackathonCard from '@/components/HackathonCard';

const Dashboard = () => {
  const { user, token, logout } = useContext(AuthContext);
  const [teams, setTeams] = useState([]);
  const [hackathons, setHackathons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showHostModal, setShowHostModal] = useState(false);
  const navigate = useNavigate();

  const fetchData = async () => {
    try {
      const params = {};
      if (searchTerm) params.search = searchTerm;
      if (skillFilter) params.skill = skillFilter;

      const [teamsRes, hackathonsRes] = await Promise.all([
        axios.get(`${API}/teams`, {
          headers: { Authorization: `Bearer ${token}` },
          params
        }),
        axios.get(`${API}/hackathons`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      setTeams(teamsRes.data);
      setHackathons(hackathonsRes.data);
    } catch (error) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [searchTerm, skillFilter]);

  const handleJoinTeam = async (teamId) => {
    try {
      await axios.post(`${API}/teams/${teamId}/join`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Joined team successfully!');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to join team');
    }
  };

  const handleLeaveTeam = async (teamId) => {
    try {
      await axios.post(`${API}/teams/${teamId}/leave`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Left team successfully');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to leave team');
    }
  };

  const handleDeleteTeam = async (teamId) => {
    try {
      await axios.delete(`${API}/teams/${teamId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Team deleted successfully');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to delete team');
    }
  };

  const handleJoinHackathon = async (hackathonId, domainName) => {
    try {
      await axios.post(`${API}/hackathons/${hackathonId}/join`, 
        { domain_name: domainName },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Joined hackathon successfully!');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to join hackathon');
    }
  };

  const handleDeleteHackathon = async (hackathonId) => {
    try {
      await axios.delete(`${API}/hackathons/${hackathonId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Hackathon deleted successfully');
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to delete hackathon');
    }
  };

  const userTeams = teams.filter(team => 
    team.current_members.some(member => member.user_id === user?.id)
  );

  const availableTeams = teams.filter(team => 
    !team.current_members.some(member => member.user_id === user?.id)
  );

  return (
    <div className="min-h-screen bg-[#0a0a0b]">
      {/* Header */}
      <header className="border-b border-gray-800 bg-[#0f0f10]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/10 rounded-xl">
                <Users className="w-6 h-6 text-blue-500" />
              </div>
              <h1 className="text-2xl font-bold" style={{fontFamily: 'Space Grotesk'}} data-testid="app-title">
                CodeCrew
              </h1>
            </div>
            
            <div className="flex items-center gap-3">
              <Button
                onClick={() => navigate('/profile')}
                data-testid="profile-btn"
                variant="ghost"
                className="text-gray-300 hover:text-white hover:bg-gray-800"
              >
                <UserCircle className="w-5 h-5 mr-2" />
                Profile
              </Button>
              <Button
                onClick={logout}
                data-testid="logout-btn"
                variant="ghost"
                className="text-gray-300 hover:text-white hover:bg-gray-800"
              >
                <LogOut className="w-5 h-5 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="mb-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <h2 className="text-4xl sm:text-5xl font-bold mb-3" style={{fontFamily: 'Space Grotesk'}} data-testid="dashboard-title">
                Team Dashboard
              </h2>
              <p className="text-base text-gray-400">
                {teams.length} team{teams.length !== 1 ? 's' : ''} • {hackathons.length} hackathon{hackathons.length !== 1 ? 's' : ''}
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={() => setShowHostModal(true)}
                data-testid="host-hackathon-btn"
                className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-2 rounded-lg font-medium text-sm"
              >
                <Zap className="w-4 h-4 mr-2" />
                Host Hackathon
              </Button>
              <Button
                onClick={() => setShowCreateModal(true)}
                data-testid="create-team-btn"
                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg font-medium text-sm"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Team
              </Button>
            </div>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="glass-card p-5 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
              <Input
                data-testid="search-input"
                placeholder="Filter teams..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-[#141416] border-gray-800 text-white focus:border-blue-500"
              />
            </div>
            <div className="flex gap-3">
              <div className="relative flex-1 md:w-48">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                <Input
                  data-testid="skill-filter-input"
                  placeholder="Filter by skill"
                  value={skillFilter}
                  onChange={(e) => setSkillFilter(e.target.value)}
                  className="pl-10 bg-[#141416] border-gray-800 text-white focus:border-blue-500"
                />
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : (
          <div className="space-y-10">
            {/* Hackathons Section */}
            {hackathons.length > 0 && (
              <section>
                <h3 className="text-2xl font-bold mb-5" style={{fontFamily: 'Space Grotesk'}}>
                  Hackathons
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {hackathons.map(hackathon => (
                    <HackathonCard
                      key={hackathon.id}
                      hackathon={hackathon}
                      currentUserId={user?.id}
                      onDelete={handleDeleteHackathon}
                      onJoin={handleJoinHackathon}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* My Teams */}
            {userTeams.length > 0 && (
              <section>
                <h3 className="text-2xl font-bold mb-5" style={{fontFamily: 'Space Grotesk'}}>
                  My Teams
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {userTeams.map(team => (
                    <TeamCard
                      key={team.id}
                      team={team}
                      currentUserId={user?.id}
                      onJoin={handleJoinTeam}
                      onLeave={handleLeaveTeam}
                      onDelete={handleDeleteTeam}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Available Teams */}
            <section>
              <h3 className="text-2xl font-bold mb-5" style={{fontFamily: 'Space Grotesk'}}>
                {availableTeams.length === 0 && userTeams.length === 0 && hackathons.length === 0 ? 'Get Started' : 'Available Teams'}
              </h3>
              {availableTeams.length === 0 ? (
                <div className="glass-card p-12 text-center">
                  <Users className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <p className="text-xl font-medium text-gray-400 mb-2">
                    {userTeams.length > 0 ? 'No more teams available' : 'No Teams Found'}
                  </p>
                  <p className="text-gray-500 mb-6">
                    {userTeams.length > 0 
                      ? 'Check back later for new teams'
                      : 'Get started by creating a team or hosting a hackathon'}
                  </p>
                  <div className="flex gap-3 justify-center">
                    <Button
                      onClick={() => setShowHostModal(true)}
                      data-testid="host-first-hackathon-btn"
                      className="bg-purple-600 hover:bg-purple-700 text-white"
                    >
                      Host Hackathon
                    </Button>
                    <Button
                      onClick={() => setShowCreateModal(true)}
                      data-testid="create-first-team-btn"
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      Create Team
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {availableTeams.map(team => (
                    <TeamCard
                      key={team.id}
                      team={team}
                      currentUserId={user?.id}
                      onJoin={handleJoinTeam}
                      onLeave={handleLeaveTeam}
                      onDelete={handleDeleteTeam}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      {/* Modals */}
      {showCreateModal && (
        <CreateTeamModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setShowCreateModal(false);
            fetchData();
          }}
        />
      )}

      {showHostModal && (
        <HostHackathonModal
          onClose={() => setShowHostModal(false)}
          onSuccess={() => {
            setShowHostModal(false);
            fetchData();
          }}
        />
      )}
    </div>
  );
};

export default Dashboard;
