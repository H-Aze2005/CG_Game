import { CGFobject, CGFappearance, CGFtexture } from '../../lib/CGF.js';
import { createSeededRandom } from '../MyGroundPaths.js';

function seedToNumber(seed) {
     let state = 0;
     const seedString = String(seed);

     for (let index = 0; index < seedString.length; index++) {
          state = (state * 31 + seedString.charCodeAt(index)) >>> 0;
     }

     return state === 0 ? 1 : state;
}

class GrassMesh extends CGFobject {
     constructor(scene, seed, options = {}) {
          super(scene);
          this.seed = seedToNumber(seed);
          this.rings = options.rings ?? 8;
          this.slices = options.slices ?? 5;
          this.height = options.height ?? 1.0;
          this.baseRadius = options.baseRadius ?? 1;
          this.tipRadius = options.tipRadius ?? 0.05;
          this.curveStrength = options.curveStrength ?? 0.07;
          this.initBuffers();
     }

     initBuffers() {
          const random = createSeededRandom(`${this.seed}:mesh`);

          this.vertices = [];
          this.normals = [];
          this.texCoords = [];
          this.indices = [];

          const levels = [];

          for (let ring = 0; ring <= this.rings; ring++) {
               const t = ring / this.rings;
               const tipBias = 1.0 - Math.pow(1.0 - t, 2.35);
               const radiusFalloff = Math.pow(1.0 - t, 1.45);
               const ringRadius = this.tipRadius + (this.baseRadius - this.tipRadius) * radiusFalloff;
               const bendX = (random() - 0.5) * this.curveStrength * t * t;
               const bendZ = (random() - 0.5) * this.curveStrength * t * t;
               const ringSquash = 0.86 + (random() - 0.5) * 0.08;

               levels.push({
                    y: this.height * tipBias,
                    radius: ringRadius,
                    bendX,
                    bendZ,
                    ringSquash,
               });
          }

          for (let ring = 0; ring <= this.rings; ring++) {
               const level = levels[ring];
               const ringT = ring / this.rings;
               const y = level.y;
               const radius = level.radius;
               const nextLevel = ring < this.rings ? levels[ring + 1] : levels[ring - 1];
               const slope = Math.abs(nextLevel.y - y);
               const slopeWeight = Math.max(0.15, slope * 2.5);

               for (let slice = 0; slice <= this.slices; slice++) {
                    const angle = (slice / this.slices) * Math.PI * 2.0;
                    const radialJitter = 0.92 + random() * 0.16;
                    const x = level.bendX + Math.cos(angle) * radius * radialJitter;
                    const z = level.bendZ + Math.sin(angle) * radius * radialJitter * level.ringSquash;
                    const normalX = Math.cos(angle);
                    const normalY = slopeWeight;
                    const normalZ = Math.sin(angle) * level.ringSquash;
                    const normalLength = Math.sqrt(normalX * normalX + normalY * normalY + normalZ * normalZ) || 1.0;

                    this.vertices.push(x, y, z);
                    this.normals.push(normalX / normalLength, normalY / normalLength, normalZ / normalLength);
                    this.texCoords.push(slice / this.slices, ringT);
               }
          }

          const rowStride = this.slices + 1;
          for (let ring = 0; ring < this.rings; ring++) {
               const rowStart = ring * rowStride;

               for (let slice = 0; slice < this.slices; slice++) {
                    const a = rowStart + slice;
                    const b = a + 1;
                    const c = a + rowStride;
                    const d = c + 1;

                    this.indices.push(a, c, b);
                    this.indices.push(b, c, d);
               }
          }

          this.primitiveType = this.scene.gl.TRIANGLES;
          this.initGLBuffers();
     }
}

export class MyGrass extends CGFobject {
     constructor(scene, patchCount = 42, bladeSeed = Date.now(), terrainRadius = null) {
          super(scene);
          this.patchCount = patchCount;
          this.pathSeed = bladeSeed;
          this.terrainRadius = terrainRadius ?? this.scene.terrainRadius ?? 800;
          this.scatterRadius = this.terrainRadius * 0.92;
          this.maxPlacementTries = 60;
          this.patchRadius = 8.0;
          this.densePatchRadius = 8.5;
          this.dryPatchRadius = 7.0;
          this.minDenseBladesPerPatch = 18;
          this.maxDenseBladesPerPatch = 34;
          this.minDryBladesPerPatch = 7;
          this.maxDryBladesPerPatch = 16;
          this.pathClearance = 6.0;
          this.time = 0;

          this.denseAppearance = new CGFappearance(this.scene);
          this.denseAppearance.setAmbient(0.18, 0.42, 0.12, 1);
          this.denseAppearance.setDiffuse(0.34, 0.68, 0.18, 1);
          this.denseAppearance.setSpecular(0.08, 0.08, 0.08, 1);
          this.denseAppearance.setShininess(3.0);

          this.dryAppearance = new CGFappearance(this.scene);
          this.dryAppearance.setAmbient(0.34, 0.30, 0.08, 1);
          this.dryAppearance.setDiffuse(0.62, 0.52, 0.22, 1);
          this.dryAppearance.setSpecular(0.05, 0.04, 0.02, 1);
          this.dryAppearance.setShininess(2.0);

          this.patchTypes = [
               {
                    name: 'dense',
                    appearance: this.denseAppearance,
                    bladeHeightMin: 2.1,
                    bladeHeightMax: 3.8,
                    bladeWidthMin: 0.06,
                    bladeWidthMax: 0.10,
                    bladeTilt: 0.18,
                    patchRadius: this.densePatchRadius,
                    minBladesPerPatch: this.minDenseBladesPerPatch,
                    maxBladesPerPatch: this.maxDenseBladesPerPatch,
               },
               {
                    name: 'dry',
                    appearance: this.dryAppearance,
                    bladeHeightMin: 1.0,
                    bladeHeightMax: 2.0,
                    bladeWidthMin: 0.04,
                    bladeWidthMax: 0.07,
                    bladeTilt: 0.10,
                    patchRadius: this.dryPatchRadius,
                    minBladesPerPatch: this.minDryBladesPerPatch,
                    maxBladesPerPatch: this.maxDryBladesPerPatch,
               },
          ];
          this.bladeVariants = this.buildBladeVariants();
          this.blades = this.generateBlades();
     }

