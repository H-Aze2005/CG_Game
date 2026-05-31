import { CGFobject, CGFshader, CGFtexture } from "../../lib/CGF.js";
import { createSeededRandom } from "../MyGroundPaths.js";

const ROCK_PACKS = [
    { name: "cratered-rock", extension: "png" },
    { name: "limestone", extension: "png" },
    { name: "rock01", extension: "jpg" },
    { name: "rock02", extension: "jpg" },
    { name: "rock03", extension: "jpg" },
    { name: "rock04", extension: "jpg" },
    { name: "rock05", extension: "png" },
];

function seedToNumber(seed) {
    let state = 0;
    const seedString = String(seed);

    for (let index = 0; index < seedString.length; index++) {
        state = (state * 31 + seedString.charCodeAt(index)) >>> 0;
    }

    return state === 0 ? 1 : state;
}

function fract(value) {
    return value - Math.floor(value);
}

function fade(value) {
    return value * value * value * (value * (value * 6.0 - 15.0) + 10.0);
}

function hash3(x, y, z, seed) {
    return fract(Math.sin(x * 127.1 + y * 311.7 + z * 74.7 + seed * 0.0001) * 43758.5453123);
}

function valueNoise3(x, y, z, seed) {
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const z0 = Math.floor(z);
    const xf = x - x0;
    const yf = y - y0;
    const zf = z - z0;

    const u = fade(xf);
    const v = fade(yf);
    const w = fade(zf);

    function corner(dx, dy, dz) {
        return hash3(x0 + dx, y0 + dy, z0 + dz, seed);
    }

    const x00 = corner(0, 0, 0) * (1.0 - u) + corner(1, 0, 0) * u;
    const x10 = corner(0, 1, 0) * (1.0 - u) + corner(1, 1, 0) * u;
    const x01 = corner(0, 0, 1) * (1.0 - u) + corner(1, 0, 1) * u;
    const x11 = corner(0, 1, 1) * (1.0 - u) + corner(1, 1, 1) * u;

    const y00 = x00 * (1.0 - v) + x10 * v;
    const y01 = x01 * (1.0 - v) + x11 * v;

    return y00 * (1.0 - w) + y01 * w;
}

function fbm3(x, y, z, seed, octaves = 4) {
    let value = 0.0;
    let amplitude = 0.5;
    let frequency = 1.0;
    let normalization = 0.0;

    for (let octave = 0; octave < octaves; octave++) {
        value += valueNoise3(x * frequency, y * frequency, z * frequency, seed + octave * 97) * amplitude;
        normalization += amplitude;
        amplitude *= 0.5;
        frequency *= 2.0;
    }

    return normalization > 0.0 ? value / normalization : 0.0;
}

