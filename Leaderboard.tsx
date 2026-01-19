
import React from 'react';
import { Team } from '../types';

interface LeaderboardProps {
  teams: Team[];
  clueCount: number;
}

export const Leaderboard: React.FC<LeaderboardProps> = ({ teams, clueCount }) => {
  const sortedTeams = [...teams].sort((a, b) => {
    if (b.currentClueIndex !== a.currentClueIndex) return b.currentClueIndex - a.currentClueIndex;
    return a.startTime - b.startTime;
  });

  const formatTime = (ms: number) => {
    const totalSecs = Math.floor(ms / 1000);
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="bg-slate-50 border-b border-slate-200 px-6 py-4">
        <h3 className="text-lg font-semibold text-slate-800 flex items-center">
          <span className="mr-2">🏆</span> Live Leaderboard
        </h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50/50 text-slate-500 text-xs uppercase font-bold">
              <th className="px-6 py-3">Rank</th>
              <th className="px-6 py-3">Team Name</th>
              <th className="px-6 py-3">Clues</th>
              <th className="px-6 py-3">Progress</th>
              <th className="px-6 py-3">Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sortedTeams.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-10 text-center text-slate-400 italic">
                  No teams registered yet...
                </td>
              </tr>
            ) : (
              sortedTeams.map((team, idx) => {
                const progress = (team.currentClueIndex / clueCount) * 100;
                return (
                  <tr key={team.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <span className={`
                        inline-flex items-center justify-center w-8 h-8 rounded-full font-bold
                        ${idx === 0 ? 'bg-[#FCCE0D] text-slate-900' : 
                          idx === 1 ? 'bg-slate-200 text-slate-700' : 
                          idx === 2 ? 'bg-orange-100 text-orange-700' : 'text-slate-500'}
                      `}>
                        {idx + 1}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-800">{team.name}</div>
                      <div className="text-xs text-slate-400 truncate max-w-[150px]">
                        {team.members.join(', ')}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600 font-medium">
                      {team.currentClueIndex} / {clueCount}
                    </td>
                    <td className="px-6 py-4">
                      <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-[#00629B] transition-all duration-500" 
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-500 text-sm">
                      {formatTime(Date.now() - team.startTime)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
