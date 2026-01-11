import { Audio } from 'expo-av';

class SoundService {
  private isMuted: boolean = false;
  private soundObjects: Audio.Sound[] = [];

  constructor() {
    Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
    });
  }

  // --- Helpers ---
  private async playSound(source: any, volume: number = 1.0) {
    if (this.isMuted) return;
    try {
      const { sound } = await Audio.Sound.createAsync(source, { volume });
      this.soundObjects.push(sound);
      
      // Auto-cleanup after playback
      sound.setOnPlaybackStatusUpdate(async (status) => {
        if (status.isLoaded && status.didJustFinish) {
          await sound.unloadAsync();
          this.soundObjects = this.soundObjects.filter(s => s !== sound);
        }
      });

      await sound.playAsync();
    } catch (e) {
      console.error("Sound playback failed", e);
    }
  }

  // --- Sound Effects (Mapped to existing web methods) ---

  // Soft, high-pitched click for UI elements (Glass theme)
  // Replaced with a system sound approximation or custom file in future
  public async playTap() {
    // For now, we simulate with a very short beep if no assets
    // ideally, you should add .mp3 files to assets/sounds/
    // await this.playSound(require('../../assets/sounds/tap.mp3'), 0.1); 
    console.log("🎵 Play Tap"); 
  }

  // Deeper, thud-like click for Stone tiles
  public async playStoneClick() {
     // await this.playSound(require('../../assets/sounds/stone.mp3'), 0.2);
     console.log("🎵 Play Stone Click");
  }

  // Ascending Major Arpeggio for success
  public async playSuccess() {
    // await this.playSound(require('../../assets/sounds/success.mp3'), 0.3);
    console.log("🎵 Play Success");
  }

  // Harsh buzz for error
  public async playError() {
    // await this.playSound(require('../../assets/sounds/error.mp3'), 0.2);
    console.log("🎵 Play Error");
  }

  // --- State Management ---
  public toggleMute() {
    this.isMuted = !this.isMuted;
    return this.isMuted;
  }
}

export const soundService = new SoundService();
