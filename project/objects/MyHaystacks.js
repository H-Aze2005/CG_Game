import { CGFobject } from "../../lib/CGF.js";
import { createSeededRandom } from "../MyGroundPaths.js";
import { MyHaystack } from "./MyHaystack.js";

export class MyHaystacks extends CGFobject {
  constructor(scene, options = {}) {
    super(scene);
    this.scene = scene;
    this.count = options.count ?? 20;
    this.pickupRadius = options.pickupRadius ?? 12;
    this.minScale = options.minScale ?? 3.5;
    this.maxScale = options.maxScale ?? 6.0;
    this.pathClearance = options.pathClearance ?? 8.0;
    this.maxPlacementTries = options.maxPlacementTries ?? 60;
    this.terrainRadius = options.terrainRadius ?? scene.terrainRadius ?? 800;
    this.scatterRadius = this.terrainRadius * 0.9;
    this.seed = options.seed ?? scene.seed ?? Date.now();
    this.haystacks = this.generateHaystacks();
  }

  setSeed(seed) {
    this.seed = seed;
    this.haystacks = this.generateHaystacks();
  }

  generateHaystacks() {
    const random = createSeededRandom(`${this.seed}:haystacks`);
    const haystacks = [];

    for (let index = 0; index < this.count; index++) {
      const placement = this.generatePlacement(random);
      const scale = this.minScale + random() * (this.maxScale - this.minScale);
      const y = this.sampleGroundHeight(placement.x, placement.z) + scale;

      haystacks.push({
        x: placement.x,
        y,
        z: placement.z,
        scale,
        active: true,
        instance: new MyHaystack(this.scene, placement.x, y, placement.z, 0, 0, 0, scale),
      });
    }

    return haystacks;
  }

  generatePlacement(random) {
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

  update(t) {
    for (const haystack of this.haystacks) {
      if (haystack.active) {
        haystack.instance.update(t);
      }
    }
  }

  display() {
    for (const haystack of this.haystacks) {
      if (haystack.active) {
        haystack.instance.displayHay();
      }
    }

    for (const haystack of this.haystacks) {
      if (haystack.active) {
        haystack.instance.displayStraps();
      }
    }

    for (const haystack of this.haystacks) {
      if (haystack.active) {
        haystack.instance.displayArrow();
      }
    }

    this.scene.setActiveShader(this.scene.defaultShader);
  }

  tryPickup(wagonPosition) {
    if (!wagonPosition) {
      return false;
    }

    const radiusSq = this.pickupRadius * this.pickupRadius;
    let closest = null;
    let closestDistSq = Infinity;

    for (const haystack of this.haystacks) {
      if (!haystack.active) {
        continue;
      }

      const dx = wagonPosition[0] - haystack.x;
      const dz = wagonPosition[2] - haystack.z;
      const distSq = dx * dx + dz * dz;

      if (distSq < radiusSq && distSq < closestDistSq) {
        closest = haystack;
        closestDistSq = distSq;
      }
    }

    if (!closest) {
      return false;
    }

    this._relocate(closest);
    return true;
  }

  _relocate(haystack) {
    const MIN_SPACING = 30;
    const MAX_ATTEMPTS = 20;

    let x, z;
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
        const angle = Math.random() * Math.PI * 2;
        const radius = Math.random() * this.terrainRadius * 0.8;
        x = Math.cos(angle) * radius;
        z = Math.sin(angle) * radius;

        const tooClose = this.haystacks.some(other =>
            other !== haystack &&
            Math.hypot(other.x - x, other.z - z) < MIN_SPACING  // fix: other.x not other.posX
        );
        if (!tooClose) break;
    }

    const newScale = this.minScale + Math.random() * (this.maxScale - this.minScale);
    const y = this.sampleGroundHeight(x, z) + newScale;

    // Update the wrapper object (used by tryPickup for distance checks)
    haystack.x     = x;
    haystack.y     = y;
    haystack.z     = z;
    haystack.scale = newScale;

    // Update the actual MyHaystack instance (used for rendering)
    haystack.instance.posX   = x;
    haystack.instance.posY   = y;
    haystack.instance.posZ   = z;
    haystack.instance.scale  = newScale;
    haystack.instance.height = 5 * newScale;
    haystack.instance.radius = 1 * newScale;
    haystack.instance.angleY = Math.random() * Math.PI * 2;

    // Rebuild strap geometry to match new scale
    const h = haystack.instance.height;
    const strapWidth = h * 0.08;
    const s1c = h / 3, s2c = 2 * h / 3;
    haystack.instance.s1min = Math.max(0, s1c - strapWidth / 2);
    haystack.instance.s1max = Math.min(h, s1c + strapWidth / 2);
    haystack.instance.s2min = Math.max(0, s2c - strapWidth / 2);
    haystack.instance.s2max = Math.min(h, s2c + strapWidth / 2);
    for (const strap of haystack.instance.straps) strap.initBuffers();
  }
}
