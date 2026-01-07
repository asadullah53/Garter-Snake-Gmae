
import React, { useState, useEffect, useCallback, useRef } from 'react';
import GameCanvas from './components/GameCanvas';
import ScoreBoard from './components/ScoreBoard';
import Overlay from './components/Overlay';
import SpeedController from './components/SpeedController';
import { Direction, GameStatus, Point, GameState, Food } from './types';
import { GRID_SIZE, TILE_SIZE, MOVE_SPEED, SEGMENT_SPACING, FRUIT_TYPES, STAGE_THEMES } from './constants';

const App: React.FC = () => {
  const [baseSpeed, setBaseSpeed] = useState(120);
  const [gameState, setGameState] = useState<GameState>({
    head: { x: 10 * TILE_SIZE, y: 10 * TILE_SIZE },
    segments: [],
    path: [],
    food: { point: { x: 15, y: 15 }, typeIndex: 0 },
    direction: Direction.RIGHT,
    nextDirection: Direction.RIGHT,
    status: GameStatus.IDLE,
    score: 0,
    highScore: parseInt(localStorage.getItem('snake-high-score-v6') || '0', 10),
    level: 1,
    wallHitEnabled: true,
    isVoiceEnabled: true,
  });

  const audioCtxRef = useRef<AudioContext | null>(null);
  const requestRef = useRef<number>(0);
  const canvasSize = GRID_SIZE * TILE_SIZE;

  const getAudioCtx = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  };

  // RESTORED: Satisfying bite sound with Noise + Sine
  const playBiteSound = (enabled: boolean) => {
    if (!enabled) return;
    const ctx = getAudioCtx();
    const now = ctx.currentTime;
    
    // Low pop sine
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(0.01, now + 0.1);
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(now + 0.1);

    // Crunch noise
    const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 0.05, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < noiseBuffer.length; i++) output[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.15, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
    noise.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start();
  };

  const playGameOverSound = (enabled: boolean) => {
    if (!enabled) return;
    const ctx = getAudioCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(20, now + 0.8);
    gain.gain.setValueAtTime(0.4, now);
    gain.gain.linearRampToValueAtTime(0, now + 0.8);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(now + 0.8);
  };

  const generateFood = useCallback((): Food => {
    const x = Math.floor(Math.random() * (GRID_SIZE - 2)) + 1;
    const y = Math.floor(Math.random() * (GRID_SIZE - 2)) + 1;
    const typeIndex = Math.floor(Math.random() * FRUIT_TYPES.length);
    return { point: { x, y }, typeIndex };
  }, []);

  const resetGame = useCallback(() => {
    const startX = 5 * TILE_SIZE;
    const startY = 10 * TILE_SIZE;
    const initialPath: Point[] = [];
    for (let i = 0; i < 60; i++) initialPath.push({ x: startX - i, y: startY });

    setGameState(prev => ({
      ...prev,
      head: { x: startX, y: startY },
      segments: Array(5).fill({ x: 0, y: 0 }),
      path: initialPath,
      food: generateFood(),
      direction: Direction.RIGHT,
      nextDirection: Direction.RIGHT,
      status: GameStatus.PLAYING,
      score: 0,
      level: 1,
    }));
  }, [generateFood]);

  const update = useCallback(() => {
    setGameState(prev => {
      if (prev.status !== GameStatus.PLAYING) return prev;

      let { head, segments, path, direction, nextDirection, food, score, level, wallHitEnabled, isVoiceEnabled } = prev;
      direction = nextDirection;
      
      let newHead = { ...head };
      const currentMoveSpeed = (200 - baseSpeed) / 40 + (level * 0.1);
      
      switch (direction) {
        case Direction.UP: newHead.y -= currentMoveSpeed; break;
        case Direction.DOWN: newHead.y += currentMoveSpeed; break;
        case Direction.LEFT: newHead.x -= currentMoveSpeed; break;
        case Direction.RIGHT: newHead.x += currentMoveSpeed; break;
      }

      // 1. Wall Collision check
      if (wallHitEnabled) {
        if (newHead.x < 10 || newHead.x > canvasSize - 10 || newHead.y < 10 || newHead.y > canvasSize - 10) {
          playGameOverSound(isVoiceEnabled);
          const finalHighScore = Math.max(score, prev.highScore);
          localStorage.setItem('snake-high-score-v6', finalHighScore.toString());
          return { ...prev, status: GameStatus.GAMEOVER, highScore: finalHighScore };
        }
      } else {
        if (newHead.x < 0) newHead.x = canvasSize;
        if (newHead.x > canvasSize) newHead.x = 0;
        if (newHead.y < 0) newHead.y = canvasSize;
        if (newHead.y > canvasSize) newHead.y = 0;
      }

      const newPath = [newHead, ...path.slice(0, (segments.length + 1) * SEGMENT_SPACING + 15)];
      const newSegments = segments.map((_, i) => {
        const index = (i + 1) * SEGMENT_SPACING;
        return newPath[index] || newPath[newPath.length - 1];
      });

      // 2. SELF COLLISION CHECK (SNAKE TAKRANA)
      // We start checking from segment index 2 (skipping head and neck)
      const headRadius = TILE_SIZE * 0.42; 
      const hasSelfCollided = newSegments.some((seg, i) => {
        if (i < 3) return false; // Ignore immediate neck segments
        const dx = newHead.x - seg.x;
        const dy = newHead.y - seg.y;
        return Math.sqrt(dx * dx + dy * dy) < headRadius;
      });

      if (hasSelfCollided) {
        playGameOverSound(isVoiceEnabled);
        const finalHighScore = Math.max(score, prev.highScore);
        localStorage.setItem('snake-high-score-v6', finalHighScore.toString());
        return { ...prev, status: GameStatus.GAMEOVER, highScore: finalHighScore };
      }

      // 3. Food Collision check
      const foodX = food.point.x * TILE_SIZE + TILE_SIZE / 2;
      const foodY = food.point.y * TILE_SIZE + TILE_SIZE / 2;
      const distToFood = Math.sqrt((newHead.x - foodX) ** 2 + (newHead.y - foodY) ** 2);
      
      if (distToFood < TILE_SIZE * 0.85) {
        playBiteSound(isVoiceEnabled);
        const newScore = score + 10;
        const newLevel = Math.floor(newScore / 200) + 1;
        return {
          ...prev,
          head: newHead,
          segments: [...newSegments, newSegments[newSegments.length - 1], newSegments[newSegments.length - 1]],
          path: newPath,
          food: generateFood(),
          score: newScore,
          level: newLevel,
          direction
        };
      }

      return { ...prev, head: newHead, segments: newSegments, path: newPath, direction };
    });
    requestRef.current = requestAnimationFrame(update);
  }, [generateFood, canvasSize, baseSpeed]);

  useEffect(() => {
    if (gameState.status === GameStatus.PLAYING) {
      requestRef.current = requestAnimationFrame(update);
    } else {
      cancelAnimationFrame(requestRef.current);
    }
    return () => cancelAnimationFrame(requestRef.current);
  }, [gameState.status, update]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        setGameState(prev => {
          if (prev.status === GameStatus.IDLE || prev.status === GameStatus.GAMEOVER) {
            setTimeout(resetGame, 0);
            return prev;
          }
          if (prev.status === GameStatus.PLAYING) return { ...prev, status: GameStatus.PAUSED };
          if (prev.status === GameStatus.PAUSED) return { ...prev, status: GameStatus.PLAYING };
          return prev;
        });
        return;
      }

      setGameState(prev => {
        if (prev.status !== GameStatus.PLAYING) return prev;
        let nextDir = prev.nextDirection;
        if ((key === 'arrowup' || key === 'w') && prev.direction !== Direction.DOWN) nextDir = Direction.UP;
        if ((key === 'arrowdown' || key === 's') && prev.direction !== Direction.UP) nextDir = Direction.DOWN;
        if ((key === 'arrowleft' || key === 'a') && prev.direction !== Direction.RIGHT) nextDir = Direction.LEFT;
        if ((key === 'arrowright' || key === 'd') && prev.direction !== Direction.LEFT) nextDir = Direction.RIGHT;
        return { ...prev, nextDirection: nextDir };
      });
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [resetGame]);

  const currentTheme = STAGE_THEMES[(gameState.level - 1) % STAGE_THEMES.length];

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-4 lg:p-8 transition-colors duration-700" style={{ backgroundColor: currentTheme.bg }}>
      <div className="w-full max-w-7xl flex flex-col lg:flex-row gap-8 items-start justify-center">
        
        <div className="w-full lg:w-80 flex flex-col gap-4">
          <header className="mb-2">
            <h1 className="text-4xl font-black italic leading-tight" style={{ color: currentTheme.head }}>
              Garter Snake
            </h1>
            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.3em]">Stage {gameState.level} Active</p>
          </header>

          <ScoreBoard score={gameState.score} highScore={gameState.highScore} level={gameState.level} theme={currentTheme} />
          <SpeedController speed={baseSpeed} onChange={setBaseSpeed} disabled={gameState.status === GameStatus.PLAYING} />

          <div className="grid grid-cols-1 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">Hit walls?</p>
                  <p className="text-sm font-bold text-slate-300">{gameState.wallHitEnabled ? "Yes" : "No"}</p>
                </div>
                <button 
                  onClick={() => setGameState(p => ({...p, wallHitEnabled: !p.wallHitEnabled}))}
                  disabled={gameState.status === GameStatus.PLAYING}
                  className={`w-12 h-6 rounded-full transition-colors relative ${gameState.wallHitEnabled ? 'bg-emerald-500' : 'bg-slate-700'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${gameState.wallHitEnabled ? 'left-7' : 'left-1'}`} />
                </button>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-1">Sound</p>
                  <p className="text-sm font-bold text-slate-300">{gameState.isVoiceEnabled ? "ON" : "OFF"}</p>
                </div>
                <button 
                  onClick={() => setGameState(p => ({...p, isVoiceEnabled: !p.isVoiceEnabled}))}
                  className={`w-12 h-6 rounded-full transition-colors relative ${gameState.isVoiceEnabled ? 'bg-cyan-500' : 'bg-slate-700'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${gameState.isVoiceEnabled ? 'left-7' : 'left-1'}`} />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="relative aspect-square w-full max-w-[650px] rounded-[2.5rem] overflow-hidden shadow-[0_0_80px_rgba(0,0,0,0.6)] border-[12px] border-slate-900" style={{ backgroundColor: currentTheme.bg }}>
          <GameCanvas gameState={gameState} />
          <Overlay status={gameState.status} score={gameState.score} onStart={resetGame} />
        </div>

      </div>
    </div>
  );
};

export default App;
