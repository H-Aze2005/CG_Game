import { CGFobject, CGFappearance } from "../../lib/CGF.js";
import { MySphere } from "./MySphere.js";

/**
 * Visual sun disc: a small bright sphere placed high in the sky.
 * Uses fully ambient/emissive material so it is always fully lit.
 */
export class MySun extends CGFobject {
  constructor(scene) {
    super(scene);
    this.sphere = new MySphere(scene, 16, 8, false, false);

    this.material = new CGFappearance(scene);
    // Full ambient so it ignores directional lighting
    this.material.setAmbient(1.0, 0.95, 0.6, 1);
    this.material.setDiffuse(0, 0, 0, 1);
    this.material.setSpecular(0, 0, 0, 1);
    this.material.setEmission(1.0, 0.95, 0.6, 1);
    this.material.setShininess(1);
  }

  display() {
    this.material.apply();
    this.sphere.display();
  }
}
