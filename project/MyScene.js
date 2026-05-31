import { CGFscene, CGFcamera, CGFaxis } from "../lib/CGF.js";
import "../lib/CGF_fix_indices.js";
import { MyHaystacks } from "./objects/MyHaystacks.js";
import { MySkyDome } from "./objects/MySkyDome.js";
import { MyCloudLayer } from "./objects/MyCloudLayer.js";
import { MyGround } from "./MyGround.js";
import { MyBarn } from "./objects/barn/MyBarn.js";
import { MyRocks } from "./objects/MyRocks.js";
import { MyGrass } from "./objects/MyGrass.js";
import { MyTrees } from "./objects/MyTrees.js";
import { MyFlowers } from "./objects/MyFlowers.js";
import { GameOverlay } from "./GameOverlay.js";
import { MyWagon } from "./objects/MyWagon.js";
import { MyDeliveryCircle } from "./objects/barn/MyDeliveryCircle.js";

export class MyScene extends CGFscene {
  constructor() {
    super();
    this.seed = Date.now();
  }

  init(application) {
    super.init(application);

    this.initCameras();
    this.initLights();
    this.enableTextures(true);

    this.gl.clearColor(0.0, 0.0, 0.0, 1.0);

    this.gl.clearDepth(100.0);
    this.gl.enable(this.gl.DEPTH_TEST);
    this.gl.enable(this.gl.CULL_FACE);
    this.gl.depthFunc(this.gl.LEQUAL);

    this.enableTextures(true);

    this.terrainRadius = 800;
    this.rockCount = 50;
    this.treeCount = 5;
    this.flowerCount = 20;
    this.grassCount = 200;
    this.haystackCount = 10;

    // Scene objects
    this.axis = new CGFaxis(this);
    this.skyDome = new MySkyDome(this);
    this.cloudLayer = new MyCloudLayer(this, this.seed);
    this.ground = new MyGround(this, this.terrainRadius, 256, 96, this.seed);
    this.deliveryCircle = new MyDeliveryCircle(this, -5, -1, 40, 40);
    this.haystacks = new MyHaystacks(this, {
      count: this.haystackCount,
      pickupRadius: 150,
      minScale: 3.5,
      maxScale: 6.0,
      terrainRadius: this.terrainRadius,
      pathClearance: 8.0,
      seed: this.seed,
    });
    this.barn = new MyBarn(this);
    this.rockCount = 50;
    this.rocks = new MyRocks(this, this.rockCount, this.seed, this.terrainRadius);
    this.trees = new MyTrees(this, this.treeCount, this.seed, this.terrainRadius);
    this.flowers = new MyFlowers(this, this.flowerCount, this.seed, this.terrainRadius);
    this.grass = new MyGrass(this, this.grassCount, this.seed, this.terrainRadius);
    this.wagon = new MyWagon(this, 0, 0, 150, 0);
    

    this.staticHitboxes = [
      { type: "aabb", x: -5,  z: -83,   hw: 60,   hd: 75   },
      { type: "aabb", x: -95, z: -90.5, hw: 30,   hd: 37.5 },
      { type: "circle", cx: 70, cz: -30.5, radius: 15 },
      { type: "circle", cx: 70, cz: -75.5, radius: 15 },
    ];
    this.collisionCooldown = 0;

    // GUI-controlled flags
    this.displayAxis = false;
    this.displayNormals = false;
    this.displayClouds = true;
    this.fps = 0;
    this.frameCount = 0;
    this.lastFrameTime = performance.now();

    // Stats
    this.score = 0;
    this.maxHealth = 100;
    this.health = this.maxHealth;
    this.haystacksDelivered = 0;
    this.healthTickMs = 0;
    this.lastUpdateTime = null;
    this.prevPickupKey = false;
    this.prevLeaveKey = false;
    this.carriedHaystacks = 0;

    this.gameState = "loading";
    this.overlay = new GameOverlay();
    this.overlay.show("Loading...\nPress Enter to start");

    this.cameraMode = "Trailing Wagon"

    // Enable update() callback at ~20 fps
    this.setUpdatePeriod(50);
  }

