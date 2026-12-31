# Gravity Riders

Race four computer-controlled riders on a 2.4 km descent through eight fictional hillside districts. The course has 16 turns, 16 alley sections, 24 stair flights, 24 takeoffs including five raised decks and eight large jumps, and seven intermediate checkpoints.

## Launch

Use a desktop browser with WebGL 2 and Node 22.12 or newer. From the project directory run `npm ci` once if dependencies are missing. Start Vite with `npm run dev -- --host 127.0.0.1 --port 5174` and open its local URL. No backend is needed.

All runtime assets are bundled under public/. Keep this directory with the sources. No remote asset service is required at runtime.

## Riding

- W pedals. Either Shift key sprints with or without W. S brakes.
- A and D steer and lean. Slow to roughly 55–60 km/h before tight turns. You control the heading. Tap to correct your line and hold to turn. Release the key shortly before the turn ends. There is no automatic cornering.
- Your position and the gap to the next rider appear on the left. The AI riders share your physics, adjust their lines and brake for corners. Rider contact is non-blocking. Finish order is based on time, and the results list shows remaining distances for unfinished riders.
- Space hops. Takeoffs launch automatically. Q whips and E does a tabletop. Hold F for a backflip or X for a 360 as you leave a big ramp. Start the trick early. Short drops and bunny hops have too little airtime for full rotations.
- C switches views. The chase view shows full rotations. The helmet view stays upright during tricks.
- Esc pauses. R returns to the most recent checkpoint with a three-second penalty. Pedal again to resume. Use Restart run in the pause menu for a clean attempt.
- After a crash the bike slows and recenters over 1.2 seconds. Keep pedaling to accelerate away. The timer continues, the run stays active, and automatic recovery adds no separate penalty. R remains an optional checkpoint reset.
- The timer starts on the first pedal stroke or jump. The fastest finish saves locally per browser and origin. R after finishing starts a new run.

## Scope

Arcade steering and ramp contact use course-relative coordinates. Stair treads use a smooth collision surface and suspension vibration. High-speed guardrail impacts, unfinished rotations and hard landings cause a crash. The articulated bikes and riders use custom 3D geometry. Spectators are animated cutouts. The road, ramps, stairs and buildings use Poly Haven scans, with a sunset HDR environment for lighting. Render resolution adapts to frame time. See [credits and optional model imports](CREDITS.md) for sources, licences and staging paths.

## Source

- src/config.js holds tuning and district layouts. src/track.js maps distance to 3D road geometry.
- src/race.js handles opponents, overtaking and race position. src/physics.js runs Rapier at 120 Hz, controls sprinting and resolves jumps, crashes and checkpoints.
- src/slope.js, src/streetscape.js and src/materials.js generate the city. src/light.js handles environmental lighting, contact shadows and reflections. src/bike.js and src/kit.js draw the bike and pose the rider.
- src/camera.js handles both cameras. src/main.js connects input, timing, best times and UI.
- Run `npm test` to test the full route and controls. Use `npm run build` and `npm run preview` to check a production build.
