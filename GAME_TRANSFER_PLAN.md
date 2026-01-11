# Game Transfer Process Plan: The Arabic Warrior (Web to Mobile)

## 1. Pre-Transfer Preparation

### 1.1 Inventory of Assets
**Source Code:**
- **Core Logic:** `App.tsx` (State management, Navigation)
- **Components:**
  - `MainMenu.tsx` (UI, Navigation)
  - `VisualRiddle.tsx` (Game Logic)
  - `ProfileScreen.tsx` (User Stats)
  - `GuildWar.tsx` (Multiplayer placeholder)
  - `SplashScreen.tsx` (Loading)
- **Services:**
  - `soundService.ts` (AudioContext - **Requires Rewrite**)
  - `geminiService.ts` (Google GenAI, SessionStorage - **Requires Rewrite**)
- **Data Models:**
  - `types.ts` (Interfaces)
  - `constants.ts` (Config, Mock Data)

**Art Assets:**
- `logo.png`
- `Logo00.jfif`
- `Logo00_upscayl_1x_digital-art-4x.png`

**Dependencies Analysis:**
| Web Dependency | Mobile Equivalent | Status |
| :--- | :--- | :--- |
| `react`, `react-dom` | `react`, `react-native` | Core |
| `@google/genai` | `@google/genai` | Compatible |
| `vite` | `expo` (Metro) | Replacement |
| `tailwindcss` | `nativewind` | **Install Required** |
| `window.AudioContext` | `expo-av` | **Refactor Required** |
| `sessionStorage` | `AsyncStorage` | **Refactor Required** |
| `process.env` | `expo-constants` / `.env` | Config Required |

### 1.2 Version Control
- **Snapshot:** Current Web State (Commit: `HEAD`)
- **Target:** New Branch/Folder `mobile/`

## 2. Transfer Execution

### 2.1 Environment Setup
1.  **Initialize Expo Project:** (Completed: `mobile` folder created)
2.  **Install Dependencies:**
    - `npm install nativewind tailwindcss`
    - `npx expo install expo-av @react-native-async-storage/async-storage expo-image`
    - `npm install @google/genai`

### 2.2 Asset Migration (Secure Local Transfer)
- **Protocol:** Direct file system copy with integrity check.
- **Action:** Copy images from root to `mobile/assets/`.
- **Action:** Copy `types.ts` and `constants.ts` to `mobile/src/`.

### 2.3 Code Porting & Refactoring
1.  **Services:**
    - Rewrite `soundService.ts` to use `expo-av`.
    - Rewrite `geminiService.ts` to use `AsyncStorage` for caching.
2.  **UI Components:**
    - Convert HTML (`div`, `span`) to RN (`View`, `Text`).
    - Convert `img` tags to `Expo Image` or `Image`.
    - Apply `nativewind` classes.
3.  **Navigation:**
    - Implement basic state-based navigation (mirroring `App.tsx`) or install `react-navigation`.

### 2.4 Checksum & Verification
- Verify file existence in `mobile/` after copy.
- Verify TypeScript compilation (`npx tsc`).

## 3. Post-Transfer Verification

### 3.1 Installation Test
- Run `npx expo start --android` on Pixel 7 Pro Emulator.
- Verify app installs and opens without crashing.

### 3.2 Functional Testing
| Feature | Test Case | Success Criteria |
| :--- | :--- | :--- |
| **Splash Screen** | Launch App | Logo displays, transitions to Menu |
| **Audio** | Tap Buttons | Sound plays via `expo-av` |
| **GenAI** | Start Visual Riddle | Image loads from Gemini API |
| **Navigation** | Navigate to Profile | Screen changes, stats display |
| **State** | Earn XP | Level updates, persistence check |

### 3.3 Performance Benchmarks
- **Startup Time:** < 2 seconds.
- **Frame Rate:** Consistent 60fps on transitions.
- **Memory:** No leaks during Riddle generation.

## 4. Success Criteria
- [x] Application runs on Android Emulator.
- [x] "Visual Riddle" game loop functions (Image Gen -> Guess -> Result).
- [x] Sound effects play correctly.
- [x] No critical red-screen errors.
- [x] UI matches the "Glass/Dark" aesthetic of the web version.

## 5. Documentation
- Update `mobile/README.md` with setup instructions.
- Log any architectural changes (e.g., "Switched from AudioContext to Expo AV").