  isPositionClear(x, z) {
    // Barn exclusion
    const barnCX = -5, barnCZ = -8, barnRadius = 120;
    const dBarnX = x - barnCX, dBarnZ = z - barnCZ;
    if (dBarnX * dBarnX + dBarnZ * dBarnZ < barnRadius * barnRadius) return false;

    // Delivery circle exclusion
    const dc = this.deliveryCircle;
    const dDcX = x - dc.cx, dDcZ = z - dc.cz;
    const dcClearance = dc.radius + 30; // extra buffer beyond the ring
    if (dDcX * dDcX + dDcZ * dDcZ < dcClearance * dcClearance) return false;

    // Wagon spawn exclusion — matches resetGameState: posX=0, posZ=150
    const spawnX = 0, spawnZ = 150, spawnRadius = 100;
    const dSpawnX = x - spawnX, dSpawnZ = z - spawnZ;
    if (dSpawnX * dSpawnX + dSpawnZ * dSpawnZ < spawnRadius * spawnRadius) return false;

    return true;
}

  pickupHaystack() {
    this.carriedHaystacks++;
    this.wagon.haystackNr++;
  }

  leaveHaystack() {
    if (this.carriedHaystacks <= 0) {
      return false;
    }

    if (!this.deliveryCircle.isWagonInZone(this.wagon.posX, this.wagon.posZ)) {
      return false;
    }

    if (!this.deliveryCircle.receiveHaystack()) {
      return false;
    }

    this.carriedHaystacks--;
    this.wagon.haystackNr--;
    this.haystacksDelivered++;
    this.score += 5;
    this.health = Math.min(100, this.health + 10);
    return true;
  }

  wouldCollide() {
    const wBoxes = this.wagon.getHitbox();

    const circleHits = (h) => {
      for (const w of wBoxes) {
        const dx = w.cx - h.cx, dz = w.cz - h.cz;
        if (dx * dx + dz * dz < (w.radius + h.radius) * (w.radius + h.radius)) return true;
      }
      return false;
    };

    const aabbHits = (h) => {
      for (const w of wBoxes) {
        if (Math.abs(w.cx - h.x) < h.hw + w.radius && Math.abs(w.cz - h.z) < h.hd + w.radius) return true;
      }
      return false;
    };

    for (const h of this.trees.getHitboxes()) { if (circleHits(h)) return true; }
    for (const h of this.rocks.getHitboxes())  { if (circleHits(h)) return true; }
    for (const h of this.staticHitboxes) {
      if (h.type === "aabb" ? aabbHits(h) : circleHits(h)) return true;
    }

    return false;
  }

  onWagonCollision() {
    if (this.collisionCooldown > 0) return;
    this.health = Math.max(0, this.health - 10);
    this.collisionCooldown = 1000;
  }

  checkKeys() {
    var keysPressed=false;

    // Movement
    if (this.gui.isKeyPressed("KeyA")) {
      this.wagon.move(0.001, 0);
      keysPressed=true;
    }

    if (this.gui.isKeyPressed("KeyS")) {
      this.wagon.move(0, -1);
      keysPressed=true;
    }

    if (this.gui.isKeyPressed("KeyD")) {
      this.wagon.move(-0.001, 0);
      keysPressed=true;
    }

    if (this.gui.isKeyPressed("KeyW")) {
      this.wagon.move(0, 1);
      keysPressed=true;
    }

    // Hale
    const pickupPressed = this.gui.isKeyPressed("KeyP");
    if (pickupPressed && !this.prevPickupKey) {
      if (this.carriedHaystacks < 6 && this.haystacks.tryPickup(vec3.fromValues(this.wagon.posX, this.wagon.posY, this.wagon.posZ))) {
        this.pickupHaystack();
      }
      keysPressed=true;
    }
    this.prevPickupKey = pickupPressed;

    const leavePressed = this.gui.isKeyPressed("KeyL");
    if (leavePressed && !this.prevLeaveKey) {
      if (this.leaveHaystack()) {
        keysPressed=true;
      }
    }
    this.prevLeaveKey = leavePressed;
  }

  rebuildGround() {
    if (this.ground) this.ground.dispose();
    this.ground = new MyGround(this, this.terrainRadius, 256, 96, this.seed);
  }

