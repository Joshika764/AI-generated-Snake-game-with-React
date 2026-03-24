import React, { useState, useRef, useEffect } from 'react';

const TRACKS = [
  {
    id: 1,
    title: "ERR_01_CORRUPT",
    artist: "SYS.ADMIN",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    duration: "6:12"
  },
  {
    id: 2,
    title: "MEM_LEAK_DETECTED",
    artist: "KERNEL_PANIC",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    duration: "7:05"
  },
  {
    id: 3,
    title: "VOID_POINTER",
    artist: "NULL_REF",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    duration: "5:44"
  }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying) {
      audioRef.current?.play().catch(e => console.error("Playback failed:", e));
    } else {
      audioRef.current?.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const playNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const playPrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleTrackEnd = () => {
    playNext();
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (audioRef.current) {
      const bounds = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - bounds.left;
      const percentage = x / bounds.width;
      audioRef.current.currentTime = percentage * audioRef.current.duration;
      setProgress(percentage * 100);
    }
  };

  return (
    <div className="w-full bg-black p-6 font-terminal text-cyan-400 relative">
      <div className="absolute top-0 left-0 w-full h-1 bg-fuchsia-500"></div>
      <div className="absolute bottom-0 left-0 w-full h-1 bg-cyan-400"></div>
      
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleTrackEnd}
      />
      
      <div className="mb-6 border-b-2 border-dashed border-cyan-400 pb-4">
        <h2 className="text-2xl font-pixel text-fuchsia-500 mb-2">AUDIO.MOD</h2>
        <div className="flex justify-between items-end">
          <div>
            <p className="text-xl">FILE: {currentTrack.title}</p>
            <p className="text-lg text-fuchsia-500">SRC: {currentTrack.artist}</p>
          </div>
          <div className="text-right text-xl">
            [{currentTrackIndex + 1}/{TRACKS.length}]
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between text-lg mb-1">
          <span>BUFFER</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div 
          className="h-4 w-full bg-black border-2 border-cyan-400 cursor-pointer relative"
          onClick={handleProgressClick}
        >
          <div 
            className="absolute top-0 left-0 h-full bg-fuchsia-500 transition-all duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-6">
        <div className="flex justify-between items-center">
          <button 
            onClick={playPrev}
            className="px-4 py-2 bg-black border-2 border-cyan-400 text-cyan-400 hover:bg-cyan-400 hover:text-black font-pixel text-xs transition-none"
          >
            [ &lt;&lt; ]
          </button>
          
          <button 
            onClick={togglePlay}
            className="px-6 py-3 bg-fuchsia-500 text-black font-pixel text-sm hover:bg-cyan-400 transition-none"
          >
            {isPlaying ? "[ PAUSE ]" : "[ PLAY ]"}
          </button>
          
          <button 
            onClick={playNext}
            className="px-4 py-2 bg-black border-2 border-cyan-400 text-cyan-400 hover:bg-cyan-400 hover:text-black font-pixel text-xs transition-none"
          >
            [ &gt;&gt; ]
          </button>
        </div>

        <div className="flex items-center gap-4 border-t-2 border-dashed border-cyan-400 pt-4">
          <button 
            onClick={() => setIsMuted(!isMuted)}
            className="text-xl hover:text-fuchsia-500"
          >
            {isMuted ? "VOL: MUTED" : "VOL: ACTIVE"}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(e) => {
              setVolume(parseFloat(e.target.value));
              setIsMuted(false);
            }}
            className="flex-1 h-2 bg-black border border-cyan-400 appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:bg-fuchsia-500"
          />
        </div>
      </div>
    </div>
  );
}
