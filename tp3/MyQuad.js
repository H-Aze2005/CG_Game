import { CGFobject } from '../lib/CGF.js';

/**
 * MyQuad
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyQuad extends CGFobject {
    constructor(scene, nDivs) {
        super(scene);
        nDivs = typeof nDivs !== 'undefined' ? nDivs : 1;

        this.nDivs = nDivs;
        this.patchLength = 1.0 / nDivs;

        this.initBuffers();
    }

    initBuffers() {
        // Generate vertices for a subdivided quad
        this.vertices = [];
        let xCoord = -0.5;
        for (let i = 0; i <= this.nDivs; i++) {
            this.vertices.push(xCoord, 0.5, 0);
            this.vertices.push(xCoord, 0.5 - this.patchLength, 0);
            xCoord += this.patchLength;
        }

        // Indices for a triangle strip row
        this.indices = [];
        for (let i = 0; i <= 2 * this.nDivs + 1; i++) {
            this.indices.push(i);
        }

        // Normals (all +Z)
        this.normals = [];
        for (let i = 0; i <= 2 * this.nDivs + 1; i++) {
            this.normals.push(0, 0, 1);
        }

        this.primitiveType = this.scene.gl.TRIANGLE_STRIP;

        this.initGLBuffers();
    }

    display() {
        this.scene.pushMatrix();
        for (var i = 0; i < this.nDivs; i++) {
            super.display();
            this.scene.translate(0, -this.patchLength, 0);
        }
        this.scene.popMatrix();
    }

    updateBuffers(complexity) {
        this.nDivs = 1 + Math.round(9 * complexity);
        this.patchLength = 1.0 / this.nDivs;

        this.initBuffers();
        this.initNormalVizBuffers();
    }
}
