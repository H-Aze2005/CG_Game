import {CGFobject, CGFtexture} from '../lib/CGF.js';
/**
 * MySky
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MySky extends CGFobject {
    constructor(scene, slices, stacks, radius) {
        super(scene);
        this.slices = slices;
        this.stacks = stacks;
        this.radius = radius;
        this.texture = new CGFtexture(scene, './textures/sky1.jpg');
        this.initBuffers();
    }
    
    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        const halfPi = Math.PI / 2.0;

        // Add top vertex
        this.vertices.push(0, this.radius, 0);
        this.normals.push(0, -1, 0);
        this.texCoords.push(0.5, 0.0);

        // Generate vertices per stack/slice
        for (let i = 1; i <= this.stacks; i++) {
            const phi = halfPi * i / this.stacks;
            const y = this.radius * Math.cos(phi);
            const sinPhi = Math.sin(phi);
            const t = i / this.stacks;

            for (let j = 0; j <= this.slices; j++) {
                const theta = 2.0 * Math.PI * j / this.slices;
                const x = this.radius * sinPhi * Math.cos(theta);
                const z = this.radius * sinPhi * Math.sin(theta);

                this.vertices.push(x, y, z);

                const len = Math.sqrt(x * x + y * y + z * z);
                this.normals.push(-x / len, -y / len, -z / len);
                this.texCoords.push(j / this.slices, t);
            }
        }

        // Add top triangles
        for (let i = 0; i < this.slices; ++i) {
            const i0 = i + 1;
            const i1 = (i + 1) % this.slices + 1;
            this.indices.push(0, i0, i1);
        }

        // Add body triangles
        for (let j = 0; j < this.stacks; j++) {
            const j0 = j * this.slices + 1;
            const j1 = (j + 1) * this.slices + 1;
            
            for (let i = 0; i < this.slices; i++) {
                const i0 = j0 + i;
                const i1 = j0 + (i + 1) % this.slices;
                const i2 = j1 + (i + 1) % this.slices;
                const i3 = j1 + i;
                this.indices.push(i0, i2, i1);
                this.indices.push(i0, i3, i2);
            }
        }

        //The defined indices (and corresponding vertices)
        //will be read in groups of three to draw triangles
        this.primitiveType = this.scene.gl.TRIANGLES;

        this.initGLBuffers();
    }

    display() {
        this.texture.bind(0);
        super.display();
        this.texture.unbind(0);
    }
}

