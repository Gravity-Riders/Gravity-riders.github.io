# Gravity Riders credits

## Included source assets

Poly Haven publishes these assets under [CC0 1.0](https://polyhaven.com/license). The textures in `public/scans` are 1K JPEG diffuse, OpenGL normal and roughness maps. The environment is a 1K Radiance HDR panorama. Original file sizes and checksums were checked against the Poly Haven API at download.

| Asset | Author | Use |
| --- | --- | --- |
| [Asphalt 02](https://polyhaven.com/a/asphalt_02) | Rob Tuytel | Road with painted edge lines |
| [Concrete Wall 004](https://polyhaven.com/a/concrete_wall_004) | Charlotte Baglioni, photography and Dario Barresi, processing | Stairs, curbs and concrete |
| [Rough Plaster 03](https://polyhaven.com/a/rough_plaster_03) | Rob Tuytel | Building facades |
| [Brown Planks 03](https://polyhaven.com/a/brown_planks_03) | Rob Tuytel | Ramps and drop decks |
| [Venice Sunset](https://polyhaven.com/a/venice_sunset) | Greg Zaal | Environment lighting and sky |

## Original game artwork

The following original artwork is dedicated to the public domain under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) to the extent copyright applies. The game uses local system fonts.

| Asset | Author or tool | Source |
| --- | --- | --- |
| Bikes, wheels, riders, helmets, equipment and team jerseys | OpenAI Codex | src/bike.js and src/kit.js |
| No. 27 jersey fabric | OpenAI image generation | public/jersey.png |
| Two spectator sheets | OpenAI image generation | public/fans.png and public/supporters.png |
| Street, buildings, ramps and course markers | OpenAI Codex | src/slope.js and src/track.js |
| Foliage and tree geometry | OpenAI Codex | src/streetscape.js |
| Contact shadows, crowd placement and shading | OpenAI Codex | src/light.js and src/crowd.js |
| Shutters and signs | OpenAI Codex | src/materials.js |
| Gravity Riders mountain mark | OpenAI Codex | index.html |

## Optional model imports, not included

The game currently uses articulated procedural bikes and riders. The following sources require a signed-in download. These are staging paths in the project folder for a later rigging and optimization pass. Adding a file alone will not switch the game model. Keep original model files outside the public build.

- [Santa Cruz V10 Downhill Mountain Bicycle by Arsen Ismailov](https://sketchfab.com/3d-models/santa-cruz-v10-downhill-mountain-bicycle-65e16e9785de4a019e35f599e47c9ee6) on Sketchfab, CC Attribution. Save GLB as `imports/bike/bike.glb`. This model needs mesh reduction and wheel, fork and crank pivots before use. [Sketchfab download access](https://sketchfab.com/developers/download-api).
- [Mixamo character library](https://www.mixamo.com/) by Adobe. Choose a rigged character in T-pose, FBX Binary with skin and embedded textures. Save as `imports/rider/rider.fbx`. The catalog requires a login. Record the specific character name and usage terms before integration. No Mixamo source material is bundled or redistributed.

## Software

- Three.js by three.js authors, npm package three, MIT.
- Rapier by Dimforge and contributors, npm package @dimforge/rapier3d-compat, Apache-2.0.
- Vite by Evan You and contributors, npm package vite, MIT.
