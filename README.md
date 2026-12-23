# Christmas Wonderland

An interactive 3D fairytale Christmas exploration experience built with **React**, **Vite**, **Three.js**, **React Three Fiber**, **Drei**, and **Zustand**.

Step into a magical snow-covered winter village beneath a deep midnight-blue and violet aurora sky, explore glowing storybook landmarks, collect hidden relics, and unlock the Ancient Starlight Door.

---

## Features

- **Enchanted Welcome Screen**: Fullscreen storybook landing page with animated snowfall, floating golden particles, aurora night sky, village horizon silhouette, sound toggle, and smooth transition into the 3D world.
- **Interactive 3D Christmas Village**:
  - Giant Christmas Tree in the central plaza with snow-frosted tiers, pulsing spiraling fairy lights, ornaments, spinning star topper, and stacked presents.
  - Procedural half-timbered snow-covered wooden cottages with glowing multi-pane windows, door wreaths, and rising chimney smoke (**Santa's Workshop + Crimson Sleigh**, **Cocoa Bakery + Snowman**, **Bellmaker's Cottage**, **Toymaker's Inn**, and **Starlight Gazebo**).
  - Snow-dusted cobblestone roads, Victorian street lanterns with soft additive light halos, festive entrance arch, and an instanced 115-tree frosted pine forest with glowing crystal mushrooms, floating fireflies, and a Frozen Wishing Pond.
- **Third-Person Exploration & Controls**:
  - `WASD` / Arrow Keys to walk (`Shift` to brisk-walk), smooth mouse-drag orbit (or optional Pointer Lock in Settings), scroll-wheel zoom, and `E` to interact.
  - Smooth sliding collision detection preventing walking through buildings, the central tree, and perimeter obstacles.
  - Modular procedural Winter Explorer character (`src/world3d/PlayerCharacter.jsx`) ready to be swapped for an animated GLTF character model later.
- **3 Interactive Locations**: **Christmas Plaza**, **Santa's Workshop**, and **Enchanted Forest**, each with proximity indicators, storybook lore modals, and discovery tracking.
- **Secret Discovery System**:
  - Collect three hidden 3D relics with particle burst effects and toast notifications: **Golden Key**, **Magic Star**, and **Crystal Bell**.
  - Unlock the **Ancient Starlight Door** in the northern pine grove using the **Golden Key**, swinging open its carved double doors to reveal the glowing Starlight Sanctum.
- **Discovery Journal, Inventory, Mini-Map & Persistence**:
  - Tabbed **Discovery Journal** (Discoveries, Inventory, Exploration Tasks) with overall percentage progress.
  - Live SVG **Mini-Map** with directional player marker, landmarks, relics, and secret door.
  - **Settings Panel** with Procedural Web Audio controls, Graphics Quality presets (`Lite`, `Balanced`, `High` for weaker devices), camera sensitivity, pointer-lock toggle, and progress reset.
  - Automatic persistence via `localStorage` (`src/services/progressService.js`), architected as a repository service ready for future Node.js / Express REST API integration.

---

## Project Structure

```text
d:\lưu code\giáng sinh\
├── README.md
└── client/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── public/
    │   ├── models/
    │   ├── textures/
    │   ├── sounds/
    │   └── images/
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── assets/
        ├── data/worldData.js
        ├── hooks/useKeyboardControls.js
        ├── services/progressService.js
        ├── store/useGameStore.js
        ├── utils/soundEngine.js
        ├── styles/
        │   ├── tokens.css
        │   ├── global.css
        │   ├── welcome.css
        │   ├── hud.css
        │   └── modals.css
        ├── pages/
        │   ├── WelcomeScreen.jsx
        │   └── WonderlandPage.jsx
        ├── components/
        │   ├── LoadingScreen.jsx
        │   ├── HUD.jsx
        │   ├── InteractionPrompt.jsx
        │   ├── InventoryBar.jsx
        │   ├── LocationModal.jsx
        │   ├── JournalModal.jsx
        │   ├── MiniMap.jsx
        │   ├── SettingsModal.jsx
        │   ├── SecretDoorModal.jsx
        │   └── NotificationToast.jsx
        └── world3d/
            ├── WonderlandScene.jsx
            ├── NightSky.jsx
            ├── TerrainAndPaths.jsx
            ├── GiantChristmasTree.jsx
            ├── Cottage.jsx
            ├── VillageBuildings.jsx
            ├── LanternsAndLights.jsx
            ├── PineForest.jsx
            ├── Decorations.jsx
            ├── Snowfall.jsx
            ├── PlayerCharacter.jsx
            ├── LocationMarkers.jsx
            ├── Collectibles.jsx
            └── HiddenDoor.jsx
```

---

## Installation & Running

### Prerequisites
- Node.js 18+ (tested on Node.js v26.13.1)
- npm 9+

### Setup & Development Server
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173` in a modern desktop browser with WebGL enabled.

### Production Build
```bash
cd client
npm run build
npm run preview
```

> **Note for Windows Application Control Environments**: `client/package.json` configures Rollup via `"overrides": { "rollup": "npm:@rollup/wasm-node@^4.40.0" }` so Vite runs seamlessly even when Windows Application Control policies block unsigned native `.node` binaries.

---

## Controls

| Key / Input | Action |
| :--- | :--- |
| `W A S D` / Arrow Keys | Move character |
| `Shift` | Walk faster |
| Mouse Drag (or Pointer Lock in Settings) | Rotate third-person camera |
| Scroll Wheel | Zoom camera in / out |
| `E` | Interact with locations, collect relics, or unlock the Starlight Door |
| `J` | Open / Close Discovery Journal |
| `I` | Open / Close Inventory |
| `M` | Toggle Mini-Map |
| `Esc` | Close active modal |
