# 🌍 Glassnik Mobile App

A production-style React Native (Expo) mobile app for **Glassnik** – an Eye-POV (First-Person Point-of-View) travel video platform.

Built for the Glassnik backend at: https://github.com/MehruzSaif/glassnik-backend-prisma

---

## 📱 Features

| Screen | Description |
|--------|-------------|
| **Home / Viewer** | Full-screen vertical video viewer with tap-to-advance and swipe navigation. Shows videographer info, location metadata (Place + Location), category overlay, and share button |
| **Discovery** | 5-tab discovery hub: Explore (grid), Trending, Nearby, Videographers, Global Attractions |
| **Explore Tab** | Searchable video grid with category filter chips (Street Scenes, Food & Markets, etc.) |
| **Trending Tab** | Videos ranked by views + engagement with horizontal carousel of top picks |
| **Nearby Tab** | GPS-based nearby/global toggle showing local experiences |
| **Videographers Tab** | Search and follow videographers with follower stats |
| **Global Attractions Tab** | Global map-style destinations view with city cards |
| **Upload** | Multi-step creator upload: file select → metadata → processing → done. Includes location metadata (Place, City/Country), category picker |
| **My Videos** | Manage your uploaded videos with status badges (Live/Pending/Processing), view counts, and delete |
| **Profile** | User profile with stats, capabilities/badges, video grid, settings panel |
| **Settings** | Spotify integration placeholder, preferences, account management |
| **Auth** | Login + Register screens with JWT token management |

---

## 🚀 Getting Started (From Scratch in VS Code)

### Prerequisites

Make sure these are installed on your machine:

```bash
# Check Node.js (need v18+)
node --version

# Check npm
npm --version
```

If Node.js is not installed:
- Download from https://nodejs.org (LTS version recommended)

---

### Step 1 – Clone or copy the project

```bash
# If you have git
git clone <your-repo-url> glassnik-app
cd glassnik-app

# Or just move into the project folder
cd glassnik-app
```

---

### Step 2 – Install dependencies

```bash
npm install
```

> ⏳ This takes 2–5 minutes the first time. It installs Expo, React Native, and all packages.

---

### Step 3 – Install Expo CLI globally (if not already)

```bash
npm install -g expo-cli
# or with npx (no global install needed)
npx expo --version
```

---

### Step 4 – Install Expo Go on your phone

- **iOS**: https://apps.apple.com/app/expo-go/id982107779
- **Android**: https://play.google.com/store/apps/details?id=host.exp.exponent

---

### Step 5 – Configure the API URL

Open `src/services/api.ts` and update the `API_BASE_URL`:

```typescript
// For Android Emulator:
export const API_BASE_URL = 'http://10.0.2.2:3000';

// For iOS Simulator:
export const API_BASE_URL = 'http://localhost:3000';

// For physical device (get your computer's local IP):
export const API_BASE_URL = 'http://192.168.1.XXX:3000';

// For production backend:
export const API_BASE_URL = 'https://your-backend.com';
```

To find your local IP:
```bash
# macOS / Linux
ipconfig getifaddr en0

# Windows
ipconfig  # look for IPv4 Address
```

> ℹ️ **The app works without a backend** – it falls back to mock data for all screens automatically.

---

### Step 6 – Start the development server

```bash
npx expo start
```

You'll see a QR code in your terminal.

**To open the app:**
- 📱 **Physical device**: Open Expo Go → scan the QR code
- 💻 **iOS Simulator**: Press `i` in the terminal (requires Xcode on Mac)
- 🤖 **Android Emulator**: Press `a` in the terminal (requires Android Studio)
- 🌐 **Web**: Press `w` in the terminal

---

### Step 7 – Run your backend (optional)

The app works with mock data if no backend is running. To connect to the real backend:

```bash
# In your backend folder:
cd glassnik-backend-prisma
npm install
npx prisma migrate dev --name init
npm run start:dev
```

Backend runs at `http://localhost:3000`

---

## 📁 Project Structure

