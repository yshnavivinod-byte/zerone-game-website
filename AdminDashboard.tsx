
import React, { useState } from 'react';
import { AppState, Clue, Submission, SubmissionStatus } from '../types';
import { generateClueSuggestion } from '../services/gemini';

interface AdminDashboardProps {
  state: AppState;
  onUpdateClues: (clues: Clue[]) => void;
  onUpdateSubmissions: (subs: Submission[]) => void;
  onUpdateTeams: (teams: AppState['teams']) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
  state, onUpdateClues, onUpdateSubmissions, onUpdateTeams 
}) => {
  const [activeTab, setActiveTab] = useState<'clues' | 'submissions'>('clues');
  const [newClue, setNewClue] = useState({ text: '', hint: '' });
  const [isGenerating, setIsGenerating] = useState(false);

  const handleAddClue = () => {
    if (!newClue.text || !newClue.hint) return;
    const clue: Clue = {
      id: Math.random().toString(36).substr(2, 9),
      text: newClue.text,
      locationHint: newClue.hint,
      order: state.clues.length + 1,
      isActive: true
    };
    onUpdateClues([...state.clues, clue]);
    setNewClue({ text: '', hint: '' });
  };

  const handleSuggestClue = async () => {
    setIsGenerating(true);
    const suggestion = await generateClueSuggestion("Engineering Campus Tech Fest");
    if (suggestion) {
      setNewClue({ text: suggestion.text, hint: suggestion.locationHint });
    }
    setIsGenerating(false);
  };

  const handleApprove = (submissionId: string) => {
    const sub = state.submissions.find(s => s.id === submissionId);
    if (!sub) return;

    // Update submission
    const newSubs = state.submissions.map(s => 
      s.id === submissionId ? { ...s, status: SubmissionStatus.APPROVED } : s
    );
    onUpdateSubmissions(newSubs);

    // Advance team
    const newTeams = state.teams.map(t => 
      t.id === sub.teamId ? { ...t, currentClueIndex: t.currentClueIndex + 1 } : t
    );
    onUpdateTeams(newTeams);
  };

  const handleReject = (submissionId: string) => {
    onUpdateSubmissions(state.submissions.map(s => 
      s.id === submissionId ? { ...s, status: SubmissionStatus.REJECTED } : s
    ));
  };

  return (
    <div className="space-y-6">
      <div className="flex space-x-1 bg-slate-100 p-1 rounded-lg w-fit">
        <button 
          onClick={() => setActiveTab('clues')}
          className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'clues' ? 'bg-white shadow-sm text-[#00629B]' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Manage Clues
        </button>
        <button 
          onClick={() => setActiveTab('submissions')}
          className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'submissions' ? 'bg-white shadow-sm text-[#00629B]' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Submissions ({state.submissions.filter(s => s.status === SubmissionStatus.PENDING).length})
        </button>
      </div>

      {activeTab === 'clues' ? (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {state.clues.map((clue, idx) => (
              <div key={clue.id} className="bg-white p-5 rounded-xl border border-slate-200 flex items-start gap-4">
                <div className="bg-[#00629B]/10 text-[#00629B] w-8 h-8 rounded-full flex items-center justify-center font-bold flex-shrink-0">
                  {idx + 1}
                </div>
                <div className="flex-grow">
                  <p className="font-medium text-slate-800">{clue.text}</p>
                  <p className="text-sm text-slate-500 mt-1 italic">Hint: {clue.locationHint}</p>
                </div>
                <button 
                  onClick={() => onUpdateClues(state.clues.filter(c => c.id !== clue.id))}
                  className="text-red-400 hover:text-red-600 p-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
            ))}
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-fit space-y-4 sticky top-24">
            <h3 className="font-bold text-slate-800">Add New Clue</h3>
            <textarea 
              placeholder="Enter riddle or clue text..."
              className="w-full border border-slate-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-[#00629B] focus:border-transparent"
              value={newClue.text}
              onChange={e => setNewClue({...newClue, text: e.target.value})}
              rows={3}
            />
            <input 
              type="text"
              placeholder="Location hint (e.g. Block C)"
              className="w-full border border-slate-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-[#00629B] focus:border-transparent"
              value={newClue.hint}
              onChange={e => setNewClue({...newClue, hint: e.target.value})}
            />
            <button 
              onClick={handleAddClue}
              className="w-full bg-[#00629B] text-white py-2 rounded-lg font-semibold hover:bg-[#005282] transition-colors"
            >
              Add Clue
            </button>
            <div className="relative">
              <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-100"></span></div>
              <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-2 text-slate-400">or</span></div>
            </div>
            <button 
              onClick={handleSuggestClue}
              disabled={isGenerating}
              className="w-full border border-[#00629B] text-[#00629B] py-2 rounded-lg font-semibold hover:bg-blue-50 transition-colors flex items-center justify-center disabled:opacity-50"
            >
              {isGenerating ? 'Thinking...' : '✨ Suggest Clue w/ Gemini'}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
          {state.submissions.filter(s => s.status === SubmissionStatus.PENDING).map(sub => {
            const team = state.teams.find(t => t.id === sub.teamId);
            const clue = state.clues.find(c => c.id === sub.clueId);
            return (
              <div key={sub.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm flex flex-col">
                <div className="h-48 bg-slate-100 overflow-hidden relative group">
                  <img src={sub.imageUrl} alt="Proof" className="w-full h-full object-cover" />
                </div>
                <div className="p-4 flex-grow">
                  <div className="flex justify-between items-start mb-2">
                    <span className="bg-[#FCCE0D] text-xs font-bold px-2 py-1 rounded">Team: {team?.name}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{new Date(sub.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <h4 className="font-bold text-slate-800 text-sm mb-1">Clue #{clue?.order}</h4>
                  <p className="text-xs text-slate-500 line-clamp-2 italic">"{clue?.text}"</p>
                </div>
                <div className="p-3 bg-slate-50 border-t border-slate-100 flex gap-2">
                  <button 
                    onClick={() => handleApprove(sub.id)}
                    className="flex-grow bg-emerald-500 text-white py-2 rounded-lg text-sm font-bold hover:bg-emerald-600"
                  >
                    Approve
                  </button>
                  <button 
                    onClick={() => handleReject(sub.id)}
                    className="flex-grow bg-rose-500 text-white py-2 rounded-lg text-sm font-bold hover:bg-rose-600"
                  >
                    Reject
                  </button>
                </div>
              </div>
            );
          })}
          {state.submissions.filter(s => s.status === SubmissionStatus.PENDING).length === 0 && (
            <div className="col-span-full py-12 text-center text-slate-400">
              No pending submissions to review.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
