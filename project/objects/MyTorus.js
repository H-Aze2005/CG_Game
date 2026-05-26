import { CGFobject } from '../../lib/CGF.js';

export class MyTorus extends CGFobject {
    constructor(scene, innerRadius, outerRadius, slices, loops) {
        super(scene);
        this.r = innerRadius; // tube radius
        this.R = outerRadius; // ring radius
        this.slices = slices; // segments around tube
        this.loops = loops;   // segments around ring
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.normals = [];
        this.texCoords = [];
        this.indices = [];

        const { r, R, slices, loops } = this;

        for (let i = 0; i <= loops; i++) {
            const u = (i / loops) * 2 * Math.PI;
            const cosu = Math.cos(u);
            const sinu = Math.sin(u);

            for (let j = 0; j <= slices; j++) {
                const v = (j / slices) * 2 * Math.PI;
                const cosv = Math.cos(v);
                const sinv = Math.sin(v);

                // Vertex position
                this.vertices.push(
                    (R + r * cosv) * cosu,
                    r * sinv,
                    (R + r * cosv) * sinu
                );

                // Normal (direction from tube center to vertex)
                this.normals.push(cosv * cosu, sinv, cosv * sinu);

                // Texture coordinates
                this.texCoords.push(i / loops, j / slices);
            }
        }

        for (let i = 0; i < loops; i++) {
            for (let j = 0; j < slices; j++) {
                const a = i * (slices + 1) + j;
                const b = a + (slices + 1);
                this.indices.push(a, b, a + 1);
                this.indices.push(b, b + 1, a + 1);
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