```
glassnik-app/
├── app/                          # Expo Router screens (file-based routing)
│   ├── _layout.tsx               # Root layout - loads auth, sets up stack
│   ├── (tabs)/                   # Bottom tab navigator
│   │   ├── _layout.tsx           # Tab bar configuration
│   │   ├── index.tsx             # Home (Video Viewer)
│   │   ├── discovery.tsx         # Discovery hub
│   │   ├── upload.tsx            # Upload flow
│   │   ├── videos.tsx            # My Videos management
│   │   └── profile.tsx           # User Profile
│   ├── auth/
│   │   ├── login.tsx             # Login screen
│   │   └── register.tsx          # Register screen
│   └── profile/
│       └── edit.tsx              # Edit profile modal
│
├── src/
│   ├── components/
│   │   ├── ui.tsx                # Reusable UI: Button, Input, Badge, etc.
│   │   └── VideoCards.tsx        # Grid/List/Trending video card components
│   ├── screens/
│   │   ├── ViewerScreen.tsx      # Full-screen POV video viewer
│   │   ├── DiscoveryScreen.tsx   # Discovery with 5 sub-tabs
│   │   ├── UploadScreen.tsx      # Multi-step video upload
│   │   └── ProfileScreen.tsx     # User profile + settings
│   ├── store/
│   │   ├── authStore.ts          # Zustand auth state (login/register/logout)
│   │   └── videoStore.ts         # Zustand video feed state
│   ├── services/
│   │   └── api.ts                # All API calls + mock data
│   └── theme/
│       └── index.ts              # Design tokens (colors, spacing, typography)
│
├── assets/                       # App icons and splash
├── app.json                      # Expo configuration
├── package.json
└── tsconfig.json
```

---

## 🔌 API Integration

The app integrates with these backend endpoints:

| Feature | Endpoint | Capability Required |
|---------|----------|---------------------|
| Register | `POST /auth/register` | — |
| Login | `POST /auth/login` | — |
| Get Profile | `GET /users/me` | JWT |
| Update Profile | `PATCH /users/me` | JWT |
| Video Feed | `GET /mobile/feed` | — |
| Upload Video | `POST /videos` | `mobile.creator` |
| My Videos | `GET /videos` | JWT |
| Delete Video | `DELETE /videos/:id` | JWT (owner) |
| Watch Live | `GET /live/:id` | — |
| Premium Live | `GET /live/:id/premium` | `live.subscriber` |
| Start Live | `POST /live/start` | `live.creator` |
| My Capabilities | `GET /me/capabilities` | JWT |
| Apply Capability | `POST /applications` | JWT |
| Subscribe | `POST /subscriptions` | JWT |

---

## 🎨 Design System

- **Theme**: Dark cinematic (#0A0A0A background)
- **Primary accent**: Teal (`#00D4CC`)
- **Secondary accent**: Amber (`#F5A623`)
- **Typography**: System font with weight hierarchy
- **Visual hierarchy**: Glass morphism overlays, gradient fades on video content

---

## 🔐 Capability / Role System

Based on the Usecase document:

```
Mobile Viewer    → Can browse, watch, search (default)
Mobile Creator   → Can upload videos (requires application approval)
Live Viewer      → Can watch live streams
Live Subscriber  → Can watch premium live (requires subscription)
Live Creator     → Can go live (requires application)
Glasses Subscriber → Smart glasses content access
Immersive Contributor → Upload footage for stitching + revenue share
```

---

## 🛠 Tech Stack

| Technology | Purpose |
|-----------|---------|
| Expo SDK 52 | Cross-platform React Native framework |
| Expo Router v4 | File-based navigation |
| TypeScript | Type safety |
| Zustand | Global state management |
| Axios | API HTTP client |
| AsyncStorage | Local token persistence |
| React Hook Form | Form validation |
| React Native Reanimated | Smooth animations |

---

## 🐛 Common Issues & Fixes

**Problem**: `npx expo start` fails with module errors
```bash
# Fix: Clear cache
npx expo start --clear
```

**Problem**: Network request failed (API calls)
```bash
# Fix: Update API_BASE_URL in src/services/api.ts
# Use your computer's LAN IP for physical devices
```

**Problem**: Metro bundler stuck
```bash
# Fix: Kill and restart
npx expo start --clear
```

**Problem**: Cannot find module '@/...'
```bash
# Fix: This requires babel-plugin-module-resolver
npm install babel-plugin-module-resolver --save-dev
```

**Problem**: AsyncStorage warning
```bash
npm install @react-native-async-storage/async-storage
```

---

## 📝 Committing to GitHub

```bash
# Initialize git
git init

# Create .gitignore
echo "node_modules/\n.expo/\ndist/\n*.log\n.env" > .gitignore

# Add all files
git add .
git commit -m "feat: initial Glassnik mobile app"

# Push to GitHub
git remote add origin https://github.com/YOUR_USERNAME/glassnik-app.git
git branch -M main
git push -u origin main
```

---

## 🚧 Production TODO

- [ ] Integrate real video playback with `react-native-video`
- [ ] Implement Spotify Web API integration for music during viewing
- [ ] Add proper map view for Global Attractions (react-native-maps)
- [ ] GPS-based Nearby tab with `expo-location`
- [ ] Push notifications for new content
- [ ] Video compression before upload
- [ ] Offline mode with cached videos
- [ ] In-app purchases for subscriptions

---

Built with ❤️ for the Glassnik Eye-POV platform
