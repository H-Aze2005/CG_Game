import { CGFobject } from '../../lib/CGF.js';

export class MyCylinder extends CGFobject {
    constructor(scene, slices = 24) {
        super(scene);
        this.slices = slices;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        // Two rings: y=0 (bottom) and y=1 (top), radius=1
        for (let i = 0; i <= 1; i++) {
            for (let j = 0; j <= this.slices; j++) {
                const phi = (j / this.slices) * 2 * Math.PI;
                const x = Math.cos(phi);
                const z = Math.sin(phi);
                this.vertices.push(x, i, z);
                this.normals.push(x, 0, z);
                this.texCoords.push(j / this.slices, 1 - i);
            }
        }

        const ring = this.slices + 1;
        for (let j = 0; j < this.slices; j++) {
            const a = j,        b = j + 1;
            const c = j + ring, d = c + 1;
            this.indices.push(a, c, b);
            this.indices.push(b, c, d);
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
