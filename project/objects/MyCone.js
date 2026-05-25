import {CGFobject} from '../../lib/CGF.js';

export class MyCone extends CGFobject {
    constructor(scene, height, radius, posX, posY, posZ, angle) {
        super(scene);
        this.slices = 20;
        this.stacks = 10;
        this.height = height ?? 8;
        this.radius = radius ?? 1;
        this.posX = posX ?? 0;
        this.posY = posY ?? 0;
        this.posZ = posZ ?? 0;
        this.angle = angle ? (angle * Math.PI / 180) : 0;
        
        this.axis = Math.floor(Math.random() * 2);
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        const alphaAng = 2 * Math.PI / this.slices;
        const stacksPerUnit = this.stacks;
        const totalStacks = Math.max(1, Math.floor(stacksPerUnit * this.height));
        const stackHeight = this.height / totalStacks;

        const len = Math.sqrt(this.radius * this.radius + this.height * this.height);
        const ny = this.radius / len;
        const nxzFactor = this.height / len;

        for (let j = 0; j < totalStacks; j++) {
            const y = j * stackHeight;
            const v = totalStacks > 0 ? j / totalStacks : 0;
            const rj = this.radius * (1 - y / this.height);
            for (let i = 0; i < this.slices; i++) {
                const ang = i * alphaAng;
                const x = Math.cos(ang) * rj;
                const z = -Math.sin(ang) * rj;
                const u = i / this.slices;
                this.vertices.push(x, y, z);
                this.normals.push(Math.cos(ang) * nxzFactor, ny, -Math.sin(ang) * nxzFactor);
                this.texCoords.push(u, v);
            }
        }

        const apexIndex = this.vertices.length / 3;
        this.vertices.push(0, this.height, 0);
        this.normals.push(0, 1, 0);
        this.texCoords.push(0.5, 1);

        for (let j = 0; j < totalStacks - 1; j++) {
            for (let i = 0; i < this.slices; i++) {
                const current = j * this.slices + i;
                const next = current + this.slices;
                const i2 = (i + 1) % this.slices;
                const currentNext = j * this.slices + i2;
                const nextNext = currentNext + this.slices;

                this.indices.push(current, nextNext, next);
                this.indices.push(current, currentNext, nextNext);
            }
        }

        if (totalStacks > 0) {
            const lastBase = (totalStacks - 1) * this.slices;
            for (let i = 0; i < this.slices; i++) {
                const i2 = (i + 1) % this.slices;
                this.indices.push(lastBase + i, lastBase + i2, apexIndex);
            }
        }

        const baseCenterIndex = this.vertices.length / 3;
        this.vertices.push(0, 0, 0);
        this.normals.push(0, -1, 0);
        this.texCoords.push(0.5, 0.5);

        const baseRingStart = 0;
        for (let i = 0; i < this.slices; i++) {
            const i2 = (i + 1) % this.slices;
            this.indices.push(baseCenterIndex, baseRingStart + i2, baseRingStart + i);
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    display() {        
        this.scene.pushMatrix();
        this.scene.translate(this.posX, this.posY, this.posZ);
        if (this.axis === 0) {
            this.scene.rotate(this.angle, 1, 0, 0);
        } else {
            this.scene.rotate(this.angle, 0, 0, 1);
        }
        super.display();
        this.scene.popMatrix();
    }
}


