import { CGFobject, CGFappearance } from "../../lib/CGF.js";
import { MySphere } from "./MySphere.js";

/**
 * Animated cloud layer: an inverted half-sphere slightly inside the sky dome.
 * Clouds "move" by slowly rotating the dome around the Y axis each frame.
 */
export class MyCloudLayer extends CGFobject {
  constructor(scene) {
    super(scene);
    this.sphere = new MySphere(scene, 32, 16, true, true);
    this.angle = 0;

    this.material = new CGFappearance(scene);
    this.material.setAmbient(1, 1, 1, 1);
    this.material.setDiffuse(0, 0, 0, 1);
    this.material.setSpecular(0, 0, 0, 1);
    this.material.setShininess(1);
    this.material.loadTexture("textures/clouds.png");
    this.material.setTextureWrap("REPEAT", "REPEAT");
  }

  // t in seconds
  update(t) {
    this.angle = t * 0.01; // slow rotation
  }

  display() {
    this.scene.gl.depthMask(false);
    this.scene.gl.enable(this.scene.gl.BLEND);
    this.scene.gl.blendFunc(
      this.scene.gl.SRC_ALPHA,
      this.scene.gl.ONE_MINUS_SRC_ALPHA
    );

    this.material.apply();

    this.scene.pushMatrix();
    this.scene.rotate(this.angle, 0, 1, 0);
    this.sphere.display();
    this.scene.popMatrix();

    this.scene.gl.disable(this.scene.gl.BLEND);
    this.scene.gl.depthMask(true);
  }
}
