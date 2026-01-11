export enum GameScreen {
  STUDIO_SPLASH = 'STUDIO_SPLASH',
  GAME_SPLASH = 'GAME_SPLASH',
  MAIN_MENU = 'MAIN_MENU',
  VISUAL_RIDDLE = 'VISUAL_RIDDLE',
  GUILD = 'GUILD',
  PROFILE = 'PROFILE'
}

export enum GameTheme {
  STANDARD = 'Standard Arabic',
  EGYPTIAN = 'Egyptian Dialect',
  HISTORY = 'Ancient History'
}

export enum DifficultyTier {
  NOVICE = 'Novice Scribe',         // Lvl 1-10
  SKILLED = 'Skilled Calligrapher', // Lvl 11-30
  MASTER = 'Master Linguist',       // Lvl 31-60
  GRAND = 'Grand Scribe'            // Lvl 61+
}

export interface User {
  id: string;
  name: string;
  level: number;
  xp: number;
  maxXp: number;
  tier: DifficultyTier;
  ink: number; // Energy resource
  gold: number;
  guildId?: string;
  gamesPlayed: number;
  wins: number;
}

export interface RiddleData {
  imageUrl: string;
  question: string;
  answer: string;
  scrambledLetters: string[];
  hint: string;
  id: string;
  theme: GameTheme;
  difficulty: DifficultyTier;
  visualDescription?: string;
}

export interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  timestamp: number;
  isSystem?: boolean;
}

export interface GuildMember {
  id: string;
  name: string;
  score: number;
  rank: number;
}

export interface RootTile {
  id: string;
  letter: string;
  isRoot: boolean;
  isBonus?: boolean;
}