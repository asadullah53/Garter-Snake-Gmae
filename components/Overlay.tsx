
import React from 'react';
import { GameStatus } from '../types';

interface OverlayProps {
  status: GameStatus;
  score: number;
  onStart: () => void;
}

const Overlay: React.FC<OverlayProps> = ({ status, score, onStart }) => {
  if (status === GameStatus.PLAYING) return null;

  return (
    <div className="absolute inset-0 z-10 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-12 text-center animate-in fade-in duration-500">
      {status === GameStatus.IDLE && (
        <div className="space-y-8 max-w-sm">
          <div className="space-y-3">
            <h2 className="text-5xl font-black text-white tracking-tighter uppercase italic">Organic Motion</h2>
            <p className="text-slate-400 text-sm font-medium leading-relaxed">
              Experience the ultra-smooth slither. 
              <br/><span className="text-emerald-400">Eat fruits to evolve.</span>
            </p>
          </div>
          <button 
            onClick={onStart}
            className="w-full py-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-2xl transition-all hover:scale-105 active:scale-95 shadow-2xl shadow-emerald-500/40 tracking-widest uppercase"
          >
            START SLITHERING
          </button>
        </div>
      )}

      {status === GameStatus.PAUSED && (
        <div className="space-y-8">
          <h2 className="text-6xl font-black text-white tracking-tighter uppercase italic">PAUSED</h2>
          <p className="text-slate-400">Press SPACE to Resume</p>
          <button 
            onClick={onStart}
            className="px-12 py-4 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black rounded-2xl transition-all hover:scale-105 active:scale-95 shadow-xl shadow-cyan-500/20 uppercase tracking-widest"
          >
            RESUME
          </button>
        </div>
      )}

      {status === GameStatus.GAMEOVER && (
        <div className="space-y-8">
          <div className="space-y-2">
            <h2 className="text-6xl font-black text-rose-500 tracking-tighter uppercase italic">End of Path</h2>
            <div className="bg-rose-500/10 border border-rose-500/20 py-4 px-8 rounded-2xl">
              <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-1">Final Score</p>
              <p className="text-5xl font-black font-mono text-rose-400">{score}</p>
            </div>
          </div>
          <button 
            onClick={onStart}
            className="w-full py-4 bg-rose-500 hover:bg-rose-400 text-slate-950 font-black rounded-2xl transition-all hover:scale-105 active:scale-95 shadow-2xl shadow-rose-500/40 tracking-widest uppercase"
          >
            REBOOT SYSTEM
          </button>
        </div>
      )}
    </div>
  );
};

export default Overlay;
