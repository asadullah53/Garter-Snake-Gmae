
import React, { useEffect, useRef } from 'react';
import { GameState } from '../types';
import { GRID_SIZE, TILE_SIZE, STAGE_THEMES, FRUIT_TYPES, SEGMENT_SPACING } from '../constants';

interface GameCanvasProps {
  gameState: GameState;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ gameState }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const theme = STAGE_THEMES[(gameState.level - 1) % STAGE_THEMES.length];

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw 3D Background Gradient for Depth
      const bgGrad = ctx.createRadialGradient(
        canvas.width/2, canvas.height/2, TILE_SIZE,
        canvas.width/2, canvas.height/2, canvas.width
      );
      bgGrad.addColorStop(0, theme.bg);
      bgGrad.addColorStop(1, '#000000');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Subtle atmospheric grid
      ctx.strokeStyle = theme.grid;
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.1;
      ctx.beginPath();
      for (let i = 0; i <= GRID_SIZE; i++) {
        ctx.moveTo(i * TILE_SIZE, 0); ctx.lineTo(i * TILE_SIZE, canvas.height);
        ctx.moveTo(0, i * TILE_SIZE); ctx.lineTo(canvas.width, i * TILE_SIZE);
      }
      ctx.stroke();
      ctx.globalAlpha = 1.0;

      // Draw Food
      const { food } = gameState;
      const fruit = FRUIT_TYPES[food.typeIndex];
      const fx = food.point.x * TILE_SIZE + TILE_SIZE / 2;
      const fy = food.point.y * TILE_SIZE + TILE_SIZE / 2;
      
      ctx.shadowBlur = 15;
      ctx.shadowColor = fruit.color;
      ctx.font = `${TILE_SIZE * 1.1}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(fruit.icon, fx, fy);
      ctx.shadowBlur = 0;

      // ADVANCED 3D TUBE RENDERING
      const path = gameState.path;
      const maxPathIndex = gameState.segments.length * SEGMENT_SPACING;
      const visiblePath = path.slice(0, maxPathIndex);

      if (visiblePath.length > 2) {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // 1. FLOOR SHADOW (Depth offset)
        ctx.strokeStyle = 'rgba(0,0,0,0.5)';
        for (let i = 0; i < visiblePath.length - 1; i++) {
          const p1 = visiblePath[i];
          const p2 = visiblePath[i+1];
          if (Math.abs(p1.x - p2.x) < TILE_SIZE * 2 && Math.abs(p1.y - p2.y) < TILE_SIZE * 2) {
            const ratio = i / maxPathIndex;
            ctx.lineWidth = TILE_SIZE * (0.9 - ratio * 0.5);
            ctx.beginPath();
            ctx.moveTo(p1.x + 5, p1.y + 7);
            ctx.lineTo(p2.x + 5, p2.y + 7);
            ctx.stroke();
          }
        }

        // 2. MAIN VOLUMETRIC BODY
        ctx.strokeStyle = theme.snake;
        for (let i = 0; i < visiblePath.length - 1; i++) {
          const p1 = visiblePath[i];
          const p2 = visiblePath[i+1];
          if (Math.abs(p1.x - p2.x) < TILE_SIZE * 2 && Math.abs(p1.y - p2.y) < TILE_SIZE * 2) {
            const ratio = i / maxPathIndex;
            ctx.lineWidth = TILE_SIZE * (0.8 - ratio * 0.5);
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }

        // 3. INNER GLOW / HIGHLIGHT (Creates the rounded 'cylinder' effect)
        ctx.strokeStyle = 'rgba(255,255,255,0.25)';
        for (let i = 0; i < visiblePath.length - 1; i++) {
          const p1 = visiblePath[i];
          const p2 = visiblePath[i+1];
          if (Math.abs(p1.x - p2.x) < TILE_SIZE * 2 && Math.abs(p1.y - p2.y) < TILE_SIZE * 2) {
            const ratio = i / maxPathIndex;
            const w = TILE_SIZE * (0.35 - ratio * 0.2);
            if (w > 0.5) {
              ctx.lineWidth = w;
              ctx.beginPath();
              ctx.moveTo(p1.x - 2, p1.y - 3);
              ctx.lineTo(p2.x - 2, p2.y - 3);
              ctx.stroke();
            }
          }
        }

        // 4. SHARP SPECULAR REFLECTION (Top-down lighting)
        ctx.strokeStyle = 'rgba(255,255,255,0.4)';
        for (let i = 0; i < visiblePath.length - 1; i++) {
          const p1 = visiblePath[i];
          const p2 = visiblePath[i+1];
          if (Math.abs(p1.x - p2.x) < TILE_SIZE * 2 && Math.abs(p1.y - p2.y) < TILE_SIZE * 2) {
            const ratio = i / maxPathIndex;
            const w = TILE_SIZE * (0.15 - ratio * 0.1);
            if (w > 0.5) {
              ctx.lineWidth = w;
              ctx.beginPath();
              ctx.moveTo(p1.x - 4, p1.y - 4);
              ctx.lineTo(p2.x - 4, p2.y - 4);
              ctx.stroke();
            }
          }
        }
      }

      // 3D HEAD
      const { head } = gameState;
      
      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.beginPath();
      ctx.arc(head.x + 5, head.y + 6, TILE_SIZE / 2, 0, Math.PI * 2);
      ctx.fill();

      // Rounded Spherical Head
      const headGrad = ctx.createRadialGradient(
        head.x - TILE_SIZE/5, head.y - TILE_SIZE/5, 2,
        head.x, head.y, TILE_SIZE/2
      );
      headGrad.addColorStop(0, theme.head);
      headGrad.addColorStop(1, theme.snake);
      
      ctx.fillStyle = headGrad;
      ctx.beginPath();
      ctx.arc(head.x, head.y, TILE_SIZE / 2.1, 0, Math.PI * 2);
      ctx.fill();

      // Eye depth
      ctx.fillStyle = 'white';
      ctx.beginPath();
      ctx.arc(head.x - 6, head.y - 4, 4.5, 0, Math.PI * 2);
      ctx.arc(head.x + 6, head.y - 4, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'black';
      ctx.beginPath();
      ctx.arc(head.x - 6, head.y - 4, 2, 0, Math.PI * 2);
      ctx.arc(head.x + 6, head.y - 4, 2, 0, Math.PI * 2);
      ctx.fill();

      // Tongue animation
      if (Math.floor(Date.now() / 250) % 4 === 0) {
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(head.x, head.y + TILE_SIZE/3);
        ctx.bezierCurveTo(head.x - 4, head.y + 12, head.x + 4, head.y + 14, head.x, head.y + 18);
        ctx.stroke();
      }
    };

    draw();
  }, [gameState]);

  return (
    <canvas
      ref={canvasRef}
      width={GRID_SIZE * TILE_SIZE}
      height={GRID_SIZE * TILE_SIZE}
      className="w-full h-full block"
    />
  );
};

export default GameCanvas;
