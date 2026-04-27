import { CGFobject } from "../../lib/CGF.js";

/**
 * Parametric UV sphere. Set inverted=true for inward-facing normals (sky dome use).
 * Set halfSphere=true to generate only the upper hemisphere (y >= 0).
 */
export class MySphere extends CGFobject {
  constructor(scene, slices, stacks, inverted = false, halfSphere = false) {
    super(scene);
    this.slices = slices;
    this.stacks = stacks;
    this.inverted = inverted;
    this.halfSphere = halfSphere;
    this.initBuffers();
  }

  initBuffers() {
    this.vertices = [];
    this.indices = [];
    this.normals = [];
    this.texCoords = [];

    const stackCount = this.halfSphere ? Math.ceil(this.stacks / 2) : this.stacks;
    const thetaMax = this.halfSphere ? Math.PI / 2 : Math.PI;

    // Build vertex grid: (stackCount+1) rows × (slices+1) columns
    for (let i = 0; i <= stackCount; i++) {
      const theta = (i / stackCount) * thetaMax;
      const sinTheta = Math.sin(theta);
      const cosTheta = Math.cos(theta);

      for (let j = 0; j <= this.slices; j++) {
        const phi = (j / this.slices) * 2 * Math.PI;
        const x = sinTheta * Math.cos(phi);
        const y = cosTheta;
        const z = sinTheta * Math.sin(phi);

        this.vertices.push(x, y, z);

        const nSign = this.inverted ? -1 : 1;
        this.normals.push(nSign * x, nSign * y, nSign * z);

        this.texCoords.push(j / this.slices, i / stackCount);
      }
    }

    // Build indices — flip winding when inverted
    for (let i = 0; i < stackCount; i++) {
      for (let j = 0; j < this.slices; j++) {
        const a = i * (this.slices + 1) + j;
        const b = a + 1;
        const c = a + (this.slices + 1);
        const d = c + 1;

        if (this.inverted) {
          // CW from outside = CCW from inside
          this.indices.push(a, c, b);
          this.indices.push(b, c, d);
        } else {
          this.indices.push(a, b, c);
          this.indices.push(b, d, c);
        }
      }
    }

    this.primitiveType = this.scene.gl.TRIANGLES;
    this.initGLBuffers();
  }
}