class MyRockMesh extends CGFobject {
    constructor(scene, seed, slices = 10, stacks = 7) {
        super(scene);
        this.seed = seedToNumber(seed);
        this.slices = slices;
        this.stacks = stacks;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        const stackCount = this.stacks;
        const sliceCount = this.slices;

        for (let stack = 0; stack <= stackCount; stack++) {
            const theta = (stack / stackCount) * Math.PI;
            const sinTheta = Math.sin(theta);
            const cosTheta = Math.cos(theta);

            for (let slice = 0; slice <= sliceCount; slice++) {
                const phi = (slice / sliceCount) * Math.PI * 2.0;
                const x = sinTheta * Math.cos(phi);
                const y = cosTheta;
                const z = sinTheta * Math.sin(phi);

                const lowFreq = fbm3(x * 0.85 + 2.0, y * 0.85, z * 0.85 - 1.0, this.seed, 4);
                const midFreq = fbm3(x * 2.6 - 4.0, y * 2.6 + 1.5, z * 2.6 + 3.0, this.seed + 31, 3);
                const highFreq = fbm3(x * 7.5, y * 7.5, z * 7.5, this.seed + 71, 2);

                let radius = 1.0 + (lowFreq - 0.5) * 0.34 + (midFreq - 0.5) * 0.16 + (highFreq - 0.5) * 0.05;
                const squashY = 0.72 + (fbm3(x * 1.4, y * 1.4, z * 1.4, this.seed + 13, 2) - 0.5) * 0.12;

                if (y < -0.25) {
                    radius *= 0.9;
                }

                const px = x * radius;
                const py = y * radius * squashY;
                const pz = z * radius;

                const normalLength = Math.sqrt(px * px + py * py + pz * pz) || 1.0;

                this.vertices.push(px, py, pz);
                this.normals.push(px / normalLength, py / normalLength, pz / normalLength);
                this.texCoords.push(slice / sliceCount, stack / stackCount);
            }
        }

        for (let stack = 0; stack < stackCount; stack++) {
            for (let slice = 0; slice < sliceCount; slice++) {
                const a = stack * (sliceCount + 1) + slice;
                const b = a + 1;
                const c = a + (sliceCount + 1);
                const d = c + 1;

                this.indices.push(a, b, c);
                this.indices.push(b, d, c);
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}

/**
 * MyRocks
 * Procedurally generated scattered rocks with seeded placement and standardized texture packs.
 */
export class MyRocks extends CGFobject {
    constructor(scene, rockCount = 100, pathSeed = Date.now(), terrainRadius = 800) {
        super(scene);
        this.rockCount = rockCount;
        this.pathSeed = pathSeed;
        this.scatterRadius = terrainRadius * 0.95;
        this.minScale = 2.0;
        this.maxScale = 10.0;
        this.pathClearance = 6;
        this.maxPlacementTries = 50;
        this.rockBaseY = 0.5;
        this.textureSets = this.initTextureSets();
        this.shader = new CGFshader(
            this.scene.gl,
            "shaders/haystack/haystack.vert",
            "shaders/haystack/haystack.frag"
        );
        this.rocks = this.generateRocks();
    }

    initTextureSets() {
        return ROCK_PACKS.map((pack, index) => {
            const basePath = `textures/rocks/${pack.name}/${pack.name}`;

            return {
                name: pack.name,
                packIndex: index,
                // One shared mesh per texture pack — avoids 100 duplicate WebGL buffers
                mesh: new MyRockMesh(this.scene, `shared:${pack.name}`),
                albedo: new CGFtexture(this.scene, `${basePath}-albedo.${pack.extension}`),
                height: new CGFtexture(this.scene, `${basePath}-height.${pack.extension}`),
                normal: new CGFtexture(this.scene, `${basePath}-normal-ogl.${pack.extension}`),
                roughness: new CGFtexture(this.scene, `${basePath}-roughness.${pack.extension}`),
                ao: new CGFtexture(this.scene, `${basePath}-ao.${pack.extension}`),
                metallic: new CGFtexture(this.scene, `${basePath}-metallic.png`),
                rocks: [], // rocks belonging to this texture group
            };
        });
    }

    generateRocks() {
        const random = createSeededRandom(`${this.pathSeed}:rocks`);
        const rocks = [];

        for (let index = 0; index < this.rockCount; index++) {
            const placement = this.generatePlacement(random);
            const offsetX = placement.x;
            const offsetZ = placement.z;
            this.addRock(rocks, random, index, offsetX, offsetZ);
        }

        return rocks;
    }

    generatePlacement(random) {
        let x = 0;
        let z = 0;
        const radiusSq = this.scatterRadius * this.scatterRadius;

        for (let attempt = 0; attempt < this.maxPlacementTries; attempt++) {
            x = (random() * 2.0 - 1.0) * this.scatterRadius;
            z = (random() * 2.0 - 1.0) * this.scatterRadius;

            if (x * x + z * z > radiusSq) {
                continue;
            }

            const onPath = this.scene.ground?.isNearPath
                ? this.scene.ground.isNearPath(x, z, this.pathClearance)
                : false;

            if (onPath) continue;
            if (this.scene.isPositionClear && !this.scene.isPositionClear(x, z)) continue;

            return { x, z };
        }

        return { x, z };
    }

    addRock(rocks, random, index, offsetX, offsetZ) {
        const textureSet = this.textureSets[Math.floor(random() * this.textureSets.length)];
        const randomVal = random();
        const scale = this.minScale + Math.pow(randomVal, 0.6) * (this.maxScale - this.minScale);

        const rock = {
            x: offsetX,
            y: this.samplePlacementHeight(offsetX, offsetZ, scale),
            z: offsetZ,
            rotationX: (random() - 0.5) * 0.35,
            rotationY: random() * Math.PI * 2.0,
            rotationZ: (random() - 0.5) * 0.35,
            scale,
            heightScale: 0.08 + random() * 0.08,
        };

        rocks.push(rock);
        // Register into texture group for batched rendering
        textureSet.rocks.push(rock);
    }

    samplePlacementHeight(x, z, scale) {
        const groundHeight = this.scene.ground?.getHeightAt ? this.scene.ground.getHeightAt(x, z) : 0.0;
        return groundHeight + scale * 0.18;
    }

    getHitboxes() {
        return this.rocks.map(rock => ({
            cx: rock.x,
            cz: rock.z,
            radius: rock.scale * 1.1,
        }));
    }

    display() {
        if (!this.rocks.length) {
            return;
        }

        this.scene.setActiveShader(this.shader);
        this.shader.setUniformsValues({
            uSampler: 0,
            uHeightMap: 1,
            uNormalMap: 2,
            uRoughnessMap: 3,
            uAOMap: 4,
            uMetallicMap: 5,
            uLightDir: [0.6, 1.0, 0.8],
            s1min: 10.0,
            s1max: 11.0,
            s2min: 12.0,
            s2max: 13.0,
        });

        // Bind textures once per group, then draw all rocks in that group.
        // This replaces N*6 texture binds with groups*6 binds.
        for (const group of this.textureSets) {
            if (!group.rocks.length) continue;

            group.albedo.bind(0);
            group.height.bind(1);
            group.normal.bind(2);
            group.roughness.bind(3);
            group.ao.bind(4);
            group.metallic.bind(5);

            for (const rock of group.rocks) {
                this.scene.pushMatrix();
                this.scene.translate(rock.x, rock.y, rock.z);
                this.scene.rotate(rock.rotationX, 1, 0, 0);
                this.scene.rotate(rock.rotationY, 0, 1, 0);
                this.scene.rotate(rock.rotationZ, 0, 0, 1);
                this.scene.scale(rock.scale, rock.scale * 0.9, rock.scale);
                this.shader.setUniformsValues({ uHeightScale: rock.heightScale });
                group.mesh.display();
                this.scene.popMatrix();
            }
        }

        this.scene.setActiveShader(this.scene.defaultShader);
    }
}