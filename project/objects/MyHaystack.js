import { CGFobject, CGFappearance, CGFtexture, CGFshader } from '../../lib/CGF.js';

/**
 * MyHaystack
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyHaystack extends CGFobject {
    constructor(scene, posX, posY, posZ, height, radius) {
        super(scene);

        this.posX   = posX   ?? 0;
        this.posY   = posY   ?? 0;
        this.posZ   = posZ   ?? 0;
        this.height = height ?? 5;
        this.radius = radius ?? 1;
        this.slices = 4;

        this.initMaterials();

        this.sides = new MyHaystackSides(scene, this);
        this.caps = new MyHaystackCaps(scene, this);
    }

    initMaterials() {
        this.texAlbedo    = new CGFtexture(this.scene, 'textures/haystack/haystack-albedo.png');
        this.texHeight    = new CGFtexture(this.scene, 'textures/haystack/haystack-height.png');
        this.texNormal    = new CGFtexture(this.scene, 'textures/haystack/haystack1_Normal-dx.png');
        this.texRoughness = new CGFtexture(this.scene, 'textures/haystack/haystack1-roughness.png');
        this.texAO        = new CGFtexture(this.scene, 'textures/haystack/haystack1-ao.png');
        this.texMetallic  = new CGFtexture(this.scene, 'textures/haystack/haystack1-metal.png');

        this.haystackMat = new CGFappearance(this.scene);
        this.haystackMat.setAmbient(1, 1, 1, 1);
        this.haystackMat.setDiffuse(0.9, 0.9, 0.9, 1);
        this.haystackMat.setSpecular(1, 1, 1, 1);
        this.haystackMat.setShininess(10.0);
        this.haystackMat.setTexture(this.texAlbedo);
        this.haystackMat.setTextureWrap('REPEAT', 'REPEAT');

        this.haystackShader = new CGFshader(
            this.scene.gl,
            'shaders/haystack/haystack.vert',
            'shaders/haystack/haystack.frag'
        );
    }

    display() {
        this.scene.pushMatrix();
        this.scene.translate(this.posX, this.posY, this.posZ);

        this.scene.setActiveShader(this.haystackShader);

        this.texAlbedo   .bind(0);
        this.texHeight   .bind(1);
        this.texNormal   .bind(2);
        this.texRoughness.bind(3);
        this.texAO       .bind(4);
        this.texMetallic .bind(5);

        this.haystackShader.setUniformsValues({
            uSampler:      0,
            uHeightMap:    1,
            uNormalMap:    2,
            uRoughnessMap: 3,
            uAOMap:        4,
            uMetallicMap:  5,
            uHeightScale:  0.15,
            uLightDir: [0.6, 1.0, 0.8] // to adjust according to the scene's light direction
        });

        this.sides.display();
        this.caps.display();

        this.scene.setActiveShader(this.scene.defaultShader);
        this.scene.popMatrix();
    }

    enableNormalViz()  { this.sides.enableNormalViz();  this.caps.enableNormalViz();  }
    disableNormalViz() { this.sides.disableNormalViz(); this.caps.disableNormalViz(); }
}

export class MyHaystackSides extends CGFobject {
    constructor(scene, parent) {
        super(scene);
        this.parent = parent;
        this.radius = parent.radius;
        this.height = parent.height;
        this.slices = parent.slices;
        this.stacks = Math.max(1, Math.floor(parent.height * 32));
        this.columns = 16;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices  = [];
        this.indices   = [];
        this.normals   = [];
        this.texCoords = [];

        const rows = this.stacks + 1;

        for (let face = 0; face < this.slices; face++) {
            const angle = face * (Math.PI * 2 / this.slices);
            const nx = Math.cos(angle), ny = -Math.sin(angle);
            const tx = -ny, ty = nx;
            const baseIndex = this.vertices.length / 3;

            for (let c = 0; c <= this.columns; c++) {
                const u = (c / this.columns) * 2 - 1;
                for (let r = 0; r <= this.stacks; r++) {
                    const z = (r / this.stacks) * this.height;
                    this.vertices.push(nx * this.radius + tx * u * this.radius,
                                       ny * this.radius + ty * u * this.radius, z);
                    this.normals.push(nx, ny, 0);
                    this.texCoords.push(c / this.columns, r / this.stacks);
                }
            }

            for (let c = 0; c < this.columns; c++) {
                for (let r = 0; r < this.stacks; r++) {
                    const v00 = baseIndex + c * rows + r;
                    const v10 = baseIndex + (c + 1) * rows + r;
                    this.indices.push(v00, v10, v00 + 1);
                    this.indices.push(v00 + 1, v10, v10 + 1);
                }
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    display() {
        if (this.parent?.haystackMat) this.parent.haystackMat.apply();
        super.display();
    }
}

export class MyHaystackCaps extends CGFobject {
    constructor(scene, parent) {
        super(scene);
        this.parent  = parent;
        this.slices  = parent.slices;
        this.height  = parent.height;
        this.radius  = parent.radius;
        this.columns = 16;
        this.rows    = 16;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices  = [];
        this.indices   = [];
        this.normals   = [];
        this.texCoords = [];

        const { columns: cols, rows: radialSteps, slices, radius, height } = this;

        for (let face = 0; face < slices; face++) {
            const angle = face * (Math.PI * 2 / slices);
            const nx = Math.cos(angle), ny = -Math.sin(angle);
            const tx = -ny,            ty = nx;

            let base = this.vertices.length / 3;
            for (let c = 0; c <= cols; c++) {
                const u = (c / cols) * 2 - 1;
                for (let r = 0; r <= radialSteps; r++) {
                    const v = r / radialSteps;
                    this.vertices.push(nx * v * radius + tx * u * radius,
                                       ny * v * radius + ty * u * radius, 0);
                    this.normals.push(0, 0, -1);
                    this.texCoords.push(c / cols, r / radialSteps);
                }
            }
            for (let c = 0; c < cols; c++) {
                for (let r = 0; r < radialSteps; r++) {
                    const v00 = base + c * (radialSteps + 1) + r;
                    const v10 = base + (c + 1) * (radialSteps + 1) + r;
                    this.indices.push(v00, v10, v00 + 1);
                    this.indices.push(v00 + 1, v10, v10 + 1);
                }
            }

            base = this.vertices.length / 3;
            for (let c = 0; c <= cols; c++) {
                const u = (c / cols) * 2 - 1;
                for (let r = 0; r <= radialSteps; r++) {
                    const v = r / radialSteps;
                    this.vertices.push(nx * v * radius + tx * u * radius,
                                       ny * v * radius + ty * u * radius, height);
                    this.normals.push(0, 0, 1);
                    this.texCoords.push(c / cols, r / radialSteps);
                }
            }
            for (let c = 0; c < cols; c++) {
                for (let r = 0; r < radialSteps; r++) {
                    const a = base + c * (radialSteps + 1) + r;
                    const ci = base + (c + 1) * (radialSteps + 1) + r;
                    this.indices.push(a, a + 1, ci);
                    this.indices.push(a + 1, ci + 1, ci);
                }
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    display() {
        if (this.parent?.haystackMat) this.parent.haystackMat.apply();
        super.display();
    }
}