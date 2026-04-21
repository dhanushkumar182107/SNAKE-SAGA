/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Cpu, Terminal, Activity, Zap, AlertTriangle, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- System Configuration ---

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };
const BASE_SPEED = 80;

type Point = { x: number; y: number };

const DATASREAMS = [
  {
    id: 1,
    title: "COBALT_RECURSION",
    artist: "PROC_UNIT_A1",
    duration: "4:04",
    cover: "https://picsum.photos/seed/glitch1/400/400",
    color: "#00ffff"
  },
  {
    id: 2,
    title: "MAGENTA_VOID_ERR",
    artist: "X_LINK_ERROR",
    duration: "3:14",
    cover: "https://picsum.photos/seed/glitch2/400/400",
    color: "#ff00ff"
  },
  {
    id: 3,
    title: "SYNTHETIC_ECHO_03",
    artist: "NULL_REACTION",
    duration: "1:01",
    cover: "https://picsum.photos/seed/glitch3/400/400",
    color: "#ffffff"
  }
];

// --- Kernel Utilities ---

function useInterval(callback: () => void, delay: number | null) {
  const savedCallback = useRef(callback);
  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (delay !== null) {
      const id = setInterval(() => savedCallback.current(), delay);
      return () => clearInterval(id);
    }
  }, [delay]);
}

// --- Main Interface ---

