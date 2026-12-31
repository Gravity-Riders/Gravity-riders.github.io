# Gravity-riders.github.io

**Gravity Riders • Urban Descent • Phase 2**

A single 2.4 km descent through eight fictional hillside districts. The course has 16 turns, 16 alley sections, 24 stair flights, 24 takeoffs including five raised decks and eight large jumps, and seven intermediate checkpoints.

## Launch

Use a desktop browser with WebGL 2 and Node 22.12 or newer. From the project directory run `npm ci` once if dependencies are missing. Start Vite with `npm run dev -- --host 127.0.0.1 --port 5174` and open its local URL. No backend is needed.

## Riding

- W pedals. Either Shift key sprints with or without W. S brakes.
- A and D steer and lean. Slow to roughly 55–60 km/h before tight turns. The bike follows the road at low speed. At high speed, steer against outward drift.
- Space hops. Takeoffs launch automatically. Q whips and E does a tabletop. Hold F for a backflip or X for a 360 as you leave a big ramp. Start the trick early. Short drops and bunny hops have too little airtime for full rotations.
- C switches views. The chase view shows full rotations. The helmet view stays upright during tricks.
- Esc pauses. R returns to the most recent checkpoint with a three-second penalty. Pedal again to resume. Use Restart run in the pause menu for a clean attempt.
- After a crash the bike slows and recenters over 1.2 seconds. Keep pedaling to accelerate away. The timer continues, the run stays active, and automatic recovery adds no separate penalty. R remains an optional checkpoint reset.
- The timer starts on the first pedal stroke or jump. The fastest finish saves locally per browser and origin. R after finishing starts a new run.

## Scope

Arcade steering and ramp contact use course-relative coordinates. Stair treads use a smooth collision surface and suspension vibration. High-speed guardrail impacts, unfinished rotations and hard landings cause a crash. The rider, bike, city and textures are original procedural art. Real models and final graphics, audio and quality presets remain for later phases.

## Source

- src/config.js holds tuning and district layouts. src/track.js maps distance to 3D road geometry.
- src/physics.js runs Rapier at 120 Hz, controls sprinting and resolves jumps, crashes and checkpoints.
- src/slope.js, src/streetscape.js and src/materials.js generate the city. src/light.js handles environmental lighting, contact shadows and reflections. src/bike.js and src/kit.js draw the bike and pose the rider.
- src/camera.js handles both cameras. src/main.js connects input, timing, best times and UI.
- Run `npm test` to test the full route and controls. Use `npm run build` and `npm run preview` to check a production build.
