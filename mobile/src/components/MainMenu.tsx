import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { GameScreen } from '../types';

interface MainMenuProps {
  onNavigate: (screen: GameScreen) => void;
}

const MainMenu: React.FC<MainMenuProps> = ({ onNavigate }) => {
  return (
    <View className="flex-1 items-center justify-end pb-24 px-8 bg-[#050505]">
      {/* Background Ambience */}
      <View className="absolute inset-0 z-0">
          <Image 
            source={require('../../assets/logo.png')} 
            className="absolute w-full h-full opacity-5 scale-150"
            resizeMode="cover"
            blurRadius={2}
          />
          <LinearGradient
            colors={['rgba(0,0,0,1)', 'transparent', 'rgba(0,0,0,1)']}
            className="absolute inset-0"
          />
      </View>
      
      {/* Floating Orbs (Static for now, can animate with Reanimated later) */}
      <View className="absolute top-1/4 left-10 w-32 h-32 bg-amber-600/20 rounded-full blur-3xl" />
      <View className="absolute bottom-1/3 right-10 w-40 h-40 bg-red-900/20 rounded-full blur-3xl" />

      {/* Main Content */}
      <View className="relative z-10 w-full max-w-xs space-y-4 mb-8">
        
        {/* Logo/Title Area */}
        <View className="mb-12 items-center">
             <View className="w-24 h-24 mb-4 rounded-full p-0.5 shadow-amber-600 shadow-2xl bg-amber-600">
                <View className="w-full h-full bg-black rounded-full items-center justify-center overflow-hidden">
                   <Image 
                     source={require('../../assets/logo.png')} 
                     className="w-16 h-16" 
                     resizeMode="contain"
                   />
                </View>
             </View>
             <Text className="text-4xl font-black text-white mb-2 tracking-wide text-center">المحارب العربي</Text>
             <Text className="text-amber-500/60 text-xs tracking-[0.3em] uppercase">Forged in Gold</Text>
        </View>

        <TouchableOpacity
          onPress={() => onNavigate(GameScreen.VISUAL_RIDDLE)}
          className="w-full"
        >
          <LinearGradient
            colors={['#f59e0b', '#d97706']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            className="w-full py-5 rounded-2xl border-t border-amber-300 shadow-lg shadow-amber-600/40"
          >
            <View className="flex-row items-center justify-center gap-2">
               <Text className="text-xl">⚔️</Text> 
               <Text className="font-black text-xl text-black">ابدأ المغامرة</Text>
            </View>
          </LinearGradient>
        </TouchableOpacity>

        <View className="flex-row gap-3">
            <TouchableOpacity
              onPress={() => onNavigate(GameScreen.PROFILE)}
              className="flex-1 py-4 bg-gray-900/60 rounded-2xl border border-gray-700"
            >
              <Text className="text-center font-bold text-sm text-gray-300">👤 الملف الشخصي</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => onNavigate(GameScreen.GUILD)}
              className="flex-1 py-4 bg-gray-900/60 rounded-2xl border border-gray-700"
            >
              <Text className="text-center font-bold text-sm text-gray-300">🏰 القبيلة</Text>
            </TouchableOpacity>
        </View>
      </View>

      <Text className="text-[10px] text-gray-600 font-mono tracking-widest z-10 mb-4 opacity-50">
        THE ARABIAN WARRIOR © 2024
      </Text>
    </View>
  );
};

export default MainMenu;
