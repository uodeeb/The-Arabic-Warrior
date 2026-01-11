import { DifficultyTier, RootTile } from './types';

export const APP_NAME = "المحارب العربي";

export const INITIAL_USER = {
  id: 'user_123',
  name: 'المحارب العربي',
  level: 1,
  xp: 0,
  maxXp: 100,
  tier: DifficultyTier.NOVICE,
  ink: 80,
  gold: 1250,
  guildId: 'guild_alpha',
  gamesPlayed: 0,
  wins: 0
};

// XP Rewards
export const XP_REWARDS = {
  RIDDLE_WIN: 50,
  GUILD_WIN: 200
};

// Time Limits per Tier (Seconds)
export const TIME_LIMITS_SEC = {
  [DifficultyTier.NOVICE]: 90,
  [DifficultyTier.SKILLED]: 60,
  [DifficultyTier.MASTER]: 45,
  [DifficultyTier.GRAND]: 30
};

export const getTierForLevel = (level: number): DifficultyTier => {
  if (level <= 10) return DifficultyTier.NOVICE;
  if (level <= 30) return DifficultyTier.SKILLED;
  if (level <= 60) return DifficultyTier.MASTER;
  return DifficultyTier.GRAND;
};

export const MOCK_ROOT_GRID: RootTile[] = [
  { id: '1', letter: 'ك', isRoot: true },
  { id: '2', letter: 'ت', isRoot: true },
  { id: '3', letter: 'ب', isRoot: true },
  { id: '4', letter: 'م', isRoot: false },
  { id: '5', letter: 'س', isRoot: false },
  { id: '6', letter: 'ج', isRoot: false },
  { id: '7', letter: 'د', isRoot: false },
  { id: '8', letter: 'ر', isRoot: false },
  { id: '9', letter: 'ع', isRoot: false, isBonus: true },
  { id: '10', letter: 'ل', isRoot: false },
  { id: '11', letter: 'م', isRoot: false },
  { id: '12', letter: 'ي', isRoot: false },
  { id: '13', letter: 'ق', isRoot: false },
  { id: '14', letter: 'ر', isRoot: false },
  { id: '15', letter: 'أ', isRoot: false },
  { id: '16', letter: 'ة', isRoot: false },
];