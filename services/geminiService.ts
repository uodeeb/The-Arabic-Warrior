import { GoogleGenAI, Type } from "@google/genai";
import { RiddleData, GameTheme, DifficultyTier } from '../types';

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });

// --- STRATEGIC CONFIGURATION ---
const IMAGE_PROVIDERS = {
  // PRIORITY 1: Gemini (Uses API Key - High Quality, Consistent)
  PRIMARY: {
    name: 'Gemini 2.5 Flash',
    model: 'gemini-2.5-flash-image' // Nano Banana Series as per SDK guide
  },
  // PRIORITY 2: Pollinations (Free, Fallback)
  SECONDARY: {
    name: 'Pollinations.ai',
    getUrl: (prompt: string, seed: number) => 
      `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=720&height=1280&nologo=true&seed=${seed}&model=flux`
  }
};

const CACHE_PREFIX = 'img_cache_v3_'; // Versioned cache
const getCachedImage = (key: string) => {
  try { return sessionStorage.getItem(CACHE_PREFIX + key); } catch (e) { return null; }
};
const setCachedImage = (key: string, url: string) => {
  try {
     if (sessionStorage.length > 30) sessionStorage.clear();
     sessionStorage.setItem(CACHE_PREFIX + key, url); 
  } catch (e) { console.warn('Cache full'); }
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

/**
 * Generates a pool of scrambled letters including the target word and distractors.
 * Standardized to 12 letters for the grid.
 */
const generateScrambledLetters = (word: string, tier: DifficultyTier): string[] => {
    let totalCount = 12; 

    const answerChars = word.split('');
    const uniqueAnswerChars = new Set(answerChars);

    // 2. Fill distractors
    const distractors: string[] = [];
    let safetyCounter = 0;
    while ((answerChars.length + distractors.length) < totalCount && safetyCounter < 100) {
        const char = ARABIC_ALPHABET[Math.floor(Math.random() * ARABIC_ALPHABET.length)];
        if (!uniqueAnswerChars.has(char) && !distractors.includes(char)) {
            distractors.push(char);
        }
        safetyCounter++;
    }

    // 3. Combine and Shuffle
    const combined = [...answerChars, ...distractors];
    // Fisher-Yates Shuffle
    for (let i = combined.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [combined[i], combined[j]] = [combined[j], combined[i]];
    }

    return combined;
};

// --- IMAGE PIPELINE ---

async function generateImagePipeline(prompt: string, seed: number): Promise<string> {
  const cacheKey = btoa(prompt.substring(0, 50) + seed);
  const cached = getCachedImage(cacheKey);
  if (cached) return cached;

  // 1. Try Gemini (Primary)
  try {
    const response = await ai.models.generateContent({
      model: IMAGE_PROVIDERS.PRIMARY.model,
      contents: { parts: [{ text: prompt }] },
      config: { imageConfig: { aspectRatio: "9:16" } }
    });
    
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          const base64Url = `data:image/png;base64,${part.inlineData.data}`;
          setCachedImage(cacheKey, base64Url);
          return base64Url;
        }
      }
    }
  } catch (e) { 
    console.warn("Gemini Image Gen failed, using fallback..."); 
  }

  // 2. Try Pollinations (Secondary)
  try {
    const url = IMAGE_PROVIDERS.SECONDARY.getUrl(prompt, seed);
    return url;
  } catch (e) { }

  return "https://placehold.co/720x1280/1a1a1a/FFF?text=Visual+Load+Error";
}

// --- LOCAL FALLBACK ---

