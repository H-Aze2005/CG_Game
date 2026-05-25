import { CGFobject } from '../../lib/CGF.js';

// Flat disk cap at y=0, radius=1. flipped=true → normal points -Y (bottom face).
export class MyCylinderCap extends CGFobject {
    constructor(scene, slices = 24, flipped = false) {
        super(scene);
        this.slices = slices;
        this.flipped = flipped;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        const ny = this.flipped ? -1 : 1;

        // Center (index 0)
        this.vertices.push(0, 0, 0);
        this.normals.push(0, ny, 0);
        this.texCoords.push(0.5, 0.5);

        // Ring vertices (indices 1 … slices+1)
        for (let j = 0; j <= this.slices; j++) {
            const phi = (j / this.slices) * 2 * Math.PI;
            const x = Math.cos(phi);
            const z = Math.sin(phi);
            this.vertices.push(x, 0, z);
            this.normals.push(0, ny, 0);
            this.texCoords.push(0.5 + 0.5 * x, 0.5 + 0.5 * z);
        }

        for (let j = 0; j < this.slices; j++) {
            const b = j + 1, c = j + 2;
            if (this.flipped) {
                this.indices.push(0, c, b);
            } else {
                this.indices.push(0, b, c);
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