  rebuildHaystacks() {
    this.haystacks = new MyHaystacks(this, {
      count: this.haystackCount,
      pickupRadius: 12,
      minScale: 3.5,
      maxScale: 6.0,
      terrainRadius: this.terrainRadius,
      pathClearance: 8.0,
      seed: this.seed,
    });
  }

  rebuildRocks() {
    this.rocks = new MyRocks(this, this.rockCount, this.seed, this.terrainRadius);
    this.cloudLayer = new MyCloudLayer(this, this.seed);
  }

  rebuildTrees() {
    this.trees = new MyTrees(this, this.treeCount, this.seed, this.terrainRadius);
  }

  rebuildFlowers() {
    this.flowers = new MyFlowers(this, this.flowerCount, this.seed, this.terrainRadius);
  }

  rebuildGrass() {
    this.grass = new MyGrass(this, this.grassCount, this.seed, this.terrainRadius);
  }

  rebuildVegetation() {
    this.rebuildRocks();
    this.rebuildTrees();
    this.rebuildFlowers();
    this.rebuildGrass();
  }

  setSeed(seed) {
    this.seed = seed;
    this.rebuildGround();
    this.rebuildHaystacks();
    this.rebuildVegetation();
  }

  initLights() {
    // Directional sun light (w=0 → directional, not positional)
    this.lights[0].setPosition(0.40, 0.56, -0.72, 0.0);
    this.lights[0].setAmbient(0.6, 0.6, 0.6, 1.0);
    this.lights[0].setDiffuse(1.0, 1.0, 1.0, 1.0);
    this.lights[0].setAmbient(1.0, 1.0, 1.0, 1.0);
    //this.lights[0].setSpecular(0.5, 0.5, 0.5, 1.0);
    this.lights[0].enable();
    this.lights[0].update();
  }

  initCameras() {
    this.camera = new CGFcamera(
      0.6,           // wider FOV for landscape feel
      0.1,
      20000,
      vec3.fromValues(0, 200, 500),
      vec3.fromValues(0, 2, 0)
    );
  }

  // Called every 50 ms with elapsed time in milliseconds
  update(t) {
    if (this.gameState === "loading") {
      if (this.gui && this.gui.isKeyPressed("Enter")) {
        this.gameState = "playing";
        this.overlay.hide();
        this.lastUpdateTime = t;
      }
      return;
    }

    if (this.gameState === "gameover") {
      if (this.gui && this.gui.isKeyPressed("Enter")) {
        this.resetGameState(t);
        this.overlay.hide();
      }
      return;
    }

    if (this.lastUpdateTime === null) {
      this.lastUpdateTime = t;
    }
    const delta = t - this.lastUpdateTime;
    this.lastUpdateTime = t;
    this.healthTickMs += delta;
    while (this.healthTickMs >= 1000) {
      this.healthTickMs -= 1000;
      this.health = Math.max(0, this.health - 1);
      this.score++;
    }

    if (this.health <= 0) {
      this.gameState = "gameover";
      this.overlay.show(`Game Over\nScore: ${this.score}\nPress Enter to restart`);
      return;
    }

    this.cloudLayer.update(t / 1000);
    this.haystacks.update(t);
    this.grass.update(t / 1000);
    this.deliveryCircle.update(t / 1000);
    this.wagon.update(delta);

    // Temporarily apply tentative position for collision test
    const prevX = this.wagon.posX;
    const prevZ = this.wagon.posZ;
    this.wagon.posX = this.wagon.tentativeX;
    this.wagon.posZ = this.wagon.tentativeZ;

    if (this.wouldCollide()) {
        this.wagon.posX = prevX;
        this.wagon.posZ = prevZ;
        this.wagon.revertMove();
        this.onWagonCollision();
    } else {
        this.wagon.commitMove();
    }

    if (this.collisionCooldown > 0) this.collisionCooldown -= delta;

    if (this.cameraMode === "Trailing Wagon") {
      const distance = 180;
      const height = 75;

      const camX = this.wagon.posX + Math.sin(this.wagon.angY) * distance;
      const camY = this.wagon.posY + height;
      const camZ = this.wagon.posZ + Math.cos(this.wagon.angY) * distance;

      this.camera.setPosition(vec3.fromValues(camX, camY, camZ));
      this.camera.set
      this.camera.setTarget(vec3.fromValues(this.wagon.posX, this.wagon.posY + 50, this.wagon.posZ));
    } else if (this.cameraMode === "Facing Wagon") {
      const distance = 180;
      const height = 50;

      const camX = this.wagon.posX - Math.sin(this.wagon.angY) * distance;
      const camY = this.wagon.posY + height;
      const camZ = this.wagon.posZ - Math.cos(this.wagon.angY) * distance;

      this.camera.setPosition(vec3.fromValues(camX, camY, camZ));
      this.camera.set
      this.camera.setTarget(vec3.fromValues(this.wagon.posX, this.wagon.posY + 20, this.wagon.posZ));
    } else if (this.cameraMode === "Above Wagon") {
      const height = 500;
      const tilt = 30;

      const camX = this.wagon.posX + Math.sin(this.wagon.angY) * tilt;
      const camY = this.wagon.posY + height;
      const camZ = this.wagon.posZ + Math.cos(this.wagon.angY) * tilt;

      this.camera.setPosition(vec3.fromValues(camX, camY, camZ));
      this.camera.set
      this.camera.setTarget(vec3.fromValues(this.wagon.posX, this.wagon.posY, this.wagon.posZ));
    }

    const inZone = this.deliveryCircle.isWagonInZone(this.wagon.posX, this.wagon.posZ);
    this.deliveryCircle.setActive(inZone);

    this.checkKeys();
  }

