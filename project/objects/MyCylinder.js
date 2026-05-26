import { CGFobject } from '../../lib/CGF.js';

export class MyCylinder extends CGFobject {
    constructor(scene, height, radius, posX, posY, posZ, angX, angY, angZ) {
        super(scene);

        this.slices = 20;
        this.stacks = 10;
        this.height = height ?? 1;
        this.radius = radius ?? 1;

        this.posX = posX ?? 0;
        this.posY = posY ?? 0;
        this.posZ = posZ ?? 0;
        this.angX = angX ?? 0;
        this.angY = angY ?? 0;
        this.angZ = angZ ?? 0;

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

        for (let j = 0; j <= totalStacks; j++) {
            const z = j * stackHeight;
            const v = totalStacks > 0 ? j / totalStacks : 0;
            for (let i = 0; i < this.slices; i++) {
                const ang = i * alphaAng;
                const u = i / this.slices;
                this.vertices.push(this.radius * Math.cos(ang), this.radius * -Math.sin(ang), z);
                this.normals.push(Math.cos(ang), -Math.sin(ang), 0);
                this.texCoords.push(u, v);
            }
        }

        for (let j = 0; j < totalStacks; j++) {
            for (let i = 0; i < this.slices; i++) {
                const current = j * this.slices + i;
                const next = current + this.slices;
                const i2 = (i + 1) % this.slices;
                const currentNext = j * this.slices + i2;
                const nextNext = currentNext + this.slices;

                this.indices.push(current, next, nextNext);
                this.indices.push(current, nextNext, currentNext);

                this.indices.push(current, nextNext, next);
                this.indices.push(current, currentNext, nextNext);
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
            this.scene.rotate(-Math.PI / 2, 1, 0, 0);
            super.display();
            this.scene.popMatrix();
        }
        
    }
    