const LOCAL_RIDDLES = [
    { word: "فانوس", question: "في عتمة الليل، ابحث عن الحارس الذي يحمل النور في جوفه.", hint: "يستخدم في رمضان", visual: "A glowing ornate Arabic lantern fanoos hanging in a dark alley, magical atmosphere, cinematic lighting" },
    { word: "اسطرلاب", question: "بين خرائط السماء، أين هي تلك الأداة التي قرأ بها القدماء النجوم؟", hint: "أداة فلكية قديمة", visual: "An ancient brass astrolabe resting on old maps, cinematic lighting, 8k resolution" },
    { word: "رمان", question: "ابحث عن الكنز الأحمر المخبأ داخل صندوق خشبي طبيعي.", hint: "بداخلها حبات حمراء", visual: "A split pomegranate fruit with ruby red seeds, realistic oil painting style, dramatic light" },
    { word: "خنجر", question: "في خصر المحارب يلمع شيء حاد ليس بسيف.. هل تراه؟", hint: "سلاح قصير", visual: "A traditional curved arabian dagger khanjar with jeweled hilt, laying on velvet" },
    { word: "ريشة", question: "أداة خفيفة الوزن، كانت يوماً جناحاً لطائر، واليوم هي لسان الكاتب.", hint: "تستخدم للكتابة بالحبر", visual: "A white feather quill pen resting on parchment paper with ink pot, candlelight" },
    { word: "بوصلة", question: "لا تملك عينين، ولكنها تعرف دائماً أين يقع الشمال.", hint: "تستخدم في الملاحة", visual: "An antique golden compass on a ship deck, ocean background, fantasy art" },
    { word: "مفتاح", question: "صغير الحجم، لكنه القادر الوحيد على فتح الأبواب المغلقة.", hint: "يوضع في القفل", visual: "An ancient rusty iron key floating in magical dust, glowing runes" },
    { word: "تاج", question: "رمز الملك والسلطة، يوضع فوق الرؤوس ويلمع بالذهب.", hint: "يرتديه الملك", visual: "A royal golden crown with jewels on a velvet pillow, spotlight" }
];

const generateLocalRiddleData = (tier: DifficultyTier, theme: GameTheme): RiddleData & { visualDescription: string } => {
    const base = LOCAL_RIDDLES[Math.floor(Math.random() * LOCAL_RIDDLES.length)];
    const scrambled = generateScrambledLetters(base.word, tier);
    return {
        id: `local-${Date.now()}`,
        question: base.question,
        answer: base.word,
        scrambledLetters: scrambled,
        hint: base.hint,
        imageUrl: '',
        visualDescription: base.visual,
        theme,
        difficulty: tier
    };
};

// --- MAIN GENERATOR ---

export const generateRiddle = async (theme: GameTheme = GameTheme.STANDARD, tier: DifficultyTier = DifficultyTier.NOVICE): Promise<RiddleData> => {
  let riddleBaseData: Partial<RiddleData> & { visualDescription: string };
  // Add timestamp to seed to prevent "same level" glitch
  const randomSeed = Math.floor(Math.random() * 999999) + Date.now();

  try {
    const themeContext = theme === GameTheme.EGYPTIAN ? "Theme: Egyptian Folklore." : "Theme: Fantasy Adventure.";
    const prompt = `
      GENERATE A UNIQUE ARABIC RIDDLE.
      PARAMETERS:
      - Scene: "${getRandomContext()}"
      - Category: "${getRandomCategory()}"
      - ${themeContext}
      - Seed: ${randomSeed}
      - Target word length: 3-5 letters.

      OUTPUT JSON (NO MARKDOWN):
      {
        "word": "Arabic answer word (noun)",
        "mission": "Immersive Arabic mission text describing object in scene",
        "hint": "Arabic hint",
        "visualDescription": "Detailed English image prompt for the object"
      }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            word: { type: Type.STRING },
            mission: { type: Type.STRING },
            hint: { type: Type.STRING },
            visualDescription: { type: Type.STRING }
          },
          required: ["word", "mission", "hint", "visualDescription"]
        }
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    if (!parsed.word) throw new Error("Invalid");
    
    const scrambled = generateScrambledLetters(parsed.word, tier);

    riddleBaseData = {
        question: parsed.mission,
        answer: parsed.word,
        hint: parsed.hint,
        scrambledLetters: scrambled,
        visualDescription: parsed.visualDescription
    };

  } catch (error) {
    console.warn("Falling back to local logic", error);
    riddleBaseData = generateLocalRiddleData(tier, theme);
  }

  // Image Generation
  // Adding "no text, clear view" to prompt to improve usability
  const imagePrompt = `${riddleBaseData.visualDescription}, ${tier === DifficultyTier.NOVICE ? 'single isolated object' : 'object hidden in scene'}, mystical cinematic lighting, 8k, detailed, no text`;
  const imageUrl = await generateImagePipeline(imagePrompt, randomSeed);

  return {
    id: Date.now().toString(),
    question: riddleBaseData.question!,
    answer: riddleBaseData.answer!,
    scrambledLetters: riddleBaseData.scrambledLetters!,
    hint: riddleBaseData.hint!,
    imageUrl: imageUrl,
    theme: theme,
    difficulty: tier,
    visualDescription: riddleBaseData.visualDescription
  };
};