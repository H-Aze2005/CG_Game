import { CGFobject, CGFappearance, CGFtexture, CGFshader } from '../lib/CGF.js';

/**
 * MyHaystack
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyHaystack extends CGFobject {
    constructor(scene, posX, posY, posZ, height, radius) {
        super(scene);

        this.initMaterials();

        this.posX = posX ? posX : 0;
        this.posY = posY ? posY : 0;
        this.posZ = posZ ? posZ : 0;
        this.height = height ? height : 5;
        this.radius = radius ? radius : 1;

        this.slices = 4;

        this.sides = new MyHaystackSides(scene, this);
        this.caps = new MyHaystackCaps(scene, this);
    }

    initMaterials() {
        this.haystackMat = new CGFappearance(this.scene);
        this.haystackMat.setAmbient(1, 1, 1, 1);
        this.haystackMat.setDiffuse(0.9, 0.9, 0.9, 1);
        this.haystackMat.setSpecular(1, 1, 1, 1);
        this.haystackMat.setShininess(10.0);

        this.haystackTex = new CGFtexture(this.scene, 'textures/haystack-albedo.png');
        this.haystackTex2 = new CGFtexture(this.scene, 'textures/haystack-height.png');

        this.haystackMat.setTexture(this.haystackTex);
        this.haystackMat.setTextureWrap('REPEAT', 'REPEAT');
            
        this.haystackShader = new CGFshader(this.scene.gl, 'shaders/haystack.vert', 'shaders/haystack.frag');
    }

    enableNormalViz() {
        this.sides.enableNormalViz();
        this.caps.enableNormalViz();
    }

    disableNormalViz() {
        this.sides.disableNormalViz();
        this.caps.disableNormalViz();
    }

    display() {
        this.scene.pushMatrix();
        this.scene.translate(this.posX, this.posY, this.posZ);
        
        if (this.haystackShader) {
            this.scene.setActiveShader(this.haystackShader);
            if (this.haystackTex) this.haystackTex.bind(0);
            if (this.haystackTex2) this.haystackTex2.bind(1);
            this.haystackShader.setUniformsValues({ uSampler: 0, uHeightMap: 1 , uHeightScale: 0.2});
        }

        this.sides.display();
        this.caps.display();

        if (this.scene && this.scene.defaultShader)
            this.scene.setActiveShader(this.scene.defaultShader);

        this.scene.popMatrix();
    }
}

export class MyHaystackSides extends CGFobject {
    constructor(scene, parent) {
        super(scene);
        this.parent = parent;
        this.radius = parent.radius;
        this.height = parent.height;
        this.slices = parent.slices;
        
        this.stacks = Math.max(1, Math.floor((parent && parent.height ? parent.height : 3) * 32));
        this.columns = 16;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        const rows = this.stacks + 1;

        for (let face = 0; face < this.slices; face++) {
            const angle = face * (Math.PI * 2 / this.slices);
            const nx = Math.cos(angle);
            const ny = -Math.sin(angle);
            const tx = -ny;
            const ty = nx;

            const baseIndex = this.vertices.length / 3;

            for (let c = 0; c <= this.columns; c++) {
                const u = (c / this.columns) * 2 - 1;
                const shiftX = tx * u * this.radius;
                const shiftY = ty * u * this.radius;

                for (let r = 0; r <= this.stacks; r++) {
                    const z = (r / this.stacks) * this.height;
                    const x = nx * this.radius + shiftX;
                    const y = ny * this.radius + shiftY;
                    this.vertices.push(x, y, z);
                    this.normals.push(nx, ny, 0);
                    this.texCoords.push(c / this.columns, r / this.stacks);
                }
            }

            for (let c = 0; c < this.columns; c++) {
                for (let r = 0; r < this.stacks; r++) {
                    const v00 = baseIndex + c * rows + r;
                    const v01 = v00 + 1;
                    const v10 = baseIndex + (c + 1) * rows + r;
                    const v11 = v10 + 1;

                    this.indices.push(v00, v10, v01);
                    this.indices.push(v01, v10, v11);
                }
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    display() {
        if (this.parent && this.parent.haystackMat)
            this.parent.haystackMat.apply();
        super.display();
    }
}

export class MyHaystackCaps extends CGFobject {
    constructor(scene, parent) {
        super(scene);
        this.parent = parent;
        this.slices = parent.slices;
        this.height = parent.height;
        this.radius = parent.radius;
        this.columns = 16;
        this.rows = this.columns;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        
        this.texCoords = [];
        const cols = this.columns;
        const rows = this.rows;
        const radialSteps = rows;

        for (let face = 0; face < this.slices; face++) {
            const angle = face * (Math.PI * 2 / this.slices);
            const nx = Math.cos(angle);
            const ny = -Math.sin(angle);
            const tx = -ny;
            const ty = nx;

            const baseIndex = this.vertices.length / 3;

            for (let c = 0; c <= cols; c++) {
                const u = (c / cols) * 2 - 1;
                for (let r = 0; r <= radialSteps; r++) {
                    const v = r / radialSteps;
                    const x = nx * (v * this.radius) + tx * (u * this.radius);
                    const y = ny * (v * this.radius) + ty * (u * this.radius);
                    this.vertices.push(x, y, 0);
                    this.normals.push(0, 0, -1);
                    this.texCoords.push((c / cols), (r / radialSteps));
                }
            }

            for (let c = 0; c < cols; c++) {
                for (let r = 0; r < radialSteps; r++) {
                    const v00 = baseIndex + c * (radialSteps + 1) + r;
                    const v01 = v00 + 1;
                    const v10 = baseIndex + (c + 1) * (radialSteps + 1) + r;
                    const v11 = v10 + 1;
                    this.indices.push(v00, v10, v01);
                    this.indices.push(v01, v10, v11);
                }
            }

            const topBase = this.vertices.length / 3;
            for (let c = 0; c <= cols; c++) {
                const u = (c / cols) * 2 - 1;
                for (let r = 0; r <= radialSteps; r++) {
                    const v = r / radialSteps;
                    const x = nx * (v * this.radius) + tx * (u * this.radius);
                    const y = ny * (v * this.radius) + ty * (u * this.radius);
                    this.vertices.push(x, y, this.height);
                    this.normals.push(0, 0, 1);
                    this.texCoords.push((c / cols), (r / radialSteps));
                }
            }

            for (let c = 0; c < cols; c++) {
                for (let r = 0; r < radialSteps; r++) {
                    const a = topBase + c * (radialSteps + 1) + r;
                    const b = a + 1;
                    const cidx = topBase + (c + 1) * (radialSteps + 1) + r;
                    const d = cidx + 1;
                    this.indices.push(a, b, cidx);
                    this.indices.push(b, d, cidx);
                }
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    display() {
        if (this.parent && this.parent.haystackMat)
            this.parent.haystackMat.apply();
        super.display();
    }
}