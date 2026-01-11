import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { View, Text, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { NativeWindStyleSheet } from "nativewind";
import { RiddleData, GameTheme, DifficultyTier } from '../types';
import { generateRiddle } from '../services/geminiService';
import { soundService } from '../services/soundService';
import { XP_REWARDS, TIME_LIMITS_SEC } from '../constants';
import { LinearGradient } from 'expo-linear-gradient';

interface VisualRiddleProps {
  userTier: DifficultyTier;
  addXp: (amount: number) => void;
  onBack: () => void;
}

interface FloatingLetter {
  index: number;
  char: string;
  left: number;
  top: number;
  delay: number;
}

const VisualRiddle: React.FC<VisualRiddleProps> = ({ userTier, addXp, onBack }) => {
  const [riddle, setRiddle] = useState<RiddleData | null>(null);
  const [loading, setLoading] = useState(false);
  const [userGuess, setUserGuess] = useState<string[]>([]);
  const [usedIndices, setUsedIndices] = useState<number[]>([]); 
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [selectedTheme, setSelectedTheme] = useState<GameTheme>(GameTheme.STANDARD);
  const [showHint, setShowHint] = useState(false);
  const [riddleSequence, setRiddleSequence] = useState(0); 
  
  // Timer State
  const [timeLeft, setTimeLeft] = useState(TIME_LIMITS_SEC[DifficultyTier.NOVICE]);
  const [totalTime, setTotalTime] = useState(TIME_LIMITS_SEC[DifficultyTier.NOVICE]);

  // --- FLOATING CONSTELLATION LOGIC (Simplified for Mobile) ---
  const floatingLetters = useMemo<FloatingLetter[]>(() => {
    if (!riddle) return [];
    
    // Grid Logic for Mobile (Responsive)
    return riddle.scrambledLetters.map((char, i) => ({
        index: i,
        char,
        left: 0, // Handled by Flexbox in Native
        top: 0,
        delay: Math.random() * 2 
    }));
  }, [riddle]);

  // --- FETCHING LOGIC ---
  const fetchRiddle = useCallback(async () => {
    setRiddle(null); 
    setLoading(true);
    setStatus('playing');
    setUserGuess([]);
    setUsedIndices([]);
    setShowHint(false);
    
    const limit = TIME_LIMITS_SEC[userTier] || 60;
    setTotalTime(limit);
    setTimeLeft(limit);

    try {
        const data = await generateRiddle(selectedTheme, userTier);
        setRiddle(data);
    } catch (e) {
        console.error("Failed to load riddle", e);
    } finally {
        setLoading(false);
    }
  }, [selectedTheme, userTier]);

  useEffect(() => {
    fetchRiddle();
  }, [riddleSequence, selectedTheme]);

  // Timer Countdown Logic
  useEffect(() => {
    if (status !== 'playing' || loading || !riddle) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setStatus('lost');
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
      setTimeLeft(prev => Math.max(0, prev - 5));
    }
  };

  const handleNextLevel = () => {
      setRiddleSequence(prev => prev + 1);
  };

  const handleRetry = () => {
      setRiddleSequence(prev => prev + 1); 
  };

  // Render Helpers
  if (loading) {
    return (
      <View className="flex-1 bg-black items-center justify-center">
        <ActivityIndicator size="large" color="#f59e0b" />
        <Text className="text-amber-500 mt-4">Generating Ancient Wisdom...</Text>
      </View>
    );
  }

  if (!riddle) return null;

  return (
    <View className="flex-1 bg-black">
      {/* Top Bar */}
      <View className="flex-row items-center justify-between px-4 py-4 z-10">
        <TouchableOpacity onPress={onBack}>
          <Text className="text-amber-500 text-lg">⬅ Exit</Text>
        </TouchableOpacity>
        <View className="flex-row items-center gap-2">
            <Text className="text-white font-bold">{timeLeft}s</Text>
            <View className="w-24 h-2 bg-gray-800 rounded-full overflow-hidden">
                <View 
                    className="h-full bg-amber-500" 
                    style={{ width: `${(timeLeft / totalTime) * 100}%` }} 
                />
            </View>
        </View>
      </View>

      {/* Image Container */}
      <View className="flex-1 items-center justify-center px-4">
        <View className="w-full aspect-square max-w-sm rounded-2xl overflow-hidden border-2 border-amber-500/30 shadow-2xl bg-gray-900">
            <Image 
                source={{ uri: riddle.imageUrl }} 
                className="w-full h-full"
                resizeMode="cover"
            />
        </View>
        
        <Text className="text-white text-center mt-6 text-xl font-bold px-4" style={{ direction: 'rtl' }}>
            {riddle.question}
        </Text>

        {showHint && (
            <Text className="text-amber-300/80 text-center mt-2 text-sm">
                Hint: {riddle.hint}
            </Text>
        )}
      </View>

      {/* Answer Slots */}
      <View className="flex-row justify-center gap-2 mb-6 h-12">
        {Array.from({ length: riddle.answer.length }).map((_, i) => (
            <View 
                key={i} 
                className={`w-10 h-12 border-b-2 items-center justify-center ${
                    userGuess[i] ? 'border-amber-500' : 'border-gray-700'
                }`}
            >
                <Text className="text-white text-2xl font-bold">
                    {userGuess[i] || ''}
                </Text>
            </View>
        ))}
      </View>

      {/* Controls */}
      <View className="flex-row justify-between px-8 mb-4">
        <TouchableOpacity onPress={() => setShowHint(true)} className="p-2">
            <Text className="text-xs text-amber-500">💡 Hint</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleBackspace} className="p-2">
            <Text className="text-xs text-red-400">⌫ Delete</Text>
        </TouchableOpacity>
      </View>

      {/* Letter Grid */}
      <View className="flex-row flex-wrap justify-center gap-3 px-4 pb-8">
        {floatingLetters.map((item) => {
            const isUsed = usedIndices.includes(item.index);
            return (
                <TouchableOpacity
                    key={item.index}
                    onPress={() => handleLetterTap(item.char, item.index)}
                    disabled={isUsed || status !== 'playing'}
                    className={`w-14 h-14 rounded-xl items-center justify-center border ${
                        isUsed 
                        ? 'bg-gray-900 border-gray-800 opacity-30' 
                        : 'bg-gray-800 border-amber-500/30'
                    }`}
                >
                    <Text className="text-white text-2xl font-bold">{item.char}</Text>
                </TouchableOpacity>
            );
        })}
      </View>

      {/* Check Button */}
      {userGuess.length === riddle.answer.length && status === 'playing' && (
        <View className="absolute bottom-8 left-0 right-0 items-center px-4">
            <TouchableOpacity 
                onPress={handleSubmit}
                className="w-full max-w-sm py-4 bg-amber-600 rounded-2xl shadow-lg"
            >
                <Text className="text-black text-center font-bold text-xl">CHECK ANSWER</Text>
            </TouchableOpacity>
        </View>
      )}

      {/* Result Modal Overlay */}
      {status !== 'playing' && (
        <View className="absolute inset-0 bg-black/80 items-center justify-center z-50 px-8">
            <View className="w-full bg-gray-900 p-8 rounded-3xl border border-amber-500/50 items-center">
                <Text className="text-4xl mb-4">{status === 'won' ? '🎉' : '💀'}</Text>
                <Text className="text-white text-2xl font-bold mb-2">
                    {status === 'won' ? 'VICTORY' : 'DEFEAT'}
                </Text>
                <Text className="text-gray-400 text-center mb-6">
                    {status === 'won' 
                        ? `You earned ${XP_REWARDS.RIDDLE_WIN} XP!` 
                        : `The answer was: ${riddle.answer}`
                    }
                </Text>

                <TouchableOpacity 
                    onPress={status === 'won' ? handleNextLevel : handleRetry}
                    className="w-full py-4 bg-amber-500 rounded-xl"
                >
                    <Text className="text-black text-center font-bold">
                        {status === 'won' ? 'NEXT RIDDLE' : 'TRY AGAIN'}
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
      )}
    </View>
  );
};

export default VisualRiddle;
