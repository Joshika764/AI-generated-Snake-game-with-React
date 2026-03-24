/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  const [score, setScore] = useState(0);

  return (
    <div className="min-h-screen bg-black text-cyan-400 font-terminal overflow-hidden relative crt-flicker">
      <div className="static-noise"></div>
      <div className="scanlines"></div>
      
      <div className="relative z-10 container mx-auto px-4 py-8 min-h-screen flex flex-col screen-tear">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 border-b-4 border-fuchsia-500 pb-4 gap-4">
          <div className="flex flex-col">
            <h1 className="text-4xl md:text-6xl font-pixel text-fuchsia-500 glitch-text uppercase tracking-tighter" data-text="SYS.SNAKE_OS">
              SYS.SNAKE_OS
            </h1>
            <span className="text-cyan-400 text-xl mt-2">STATUS: ONLINE // AWAITING_INPUT</span>
          </div>
          
          <div className="flex flex-col items-start md:items-end">
            <span className="text-fuchsia-500 text-xl">DATA_COLLECTED</span>
            <span className="text-4xl font-pixel text-cyan-400 glitch-text" data-text={score.toString().padStart(4, '0')}>
              {score.toString().padStart(4, '0')}
            </span>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 flex flex-col lg:flex-row items-start justify-center gap-8">
          
          {/* Game Section */}
          <div className="flex-1 flex justify-center w-full border-2 border-cyan-400 p-1 bg-black relative">
            <div className="absolute top-0 left-0 w-full h-full bg-cyan-400/10 pointer-events-none"></div>
            <SnakeGame onScoreChange={setScore} />
          </div>

          {/* Music Player Section */}
          <div className="w-full lg:w-96 flex flex-col">
            <div className="border-2 border-fuchsia-500 p-1 bg-black">
              <MusicPlayer />
            </div>
          </div>

        </main>
      </div>
    </div>
  );
}
