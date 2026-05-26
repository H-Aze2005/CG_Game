import { CGFobject } from '../../lib/CGF.js';

export class MyDonut extends CGFobject {
    constructor(scene, radius = 1.0, tubeRadius = 0.2, slicesRing = 32, slicesTube = 16, posX, posY, posZ, angX, angY, angZ) {
        super(scene);

        this.radius     = radius;
        this.tubeRadius = tubeRadius;
        this.slicesRing = slicesRing;
        this.slicesTube = slicesTube;
        this.posX = posX ?? 0;
        this.posY = posY ?? 0;
        this.posZ = posZ ?? 0;
        this.angX = angX ?? 0;
        this.angY = angY ?? 0;
        this.angZ = angZ ?? 0;

        this.initBuffers();
    }

    initBuffers() {
        this.vertices  = [];
        this.indices   = [];
        this.normals   = [];
        this.texCoords = [];

        const R  = this.radius;
        const r  = this.tubeRadius;
        const nR = this.slicesRing;
        const nT = this.slicesTube;

        for (let j = 0; j <= nR; j++) {
            const u    = (j / nR) * 2 * Math.PI;
            const cosu = Math.cos(u);
            const sinu = Math.sin(u);

            for (let i = 0; i <= nT; i++) {
                const v    = (i / nT) * 2 * Math.PI;
                const cosv = Math.cos(v);
                const sinv = Math.sin(v);

                const x = (R + r * cosv) * cosu;
                const y = (R + r * cosv) * sinu;
                const z = r * sinv;

                this.vertices.push(x, y, z);

                const nx = cosv * cosu;
                const ny = cosv * sinu;
                const nz = sinv;

                this.normals.push(nx, ny, nz);

                this.texCoords.push(j / nR, i / nT);
            }
        }

        for (let j = 0; j < nR; j++) {
            for (let i = 0; i < nT; i++) {
                const a = j       * (nT + 1) + i;
                const b = j       * (nT + 1) + i + 1;
                const c = (j + 1) * (nT + 1) + i;
                const d = (j + 1) * (nT + 1) + i + 1;

                this.indices.push(a, c, b);
                this.indices.push(b, c, d);
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    display() {
        this.scene.pushMatrix();
        this.scene.translate(this.posX, this.posY, this.posZ);
        this.scene.rotate(this.angX, 1, 0, 0);
        this.scene.rotate(this.angY, 0, 1, 0);
        this.scene.rotate(this.angZ, 0, 0, 1);
        super.display();
        this.scene.popMatrix();
    }
}