export default function App() {
  // --- Game Buffer ---
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [cycles, setCycles] = useState(0);
  const [maxCycles, setMaxCycles] = useState(0);
  const [isCrashed, setIsCrashed] = useState(false);
  const [isActive, setIsActive] = useState(false);

  // --- Audio Signal Buffering ---
  const [currentStreamIndex, setCurrentStreamIndex] = useState(0);
  const [isSignalActive, setIsSignalActive] = useState(false);
  const activeStream = DATASREAMS[currentStreamIndex];

  // --- Core Processing ---

  const generatePacket = useCallback((currentSnake: Point[]) => {
    let newPacket: Point;
    while (true) {
      newPacket = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      };
      const isColliding = currentSnake.some(segment => segment.x === newPacket.x && segment.y === newPacket.y);
      if (!isColliding) break;
    }
    return newPacket;
  }, []);

  const processCycle = useCallback(() => {
    if (isCrashed || !isActive) return;

    setSnake(prevSnake => {
      const head = prevSnake[0];
      const nextPos = {
        x: (head.x + direction.x + GRID_SIZE) % GRID_SIZE,
        y: (head.y + direction.y + GRID_SIZE) % GRID_SIZE
      };

      if (prevSnake.some((segment, index) => index !== 0 && segment.x === nextPos.x && segment.y === nextPos.y)) {
        setIsCrashed(true);
        setIsActive(false);
        return prevSnake;
      }

      const nextSnake = [nextPos, ...prevSnake];

      if (nextPos.x === food.x && nextPos.y === food.y) {
        setCycles(c => c + 1);
        setFood(generatePacket(nextSnake));
      } else {
        nextSnake.pop();
      }

      return nextSnake;
    });
  }, [direction, food, isCrashed, isActive, generatePacket]);

  useInterval(processCycle, isActive ? Math.max(BASE_SPEED - Math.floor(cycles / 5), 40) : null);

  useEffect(() => {
    const streamInput = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if ((key === 'arrowup' || key === 'w') && direction.y === 0) setDirection({ x: 0, y: -1 });
      if ((key === 'arrowdown' || key === 's') && direction.y === 0) setDirection({ x: 0, y: 1 });
      if ((key === 'arrowleft' || key === 'a') && direction.x === 0) setDirection({ x: -1, y: 0 });
      if ((key === 'arrowright' || key === 'd') && direction.x === 0) setDirection({ x: 1, y: 0 });
      if (key === ' ') {
        if (isCrashed) resetSequence();
        else setIsActive(prev => !prev);
      }
    };
    window.addEventListener('keydown', streamInput);
    return () => window.removeEventListener('keydown', streamInput);
  }, [direction, isCrashed]);

  const resetSequence = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setCycles(0);
    setIsCrashed(false);
    setIsActive(true);
    setFood(generatePacket(INITIAL_SNAKE));
  };

  useEffect(() => {
    if (cycles > maxCycles) setMaxCycles(cycles);
  }, [cycles, maxCycles]);

  return (
    <div className="flex flex-col h-screen w-full bg-terminal-bg text-glitch-cyan font-pixel selection:bg-glitch-magenta/40 overflow-hidden relative">
      <div className="absolute inset-0 scanlines z-50" />
      
      {/* OS Header */}
      <header className="flex items-center justify-between px-6 py-3 border-b border-glitch-cyan bg-black relative z-10">
        <div className="flex items-center gap-4">
          <motion.div 
            animate={{ skewX: [0, -10, 10, 0], scale: [1, 1.1, 0.9, 1] }} 
            transition={{ repeat: Infinity, duration: 0.2 }}
            className="w-10 h-10 bg-glitch-magenta flex items-center justify-center p-1"
          >
            <Cpu className="text-black w-full h-full" />
          </motion.div>
          <div className="flex flex-col">
            <h1 className="text-lg font-bold tracking-widesta neon-cyan italic animate-tear">KERNEL_SNAKE_V4.0</h1>
            <p className="text-[8px] opacity-60 font-mono-vt text-glitch-magenta">USER_AUTH_OK // SYSTEM_READY</p>
          </div>
        </div>
        
        <div className="flex gap-8 font-mono-vt text-xl">
          <div className="flex flex-col items-center border-l border-zinc-800 pl-8">
            <span className="text-[10px] text-zinc-500 uppercase">Buffer_Usage</span>
            <span className="text-glitch-magenta font-bold">
              {cycles.toString().padStart(4, '0')}kB
            </span>
          </div>
          <div className="flex flex-col items-center border-l border-zinc-800 pl-8">
            <span className="text-[10px] text-zinc-500 uppercase">Sector_Max</span>
            <span className="text-white font-bold opacity-80">
              {maxCycles.toString().padStart(4, '0')}kB
            </span>
          </div>
        </div>
      </header>

      {/* Main Terminal */}
      <main className="flex flex-1 overflow-hidden p-4 gap-4 relative z-10 bg-[#0a0a0a]">
        
        {/* Left Console: Logs & Status */}
        <section className="w-72 flex flex-col gap-4">
          <div className="flex-1 glitch-border bg-[#030303] p-4 font-mono-vt text-sm overflow-hidden flex flex-col">
            <div className="flex items-center gap-2 mb-4 text-glitch-magenta border-b border-glitch-magenta/30 pb-2">
              <Terminal className="w-4 h-4" />
              <span className="uppercase font-bold tracking-tighter">Event_Stream</span>
            </div>
            <div className="flex-1 space-y-1 opacity-80 overflow-y-auto">
              <p className="text-[#00ff00]">[OK] SYS_INIT_SEQUENCE_COMPLETE</p>
              <p>[INFO] MEM_BANK_A_CONNECTED</p>
              <p className="text-glitch-magenta">[WARN] CLOCK_SKEW_DETECTED</p>
              <p>[INFO] SIGNAL_BUFFERING...</p>
              {cycles > 0 && <p className="text-glitch-cyan">[{cycles}] PACKET_CAPTURED</p>}
              {isCrashed && <p className="text-red-500 animate-noise">[FATAL] SEGMENTATION_FAULT</p>}
              <div className="animate-pulse">_</div>
            </div>
          </div>
          
          <div className="h-40 glitch-border bg-[#030303] p-4 font-mono-vt flex flex-col justify-center gap-2">
            <div className="flex justify-between items-center text-zinc-500 text-[10px] uppercase">
              <span>Entropy_Level</span>
              <span className="text-glitch-magenta">HIGH</span>
            </div>
            <div className="w-full h-1 bg-zinc-900 overflow-hidden">
               <motion.div animate={{ x: [-100, 100] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1/4 h-full bg-glitch-magenta" />
            </div>
            <div className="flex justify-between items-center mt-2">
              <Activity className="w-4 h-4 text-glitch-cyan" />
              <span className="text-sm">VITAL_SYNCH_OK</span>
            </div>
          </div>
        </section>

        {/* Center: Matrix Core */}
        <section className="flex-1 flex flex-col items-center justify-center relative">
          <div className="w-[500px] h-[500px] bg-black glitch-border relative overflow-hidden group">
            {/* Cell Grid */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
                 style={{ 
                   backgroundImage: 'linear-gradient(#00ffff 1px, transparent 1px), linear-gradient(90deg, #00ffff 1px, transparent 1px)', 
                   backgroundSize: `${100/GRID_SIZE}% ${100/GRID_SIZE}%` 
                 }} 
            />

            {/* Snake Sequence */}
            <AnimatePresence mode="popLayout">
              {snake.map((segment, i) => (
                <motion.div
                  key={`${i}-${segment.x}-${segment.y}`}
                  layout
                  initial={{ opacity: 0, skewX: 20 }}
                  animate={{ opacity: 1, skewX: 0 }}
                  exit={{ opacity: 0, scale: 2 }}
                  transition={{ duration: 0.1, type: "spring", stiffness: 1000 }}
                  className={`absolute ${i === 0 ? 'bg-glitch-cyan shadow-[0_0_15px_#00ffff]' : 'bg-glitch-magenta opacity-80'}`}
                  style={{
                    left: `${(segment.x / GRID_SIZE) * 100}%`,
                    top: `${(segment.y / GRID_SIZE) * 100}%`,
                    width: `${100 / GRID_SIZE}%`,
                    height: `${100 / GRID_SIZE}%`,
                    zIndex: snake.length - i
                  }}
                >
                  {i === 0 && <div className="absolute inset-0 bg-white opacity-20 animate-noise" />}
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Target Packet */}
            <motion.div
              animate={{ rotate: [0, 90, 180, 270, 0], scale: [0.8, 1.2, 0.8] }}
              transition={{ duration: 0.5, repeat: Infinity, ease: "linear" }}
              className="absolute bg-white flex items-center justify-center overflow-hidden"
              style={{
                left: `${(food.x / GRID_SIZE) * 100}%`,
                top: `${(food.y / GRID_SIZE) * 100}%`,
                width: `${100 / GRID_SIZE}%`,
                height: `${100 / GRID_SIZE}%`
              }}
            >
              <Zap className="text-black w-full h-full scale-75" />
            </motion.div>

            {/* UI Overlays */}
            <AnimatePresence>
              {!isActive && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm z-30"
                >
                  {isCrashed ? (
                    <div className="text-center p-10 glitch-border bg-black animate-noise">
                      <AlertTriangle className="w-16 h-16 text-glitch-magenta mx-auto mb-4 animate-tear" />
                      <h2 className="text-4xl font-extrabold italic text-glitch-magenta mb-8 tracking-tighter scale-y-150 font-mono-vt underline decoration-glitch-cyan">FATAL_CRASH_ERR</h2>
                      <button 
                        onClick={resetSequence}
                        className="px-10 py-3 bg-glitch-cyan text-black font-bold uppercase text-sm tracking-widest glitch-border hover:bg-white transition-all shadow-none"
                      >
                        RE_INDEX_SYS
                      </button>
                    </div>
                  ) : (
                    <div className="text-center group">
                      <button 
                        onClick={() => setIsActive(true)}
                        className="flex flex-col items-center gap-6"
                      >
                        <div className="w-24 h-24 bg-glitch-magenta/10 glitch-border flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
                          <Zap className="w-12 h-12 text-glitch-cyan fill-glitch-cyan" />
                        </div>
                        <p className="text-xs font-bold text-glitch-cyan uppercase tracking-[0.5em] animate-pulse">INIT_BOOT_CMD</p>
                      </button>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="mt-6 flex gap-10 text-white/20 font-mono-vt text-sm uppercase tracking-[0.3em]">
            <span className="flex items-center gap-2 decoration-glitch-magenta underline underline-offset-4">W_A_S_D_NAV</span>
            <span>|</span>
            <span className="flex items-center gap-2 decoration-glitch-cyan underline underline-offset-4">SPACE_EXE</span>
          </div>
        </section>

        {/* Right Section: Signal Processor */}
        <section className="w-72 glitch-border bg-[#030303] overflow-hidden flex flex-col p-4">
          <div className="flex items-center gap-2 mb-4 text-glitch-cyan border-b border-glitch-cyan/30 pb-2 font-mono-vt">
            <Activity className="w-4 h-4" />
            <span className="uppercase font-bold tracking-tighter underline">Signal_Source</span>
          </div>

          <div className="relative aspect-square glitch-border overflow-hidden mb-6 bg-black">
            <motion.div 
              key={activeStream.id}
              initial={{ opacity: 0, scale: 4, filter: 'blur(20px)' }}
              animate={{ opacity: 0.3, scale: 1, filter: 'blur(0px)' }}
              className="absolute inset-0"
            >
              <img src={activeStream.cover} className="w-full h-full object-cover grayscale brightness-150 contrast-200" referrerPolicy="no-referrer" />
            </motion.div>
            
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-32 h-32 glitch-border rotate-45 flex items-center justify-center bg-black/40">
                <div className="-rotate-45">
                   <Zap className={`w-12 h-12 ${isSignalActive ? 'text-glitch-magenta animate-tear' : 'text-zinc-800'}`} />
                </div>
              </div>
            </div>

            <div className="absolute bottom-2 left-2 font-mono-vt">
              <p className="text-[10px] text-glitch-magenta uppercase font-black italic">{activeStream.title}</p>
              <p className="text-[8px] text-white opacity-40 uppercase">SIGNAL_STRENGTH_MAX</p>
            </div>
          </div>

          <div className="flex-1 space-y-6">
            <div className="w-full flex justify-between items-end gap-1">
              {[...Array(12)].map((_, i) => (
                <motion.div
                  key={i}
                  animate={{ height: isSignalActive ? [4, Math.random() * 60 + 4, 4] : 4 }}
                  transition={{ repeat: Infinity, duration: 0.2 + Math.random() * 0.2 }}
                  className="flex-1 bg-glitch-magenta"
                />
              ))}
            </div>
            
            <button className="w-full py-2 bg-white/10 hover:bg-glitch-magenta/30 border border-white/20 font-mono-vt uppercase text-[10px] transition-all tracking-[0.2em] italic">
              RUN_ANALYTICS
            </button>

            <div className="pt-4 border-t border-zinc-800 space-y-2 opacity-60 font-mono-vt text-[10px]">
               <div className="flex items-center gap-2">
                  <ShieldCheck className="w-3 h-3 text-green-500" />
                  <span>ENC_MODE_AES_256</span>
               </div>
               <div className="flex items-center gap-2">
                  <Zap className="w-3 h-3 text-glitch-cyan" />
                  <span>SIG_OFFSET_31ms</span>
               </div>
            </div>
          </div>
        </section>
      </main>

      {/* OS Footer: Signal Control Rail */}
      <footer className="h-24 bg-black border-t border-glitch-cyan flex items-center px-10 gap-10 relative z-10">
        <div className="flex items-center gap-8">
          <button onClick={() => setCurrentStreamIndex(prev => (prev - 1 + DATASREAMS.length) % DATASREAMS.length)} className="text-zinc-600 hover:text-glitch-cyan">
            <SkipBack className="w-6 h-6" />
          </button>
          <button 
            onClick={() => setIsSignalActive(!isSignalActive)}
            className="w-12 h-12 bg-glitch-cyan flex items-center justify-center text-black glitch-border group transition-all"
          >
            {isSignalActive ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current" />}
          </button>
          <button onClick={() => setCurrentStreamIndex(prev => (prev + 1) % DATASREAMS.length)} className="text-zinc-600 hover:text-glitch-cyan">
            <SkipForward className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 space-y-3 font-mono-vt">
          <div className="flex justify-between text-xs tracking-widest text-[#00ff00]">
            <span className="bg-[#003300] px-2 italic uppercase">{activeStream.title} // STAT_PLAYING</span>
            <span className="opacity-60 italic">00:XX / {activeStream.duration}</span>
          </div>
          <div className="h-0.5 bg-zinc-900 overflow-hidden relative">
            <motion.div 
              animate={{ x: isSignalActive ? ["-100%", "0%"] : "-50%" }}
              transition={{ duration: isSignalActive ? 120 : 0, ease: "linear" }}
              className="h-full bg-glitch-magenta"
            />
            <div className="absolute inset-0 bg-white/20 animate-noise" />
          </div>
        </div>

        <div className="w-48 flex items-center gap-4 opacity-50 hover:opacity-100 transition-opacity">
          <Activity className="w-4 h-4 text-glitch-magenta animate-noise" />
          <div className="h-0.5 bg-zinc-900 flex-1">
            <div className="h-full bg-glitch-cyan w-2/3" />
          </div>
        </div>
      </footer>
    </div>
  );
}
