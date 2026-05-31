import { CGFobject, CGFappearance, CGFtexture, CGFshader } from '../../lib/CGF.js';
import { MyHaystackArrow } from "./MyHaystackArrow.js";

/**
 * MyHaystack
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyHaystack extends CGFobject {
    constructor(scene, posX, posY, posZ, angleX, angleY, angleZ, scale, arrowFlag = true) {
        super(scene);

        this.posX   = posX   ?? 0;
        this.posY   = posY   ?? 0;
        this.posZ   = posZ   ?? 0;
        this.angleX = angleX ?? 0;
        this.angleY = angleY ?? 0;
        this.angleZ = angleZ ?? 0;
        this.scale  = scale  ?? 5;
        this.arrowFlag = arrowFlag;
        this.height = 5 * this.scale;
        this.radius = 1 * this.scale;
        this.slices = 4;

        this.initHayMaterials();
        this.initStrapMaterials();

        this.sides = new MyHaystackSides(scene, this);
        this.caps  = new MyHaystackCaps(scene, this);
        this.arrow = new MyHaystackArrow(scene, 0, 8, 0, this.scale, this.height);

        const h = this.height;
        const strapWidth = h * 0.08;
        const s1c = h / 3, s2c = 2 * h / 3;
        this.s1min = Math.max(0, s1c - strapWidth / 2);
        this.s1max = Math.min(h, s1c + strapWidth / 2);
        this.s2min = Math.max(0, s2c - strapWidth / 2);
        this.s2max = Math.min(h, s2c + strapWidth / 2);

        this.straps = [
            new MyHaystackStrap(scene, this, s1c),
            new MyHaystackStrap(scene, this, s2c),
        ];
    }

    initHayMaterials() {
        if (!MyHaystack.sharedTextures) {
            MyHaystack.sharedTextures = {
                albedo:    new CGFtexture(this.scene, 'textures/haystack/haystack_albedo.png'),
                height:    new CGFtexture(this.scene, 'textures/haystack/haystack_height.png'),
                normal:    new CGFtexture(this.scene, 'textures/haystack/haystack_normal-dx.png'),
                roughness: new CGFtexture(this.scene, 'textures/haystack/haystack_roughness.png'),
                ao:        new CGFtexture(this.scene, 'textures/haystack/haystack_ao.png'),
                metallic:  new CGFtexture(this.scene, 'textures/haystack/haystack_metal.png'),
            };
        }
        this.texAlbedo    = MyHaystack.sharedTextures.albedo;
        this.texHeight    = MyHaystack.sharedTextures.height;
        this.texNormal    = MyHaystack.sharedTextures.normal;
        this.texRoughness = MyHaystack.sharedTextures.roughness;
        this.texAO        = MyHaystack.sharedTextures.ao;
        this.texMetallic  = MyHaystack.sharedTextures.metallic;

        this.haystackMat = new CGFappearance(this.scene);
        this.haystackMat.setAmbient(1, 1, 1, 1);
        this.haystackMat.setDiffuse(1, 1, 1, 1);
        this.haystackMat.setSpecular(1, 1, 1, 1);
        this.haystackMat.setShininess(10.0);
        this.haystackMat.setTexture(this.texAlbedo);
        this.haystackMat.setTextureWrap('REPEAT', 'REPEAT');

        if (!MyHaystack.sharedHaystackShader) {
            MyHaystack.sharedHaystackShader = new CGFshader(
                this.scene.gl,
                'shaders/haystack/haystack.vert',
                'shaders/haystack/haystack.frag'
            );
        }
        this.haystackShader = MyHaystack.sharedHaystackShader;
    }

    initStrapMaterials() {
        if (!MyHaystack.sharedStrapTextures) {
            MyHaystack.sharedStrapTextures = {
                albedo:    new CGFtexture(this.scene, 'textures/haystack/strap_albedo.png'),
                height:    new CGFtexture(this.scene, 'textures/haystack/strap_height.png'),
                normal:    new CGFtexture(this.scene, 'textures/haystack/strap_normal-ogl.png'),
                roughness: new CGFtexture(this.scene, 'textures/haystack/strap_roughness.png'),
                ao:        new CGFtexture(this.scene, 'textures/haystack/strap_ao.png'),
                metallic:  new CGFtexture(this.scene, 'textures/haystack/strap_metallic.png'),
            };
        }
        this.strapTexAlbedo    = MyHaystack.sharedStrapTextures.albedo;
        this.strapTexHeight    = MyHaystack.sharedStrapTextures.height;
        this.strapTexNormal    = MyHaystack.sharedStrapTextures.normal;
        this.strapTexRoughness = MyHaystack.sharedStrapTextures.roughness;
        this.strapTexAO        = MyHaystack.sharedStrapTextures.ao;
        this.strapTexMetallic  = MyHaystack.sharedStrapTextures.metallic;

        this.haystackStrapMat = new CGFappearance(this.scene);
        this.haystackStrapMat.setAmbient(1, 1, 1, 1);
        this.haystackStrapMat.setDiffuse(1, 1, 1, 1);
        this.haystackStrapMat.setSpecular(1, 1, 1, 1);
        this.haystackStrapMat.setShininess(10.0);
        this.haystackStrapMat.setTexture(this.strapTexAlbedo);
        this.haystackStrapMat.setTextureWrap('REPEAT', 'REPEAT');

        if (!MyHaystack.sharedHaystackStrapShader) {
            MyHaystack.sharedHaystackStrapShader = new CGFshader(
                this.scene.gl,
                'shaders/haystack/haystack_strap.vert',
                'shaders/haystack/haystack_strap.frag'
            );
        }
        this.haystackStrapShader = MyHaystack.sharedHaystackStrapShader;
    }

    update (t) {
        this.arrow.update(t);
    }

    display() {
        this.displayHay();
        this.displayStraps();
        this.displayArrow();
        this.scene.setActiveShader(this.scene.defaultShader);
    }

    displayHay() {
        this.scene.pushMatrix();
        this.scene.translate(this.posX, this.posY, this.posZ);
        this.scene.rotate(this.angleX, 1, 0, 0);
        this.scene.rotate(this.angleY, 0, 1, 0);
        this.scene.rotate(this.angleZ, 0, 0, 1);

        // --- Hay ---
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
            uLightDir: [0.6, 1.0, 0.8],
            s1max: this.s1max, s1min: this.s1min,
            s2max: this.s2max, s2min: this.s2min
        });

        this.sides.display();
        this.caps.display();

        this.scene.popMatrix();
    }

    displayStraps() {
        this.scene.pushMatrix();
        this.scene.translate(this.posX, this.posY, this.posZ);
        this.scene.rotate(this.angleX, 1, 0, 0);
        this.scene.rotate(this.angleY, 0, 1, 0);
        this.scene.rotate(this.angleZ, 0, 0, 1);

        // --- Straps ---
        this.scene.setActiveShader(this.haystackStrapShader);

        this.strapTexAlbedo   .bind(0);
        this.strapTexHeight   .bind(1);
        this.strapTexNormal   .bind(2);
        this.strapTexRoughness.bind(3);
        this.strapTexAO       .bind(4);
        this.strapTexMetallic .bind(5);

        this.haystackStrapShader.setUniformsValues({
            uSampler:      0,
            uHeightMap:    1,
            uNormalMap:    2,
            uRoughnessMap: 3,
            uAOMap:        4,
            uMetallicMap:  5,
            uHeightScale:  0.05,
            uLightDir: [0.6, 1.0, 0.8]
        });

        for (const strap of this.straps) strap.display();

        this.scene.popMatrix();
    }

    displayArrow() {
        if (!this.arrowFlag) return;
        this.scene.pushMatrix();
        this.scene.translate(this.posX, this.posY, this.posZ);
        this.scene.rotate(this.angleX, 1, 0, 0);
        this.scene.rotate(this.angleY, 0, 1, 0);
        this.scene.rotate(this.angleZ, 0, 0, 1);

        this.arrow.worldX = this.posX;
        this.arrow.worldZ = this.posZ;

        this.arrow.display();
        this.scene.popMatrix();
    }

    enableNormalViz()  { this.sides.enableNormalViz();  this.caps.enableNormalViz(); this.arrow.enableNormalViz(); }
    disableNormalViz() { this.sides.disableNormalViz(); this.caps.disableNormalViz(); this.arrow.disableNormalViz(); }
}

export class MyHaystackStrap extends CGFobject {
    constructor(scene, parent, zCenter) {
        super(scene);
        this.parent  = parent;
        this.slices  = parent.slices;
        this.radius  = parent.radius * 1.01;
        this.zCenter = zCenter;
        this.width   = parent.height * 0.08;
        this.columns = 16;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices  = [];
        this.indices   = [];
        this.normals   = [];
        this.texCoords = [];
        
        const { slices, radius, width } = this;
        const zBot = this.zCenter - width / 2;
        const zTop = this.zCenter + width / 2;

        const delta = (Math.PI * 2) / slices;
        for (let face = 0; face < slices; face++) {
            const angle = face * delta;
            const next = angle + delta;

            const nx1 = Math.cos(angle), ny1 = -Math.sin(angle);
            const tx1 = -ny1, ty1 = nx1;
            const nx2 = Math.cos(next), ny2 = -Math.sin(next);
            const tx2 = -ny2, ty2 = nx2;

            const base = this.vertices.length / 3;

            this.vertices.push(nx1 * radius + tx1 * radius,
                               ny1 * radius + ty1 * radius, zBot);
            this.normals.push(nx1, ny1, 0);
            this.texCoords.push( face / slices, 0 );

            this.vertices.push(nx1 * radius + tx1 * radius,
                               ny1 * radius + ty1 * radius, zTop);
            this.normals.push(nx1, ny1, 0);
            this.texCoords.push( face / slices, 1 );

            this.vertices.push(nx2 * radius + tx2 * radius,
                               ny2 * radius + ty2 * radius, zBot);
            this.normals.push(nx2, ny2, 0);
            this.texCoords.push( (face + 1) / slices, 0 );

            this.vertices.push(nx2 * radius + tx2 * radius,
                               ny2 * radius + ty2 * radius, zTop);
            this.normals.push(nx2, ny2, 0);
            this.texCoords.push( (face + 1) / slices, 1 );

            this.indices.push(base + 0, base + 1, base + 2);
            this.indices.push(base + 1, base + 3, base + 2);
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    display() {
        if (this.parent?.haystackStrapMat) this.parent.haystackStrapMat.apply();
        super.display();
    }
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