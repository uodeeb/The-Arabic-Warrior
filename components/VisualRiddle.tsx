import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { RiddleData, GameTheme, DifficultyTier } from '../types';
import { generateRiddle } from '../services/geminiService';
import { soundService } from '../services/soundService';
import { XP_REWARDS, TIME_LIMITS_SEC } from '../constants';

interface VisualRiddleProps {
  userTier: DifficultyTier;
  addXp: (amount: number) => void;
}

interface FloatingLetter {
  index: number;
  char: string;
  left: number;
  top: number;
  delay: number;
}

// Simple particle effect component for "Life"
const ParticleOverlay = () => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-[1]">
      {Array.from({ length: 15 }).map((_, i) => (
        <div
          key={i}
          className="absolute rounded-full bg-amber-200/20 blur-[1px]"
          style={{
            width: Math.random() * 4 + 1 + 'px',
            height: Math.random() * 4 + 1 + 'px',
            top: Math.random() * 100 + '%',
            left: Math.random() * 100 + '%',
            animation: `float ${Math.random() * 10 + 10}s infinite linear`,
            animationDelay: `-${Math.random() * 10}s`,
            opacity: Math.random() * 0.5 + 0.1
          }}
        />
      ))}
    </div>
  );
};

const VisualRiddle: React.FC<VisualRiddleProps> = ({ userTier, addXp }) => {
  const [riddle, setRiddle] = useState<RiddleData | null>(null);
  const [loading, setLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);
  const [userGuess, setUserGuess] = useState<string[]>([]);
  const [usedIndices, setUsedIndices] = useState<number[]>([]); 
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [selectedTheme, setSelectedTheme] = useState<GameTheme>(GameTheme.STANDARD);
  const [showHint, setShowHint] = useState(false);
  const [riddleSequence, setRiddleSequence] = useState(0); 
  
  // Timer State
  const [timeLeft, setTimeLeft] = useState(TIME_LIMITS_SEC[DifficultyTier.NOVICE]);
  const [totalTime, setTotalTime] = useState(TIME_LIMITS_SEC[DifficultyTier.NOVICE]);

  // --- FLOATING CONSTELLATION LOGIC ---
  const floatingLetters = useMemo<FloatingLetter[]>(() => {
    if (!riddle) return [];
    
    const cols = 4;
    const rows = 3;
    const cellWidth = 100 / cols;
    const cellHeight = 100 / rows;

    return riddle.scrambledLetters.map((char, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const jitterX = Math.random() * (cellWidth * 0.4) + (cellWidth * 0.3);
        const jitterY = Math.random() * (cellHeight * 0.4) + (cellHeight * 0.3);

        return {
            index: i,
            char,
            left: (col * cellWidth) + jitterX,
            top: (row * cellHeight) + jitterY,
            delay: Math.random() * 2 
        };
    });
  }, [riddle]);

  // --- FETCHING LOGIC ---
  const fetchRiddle = useCallback(async () => {
    // 1. CLEAR STATE IMMEDIATELY to prevent "ghost" images
    setRiddle(null); 
    setLoading(true);
    setStatus('playing');
    setUserGuess([]);
    setUsedIndices([]);
    setShowHint(false);
    
    // 2. Set Timer based on current Tier
    const limit = TIME_LIMITS_SEC[userTier] || 60;
    setTotalTime(limit);
    setTimeLeft(limit);

    try {
        const data = await generateRiddle(selectedTheme, userTier);
        setImageLoading(true);
        setRiddle(data);
    } catch (e) {
        console.error("Failed to load riddle", e);
    } finally {
        setLoading(false);
    }
  }, [selectedTheme, userTier]);

  // --- TRIGGER EFFECTS ---
  
  // Only fetch when the Sequence ID changes (Next Level) or Theme changes.
  // CRITICAL FIX: We do NOT put [userTier] in the dependency array here directly 
  // to avoid resetting the level immediately when the user levels up after winning.
  useEffect(() => {
    fetchRiddle();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [riddleSequence, selectedTheme]);

  // Timer Countdown Logic
  useEffect(() => {
    if (status !== 'playing' || loading || !riddle) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setStatus('lost'); // Time's Up
          soundService.playError();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [status, loading, riddle]);

  // XP Reward Logic
  useEffect(() => {
    if (status === 'won') {
        const timer = setTimeout(() => {
            addXp(XP_REWARDS.RIDDLE_WIN);
        }, 500);
        return () => clearTimeout(timer);
    }
  }, [status, addXp]);

  // --- INTERACTION HANDLERS ---

  const handleLetterTap = (letter: string, index: number) => {
    if (status !== 'playing') return;
    if (usedIndices.includes(index)) return; 
    
    soundService.playTap();
    setUsedIndices(prev => [...prev, index]);
    setUserGuess(prev => [...prev, letter]);
  };

  const handleBackspace = () => {
    if (status !== 'playing' || usedIndices.length === 0) return;
    
    soundService.playTap();
    setUsedIndices(prev => prev.slice(0, -1));
    setUserGuess(prev => prev.slice(0, -1));
  };

  const handleSubmit = () => {
    if (!riddle) return;
    const guessString = userGuess.join('');
    if (guessString === riddle.answer) {
      soundService.playSuccess();
      setStatus('won');
    } else {
      soundService.playError();
      setUserGuess([]);
      setUsedIndices([]); 
      // Optional: Time penalty for wrong guess?
      setTimeLeft(prev => Math.max(0, prev - 5));
    }
  };

  const handleNextLevel = () => {
      setRiddleSequence(prev => prev + 1);
  };

  const handleRetry = () => {
      setRiddleSequence(prev => prev + 1); // Generates a new one
  };

  const tierConfig = useMemo(() => {
      switch (userTier) {
          case DifficultyTier.NOVICE: return { color: 'text-amber-400', border: 'border-amber-500/30' };
          case DifficultyTier.SKILLED: return { color: 'text-emerald-400', border: 'border-emerald-500/30' };
          case DifficultyTier.MASTER: return { color: 'text-purple-400', border: 'border-purple-500/30' };
          case DifficultyTier.GRAND: return { color: 'text-rose-400', border: 'border-rose-500/30' };
          default: return { color: 'text-amber-400', border: 'border-amber-500/30' };
      }
  }, [userTier]);

  // Timer Bar Color
  const getTimerColor = () => {
      const percentage = timeLeft / totalTime;
      if (percentage > 0.5) return 'bg-emerald-500';
      if (percentage > 0.25) return 'bg-amber-500';
      return 'bg-rose-500 animate-pulse';
  };

  return (
    <div className="absolute inset-0 w-full h-full bg-black overflow-hidden flex flex-col font-sans select-none">
      
      {/* 1. ANIMATED BACKGROUND LAYER */}
      <div className="absolute inset-0 z-0 bg-gray-900 overflow-hidden">
        <div className="absolute inset-0 bg-gray-900 flex items-center justify-center">
            {!riddle && <div className="w-16 h-16 border-4 border-amber-600/30 border-t-amber-500 rounded-full animate-spin"></div>}
        </div>
        
        {riddle && (
            <img 
                src={riddle.imageUrl} 
                alt="Riddle Clue"
                onLoad={() => setImageLoading(false)}
                className={`w-full h-full object-cover transition-opacity duration-1000 
                           ${imageLoading ? 'opacity-0' : 'opacity-100 animate-subtle-zoom'}`}
            />
        )}
        
        {/* Cinematic Particles */}
        <ParticleOverlay />

        {/* Cinematic Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-black/95 pointer-events-none z-[2]"></div>
      </div>

      {/* 2. LOADING SCREEN */}
      {loading && !riddle && (
         <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/90 animate-fade-in backdrop-blur-sm">
             <div className="w-20 h-20 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mb-4"></div>
             <p className="text-amber-500 font-bold tracking-widest uppercase animate-pulse">جاري الاستدعاء...</p>
         </div>
      )}

      {/* 3. GAMEPLAY UI */}
      {riddle && (
        <div className="relative z-10 flex flex-col w-full h-full safe-area-inset animate-fade-in-up">
            
            {/* TIMER BAR */}
            <div className="w-full h-1.5 bg-gray-800/50 absolute top-0 left-0 z-50">
                <div 
                    className={`h-full transition-all duration-1000 ease-linear ${getTimerColor()}`} 
                    style={{ width: `${(timeLeft / totalTime) * 100}%` }}
                ></div>
            </div>

            {/* --- TOP: Mission & Info --- */}
            <div className="flex-none px-4 pt-6 pb-2 z-20">
                 <div className="flex justify-between items-center mb-3">
                     <div className={`glass-panel px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest ${tierConfig.color} border border-white/10 shadow-lg flex items-center gap-2`}>
                        {userTier} 
                        <span className="text-white/30">|</span>
                        <span className={`${timeLeft < 10 ? 'text-rose-500 animate-pulse' : 'text-gray-300'}`}>
                           {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
                        </span>
                     </div>
                     <div className="flex gap-3">
                        <button 
                            onClick={() => setSelectedTheme(prev => prev === GameTheme.STANDARD ? GameTheme.HISTORY : GameTheme.STANDARD)}
                            className="w-10 h-10 rounded-full glass-panel flex items-center justify-center text-lg active:scale-95 hover:bg-white/10 transition-colors"
                        >
                            🎨
                        </button>
                        <button 
                            onClick={() => { soundService.playHint(); setShowHint(!showHint); }} 
                            className={`w-10 h-10 rounded-full border transition-all flex items-center justify-center active:scale-95 shadow-lg
                            ${showHint ? 'bg-amber-500 text-black border-amber-500' : 'glass-panel text-amber-500 border-amber-500/30'}`}
                        >
                            💡
                        </button>
                     </div>
                 </div>

                 <div className="glass-panel rounded-2xl p-5 text-center shadow-2xl relative border border-white/10 bg-black/40">
                     <p className="text-white font-bold text-lg md:text-xl leading-relaxed drop-shadow-md" style={{ direction: 'rtl' }}>
                        {riddle.question}
                     </p>
                     
                     <div className={`overflow-hidden transition-all duration-500 ease-in-out ${showHint ? 'max-h-24 mt-3 opacity-100' : 'max-h-0 opacity-0'}`}>
                        <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 text-sm text-amber-200">
                           <span className="font-bold text-amber-500">تلميح:</span> {riddle.hint}
                        </div>
                     </div>
                 </div>
            </div>

            {/* --- MIDDLE: Answer Slots --- */}
            <div className="flex-none flex flex-col justify-center items-center py-4 z-20 min-h-[90px]">
                 <div className="flex gap-2 md:gap-3 dir-rtl flex-wrap justify-center px-4">
                     {Array.from({ length: riddle.answer.length }).map((_, i) => (
                        <div 
                            key={i} 
                            className={`w-12 h-14 md:w-14 md:h-16 rounded-xl flex items-center justify-center text-2xl md:text-3xl font-black transition-all duration-300 
                            backdrop-blur-md border shadow-lg relative overflow-hidden
                            ${userGuess[i] 
                                ? `bg-white/90 text-black border-white scale-100 shadow-[0_0_15px_rgba(255,255,255,0.3)]`
                                : 'bg-black/30 border-white/10 text-white/50 scale-95'}`}
                        >
                            {userGuess[i] && <span className="animate-pop-in">{userGuess[i]}</span>}
                            {!userGuess[i] && <div className="w-1.5 h-1.5 rounded-full bg-white/10"></div>}
                        </div>
                     ))}
                 </div>
            </div>

            {/* --- BOTTOM: The Floating Constellation --- */}
            <div className="flex-1 w-full relative border-t border-white/5 bg-gradient-to-t from-black via-black/80 to-transparent pb-24 overflow-hidden backdrop-blur-sm">
                
                <style>{`
                  @keyframes breathe {
                    0%, 100% { transform: translateY(0px) scale(1); }
                    50% { transform: translateY(-6px) scale(1.02); }
                  }
                `}</style>
                
                {/* Letters Pool */}
                <div className="absolute inset-0 mx-4 mt-2">
                    {status === 'playing' && floatingLetters.map((item) => {
                        const isUsed = usedIndices.includes(item.index);
                        return (
                           <div
                             key={item.index}
                             className={`absolute flex items-center justify-center transition-all duration-500`}
                             style={{
                               left: `${item.left}%`,
                               top: `${item.top}%`,
                               transform: 'translate(-50%, -50%)',
                               opacity: isUsed ? 0 : 1,
                               pointerEvents: isUsed ? 'none' : 'auto',
                             }}
                           >
                              <button
                                onClick={() => handleLetterTap(item.char, item.index)}
                                style={{ 
                                    animation: `breathe 5s infinite ease-in-out`,
                                    animationDelay: `${item.delay}s`
                                }}
                                className={`w-12 h-12 md:w-16 md:h-16 rounded-xl
                                          bg-gradient-to-br from-gray-800/90 to-black/90
                                          border border-amber-500/30 shadow-[0_4px_15px_rgba(0,0,0,0.5)]
                                          flex items-center justify-center text-2xl font-black text-amber-50
                                          active:scale-95 active:bg-amber-600 active:text-white active:border-white transition-all
                                          hover:border-amber-400 hover:shadow-[0_0_20px_rgba(217,119,6,0.3)] z-10 backdrop-blur-md`}
                              >
                                 <span className="pb-1 drop-shadow-md">{item.char}</span>
                              </button>
                           </div>
                        );
                    })}
                </div>

                {/* Controls Overlay */}
                <div className="absolute bottom-16 left-0 right-0 flex justify-between items-center px-8 pointer-events-none z-30">
                    <button
                        onClick={handleBackspace}
                        disabled={userGuess.length === 0}
                        className="pointer-events-auto w-16 h-16 rounded-full bg-red-900/60 border border-red-500/40 text-red-100 flex items-center justify-center text-2xl backdrop-blur-md active:bg-red-600 active:scale-95 transition-all disabled:opacity-0 disabled:scale-0 shadow-xl hover:bg-red-900/80"
                    >
                        ⌫
                    </button>

                    <button
                        onClick={handleSubmit}
                        disabled={userGuess.length !== riddle.answer.length || status !== 'playing'}
                        className={`pointer-events-auto w-20 h-20 rounded-full flex items-center justify-center shadow-2xl border-4 border-black/50 transition-all duration-300
                                   ${userGuess.length === riddle.answer.length 
                                     ? 'bg-gradient-to-br from-yellow-400 to-amber-700 scale-110 animate-pulse-gold shadow-[0_0_50px_rgba(251,191,36,0.5)] cursor-pointer text-white' 
                                     : 'bg-gray-800/90 grayscale opacity-40 scale-100 text-gray-500'}`}
                    >
                        <span className="text-3xl filter drop-shadow-md transform -translate-y-1">
                            {userGuess.length === riddle.answer.length ? '✓' : '⚔️'}
                        </span>
                    </button>
                </div>
            </div>

            {/* Victory Modal */}
            {status === 'won' && (
                <div className="absolute inset-0 z-50 bg-black/85 backdrop-blur-xl flex flex-col items-center justify-center animate-fade-in px-6 text-center">
                     <div className="w-28 h-28 bg-gradient-to-br from-green-500 to-emerald-700 rounded-full flex items-center justify-center mb-8 shadow-[0_0_60px_rgba(16,185,129,0.4)] animate-bounce border-4 border-black">
                        <span className="text-6xl text-white">✓</span>
                     </div>
                     <h2 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 mb-3 drop-shadow-lg">أحسنت!</h2>
                     <p className="text-2xl text-emerald-400 font-bold mb-12 tracking-wide">{riddle.answer}</p>
                     <button 
                        onClick={handleNextLevel}
                        className="w-full max-w-xs py-5 bg-gradient-to-r from-white to-gray-200 text-black font-black text-xl rounded-2xl shadow-[0_0_40px_rgba(255,255,255,0.2)] active:scale-95 transition-all hover:scale-105"
                     >
                        المستوى التالي
                     </button>
                </div>
            )}

            {/* Defeat/Time Up Modal */}
            {status === 'lost' && (
                <div className="absolute inset-0 z-50 bg-black/90 backdrop-blur-xl flex flex-col items-center justify-center animate-fade-in px-6 text-center">
                     <div className="w-24 h-24 bg-red-900/50 rounded-full flex items-center justify-center mb-6 border-2 border-red-500 animate-pulse">
                        <span className="text-5xl">⏳</span>
                     </div>
                     <h2 className="text-4xl font-black text-red-500 mb-2">انتهى الوقت</h2>
                     <p className="text-gray-400 mb-8">لم تستطع كشف اللغز في الوقت المحدد.</p>
                     <button 
                        onClick={handleRetry}
                        className="w-full max-w-xs py-4 bg-gray-800 border border-gray-600 text-white font-bold text-lg rounded-2xl active:scale-95 transition-all hover:bg-gray-700"
                     >
                        حاول مرة أخرى
                     </button>
                </div>
            )}
        </div>
      )}
    </div>
  );
};

export default VisualRiddle;