# CG 2025/2026

## Group T03G02

| Name                       | Number    | E-Mail                    |
| -------------------------- | --------- | ------------------------- |
| Maria Ferreira de Jesus    | 202306762 | up202306762@up.pt         |
| Hugo Ramalhão Azevedo      | 202305965 | up202305965@up.pt         |
| Eduardo Domingues de Brito | 202305711 | up202305711@up.pt         |

---

## Final Project — Spring Prairie Survival

### Scene Description

A spring prairie survival game built with WebCGF/WebGL. The player drives a covered wagon across a rolling prairie landscape, collecting hay bales scattered across the fields and delivering them to the barn before health points run out. The scene features a procedurally generated terrain with subtle rolling hills, a cloudy animated sky, dense and dry grass patches, wildflowers, rocks, trees, and a fully textured barn with silos. The score is the total number of seconds the player survives.

![Overall scene overview — wide-angle shot showing the full spring prairie with sky dome, rolling terrain, barn, flowers, grass, and scattered rocks](screenshots/project-t03-g02-1.png)

---

### How to Run

The project requires a local HTTP server to load textures and OBJ models (browser security blocks `file://` access).

Install the _Live Server_ extension, right-click `project/index.html`, and select _Open with Live Server_.

**Dependencies:** No installation required. All libraries (`webCGF`, `dat.GUI`) are bundled in the `lib/` folder.

---

### Keyboard Controls

| Key | Action |
| --- | ------ |
| `W` | Accelerate forward |
| `S` | Brake / reduce speed |
| `A` | Steer front wheels left |
| `D` | Steer front wheels right |
| `P` | Pick up nearby hay bale |
| `L` | Drop / deliver hay bales (inside delivery zone) |

Camera is controlled via mouse drag (orbit) and scroll wheel (zoom), provided by the WebCGF framework.

---

### Implemented Features

#### Required Features

- **Sky dome** — Inverted half-sphere with panoramic sky texture and inward-facing normals
- **Directional sun light** — Positioned as a directional light source simulating sunlight
- **Terrain elevation** — Procedurally generated heightmap using multi-octave Perlin / fBm noise producing subtle rolling hills; height is sampled at runtime for object placement
- **Ground surface** — Multi-texture blending in the terrain shader (grass, soil patches, wagon path); path network generated using a minimum spanning tree with Catmull-Rom spline interpolation
- **Scatter elements — Rocks** — 50 rocks with seeded random placement, 7 distinct texture types, and per-vertex surface perturbation via PBR normal maps
- **Flora — Flowers** — 20+ parameter-based wildflowers with randomised scale, colour (white / pink / blue petals; yellow / orange pistils), and placement; each flower is a hierarchical model (stem cylinder, sphere petals, sphere pistil, sphere leaves)
- **Grass** — 200 grass patches in two variants: dense green patches (18–34 blades each) and dead/dry brown patches (7–16 blades each); blades are procedurally generated tapered meshes
- **Wind shader on grass** — Vertex shader with per-blade height-based wind sway, phase offsets, and gust modulation (`sin` + faster sine overlay)
- **Covered wagon (hierarchical model)**:
  - Cloth cover — parametric arch geometry with inner/outer shell and normal-mapped fabric texture
  - Wooden bed — 5-sided plank structure with normal-mapped wood texture
  - Front tongue — two angled cylindrical arms with central connector
  - 4 wheels — spoke / hub / rim geometry; wheel rotation driven by forward speed; front axle rotates with steering angle
  - Horses — loaded from OBJ format (`10026_Horse_v01-it2.obj`) with saddle OBJ and 6 material textures
- **Barn** — Main building (gambrel roof, gable walls, door, 6 windows), left annex, and 2 silos; wood-plank wall texture, dark shingle roof texture, window and steel door textures
- **Delivery circle** — Circular indicator zone in front of the barn; colour and animation change when the wagon enters the zone (handled by a dedicated GLSL shader)
- **Hay bales** — 10 scattered haystacks with binding straps; each carries an animated arrow indicator
- **Arrow shader** — Vertex shader drives a sinusoidal vertical bounce; arrow is billboard-facing toward the camera
- **DAT.gui interface** — Score (seconds), health points with colour-coded bar (green → yellow → red), total haystacks delivered, FPS counter, seed slider (for reproducible scene generation), and per-category element count sliders (trees, flowers, grass, rocks)
- **Health system** — Starts at 100 HP; drains 1 HP/sec; picking up a hay bale grants +5 HP; delivering to the barn grants +10 HP per bale; reaching 0 HP ends the game
- **Rock collision damage** — Wagon takes a random HP hit (5–15) on collision with a rock; collision detected via distance threshold between object centres
- **Game states** — Loading screen (press Enter), active gameplay, game-over screen showing final score (press Enter to restart)

![Flowers, rocks, and floor detail — close-up showing PBR rock textures, wildflowers, grass blades, and soil patches](screenshots/project-t03-g02-6.png)

![Wagon close-up — showing cloth cover, wooden planks, spoked wheels, front tongue, and horse OBJ model with saddle](screenshots/project-t03-g02-4.png)

#### Advanced / Bonus Features

- **Procedural cloud layer** — A second animated cloud sphere near the sky dome; clouds are generated in the fragment shader using fBm noise with time-based UV drift and Y-axis rotation
- **Procedural terrain generation** — Terrain mesh height entirely driven by a seeded Perlin / fBm noise function; no external height-map image required
- **Procedural rock mesh generation** — Each rock's geometry is a sphere deformed by 3D fBm noise, producing unique irregular shapes at load time
- **PBR material pipeline** — Rocks and hay bales use full PBR texture sets (albedo, normal, height, roughness, ambient occlusion, metallic) evaluated in custom GLSL shaders
- **Seeded deterministic generation** — All procedural placement (rocks, flowers, grass, trees) uses a seeded random number generator; changing the seed in the GUI rebuilds the scene deterministically
- **Trees** — Oak and pine trees (seeded 50/50 split) with variable scale; oak trees have cylinder trunk, branching structure, and sphere foliage clusters

![Shader animation — animated GIF showing wind effect on grass blades and bouncing haystack arrows](screenshots/project-t03-g02-8.gif)

![Gameplay UI — DAT.gui panel showing health bar, score, delivered haystacks counter, and FPS; delivery circle changes colour as wagon enters the zone](screenshots/project-t03-g02-9.png)

---

### AI Use Declaration

AI tools (Claude Code) were used in this project for the following purposes:
- Code structure suggestions and debugging
- Writing documentation, both this README file and comments

All WebGL/WebCGF integration, scene design, 3D modelling decisions, game logic design, and final implementation were authored by the group members.
