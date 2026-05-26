import { CGFobject, CGFshader } from "../../lib/CGF.js";
import { MySphere } from "./MySphere.js";
import { createSeededRandom } from "../MyGroundPaths.js";

/**
 * Animated procedural cloud layer: an inverted half-sphere slightly inside the sky dome.
 * Clouds are generated entirely on the GPU via fBm noise in the fragment shader.
 * Two animations run simultaneously: Y-axis rotation (CPU) and UV drift (GPU).
 */
export class MyCloudLayer extends CGFobject {
  constructor(scene, seed) {
    super(scene);
    this.sphere = new MySphere(scene, 32, 16, true, true);
    this.angle = 0;
    this.timeFactor = 0;

    const random = createSeededRandom(`clouds:${seed ?? scene.seed ?? 0}`);
    this.seed = random() * 100.0;
    this.seedOffset = [random() * 100.0, random() * 100.0, random() * 100.0];

    this.shader = new CGFshader(scene.gl, "shaders/cloud.vert", "shaders/cloud.frag");
  }

  // t in seconds
  update(t) {
    this.angle = t * 0.05;
    this.timeFactor = t;
  }

  display() {
    const gl = this.scene.gl;

    gl.depthMask(false);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    this.scene.setActiveShader(this.shader);
    this.shader.setUniformsValues({ timeFactor: this.timeFactor, seed: this.seed, uSeedOffset: this.seedOffset });

    this.scene.pushMatrix();
    this.scene.rotate(this.angle, 0, 1, 0);
    this.sphere.display();
    this.scene.popMatrix();

    this.scene.setActiveShader(this.scene.defaultShader);

    gl.disable(gl.BLEND);
    gl.depthMask(true);
  }
}
