
import React from 'react';

interface SpeedControllerProps {
  speed: number;
  onChange: (speed: number) => void;
  disabled?: boolean;
}

const SpeedController: React.FC<SpeedControllerProps> = ({ speed, onChange, disabled }) => {
  const speeds = [
    { label: 'Slow', value: 160 },
    { label: 'Normal', value: 120 },
    { label: 'Fast', value: 80 },
    { label: 'Super', value: 50 },
  ];

  return (
    <div className={`bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-col gap-2 transition-opacity ${disabled ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider text-center">Snake Speed</span>
      <div className="grid grid-cols-4 gap-2">
        {speeds.map((s) => (
          <button
            key={s.value}
            onClick={() => onChange(s.value)}
            className={`py-1.5 px-1 text-[10px] font-bold rounded-md border transition-all ${
              speed === s.value 
                ? 'bg-cyan-500 border-cyan-400 text-slate-950 shadow-lg shadow-cyan-500/20' 
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default SpeedController;