     buildBladeVariants() {
          const variants = [];
          const random = createSeededRandom(`${this.pathSeed}:grass-variants`);

          for (let index = 0; index < 4; index++) {
               variants.push(
                    new GrassMesh(this.scene, `${this.pathSeed}:variant:${index}`, {
                         rings: 5 + (index % 2),
                         slices: 4 + (index % 3 === 0 ? 1 : 0),
                         height: 1.0 + random() * 0.35,
                         baseRadius: 1.5 + random() * 0.08,
                         tipRadius: 0.05 + random() * 0.01,
                         curveStrength: 0.05 + random() * 0.05,
                    })
               );
          }

          return variants;
     }

     generateBlades() {
          const random = createSeededRandom(`${this.pathSeed}:grass`);
          const blades = [];

          for (let patchIndex = 0; patchIndex < this.patchCount; patchIndex++) {
               const patchType = this.patchTypes[patchIndex % this.patchTypes.length];
               const patchCenter = this.generatePatchCenter(random);
               const patchBladeCount = patchType.minBladesPerPatch + Math.floor(random() * (patchType.maxBladesPerPatch - patchType.minBladesPerPatch + 1));

               for (let bladeIndex = 0; bladeIndex < patchBladeCount; bladeIndex++) {
                    const radialT = Math.pow(random(), 0.72);
                    const angle = random() * Math.PI * 2.0;
                    const localRadius = patchType.patchRadius * radialT;
                    const localX = Math.cos(angle) * localRadius;
                    const localZ = Math.sin(angle) * localRadius;
                    const worldX = patchCenter.x + localX;
                    const worldZ = patchCenter.z + localZ;
                    const groundHeight = this.sampleGroundHeight(worldX, worldZ);
                    const bladeHeight = patchType.bladeHeightMin + random() * (patchType.bladeHeightMax - patchType.bladeHeightMin);
                    const bladeWidth = patchType.bladeWidthMin + random() * (patchType.bladeWidthMax - patchType.bladeWidthMin);
                    const leanX = (random() - 0.5) * patchType.bladeTilt;
                    const leanZ = (random() - 0.5) * patchType.bladeTilt;

                    blades.push({
                         type: patchType.name,
                         appearance: patchType.appearance,
                         mesh: this.bladeVariants[Math.floor(random() * this.bladeVariants.length)],
                         x: worldX,
                         y: groundHeight,
                         z: worldZ,
                         yaw: random() * Math.PI * 2.0,
                         leanX,
                         leanZ,
                         twist: (random() - 0.5) * 0.3,
                         bladeHeight,
                         bladeWidth,
                         bendPhase: random() * Math.PI * 2.0,
                         bendStrength: 0.5 + random() * 0.5,
                    });
               }
          }

          return blades;
     }

     generatePatchCenter(random) {
          let x = 0;
          let z = 0;
          const radiusSq = this.scatterRadius * this.scatterRadius;

          for (let attempt = 0; attempt < this.maxPlacementTries; attempt++) {
               const radialT = Math.sqrt(random());
               const angle = random() * Math.PI * 2.0;
               x = Math.cos(angle) * this.scatterRadius * radialT;
               z = Math.sin(angle) * this.scatterRadius * radialT;

               if (x * x + z * z > radiusSq) {
                    continue;
               }

               const onPath = this.scene.ground?.isNearPath
                    ? this.scene.ground.isNearPath(x, z, this.pathClearance)
                    : false;

               if (!onPath) {
                    return { x, z };
               }
          }

          return { x, z };
     }

     sampleGroundHeight(x, z) {
          return this.scene.ground?.getHeightAt ? this.scene.ground.getHeightAt(x, z) : 0.0;
     }

     display() {
          if (!this.blades.length) {
               return;
          }

          this.scene.setActiveShader(this.scene.defaultShader);

          for (const blade of this.blades) {
               this.scene.pushMatrix();
               this.scene.translate(blade.x, blade.y, blade.z);
               this.scene.rotate(blade.yaw, 0, 1, 0);
               this.scene.rotate(blade.leanX, 1, 0, 0);
               this.scene.rotate(blade.leanZ, 0, 0, 1);
               this.scene.rotate(blade.twist, 0, 1, 0);
               this.scene.scale(blade.bladeWidth, blade.bladeHeight, blade.bladeWidth);

               blade.appearance.apply();
               blade.mesh.display();

               this.scene.popMatrix();
          }
     }

     update(t) {
          this.time = t;
     }
}