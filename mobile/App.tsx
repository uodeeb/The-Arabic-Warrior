import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, SafeAreaView, StatusBar } from 'react-native';
import { NativeWindStyleSheet } from "nativewind";
import { GameScreen, User } from './src/types';
import { INITIAL_USER, getTierForLevel } from './src/constants';
import MainMenu from './src/components/MainMenu';
import VisualRiddle from './src/components/VisualRiddle';
import ProfileScreen from './src/components/ProfileScreen';
import GuildWar from './src/components/GuildWar';
import SplashScreen from './src/components/SplashScreen';
import { soundService } from './src/services/soundService';

NativeWindStyleSheet.setOutput({
  default: "native",
});

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<GameScreen>(GameScreen.STUDIO_SPLASH);
  const [user, setUser] = useState<User>(INITIAL_USER);

  // Transition Logic
  const navigateTo = useCallback((screen: GameScreen) => {
    if (screen === currentScreen) return;
    soundService.playTap();
    setCurrentScreen(screen);
  }, [currentScreen]);

  const addXp = useCallback((amount: number) => {
    setUser(prev => {
      // Simple XP Logic (Full logic in next phase)
      return { ...prev, xp: prev.xp + amount };
    });
  }, []);

  const renderContent = () => {
    switch (currentScreen) {
      case GameScreen.STUDIO_SPLASH:
        return <SplashScreen type="STUDIO" onComplete={() => setCurrentScreen(GameScreen.GAME_SPLASH)} />;
      case GameScreen.GAME_SPLASH:
        return <SplashScreen type="GAME" onComplete={() => setCurrentScreen(GameScreen.MAIN_MENU)} />;
      case GameScreen.MAIN_MENU:
        return <MainMenu onNavigate={navigateTo} />;
      case GameScreen.VISUAL_RIDDLE:
        return <VisualRiddle userTier={user.tier} addXp={addXp} onBack={() => navigateTo(GameScreen.MAIN_MENU)} />;
      case GameScreen.PROFILE:
        return <ProfileScreen user={user} onBack={() => navigateTo(GameScreen.MAIN_MENU)} />;
      case GameScreen.GUILD:
        return <GuildWar onBack={() => navigateTo(GameScreen.MAIN_MENU)} />;
      default:
        return <MainMenu onNavigate={navigateTo} />;
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-black">
      <StatusBar barStyle="light-content" />
      {renderContent()}
    </SafeAreaView>
  );
}
