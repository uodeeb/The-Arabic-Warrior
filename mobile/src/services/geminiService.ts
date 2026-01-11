import { GoogleGenAI } from "@google/genai";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DifficultyTier } from '../types';

// TODO: Move API Key to .env file in production
const API_KEY = "YOUR_API_KEY_HERE"; // Placeholder - User needs to set this
const ai = new GoogleGenAI({ apiKey: API_KEY });

// --- CONFIGURATION ---
const CACHE_PREFIX = 'img_cache_v3_'; 

const getCachedImage = async (key: string): Promise<string | null> => {
  try { return await AsyncStorage.getItem(CACHE_PREFIX + key); } catch (e) { return null; }
};

const setCachedImage = async (key: string, url: string) => {
  try {
     // Simple cache limit check could be implemented here
     await AsyncStorage.setItem(CACHE_PREFIX + key, url); 
  } catch (e) { console.warn('Cache write failed', e); }
};

// --- DATA & HELPERS ---
const ARABIC_ALPHABET = "ابتثجحخدذرزسشصضطظعغفقكلمنهوي";

const SCENE_CONTEXTS = [
  "A busy ancient souq with colorful spices",
  "A futuristic laboratory with glowing screens",
  "A serene desert oasis at sunset",
  "A cluttered artist's studio full of paints",
  "A stormy ocean with a pirate ship",
  "A quiet zen garden with cherry blossoms",
  "A messy mechanic's garage with tools",
  "A royal palace throne room",
  "A dense rainforest with exotic birds",
  "A snowy village in the mountains",
  "An underwater coral reef with fish",
  "A cozy grandmother's kitchen baking bread",
  "An astronomer's observatory looking at stars",
  "A dusty antique shop full of clocks",
  "A cyberpunk street food stall",
  "A bedouin tent under the stars",
  "A library full of floating magical books",
  "An ancient cave with glowing crystals",
  "A floating city in the clouds",
  "A blacksmith's forge with glowing iron",
  "A pharaonic tomb with golden statues"
];

const WORD_CATEGORIES = [
  "Rare Fruits & Vegetables",
  "Ancient Weapons",
  "Musical Instruments",
  "Astronomy Equipment",
  "Maritime Tools",
  "Desert Wildlife",
  "Geometric Shapes",
  "Precious Gemstones",
  "Medieval Clothing",
  "Scientific Glassware",
  "Carpentry Tools",
  "Mythical Artifacts",
  "Alchemy Ingredients",
  "Royal Jewelry",
  "Architecture Elements"
];

const getRandomContext = () => SCENE_CONTEXTS[Math.floor(Math.random() * SCENE_CONTEXTS.length)];
const getRandomCategory = () => WORD_CATEGORIES[Math.floor(Math.random() * WORD_CATEGORIES.length)];

// --- LOGIC: LETTER GENERATION ---
const generateScrambledLetters = (word: string, tier: DifficultyTier): string[] => {
    let totalCount = 12; 
    const answerChars = word.split('');
    const uniqueAnswerChars = new Set(answerChars);

    // Fill distractors
    const distractors: string[] = [];
    let safetyCounter = 0;
    while ((answerChars.length + distractors.length) < totalCount && safetyCounter < 100) {
        const char = ARABIC_ALPHABET[Math.floor(Math.random() * ARABIC_ALPHABET.length)];
        if (!uniqueAnswerChars.has(char) && !distractors.includes(char)) {
            distractors.push(char);
        }
        safetyCounter++;
    }

    const combined = [...answerChars, ...distractors];
    // Shuffle
    for (let i = combined.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [combined[i], combined[j]] = [combined[j], combined[i]];
    }
    return combined;
};

// --- MAIN SERVICE ---
export const geminiService = {
  
  async generateRiddle(tier: DifficultyTier) {
    // 1. Generate Concept (Mock for now to save API calls during dev)
    // In production, you would call ai.generateContent() here
    
    // Placeholder mock response
    return {
      imageUrl: 'https://placehold.co/600x400/png', // Valid placeholder
      question: "ما هو الشيء الذي كلما زاد نقص؟",
      answer: "العمر",
      scrambledLetters: generateScrambledLetters("العمر", tier),
      hint: "يمشي بلا أرجل",
      id: Date.now().toString(),
      theme: "Standard Arabic",
      difficulty: tier
    };
  }
};
