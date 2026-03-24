import React, { useEffect, useRef, useState } from 'react';

const GRID_SIZE = 20;
const CELL_SIZE = 20;
const CANVAS_SIZE = GRID_SIZE * CELL_SIZE;

type Point = { x: number; y: number };
type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION: Direction = 'UP';
const GAME_SPEED = 100;

export default function SnakeGame({ onScoreChange }: { onScoreChange: (score: number) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [score, setScore] = useState(0);

  const gameState = useRef({
    snake: [...INITIAL_SNAKE],
    direction: INITIAL_DIRECTION,
    nextDirection: INITIAL_DIRECTION,
    food: { x: 5, y: 5 },
    lastUpdateTime: 0,
  });

  const generateFood = (snake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      if (!snake.some((segment) => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    return newFood;
  };

  const resetGame = () => {
    gameState.current = {
      snake: [...INITIAL_SNAKE],
      direction: INITIAL_DIRECTION,
      nextDirection: INITIAL_DIRECTION,
      food: generateFood(INITIAL_SNAKE),
      lastUpdateTime: performance.now(),
    };
    setIsGameOver(false);
    setIsPaused(false);
    setScore(0);
    onScoreChange(0);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const { direction } = gameState.current;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (direction !== 'DOWN') gameState.current.nextDirection = 'UP';
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (direction !== 'UP') gameState.current.nextDirection = 'DOWN';
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (direction !== 'RIGHT') gameState.current.nextDirection = 'LEFT';
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (direction !== 'LEFT') gameState.current.nextDirection = 'RIGHT';
          break;
        case ' ':
          e.preventDefault();
          setIsPaused((p) => !p);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    let animationFrameId: number;

    const gameLoop = (timestamp: number) => {
      if (isPaused || isGameOver) {
        animationFrameId = requestAnimationFrame(gameLoop);
        return;
      }

      const state = gameState.current;
      if (timestamp - state.lastUpdateTime > GAME_SPEED) {
        state.lastUpdateTime = timestamp;
        state.direction = state.nextDirection;

        const head = state.snake[0];
        const newHead = { ...head };

        switch (state.direction) {
          case 'UP': newHead.y -= 1; break;
          case 'DOWN': newHead.y += 1; break;
          case 'LEFT': newHead.x -= 1; break;
          case 'RIGHT': newHead.x += 1; break;
        }

        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setIsGameOver(true);
          return;
        }

        if (state.snake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
          setIsGameOver(true);
          return;
        }

        state.snake.unshift(newHead);

        if (newHead.x === state.food.x && newHead.y === state.food.y) {
          setScore((s) => {
            const newScore = s + 10;
            onScoreChange(newScore);
            return newScore;
          });
          state.food = generateFood(state.snake);
        } else {
          state.snake.pop();
        }
      }

      draw();
      animationFrameId = requestAnimationFrame(gameLoop);
    };

    const draw = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const state = gameState.current;

      // Clear canvas with harsh black
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

      // Draw grid (harsh magenta lines)
      ctx.strokeStyle = '#ff00ff';
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.2;
      for (let i = 0; i <= GRID_SIZE; i++) {
        ctx.beginPath();
        ctx.moveTo(i * CELL_SIZE, 0);
        ctx.lineTo(i * CELL_SIZE, CANVAS_SIZE);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * CELL_SIZE);
        ctx.lineTo(CANVAS_SIZE, i * CELL_SIZE);
        ctx.stroke();
      }
      ctx.globalAlpha = 1.0;

      // Draw food (Magenta)
      ctx.fillStyle = '#ff00ff';
      ctx.fillRect(state.food.x * CELL_SIZE, state.food.y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
      // Glitch artifact on food
      if (Math.random() > 0.8) {
        ctx.fillStyle = '#00ffff';
        ctx.fillRect(state.food.x * CELL_SIZE + 2, state.food.y * CELL_SIZE - 2, CELL_SIZE, 2);
      }

      // Draw snake (Cyan)
      state.snake.forEach((segment, index) => {
        ctx.fillStyle = index === 0 ? '#ffffff' : '#00ffff';
        ctx.fillRect(segment.x * CELL_SIZE, segment.y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
        
        // Inner detail
        ctx.fillStyle = '#000000';
        ctx.fillRect(segment.x * CELL_SIZE + 4, segment.y * CELL_SIZE + 4, CELL_SIZE - 8, CELL_SIZE - 8);
      });
    };

    draw();
    animationFrameId = requestAnimationFrame(gameLoop);
    
    return () => cancelAnimationFrame(animationFrameId);
  }, [isPaused, isGameOver, onScoreChange]);

  return (
    <div className="relative flex flex-col items-center w-full p-4">
      <div className="relative border-4 border-cyan-400 bg-black p-1">
        <canvas
          ref={canvasRef}
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          className="bg-black block"
          style={{ imageRendering: 'pixelated' }}
        />
        
        {isGameOver && (
          <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-10 border-4 border-fuchsia-500">
            <h2 className="text-2xl md:text-4xl font-pixel text-fuchsia-500 mb-4 glitch-text text-center" data-text="FATAL_ERROR">FATAL_ERROR</h2>
            <p className="text-cyan-400 mb-6 text-xl font-terminal">ENTITY_TERMINATED</p>
            <button
              onClick={resetGame}
              className="px-6 py-2 bg-fuchsia-500 text-black font-pixel text-sm uppercase hover:bg-cyan-400 hover:text-black transition-none"
            >
              [ REBOOT ]
            </button>
          </div>
        )}

        {isPaused && !isGameOver && (
          <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-10 border-4 border-cyan-400">
            <h2 className="text-3xl font-pixel text-cyan-400 glitch-text" data-text="HALTED">HALTED</h2>
          </div>
        )}
      </div>
      
      <div className="mt-6 flex flex-col items-center gap-2 text-lg text-fuchsia-500 font-terminal uppercase">
        <span>INPUT_REQ: [W,A,S,D] OR [ARROWS]</span>
        <span>INTERRUPT: [SPACE]</span>
      </div>
    </div>
  );
}
