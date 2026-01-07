
export const GRID_SIZE = 25; 
export const TILE_SIZE = 24;
export const MOVE_SPEED = 2.5; 
export const SEGMENT_SPACING = 6; // Reduced slightly more to ensure the 3D tube looks solid and thick

export const FRUIT_TYPES = [
  { icon: '🍎', color: '#ef4444', label: 'Apple' },
  { icon: '🍍', color: '#facc15', label: 'Pineapple' },
  { icon: '🍇', color: '#a855f7', label: 'Grapes' },
  { icon: '🍊', color: '#fb923c', label: 'Orange' },
  { icon: '🍒', color: '#f43f5e', label: 'Cherry' },
  { icon: '🍌', color: '#fde047', label: 'Banana' },
  { icon: '🍓', color: '#fb7185', label: 'Strawberry' }
];

export const STAGE_THEMES = [
  { bg: '#020617', grid: '#1e293b', snake: '#10b981', head: '#34d399', accent: '#10b981' }, // Emerald
  { bg: '#0f172a', grid: '#1e293b', snake: '#38bdf8', head: '#7dd3fc', accent: '#38bdf8' }, // Sky
  { bg: '#1e1b4b', grid: '#312e81', snake: '#818cf8', head: '#a5b4fc', accent: '#818cf8' }, // Indigo
  { bg: '#450a0a', grid: '#7f1d1d', snake: '#f87171', head: '#fca5a5', accent: '#f87171' }, // Red
  { bg: '#14532d', grid: '#166534', snake: '#4ade80', head: '#86efac', accent: '#4ade80' }, // Green
  { bg: '#4c1d95', grid: '#5b21b6', snake: '#a78bfa', head: '#c4b5fd', accent: '#a78bfa' }, // Purple
];
