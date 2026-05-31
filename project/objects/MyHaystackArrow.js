import { CGFobject, CGFappearance, CGFtexture, CGFshader } from '../../lib/CGF.js';

function addSideQuad(target, a, b, c, d, nx, ny, nz) {
    const base = target.vertices.length / 3;
    target.vertices.push(
        a[0], a[1], a[2],
        b[0], b[1], b[2],
        c[0], c[1], c[2],
        d[0], d[1], d[2]
    );
    target.normals.push(
        nx, -ny, -nz,
        nx, -ny, -nz,
        nx, -ny, -nz,
        nx, -ny, -nz
    );

    if (!target.texCoords) target.texCoords = [];
    target.texCoords.push(
        0, 0,
        1, 0,
        1, 1,
        0, 1
    );
    target.indices.push(base + 0, base + 2, base + 1, base + 0, base + 3, base + 2);
}

/**
 * MyHaystackArrow
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyHaystackArrow extends CGFobject {
    constructor(scene, posX, posY, posZ, scale, haystackLength, angleX, angleY, angleZ) {
        super(scene);

        this.posX = posX ?? 0;
        this.posY = posY ?? 0;
        this.posZ = posZ ?? 0;
        this.scale = scale ?? 1;
        this.haystackLength = haystackLength ?? 5;
        this.height = 4 * this.scale;
        this.width = 0.6 * this.scale;
        this.depth = 0.5;
        this.angleX = angleX ?? 0;
        this.angleY = angleY ?? 0;
        this.angleZ = angleZ ?? 0;
        
        this.stripeNr = 3;
        this.shrinkFactor = 0.7;

        this.worldX = 0;
        this.worldZ = 0;

        this.tail = new MyHaystackArrowTail(scene, this.height, this.width, this.stripeNr, this.shrinkFactor, this.depth);

        this.initBuffers();
        this.initMat();
    }


    initMat() {
        if (!MyHaystackArrow.sharedArrowTex) {
            MyHaystackArrow.sharedArrowTex = new CGFtexture(this.scene, 'textures/haystack/arrow_albedo.png');
        }
        this.arrowTexAlbedo = MyHaystackArrow.sharedArrowTex;

        this.arrowMat = new CGFappearance(this.scene);
        this.arrowMat.setAmbient(1, 1, 1, 1);
        this.arrowMat.setDiffuse(1, 1, 1, 1);
        this.arrowMat.setSpecular(1, 1, 1, 1);
        this.arrowMat.setShininess(10.0);
        this.arrowMat.setTexture(this.arrowTexAlbedo);
        this.arrowMat.setTextureWrap('REPEAT', 'REPEAT');

        if (!MyHaystackArrow.sharedArrowShader) {
            MyHaystackArrow.sharedArrowShader = new CGFshader(
                this.scene.gl,
                'shaders/haystack/arrow.vert',
                'shaders/haystack/arrow.frag'
            );
        }
        this.arrowShader = MyHaystackArrow.sharedArrowShader;
    }

    initBuffers() {

        this.vertices  = [];
        this.indices   = [];
        this.normals   = [];
        this.texCoords = [];

        for (let i = 0; i < 2; i++) {
            let depthOffset = i * this.depth;
            this.vertices.push(
                depthOffset, 0, 0,
                depthOffset, this.height / 2 + 0.4, this.width * 3,
                depthOffset, this.height / 2, this.width,
                depthOffset, this.height + 1, this.width,
                depthOffset, this.height, 0,
                depthOffset, this.height + 1, -this.width,
                depthOffset, this.height / 2 + 0, -this.width,
                depthOffset, this.height / 2 + 0.4, -this.width * 3,
            );

            const vertStart = (this.vertices.length / 3) - 8;
            for (let k = 0; k < 8; k++) {
                const y = this.vertices[(vertStart + k) * 3 + 1];
                const z = this.vertices[(vertStart + k) * 3 + 2];
                const u = (z / (this.width * 3) + 1) / 2;
                const v = y / (this.height + 1);
                this.texCoords.push(u, v);
            }
            
            let indexOffset = 8 * i;
            this.indices.push(
                indexOffset + 0, indexOffset + 2, indexOffset + 1,
                indexOffset + 0, indexOffset + 3, indexOffset + 2,
                indexOffset + 0, indexOffset + 4, indexOffset + 3,
                indexOffset + 0, indexOffset + 5, indexOffset + 4,
                indexOffset + 0, indexOffset + 6, indexOffset + 5,
                indexOffset + 0, indexOffset + 7, indexOffset + 6,

                indexOffset + 0, indexOffset + 1, indexOffset + 2,
                indexOffset + 0, indexOffset + 2, indexOffset + 3,
                indexOffset + 0, indexOffset + 3, indexOffset + 4,
                indexOffset + 0, indexOffset + 4, indexOffset + 5,
                indexOffset + 0, indexOffset + 5, indexOffset + 6,
                indexOffset + 0, indexOffset + 6, indexOffset + 7,
            );
            
            this.normals.push(
                (-1) ** (i+1), 0, 0,
                (-1) ** (i+1), 0, 0,
                (-1) ** (i+1), 0, 0,
                (-1) ** (i+1), 0, 0,
                (-1) ** (i+1), 0, 0,
                (-1) ** (i+1), 0, 0,
                (-1) ** (i+1), 0, 0,
                (-1) ** (i+1), 0, 0,
            );
        }

        const outline = [
            [0, 0, 0],
            [0, this.height / 2 + 0.4, this.width * 3],
            [0, this.height / 2, this.width],
            [0, this.height + 1, this.width],
            [0, this.height, 0],
            [0, this.height + 1, -this.width],
            [0, this.height / 2, -this.width],
            [0, this.height / 2 + 0.4, -this.width * 3],
        ];

        const front = outline;
        const back = outline.map(([x, y, z]) => [x + this.depth, y, z]);

        front.forEach((point, i) => {
            const next = front[(i + 1) % front.length];
            const y1 = next[1] - point[1];
            const z1 = next[2] - point[2];
            const len = Math.hypot(y1, z1) || 1;
            const ny = z1 / len;
            const nz = -y1 / len;
            addSideQuad(this, point, next, back[(i + 1) % back.length], back[i], 0, ny, nz);
        });

        this.indices.push(0, 2, 1, 0, 3, 2);

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    update(t) {
        this.timeFactor = t;
    }

    display() {
        this.scene.pushMatrix();
        this.scene.translate(-this.depth / 2, 3 + this.posY, this.haystackLength / 2);
        this.scene.rotate(this.angleX, 1, 0, 0);
        this.scene.rotate(this.angleY, 0, 1, 0);
        this.scene.rotate(this.angleZ, 0, 0, 1);

        const camPos = this.scene.camera.position;

        const dx = camPos[0] - this.worldX;
        const dz = camPos[2] - this.worldZ;

        const angleY = Math.atan2(dx, dz) - Math.PI / 2;
        this.scene.rotate(angleY, 0, 1, 0);

        this.scene.setActiveShader(this.arrowShader);
        this.arrowTexAlbedo.bind(0);
        this.arrowShader.setUniformsValues({
            uSampler: 0,
            timeFactor: (this.timeFactor ?? 0) / 100 % 100
        });

        super.display();
        this.tail.display();

        this.scene.popMatrix();
    }

    enableNormalViz()  { this.tail.enableNormalViz(); super.enableNormalViz(); }
    disableNormalViz() { this.tail.disableNormalViz(); super.disableNormalViz(); }
}

export class MyHaystackArrowTail extends CGFobject {

    constructor(scene, bodyHeight, width, stripeNr, shrinkFactor, depth) {
        super(scene);

        this.bodyHeight = bodyHeight;
        this.width = width;
        this.depth = depth;

        this.stripeNr = stripeNr;
        this.shrinkFactor = shrinkFactor;

        this.initBuffers();
    }

    initBuffers() {
        this.vertices  = [];
        this.indices   = [];
        this.normals   = [];
        this.texCoords = [];
        
        for (let j = 0; j < 2; j++) {
            let heightOffset = this.bodyHeight;
            let thicknessOffset = 0;
            let depthOffset = j * this.depth;

            for (let i = 0; i < this.stripeNr; i++) {
                
                heightOffset = heightOffset + thicknessOffset + 0.35;
                thicknessOffset = 1 * this.shrinkFactor ** i;
            
                this.vertices.push(
                    depthOffset, heightOffset, 0 * this.width,
                    depthOffset, heightOffset + 1, 1 * this.width,
                    depthOffset, heightOffset + 1 + thicknessOffset, 1 * this.width,
                    depthOffset, heightOffset + thicknessOffset, 0 * this.width,
                    depthOffset, heightOffset + 1 + thicknessOffset, -1 * this.width,
                    depthOffset, heightOffset + 1, -1 * this.width,
                );

                const vStart = (this.vertices.length / 3) - 6;
                for (let t = 0; t < 6; t++) {
                    const y = this.vertices[(vStart + t) * 3 + 1];
                    const z = this.vertices[(vStart + t) * 3 + 2];
                    const u = (z / (this.width * 2) + 1) / 2;
                    const v = (y - this.bodyHeight) / (this.stripeNr * 1.5 + 1);
                    this.texCoords.push(u, v);
                }
                
                let indexOffset = 6 * i + 18 * j;
                this.indices.push(
                    indexOffset + 0, indexOffset + 2, indexOffset + 1,
                    indexOffset + 0, indexOffset + 3, indexOffset + 2,
                    indexOffset + 0, indexOffset + 4, indexOffset + 3,
                    indexOffset + 0, indexOffset + 5, indexOffset + 4,

                    indexOffset + 0, indexOffset + 1, indexOffset + 2,
                    indexOffset + 0, indexOffset + 2, indexOffset + 3,
                    indexOffset + 0, indexOffset + 3, indexOffset + 4,
                    indexOffset + 0, indexOffset + 4, indexOffset + 5,
                );

                this.normals.push(
                    (-1) ** (j+1), 0, 0,
                    (-1) ** (j+1), 0, 0,
                    (-1) ** (j+1), 0, 0,
                    (-1) ** (j+1), 0, 0,
                    (-1) ** (j+1), 0, 0,
                    (-1) ** (j+1), 0, 0,
                );
                
            }
        }

        for (let i = 0; i < this.stripeNr; i++) {
            const frontBase = i * 6;
            const backBase = frontBase + this.stripeNr * 6;

            for (let k = 0; k < 6; k++) {
                const next = (k + 1) % 6;
                const a = frontBase + k;
                const b = frontBase + next;
                const c = backBase + next;
                const d = backBase + k;

                const y1 = this.vertices[b * 3 + 1] - this.vertices[a * 3 + 1];
                const z1 = this.vertices[b * 3 + 2] - this.vertices[a * 3 + 2];
                const len = Math.hypot(y1, z1) || 1;
                const ny = z1 / len;
                const nz = -y1 / len;

                addSideQuad(
                    this,
                    [this.vertices[a * 3 + 0], this.vertices[a * 3 + 1], this.vertices[a * 3 + 2]],
                    [this.vertices[b * 3 + 0], this.vertices[b * 3 + 1], this.vertices[b * 3 + 2]],
                    [this.vertices[c * 3 + 0], this.vertices[c * 3 + 1], this.vertices[c * 3 + 2]],
                    [this.vertices[d * 3 + 0], this.vertices[d * 3 + 1], this.vertices[d * 3 + 2]],
                    0, ny, nz
                );
            }
        }
        
        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
