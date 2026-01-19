
import React, { useState, useEffect } from 'react';
import { UserRole, AppState, Team, Submission, SubmissionStatus, Clue } from './types';
// Fixed: Added quotes and relative path for the services/storage import
import { loadState, saveState } from './services/storage';
import { Layout } from './components/Layout';
import { Leaderboard } from './components/Leaderboard';
import { AdminDashboard } from './components/AdminDashboard';
import { PlayerDashboard } from './components/PlayerDashboard';
import { ADMIN_PASSWORD } from './constants';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(loadState());
  const [userRole, setUserRole] = useState<UserRole>(UserRole.GUEST);
  const [currentTeamId, setCurrentTeamId] = useState<string | null>(null);
  
  // Login states
  const [loginTeamId, setLoginTeamId] = useState('');
  const [adminPass, setAdminPass] = useState('');
  
  // Registration states
  const [regTeamName, setRegTeamName] = useState('');
  const [regMembers, setRegMembers] = useState(['', '', '']); // Start with 3, allow up to 10
  const [isRegistering, setIsRegistering] = useState(false);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const handleAdminLogin = () => {
    if (adminPass === ADMIN_PASSWORD) {
      setUserRole(UserRole.ADMIN);
      setAdminPass('');
    } else {
      alert("Invalid Admin Password");
    }
  };

  const handleTeamLogin = () => {
    const team = state.teams.find(t => t.id === loginTeamId.trim() || t.name === loginTeamId.trim());
    if (team) {
      setUserRole(UserRole.PLAYER);
      setCurrentTeamId(team.id);
      setLoginTeamId('');
    } else {
      alert("Team ID not found. Please register first!");
    }
  };

  const handleRegister = () => {
    if (!regTeamName) return;
    const newTeam: Team = {
      id: Math.random().toString(36).substr(2, 6).toUpperCase(),
      name: regTeamName,
      members: regMembers.filter(m => m.trim() !== ''),
      currentClueIndex: 0,
      startTime: Date.now()
    };
    setState(prev => ({ ...prev, teams: [...prev.teams, newTeam] }));
    setCurrentTeamId(newTeam.id);
    setUserRole(UserRole.PLAYER);
    setIsRegistering(false);
    alert(`Success! Your Team ID is: ${newTeam.id}. Save this to login later.`);
  };

  const handleUploadProof = (imageUrl: string) => {
    if (!currentTeamId) return;
    const currentTeam = state.teams.find(t => t.id === currentTeamId);
    if (!currentTeam) return;

    const currentClue = state.clues[currentTeam.currentClueIndex];
    if (!currentClue) return;

    const newSub: Submission = {
      id: Math.random().toString(36).substr(2, 9),
      teamId: currentTeamId,
      clueId: currentClue.id,
      imageUrl,
      timestamp: Date.now(),
      status: SubmissionStatus.PENDING
    };

    setState(prev => ({
      ...prev,
      submissions: [...prev.submissions.filter(s => s.teamId !== currentTeamId || s.clueId !== currentClue.id), newSub]
    }));
  };

  const logout = () => {
    setUserRole(UserRole.GUEST);
    setCurrentTeamId(null);
  };

  const currentTeam = state.teams.find(t => t.id === currentTeamId);

  if (userRole === UserRole.GUEST) {
    return (
      <Layout showNav={false}>
        <div className="max-w-md mx-auto py-12">
          <div className="bg-white p-8 rounded-2xl shadow-xl border-b-8 border-[#00629B] space-y-8">
            <div className="text-center">
              <h2 className="text-3xl font-black text-slate-800">Welcome Huntress!</h2>
              <p className="text-slate-500 mt-2">Join the ultimate IEEE campus challenge.</p>
            </div>

            {isRegistering ? (
              <div className="space-y-4">
                <h3 className="font-bold text-lg">Team Registration</h3>
                <input 
                  type="text" 
                  placeholder="Team Name" 
                  className="w-full border p-3 rounded-lg"
                  value={regTeamName}
                  onChange={e => setRegTeamName(e.target.value)}
                />
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-400 uppercase">Team Members (Max 10)</p>
                  {regMembers.map((m, i) => (
                    <input 
                      key={i}
                      type="text" 
                      placeholder={`Member ${i+1}`}
                      className="w-full border p-2 rounded-lg text-sm"
                      value={m}
                      onChange={e => {
                        const newM = [...regMembers];
                        newM[i] = e.target.value;
                        setRegMembers(newM);
                      }}
                    />
                  ))}
                  {regMembers.length < 10 && (
                    <button 
                      onClick={() => setRegMembers([...regMembers, ''])}
                      className="text-xs text-[#00629B] font-bold hover:underline"
                    >
                      + Add Member
                    </button>
                  )}
                </div>
                <div className="pt-4 space-y-2">
                  <button 
                    onClick={handleRegister}
                    className="w-full bg-[#00629B] text-white py-3 rounded-xl font-bold hover:bg-[#005282] transition-colors"
                  >
                    Register Team
                  </button>
                  <button 
                    onClick={() => setIsRegistering(false)}
                    className="w-full text-slate-500 py-2 text-sm font-medium"
                  >
                    Back to Login
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Team Login */}
                <div className="space-y-3">
                  <label className="text-sm font-bold text-slate-700">Team Login</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="Enter Team ID or Name" 
                      className="flex-grow border border-slate-200 p-3 rounded-xl text-sm focus:ring-2 focus:ring-[#00629B] outline-none"
                      value={loginTeamId}
                      onChange={e => setLoginTeamId(e.target.value)}
                    />
                    <button 
                      onClick={handleTeamLogin}
                      className="bg-[#00629B] text-white px-6 rounded-xl font-bold hover:shadow-lg transition-all"
                    >
                      Go
                    </button>
                  </div>
                  <button 
                    onClick={() => setIsRegistering(true)}
                    className="w-full text-center text-sm font-medium text-[#00629B] hover:underline"
                  >
                    Don't have a team? Register here
                  </button>
                </div>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-100"></span></div>
                  <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-2 text-slate-300">Admin Only</span></div>
                </div>

                {/* Admin Login */}
                <div className="flex gap-2">
                  <input 
                    type="password" 
                    placeholder="Admin Password" 
                    className="flex-grow border border-slate-200 p-3 rounded-xl text-sm focus:ring-2 focus:ring-slate-400 outline-none"
                    value={adminPass}
                    onChange={e => setAdminPass(e.target.value)}
                  />
                  <button 
                    onClick={handleAdminLogin}
                    className="bg-slate-800 text-white px-6 rounded-xl font-bold"
                  >
                    Login
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="mt-8">
            <Leaderboard teams={state.teams} clueCount={state.clues.length} />
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout 
      onLogout={logout} 
      title={userRole === UserRole.ADMIN ? "Admin Command Center" : `Team: ${currentTeam?.name}`}
    >
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {userRole === UserRole.ADMIN ? (
            <AdminDashboard 
              state={state} 
              onUpdateClues={clues => setState(s => ({ ...s, clues }))}
              onUpdateSubmissions={submissions => setState(s => ({ ...s, submissions }))}
              onUpdateTeams={teams => setState(s => ({ ...s, teams }))}
            />
          ) : (
            currentTeam && (
              <PlayerDashboard 
                team={currentTeam} 
                state={state} 
                onUpload={handleUploadProof}
              />
            )
          )}
        </div>
        <div className="lg:col-span-1">
          <Leaderboard teams={state.teams} clueCount={state.clues.length} />
        </div>
      </div>
    </Layout>
  );
};

export default App;
