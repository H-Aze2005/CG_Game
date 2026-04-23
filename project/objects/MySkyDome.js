import { CGFobject, CGFappearance } from "../../lib/CGF.js";
import { MySphere } from "./MySphere.js";

/**
 * Sky dome: an inverted half-sphere that surrounds the scene.
 * Rendered without depth writes so it is always behind everything else.
 * Expects a sky texture at textures/sky.jpg relative to the scene root.
 */
export class MySkyDome extends CGFobject {
  constructor(scene) {
    super(scene);
    // Inverted normals + upper hemisphere only
    this.sphere = new MySphere(scene, 32, 16, true, true);

    this.material = new CGFappearance(scene);
    this.material.setAmbient(1, 1, 1, 1);
    this.material.setDiffuse(0, 0, 0, 1);
    this.material.setSpecular(0, 0, 0, 1);
    this.material.setEmission(1, 1, 1, 1);
    this.material.setShininess(1);
    this.material.loadTexture("textures/sky.jpg");
    this.material.setTextureWrap("REPEAT", "REPEAT");
  }

  display() {
    // Disable depth writes so every other object renders in front
    this.scene.gl.depthMask(false);

    this.material.apply();
    this.sphere.display();

    this.scene.gl.depthMask(true);
  }
}
