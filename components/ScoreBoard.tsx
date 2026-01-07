
import React from 'react';

interface ScoreBoardProps {
  score: number;
  highScore: number;
  level: number;
  theme: { accent: string };
}

const ScoreBoard: React.FC<ScoreBoardProps> = ({ score, highScore, level, theme }) => {
  return (
    <div className="space-y-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl bg-gradient-to-br from-slate-900 to-slate-950">
        <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-1">Current / Stage {level}</p>
        <p className="text-5xl font-black font-mono tabular-nums leading-none" style={{ color: theme.accent }}>
          {score.toString().padStart(4, '0')}
        </p>
      </div>
      <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4 shadow-lg">
        <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-1">Top Slither</p>
        <p className="text-2xl font-black font-mono text-slate-300 tabular-nums leading-none">
          {highScore.toString().padStart(4, '0')}
        </p>
      </div>
    </div>
  );
};

export default ScoreBoard;
