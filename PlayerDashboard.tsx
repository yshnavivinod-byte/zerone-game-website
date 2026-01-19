
import React, { useState, useRef } from 'react';
import { AppState, Team, Clue, Submission, SubmissionStatus } from '../types';

interface PlayerDashboardProps {
  team: Team;
  state: AppState;
  onUpload: (imageUrl: string) => void;
}

export const PlayerDashboard: React.FC<PlayerDashboardProps> = ({ team, state, onUpload }) => {
  const currentClue = state.clues[team.currentClueIndex];
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const pendingSubmission = state.submissions.find(s => 
    s.teamId === team.id && s.clueId === currentClue?.id && s.status === SubmissionStatus.PENDING
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("File size exceeds 5MB limit!");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      onUpload(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  if (!currentClue) {
    return (
      <div className="bg-white p-8 rounded-2xl shadow-xl text-center border-t-8 border-[#FCCE0D]">
        <div className="text-5xl mb-4">🏆</div>
        <h2 className="text-3xl font-black text-[#00629B] mb-2">CONGRATULATIONS!</h2>
        <p className="text-slate-600">Your team has completed all the challenges for ZERONE 7.0!</p>
        <div className="mt-8 p-4 bg-slate-50 rounded-lg">
          <p className="text-sm font-medium text-slate-500">Stay tuned for the final results on the leaderboard.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Progress Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
        <div className="flex justify-between text-xs font-bold text-slate-400 uppercase mb-2">
          <span>Progress</span>
          <span>{team.currentClueIndex} / {state.clues.length} Completed</span>
        </div>
        <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
          <div 
            className="h-full bg-[#00629B] transition-all duration-1000 ease-out"
            style={{ width: `${(team.currentClueIndex / state.clues.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Clue Card */}
      <div className="bg-[#00629B] text-white p-8 rounded-2xl shadow-xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
          <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H8c0-2.21 1.79-4 4-4s4 1.79 4 4c0 .88-.36 1.68-.93 2.25z"/></svg>
        </div>
        
        <span className="inline-block bg-[#FCCE0D] text-[#00629B] text-xs font-black px-3 py-1 rounded-full mb-4 uppercase tracking-widest">
          CLUE #{team.currentClueIndex + 1}
        </span>
        
        <h3 className="text-2xl font-bold leading-tight mb-4">{currentClue.text}</h3>
        
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
          <p className="text-sm font-medium text-blue-100 italic">
            <span className="not-italic mr-2">📍</span>
            Hint: {currentClue.locationHint}
          </p>
        </div>
      </div>

      {/* Upload Area */}
      {pendingSubmission ? (
        <div className="bg-orange-50 border border-orange-200 p-6 rounded-2xl text-center space-y-4">
          <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto text-orange-500">
            <svg className="w-8 h-8 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
          <h4 className="text-orange-800 font-bold">Awaiting Verification</h4>
          <p className="text-sm text-orange-600">Our team is reviewing your proof. Once approved, the next clue will unlock automatically!</p>
        </div>
      ) : (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="cursor-pointer bg-white border-2 border-dashed border-slate-300 hover:border-[#00629B] hover:bg-blue-50/50 p-10 rounded-2xl text-center transition-all group"
        >
          <input 
            type="file" 
            className="hidden" 
            ref={fileInputRef} 
            accept="image/*"
            onChange={handleFileChange}
          />
          <div className="w-16 h-16 bg-slate-100 group-hover:bg-[#00629B]/10 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400 group-hover:text-[#00629B] transition-colors">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
          </div>
          <h4 className="text-slate-800 font-bold group-hover:text-[#00629B]">Upload Proof</h4>
          <p className="text-sm text-slate-400 mt-2">Tap to take a photo or select from gallery</p>
          <p className="text-[10px] text-slate-300 mt-1 uppercase tracking-widest font-bold">Max 5MB • JPEG/PNG</p>
        </div>
      )}

      {/* Rejections */}
      {state.submissions.some(s => s.teamId === team.id && s.clueId === currentClue.id && s.status === SubmissionStatus.REJECTED) && (
        <div className="bg-rose-50 border border-rose-200 p-4 rounded-xl flex items-center gap-4">
          <div className="text-rose-500 font-bold text-xl">⚠️</div>
          <div>
            <p className="text-rose-800 font-bold text-sm">Previous attempt rejected</p>
            <p className="text-xs text-rose-600">Please make sure the location is clearly visible in your photo.</p>
          </div>
        </div>
      )}
    </div>
  );
};
