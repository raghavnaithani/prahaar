# Prahaar — Tactical Tracking 3D Dashboard

**Prahaar** is a real-time tactical tracking dashboard and prototype 3D visualization built with React / React Native Web, Expo tooling, and Three.js. It visualizes suspects as animated markers in a procedural 3D city scene and supports live-tracking, route prediction, and a responsive dashboard UI.

**This README** explains how to run the project locally (web), developer notes about the 3D map implementation and common pitfalls, and quick Git instructions for pushing this fork to your own GitHub repository.

**Quick links**
- Code: [Prahaar/src/components/Map3D.tsx](Prahaar/src/components/Map3D.tsx)
- Tracking screen: [Prahaar/src/screens/TrackingMapScreen.tsx](Prahaar/src/screens/TrackingMapScreen.tsx)

**Screenshots**
- See the `attachments` in the project or open the web UI after running `npm run web` to view screenshots of the 3D scene and dashboard panels.

**Table of contents**
- **Requirements**
- **Install & Run (Web)**
- **Development workflow**
- **3D Map implementation notes**
- **Troubleshooting**
- **Git: push to your GitHub**
- **Further improvements**

**Requirements**
- Node.js >= 18
- pnpm or npm (project uses pnpm lockfile but works with npm)
- Git
- Recommended: modern Chrome/Edge for best WebGL support

**Install & Run (Web)**
1. From the project root where `package.json` is located (the `Prahaar/` folder):

```bash
cd Prahaar
pnpm install     # or `npm install` if you don't use pnpm
```

2. Start the Expo web dev server (this project uses `expo start --web`):

```bash
pnpm run web     # or `npm run web`
```

3. Open the URL printed by the Expo CLI (usually `http://localhost:8081`) in your browser.

Notes: The web build runs the React Native Web + Expo pipeline. Hot reload should refresh when files change.

**Development workflow**
- Source files live under `Prahaar/src/`.
- UI components in `Prahaar/src/components/`.
- The main 3D map is `Prahaar/src/components/Map3D.tsx` and the tracking screen is `Prahaar/src/screens/TrackingMapScreen.tsx`.
- To test changes, run `pnpm run web` and edit files — the web server will hot-reload.

**3D Map implementation notes (important)**
- The project uses `three` for rendering a procedural city and animated suspect markers.
- For web we initialize a `THREE.WebGLRenderer` on a DOM `<canvas>` element and use `OrbitControls` for interaction (pan/zoom/orbit).
- The original project used `expo-gl`/`GLView` which has known incompatibilities on web (notably `onContextCreate` not firing and refs warnings). We replaced that with direct `WebGLRenderer` on web for stability.
- Markers are `THREE.Group` objects with a pulsing sphere, cone, core geometry, and a top-down `Sprite` so they remain visible from bird's-eye view.
- The `TrackingMapScreen` wires `liveTracking` to a `trackingMode` prop which, when active, moves the camera to a bird's-eye view above the selected suspect.

**Troubleshooting & common issues**
- "Function components cannot be given refs" warning: caused by the old `GLView` wrapper on web. Use the `Map3D` canvas pattern instead as implemented in `Map3D.tsx`.
- Expo warns about mismatched `expo-gl` versions. These are advisory; the web renderer no longer relies on `expo-gl` for map rendering.
- If the 3D canvas is black or nothing renders:
  - Check the browser console for `[Map3D]` logs. Look for `Initializing WebGL renderer on web`, `Scene created`, and `Render loop started successfully`.
  - Ensure `three` is installed and that the dev server transpiles `expo-three`/`expo-gl` ESM packages if you changed webpack config.
  - Try `pnpm run web` again and open browser devtools to inspect errors.

**How selection and live-tracking work**
- Selecting a suspect in the list (or enabling Live Tracking) sets `selectedSuspect` in the tracking store.
- The 3D map highlights the selected suspect with a stronger pulsing emissive mesh and a top-down sprite so they remain visible in bird's-eye view.
- `Live Tracking` auto-selects the first suspect if none is chosen, updates their location periodically (default: every 2s), and toggles the camera to bird's-eye.

**Performance tips**
- High-DPI screens can be expensive; the renderer clamps `devicePixelRatio` to a max of 2.
- If you need higher FPS on slower machines, I can convert the building windows to an `InstancedMesh` to hugely reduce draw calls.
- Disable shadows or reduce texture resolution if needed.

**Push this fork to your GitHub**
If you want to push these changes into your GitHub repo `https://github.com/raghavnaithani/prahaar.git`, run the following from the `Prahaar/` folder.

```bash
# set your fork as a remote named 'origin' (or choose another name)
git remote remove origin 2>/dev/null || true
git remote add origin https://github.com/raghavnaithani/prahaar.git

# check current branch
git branch --show-current

# create a branch if you want (optional)
git checkout -b my-updates

# stage and commit your changes (if not committed already)
git add .
git commit -m "Add Map3D web renderer, tracking improvements and README"

# push to your GitHub (set upstream)
git push -u origin HEAD
```

If you prefer, I can perform the Git steps for you from this environment (I will only run commands you confirm). Tell me whether you want me to:
- Create a new branch and push everything, or
- Push to `main`/`master` directly (not recommended unless you're sure).

**Contributing**
- If you plan to extend: open a new branch for features, add tests where practical, and open PRs.
- Keep UI state in the stores under `Prahaar/src/store/`.

**Further improvements to ask me for**
- Click-to-select in the 3D canvas (raycasting + UI sync).
- Convert windows to `InstancedMesh` for performance.
- Add bloom/glow postprocessing for better visuals.
- Add simple unit tests and a build check script.

---

If you'd like, I can now:
- Commit the README for you and push to `https://github.com/raghavnaithani/prahaar.git` (I will ask before running Git commands), or
- Add click-to-select in the 3D canvas next.

Tell me which of the above you'd like me to do next.