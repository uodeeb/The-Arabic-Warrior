import React from 'react';
import { View, Text, Image, ScrollView, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { User } from '../types';

interface ProfileScreenProps {
  user: User;
  onBack: () => void;
}

const ProfileScreen: React.FC<ProfileScreenProps> = ({ user, onBack }) => {
  return (
    <View className="flex-1 bg-black">
      {/* Top Navigation Bar */}
      <View className="flex-row items-center px-4 py-4 z-10">
        <TouchableOpacity onPress={onBack}>
          <Text className="text-amber-500 text-lg">⬅ Back</Text>
        </TouchableOpacity>
        <Text className="text-white text-xl font-bold ml-4">Profile</Text>
      </View>

      <ScrollView className="flex-1 px-4 pb-24" showsVerticalScrollIndicator={false}>
        {/* Header Profile Card */}
        <View className="relative rounded-3xl mb-6 overflow-hidden border border-amber-500/20 bg-gray-900">
           {/* Top Gold Line */}
           <LinearGradient
             colors={['#d97706', '#facc15', '#d97706']}
             start={{ x: 0, y: 0 }}
             end={{ x: 1, y: 0 }}
             className="h-1 w-full absolute top-0"
           />
           
           <View className="items-center p-6">
              {/* Avatar Container */}
              <View className="mb-4 shadow-2xl shadow-amber-500/40">
                <LinearGradient
                  colors={['#fbbf24', '#b45309']}
                  className="w-24 h-24 rounded-full p-1 justify-center items-center"
                >
                  <View className="w-full h-full rounded-full bg-black overflow-hidden justify-center items-center">
                      <Image 
                        source={require('../../assets/logo.png')} 
                        className="w-full h-full"
                        resizeMode="contain"
                      />
                  </View>
                </LinearGradient>
                
                {/* Level Badge */}
                <View className="absolute -bottom-2 left-0 right-0 items-center">
                    <View className="bg-black/90 px-3 py-1 rounded-full border border-amber-600">
                        <Text className="text-amber-500 text-xs font-bold">LVL {user.level}</Text>
                    </View>
                </View>
              </View>

              <Text className="text-2xl font-black text-white mb-1">{user.name}</Text>
              <Text className="text-amber-500 text-sm font-bold tracking-widest uppercase mb-4">{user.tier}</Text>

              {/* XP Bar */}
              <View className="w-full max-w-[200px] h-2 bg-gray-800 rounded-full overflow-hidden relative mb-2">
                 <LinearGradient
                    colors={['#b45309', '#f59e0b']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    className="h-full absolute left-0 top-0"
                    style={{ width: `${Math.min((user.xp / user.maxXp) * 100, 100)}%` }}
                 />
              </View>
              <Text className="text-[10px] text-gray-500 font-mono">{user.xp} / {user.maxXp} XP</Text>
           </View>
        </View>

        {/* Stats Grid */}
        <View className="flex-row flex-wrap justify-between gap-y-3 mb-6">
           <StatCard icon="🏆" value={user.wins.toString()} label="Wins" />
           <StatCard icon="📜" value={user.gamesPlayed.toString()} label="Games" />
           <StatCard icon="💰" value={user.gold.toString()} label="Gold" valueColor="text-amber-400" />
           <StatCard icon="💧" value={user.ink.toString()} label="Ink" valueColor="text-blue-400" />
        </View>

        {/* Guild Section (Mini) */}
        <View className="p-5 rounded-2xl border-r-4 border-r-red-600 bg-gray-900 mb-8">
          <View className="flex-row items-center gap-2 mb-2">
            <Text className="text-red-500 text-lg">⚔️</Text>
            <Text className="text-white font-bold">Guild</Text>
          </View>
          <Text className="text-gray-400 text-sm mb-4">Writers Guild • Rank #4</Text>
          <TouchableOpacity className="w-full py-3 bg-gray-800 rounded-lg items-center">
            <Text className="text-gray-300 font-bold text-sm">Open Guild Hall</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

// Helper Component for Stats
const StatCard = ({ icon, value, label, valueColor = "text-white" }: { icon: string, value: string, label: string, valueColor?: string }) => (
    <View className="bg-[#111] p-4 rounded-2xl border border-gray-800 items-center w-[48%]">
        <Text className="text-2xl mb-1">{icon}</Text>
        <Text className={`text-xl font-bold ${valueColor}`}>{value}</Text>
        <Text className="text-xs text-gray-500 uppercase">{label}</Text>
    </View>
);

export default ProfileScreen;