  resetGameState(timeMs) {
    this.score = 0;
    this.health = this.maxHealth;
    this.haystacksDelivered = 0;
    this.healthTickMs = 0;
    this.lastUpdateTime = timeMs;
    this.carriedHaystacks = 0;
    this.deliveryCircle.deliveredCount = 0;
    this.collisionCooldown = 0;
    this.wagon.haystackNr = 0;
    this.wagon.posX = 0;
    this.wagon.posZ = 150;
    this.wagon.angY = 0;
    this.gameState = "playing";
  }

  setDefaultAppearance() {
    this.setAmbient(1.0, 1.0, 1.0, 1.0);
    this.setDiffuse(1.0, 1.0, 1.0, 1.0);
    this.setSpecular(0.5, 0.5, 0.5, 1.0);
    this.setShininess(10.0);
    this.setEmission(0.0, 0.0, 0.0, 1);
  }

  setActiveShader(shader) {
    if (this.activeShader === shader) return;
    super.setActiveShader(shader);
  }

  setActiveShaderSimple(shader) {
    if (this.activeShader === shader) return;
    super.setActiveShaderSimple(shader);
  }


  display() {
    this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);
    this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);
    this.updateProjectionMatrix();
    this.loadIdentity();
    this.applyViewMatrix();

    // Sky dome fills the background — scale to cover the whole scene
    this.pushMatrix();
    this.scale(800, 800, 800);
    this.skyDome.display();
    this.popMatrix();

    // Cloud layer just inside the sky dome
    this.pushMatrix();
    this.scale(790, 790, 790);
    if (this.displayClouds) this.cloudLayer.display();
    this.popMatrix();

    // Ground
    this.ground.display();

    this.pushMatrix();
    this.translate(-5, 3, -8);
    this.scale(15, 15, 15);
    this.barn.display();
    this.popMatrix();

    this.setDefaultAppearance();

    if (this.displayAxis) this.axis.display();
    if (this.displayNormals) {
    } else {
    }

    this.haystacks.display();
    this.deliveryCircle.display();
    this.rocks.display();
    this.trees.display();
    this.flowers.display();
    this.grass.display();

    // Calculate FPS
    this.frameCount++;
    const now = performance.now();
    const elapsed = now - this.lastFrameTime;
    if (elapsed >= 1000) {
      this.fps = Math.round((this.frameCount * 1000) / elapsed);
      this.frameCount = 0;
      this.lastFrameTime = now;
    }
    this.wagon.display();
    this.deliveryCircle.display();
  }
}
