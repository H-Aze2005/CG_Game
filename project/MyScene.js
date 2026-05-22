import { CGFscene, CGFcamera, CGFaxis } from "../lib/CGF.js";
import "../lib/CGF_fix_indices.js";

import { MyHaystack } from "./objects/MyHaystack.js";
import { MySkyDome } from "./objects/MySkyDome.js";
import { MyCloudLayer } from "./objects/MyCloudLayer.js";
import { MyOakTree } from "./objects/MyOakTree.js";
import { MyPineTree } from "./objects/MyPineTree.js";
import { MyFlower } from "./objects/MyFlower.js";
import { MyGround } from "./MyGround.js";
import { MyBarn } from "./objects/barn/MyBarn.js";
import { MyRocks } from "./objects/MyRocks.js";
import { MyGrass } from "./objects/MyGrass.js";
import { MyWagon } from "./objects/MyWagon.js";
import { MyHorse } from "./objects/MyHorse.js";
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

    // Scene objects
    this.axis = new CGFaxis(this);
    this.skyDome = new MySkyDome(this);
    this.cloudLayer = new MyCloudLayer(this);
    this.ground = new MyGround(this, this.terrainRadius, 256, 96, this.seed);
    this.haystack = new MyHaystack(this, 0, 11);
    this.haystack1 = new MyHaystack(this, 13, 11, 0);
    this.haystack2 = new MyHaystack(this, -6, 11, 32, 0, Math.PI / 2, 0);
    this.barn = new MyBarn(this);
    this.rockCount = 100;
    this.rocks = new MyRocks(this, this.rockCount, this.seed, this.terrainRadius);
    this.oakTree = new MyOakTree(this);
    this.pineTree = new MyPineTree(this);
    this.flower1 = new MyFlower(this, -5, 20, 10, 5, 5);
    this.flower2 = new MyFlower(this, 0, 20, 10, 10, 3);
    this.flower3 = new MyFlower(this, 5, 20, 10, 7, 8);
    this.grass = new MyGrass(this, 1000, this.seed, this.terrainRadius);
    this.wagon = new MyWagon(this, 0, 0, 0);
    this.horse = new MyHorse(this);
    this.deliveryCircle = new MyDeliveryCircle(this);

    // GUI-controlled flags
    this.displayAxis = false;
    this.displayNormals = false;
    this.displayClouds = true;

    // Enable update() callback at ~20 fps
    this.setUpdatePeriod(50);
  }

  setSeed(seed) {
    this.seed = seed;
    if (this.ground) this.ground.dispose();
    this.ground = new MyGround(this, this.terrainRadius, 256, 96, this.seed);
    this.rocks = new MyRocks(this, this.rockCount, this.seed, this.terrainRadius);
    this.grass = new MyGrass(this, 200, this.seed, this.terrainRadius);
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
      vec3.fromValues(0, 5, 20),
      vec3.fromValues(0, 2, 0)
    );
  }

  // Called every 50 ms with elapsed time in milliseconds
  update(t) {
    this.cloudLayer.update(t / 1000);
    this.haystack.update(t);
    this.haystack1.update(t);
    this.haystack2.update(t);
    this.grass.update(t / 1000);
    this.deliveryCircle.update(t / 1000);
  }

  setDefaultAppearance() {
    this.setAmbient(1.0, 1.0, 1.0, 1.0);
    this.setDiffuse(1.0, 1.0, 1.0, 1.0);
    this.setSpecular(0.5, 0.5, 0.5, 1.0);
    this.setShininess(10.0);
    this.setEmission(0.0, 0.0, 0.0, 1);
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
    this.scale(10, 10, 10);
    this.barn.display();
    this.popMatrix();

    this.setDefaultAppearance();

    if (this.displayAxis) this.axis.display();
    if (this.displayNormals) {
    } else {
    }

    this.haystack.display();
    // this.haystack1.display();
    // this.haystack2.display();
    this.rocks.display();
    this.flower1.display();
    this.flower2.display();
    this.flower3.display();
    this.grass.display();
    this.wagon.display();
    this.horse.display();
    this.deliveryCircle.display();
  }
}
