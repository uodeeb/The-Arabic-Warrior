import React, { useEffect, useState } from 'react';
import { View, Text, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface SplashScreenProps {
  type: 'STUDIO' | 'GAME';
  onComplete: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ type, onComplete }) => {
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    setAnimate(true);
    const timer = setTimeout(() => {
      onComplete();
    }, 3500);
    return () => clearTimeout(timer);
  }, [onComplete]);

  if (type === 'STUDIO') {
    return (
      <View className="flex-1 bg-black items-center justify-center">
        <View className={`items-center transition-opacity duration-1000 ${animate ? 'opacity-100' : 'opacity-0'}`}>
           <Text className="text-4xl font-black text-gray-200 tracking-widest text-center mb-4">
             EGYPHS
           </Text>
           <Text className="text-amber-600 text-xs tracking-[0.5em] text-center uppercase">
             Entertainment
           </Text>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#050505] items-center justify-center">
      {/* Background Gradient */}
      <LinearGradient
        colors={['rgba(66, 32, 6, 0.2)', 'transparent', 'black']}
        className="absolute inset-0"
      />
      
      <View className={`items-center transition-all duration-1000 ${animate ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
         {/* Logo Container */}
         <View className="w-48 h-48 mb-8 rounded-full bg-gradient-to-b from-amber-500/20 to-transparent p-1 justify-center items-center">
            <View className="w-full h-full rounded-full bg-black/50 justify-center items-center border border-amber-500/30 shadow-2xl shadow-amber-500/20">
              <Image 
                source={require('../../assets/logo.png')} 
                className="w-32 h-32"
                resizeMode="contain"
              />
            </View>
         </View>

         {/* Title */}
         <Text className="text-3xl font-black text-transparent text-white text-center mb-2">
           THE ARABIC
         </Text>
         <Text className="text-5xl font-black text-amber-500 text-center mb-8 shadow-amber-500/50">
           WARRIOR
         </Text>
         
         <Text className="text-gray-500 text-xs tracking-[0.3em] uppercase">
           Journey of the Scribe
         </Text>
      </View>
    </View>
  );
};

export default SplashScreen;
