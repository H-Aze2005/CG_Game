import { CGFobject, CGFappearance, CGFtexture, CGFshader } from "../../lib/CGF.js";
import { MyCylinder } from "./MyCylinder.js";
import { MyHorse } from "./MyHorse.js";
import { MyDonut } from "./MyDonut.js";
import { MyHaystack } from "./MyHaystack.js";

/**
 * Wagon: 
 */
export class MyWagon extends CGFobject {
    constructor(scene, posX, posY, posZ, haystackNr, angX, angY, angZ) {
        super(scene);

        this.posX = posX ?? 0;
        this.posY = posY ?? 0;
        this.posZ = posZ ?? 0;
        this.angX = angX ?? 0;
        this.angY = angY ?? 0;
        this.angZ = angZ ?? 0;
        this.haystackNr = haystackNr ?? 1;

        this.wheelSpin = 0;
        this.velocity = 0;
        this.maxVelocity = 1.0;
        this.acceleration = 0.001;
        this.friction = 0.70;

        this.initBuffers();
        this.initMat();
    }

    getHitbox() {
        
        const centerX = this.posX + 6.5 * Math.cos(this.angY);
        const centerZ = this.posZ + 6.5 * Math.sin(this.angY);

        const hitboxes = [
            { cx: centerX - 50 * Math.sin(this.angY), cz: centerZ - 50 * Math.cos(this.angY), radius: 10 }, // horse head
            { cx: centerX - 30 * Math.sin(this.angY), cz: centerZ - 30 * Math.cos(this.angY), radius: 10 }, // horse body
            { cx: centerX +  0 * Math.sin(this.angY), cz: centerZ +  0 * Math.cos(this.angY), radius: 20 }, // main body front
            { cx: centerX + 25 * Math.sin(this.angY), cz: centerZ + 25 * Math.cos(this.angY), radius: 20 }, // main body back
        ];

        return hitboxes;
    }

    update(delta) {
        this.dt = delta;

        // Friction slows velocity
        this.velocity *= this.friction;
        if (Math.abs(this.velocity) < 0.001) this.velocity = 0;

        // Compute tentative new position but don't apply yet
        this.tentativeX = this.posX + -Math.sin(this.angY) * this.velocity * this.dt;
        this.tentativeZ = this.posZ + -Math.cos(this.angY) * this.velocity * this.dt;

        this.wheelSpin += this.velocity * this.dt / 8;
    }

    commitMove() {
        this.posX = this.tentativeX;
        this.posZ = this.tentativeZ;
    }

    revertMove() {
        // Discard tentative move and kill velocity so we don't keep pushing
        this.tentativeX = this.posX;
        this.tentativeZ = this.posZ;
        this.velocity *= -0.3; // small bounce-back feels more natural than hard stop
    }

    move(deltaAngle, throttle) {
        this.angY += deltaAngle * this.dt;

        // Throttle accelerates/decelerates velocity
        if (throttle !== 0) {
            this.velocity += throttle * this.acceleration * this.dt;
            this.velocity = Math.max(-this.maxVelocity, Math.min(this.maxVelocity, this.velocity));
        }
    }

    initBuffers() {
        const D = 1;

        this.sides = [
            new MyWoodenPlanks(this.scene, 6.5, 1, -0.5, 0, 0, 0, 27, 14, D), // front
            new MyWoodenPlanks(this.scene, 6.5, 1, 40.5 - D, 0, 0, 0, 27, 14, D), // back
            new MyWoodenPlanks(this.scene, -7, 1, 18.5, 0, -Math.PI / 2, 0, 40, 14, D), // left
            new MyWoodenPlanks(this.scene, 20 - D, 1, 18.5, 0, -Math.PI / 2, 0, 40, 14, D), // right
            new MyWoodenPlanks(this.scene, 6.5, 0, -1.5, Math.PI / 2, 0, 0, 27, 41, D), // bottom
        ]

        this.clothCover = new MyClothCover(this.scene, 4.0, 2.0, 1.4, 0.066, 20, 14);

        this.wheels = [
            new MyWheel(this.scene, -9, 0, 3, 0, 0, 0, 8, 2), // front left
            new MyWheel(this.scene, 20, 0, 3, 0, 0, 0, 8, 2), // front right
            new MyWheel(this.scene, -9, 0, 35, 0, 0, 0, 8, 2), // back left
            new MyWheel(this.scene, 20, 0, 35, 0, 0, 0, 8, 2), // back right
        ];

        this.axis = [
            new MyCylinder(this.scene, 31, 0.5, 22, 0, 3, 0, 0, Math.PI / 2), // front
            
            new MyCylinder(this.scene, 32, 0.5, 6.5, 0, 3, Math.PI / 2, 0, 0), // central
            
            new MyCylinder(this.scene, 31, 0.5, 22, 0, 35, 0, 0, Math.PI / 2), // back
        ]

        this.horse = new MyHorse(this.scene, 0, -13);

        this.tongParts = [
            new MyCylinder(this.scene, 50, 0.6, -5, 1, -1, 0, 83 * Math.PI / 180, -62 * Math.PI / 180), // left
            new MyCylinder(this.scene, 50, 0.6, 18, 1, -1, 0, -83 * Math.PI / 180, 62 * Math.PI / 180), // right

            new MyDonut(this.scene, 6, 1, 16, 8, 6.5, 24, -45.5, Math.PI / 4, 0, 0),
        ]

        const MAX_HAYSTACKS = 6;
        this.haystacks = [];
        for (let i = 0; i < MAX_HAYSTACKS; i++) {
            const col = i % 3;
            const horizontal = col == 2;

            const stack = Math.floor(i/3);
            const scale = 5 - stack/2;
            const x = horizontal ? -6 : 0.5 + col * 12;
            const y = stack * 10 + 5;
            const z = horizontal ? 6 : 10;
            const angY = horizontal ? Math.PI / 2 : 0;

            this.haystacks.push(new MyHaystack(this.scene, x, y, z, 0, angY, Math.PI / 2, scale, false));
        }
    }

    initMat() {
        this.planksTexAlbedo    = new CGFtexture(this.scene, 'textures/wagon/Planks_Color.png');
        this.planksTexNormal    = new CGFtexture(this.scene, 'textures/wagon/Planks_NormalGL.png');

        this.planksMat = new CGFappearance(this.scene);
        this.planksMat.setAmbient(1, 1, 1, 1);
        this.planksMat.setDiffuse(1, 1, 1, 1);
        this.planksMat.setSpecular(1, 1, 1, 1);
        this.planksMat.setShininess(10.0);
        this.planksMat.setTexture(this.planksTexAlbedo);
        this.planksMat.setTextureWrap('REPEAT', 'REPEAT');
        
        this.planksShader = new CGFshader(
            this.scene.gl,
            'shaders/wagon/wagon.vert',
            'shaders/wagon/wagon.frag'
        );

        this.axisTexAlbedo    = new CGFtexture(this.scene, 'textures/wagon/steel.png');

        this.axisMat = new CGFappearance(this.scene);
        this.axisMat.setAmbient(1, 1, 1, 1);
        this.axisMat.setDiffuse(1, 1, 1, 1);
        this.axisMat.setSpecular(1, 1, 1, 1);
        this.axisMat.setShininess(10.0);
        this.axisMat.setTexture(this.axisTexAlbedo);
        this.axisMat.setTextureWrap('REPEAT', 'REPEAT');
    }
    
    display() {
        this.scene.pushMatrix();
        this.scene.translate(this.posX, 13 + this.posY, this.posZ);
        this.scene.rotate(this.angX, 1, 0, 0);
        this.scene.rotate(this.angY, 0, 1, 0);
        this.scene.rotate(this.angZ, 0, 0, 1);

        this.scene.setActiveShader(this.planksShader);

        this.planksTexAlbedo.bind(0);
        this.planksTexNormal.bind(1);

        const light = this.scene.lights[0];
        const lightPos = [light.position[0], light.position[1], light.position[2]];

        this.planksShader.setUniformsValues({
            uSampler:   0,
            uNormalMap: 1,
            uLightDir:  lightPos,
        });

        for (let side of this.sides) {
            side.display();
        }

        for (let wheel of this.wheels) {
            wheel.display(this.wheelSpin);
        }

        for (let part of this.tongParts) {
            part.display();
        }

        this.clothCover.display();

        this.scene.setActiveShader(this.scene.defaultShader);
        this.axisMat.apply();

        for (let ax of this.axis) {
            ax.display();
        }

        this.horse.display();

        for (let i = 0; i < this.haystacks.length; i++) {
            if (i < this.haystackNr) {
                this.haystacks[i].display();
            }
        }

        this.scene.popMatrix();
    }

    enableNormalViz() {
        
    }

    disableNormalViz() {
        
    }
}

export class MyClothCover extends CGFobject {
    constructor(scene, length, width, height, thickness, slicesArc, slicesLen, posX, posY, posZ) {
        super(scene);
 
        this.coverLength = length     ?? 4.0;
        this.halfWidth   = (width     ?? 2.0) / 2;
        this.archHeight  = height     ?? 1.4;
        this.thickness   = thickness  ?? 0.05;
        this.slicesArc   = slicesArc  ?? 20;
        this.slicesLen   = slicesLen  ?? 14;
        this.posX        = posX       ?? 0;
        this.posY        = posY       ?? 0;
        this.posZ        = posZ       ?? 0;
 
        this.initBuffers();
        this.initMat();
    }
 
    initMat() {
        this.clothTexAlbedo = new CGFtexture(this.scene, 'textures/wagon/Fabric_Color.png');
        this.clothTexNormal = new CGFtexture(this.scene, 'textures/wagon/Fabric_NormalGL.png');
 
        this.clothMat = new CGFappearance(this.scene);
        this.clothMat.setAmbient(1, 1, 1, 1);
        this.clothMat.setDiffuse(1, 1, 1, 1);
        this.clothMat.setSpecular(1, 1, 1, 1);
        this.clothMat.setShininess(10.0);
        this.clothMat.setTexture(this.clothTexAlbedo);
        this.clothMat.setTextureWrap('REPEAT', 'REPEAT');
 
        this.clothShader = new CGFshader(
            this.scene.gl,
            'shaders/wagon/wagon.vert',
            'shaders/wagon/wagon.frag'
        );
    }
 
    initBuffers() {
        this.vertices  = [];
        this.indices   = [];
        this.normals   = [];
        this.texCoords = [];
 
        this._buildShell(false);
        this._buildShell(true);
        this._buildRim(-1);
        this._buildRim( 1);
        this._buildEndCap(0,                false);
        this._buildEndCap(this.coverLength, true);
 
        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
 
    _archPoint(angle, scale, sag = 0) {
        const a = this.halfWidth  * scale;
        const b = (this.archHeight - sag) * scale;
        return {
            x: a * Math.cos(angle),
            y: b * Math.sin(angle)
        };
    }
 
    _archNormal(angle) {
        const a  = this.halfWidth;
        const b  = this.archHeight;
        const nx = Math.cos(angle) / a;
        const ny = Math.sin(angle) / b;
        const len = Math.sqrt(nx * nx + ny * ny);
        return { nx: nx / len, ny: ny / len };
    }
 
    _buildShell(inner) {
        const nArc = this.slicesArc;
        const nLen = this.slicesLen;
 
        const scale = inner
            ? 1 - this.thickness / Math.min(this.halfWidth, this.archHeight)
            : 1;
 
        const baseIdx = this.vertices.length / 3;
 
        for (let j = 0; j <= nLen; j++) {
            const t = j / nLen;
            const z = t * this.coverLength;
 
            const sagCycles = 4;
            const sagAmp    = 0.04 * this.archHeight;
            const sag       = inner ? 0 : sagAmp * Math.sin(t * sagCycles * Math.PI);
 
            for (let i = 0; i <= nArc; i++) {
                const angle = Math.PI * (i / nArc);
                const { x, y } = this._archPoint(angle, scale, sag);
                const { nx, ny } = this._archNormal(angle);
                const sign = inner ? -1 : 1;
 
                this.vertices.push(x, y, z);
                this.normals.push(sign * nx, sign * ny, 0);
                this.texCoords.push(i / nArc, t);
            }
        }
 
        for (let j = 0; j < nLen; j++) {
            for (let i = 0; i < nArc; i++) {
                const r0 = baseIdx + j       * (nArc + 1) + i;
                const r1 = baseIdx + (j + 1) * (nArc + 1) + i;
 
                if (!inner) {
                    this.indices.push(r0,   r0+1,   r1);
                    this.indices.push(r0+1,   r1+1, r1);

                    this.indices.push(r0,   r1,   r0+1);
                    this.indices.push(r0+1, r1,   r1+1);
                } else {
                    this.indices.push(r0, r1,   r0+1);
                    this.indices.push(r0+1, r1, r1+1);

                    this.indices.push(r0,   r0+1, r1);
                    this.indices.push(r0+1, r1+1, r1);
                }
            }
        }
    }
 
    _buildRim(side) {
        const nLen       = this.slicesLen;
        const angle      = side === 1 ? 0 : Math.PI;
        const baseIdx    = this.vertices.length / 3;
        const innerScale = 1 - this.thickness / Math.min(this.halfWidth, this.archHeight);
        const nx         = side;
 
        for (let j = 0; j <= nLen; j++) {
            const t = j / nLen;
            const z = t * this.coverLength;
 
            const outer = this._archPoint(angle, 1);
            const inner = this._archPoint(angle, innerScale);
 
            this.vertices.push(outer.x, outer.y, z);
            this.normals.push(nx, 0, 0);
            this.texCoords.push(t, 0);
 
            this.vertices.push(inner.x, inner.y, z);
            this.normals.push(nx, 0, 0);
            this.texCoords.push(t, 1);
        }
 
        for (let j = 0; j < nLen; j++) {
            const o0 = baseIdx + j * 2;
            const i0 = baseIdx + j * 2 + 1;
            const o1 = baseIdx + (j+1) * 2;
            const i1 = baseIdx + (j+1) * 2 + 1;
 
            if (side === 1) {
                this.indices.push(o0, o1, i0);
                this.indices.push(i0, o1, i1);

                this.indices.push(o0, i0, o1);
                this.indices.push(i0, i1, o1);
            } else {
                this.indices.push(o0, i0, o1);
                this.indices.push(i0, i1, o1);
                
                this.indices.push(o0, o1, i0);
                this.indices.push(i0, o1, i1);
            }
        }
    }
 
    _buildEndCap(z, front) {
        const nArc       = this.slicesArc;
        const nz         = front ? 1 : -1;
        const innerScale = 1 - this.thickness / Math.min(this.halfWidth, this.archHeight);
        const baseIdx    = this.vertices.length / 3;
 
        for (let ring = 0; ring < 2; ring++) {
            const scale = ring === 0 ? 1 : innerScale;
            for (let i = 0; i <= nArc; i++) {
                const angle = Math.PI * (i / nArc);
                const { x, y } = this._archPoint(angle, scale);
                this.vertices.push(x, y, z);
                this.normals.push(0, 0, nz);
                this.texCoords.push(i / nArc, ring);
            }
        }
 
        const outerBase = baseIdx;
        const innerBase = baseIdx + (nArc + 1);
 
        for (let i = 0; i < nArc; i++) {
            const o0  = outerBase + i;
            const o1  = outerBase + i + 1;
            const in0 = innerBase + i;
            const in1 = innerBase + i + 1;
 
            if (front) {
                this.indices.push(o0, o1,  in0);
                this.indices.push(in0, o1, in1);

                this.indices.push(o0,  in0, o1);
                this.indices.push(in0, in1, o1);
            } else {
                this.indices.push(o0,  in0,  o1);
                this.indices.push(in0,  in1, o1);
                
                this.indices.push(o0,  o1,  in0);
                this.indices.push(in0, o1,  in1);
            }
        }
    }
 
    display() {
        this.scene.pushMatrix();
        this.scene.setActiveShader(this.clothShader);
 
        this.clothTexAlbedo.bind(0);
        this.clothTexNormal.bind(1);
 
        const light    = this.scene.lights[0];
        const lightPos = [light.position[0], light.position[1], light.position[2]];
 
        this.clothShader.setUniformsValues({
            uSampler:   0,
            uNormalMap: 1,
            uLightDir:  lightPos,
        });
 
        this.scene.translate(this.posX + 6.5, this.posY + 14, this.posZ - 1);
        this.scene.scale(13.5, 12, 5);
        super.display();
        this.scene.popMatrix();
    }
}

export class MyWoodenPlanks extends CGFobject {
    constructor(scene, posX, posY, posZ, angX, angY, angZ, width, height, depth) {
        super(scene);
        
        this.posX = posX ?? 0;
        this.posY = posY ?? 0;
        this.posZ = posZ ?? 0;
        this.angX = angX ?? 0;
        this.angY = angY ?? 0;
        this.angZ = angZ ?? 0;
        this.width = width ?? 1;
        this.height = height ?? 1;
        this.depth = depth ?? 1;
    
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [
            // Front (z = 0)
            -0.5, 0,  0,  //  0
             0.5, 0,  0,  //  1
             0.5, 1,  0,  //  2
            -0.5, 1,  0,  //  3
            // Back (z = -1)
             0.5, 0, -1,  //  4
            -0.5, 0, -1,  //  5
            -0.5, 1, -1,  //  6
             0.5, 1, -1,  //  7
            // Top (y = 1)
            -0.5, 1,  0,  //  8
             0.5, 1,  0,  //  9
             0.5, 1, -1,  // 10
            -0.5, 1, -1,  // 11
            // Bottom (y = 0)
            -0.5, 0, -1,  // 12
             0.5, 0, -1,  // 13
             0.5, 0,  0,  // 14
            -0.5, 0,  0,  // 15
            // Right (x = +0.5)
             0.5, 0,  0,  // 16
             0.5, 0, -1,  // 17
             0.5, 1, -1,  // 18
             0.5, 1,  0,  // 19
            // Left (x = -0.5)
            -0.5, 0, -1,  // 20
            -0.5, 0,  0,  // 21
            -0.5, 1,  0,  // 22
            -0.5, 1, -1,  // 23
        ];

        this.indices = [
             0,  1,  2,   0,  2,  3,  // front
             4,  5,  6,   4,  6,  7,  // back
             8,  9, 10,   8, 10, 11,  // top
            12, 13, 14,  12, 14, 15,  // bottom
            16, 17, 18,  16, 18, 19,  // right
            20, 21, 22,  20, 22, 23,  // left
        ];

        this.normals = [
            // Front
             0,  0,  1,   0,  0,  1,   0,  0,  1,   0,  0,  1,
            // Back
             0,  0, -1,   0,  0, -1,   0,  0, -1,   0,  0, -1,
            // Top
             0,  1,  0,   0,  1,  0,   0,  1,  0,   0,  1,  0,
            // Bottom
             0, -1,  0,   0, -1,  0,   0, -1,  0,   0, -1,  0,
            // Right
             1,  0,  0,   1,  0,  0,   1,  0,  0,   1,  0,  0,
            // Left
            -1,  0,  0,  -1,  0,  0,  -1,  0,  0,  -1,  0,  0,
        ];

        this.texCoords = [
            // Front
            0, 1,  1, 1,  1, 0,  0, 0,
            // Back
            0, 1,  1, 1,  1, 0,  0, 0,
            // Top
            0, 1,  1, 1,  1, 0,  0, 0,
            // Bottom
            0, 1,  1, 1,  1, 0,  0, 0,
            // Right
            0, 1,  1, 1,  1, 0,  0, 0,
            // Left
            0, 1,  1, 1,  1, 0,  0, 0,
        ];

        this.primitiveType = this.scene.gl.TRIANGLES;

        this.initGLBuffers();
    }

    display() {
        this.scene.pushMatrix();
        this.scene.translate(this.posX, this.posY, this.posZ);
        this.scene.rotate(this.angX, 1, 0, 0);
        this.scene.rotate(this.angY, 0, 1, 0);
        this.scene.rotate(this.angZ, 0, 0, 1);
        this.scene.scale(this.width, this.height, this.depth);
        super.display();
        this.scene.popMatrix();
    }
}

class MyRing extends CGFobject {
    constructor(scene, innerR, outerR, segments = 48) {
        super(scene);
        this.innerR = innerR; this.outerR = outerR; this.segments = segments;
        this.initBuffers();
    }
 
    initBuffers() {
        this.vertices = []; this.normals = []; this.texCoords = []; this.indices = [];
 
        for (let i = 0; i <= this.segments; i++) {
            const a = (i / this.segments) * 2 * Math.PI;
            const c = Math.cos(a), s = Math.sin(a);
 
            this.vertices.push(this.innerR * c, this.innerR * s, 0);
            this.vertices.push(this.outerR * c, this.outerR * s, 0);
            this.normals.push(0, 0, 1, 0, 0, 1);
            this.texCoords.push(i / this.segments, 0, i / this.segments, 1);
        }
 
        for (let i = 0; i < this.segments; i++) {
            const b = i * 2;
            this.indices.push(b, b+1, b+3,  b, b+3, b+2);
            this.indices.push(b, b+3, b+1,  b, b+2, b+3);
        }
 
        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
 
class MySpoke extends CGFobject {
    constructor(scene, angle, innerR, outerR, halfW) {
        super(scene);
        this.angle = angle; this.innerR = innerR; this.outerR = outerR; this.halfW = halfW;
        this.initBuffers();
    }
 
    initBuffers() {
        const len = this.outerR - this.innerR;
        this.vertices  = [-this.halfW, 0, 0,  this.halfW, 0, 0,  this.halfW, len, 0, -this.halfW, len, 0];
        this.normals   = [0,0,1, 0,0,1, 0,0,1, 0,0,1];
        this.texCoords = [0,0, 1,0, 1,1, 0,1];
        this.indices   = [0,1,2, 0,2,3,  0,2,1, 0,3,2];
        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
 
    display() {
        this.scene.pushMatrix();
        this.scene.rotate(this.angle, 0, 0, 1);
        this.scene.translate(0, this.innerR, 0);
        super.display();
        this.scene.popMatrix();
    }
}
 
export class MyWheel extends CGFobject {
    constructor(scene, posX, posY, posZ, angX, angY, angZ, radius, width) {
        super(scene);
        this.posX   = posX   ?? 0;
        this.posY   = posY   ?? 0;
        this.posZ   = posZ   ?? 0;
        this.angX   = angX   ?? 0;
        this.angY   = angY   ?? 0;
        this.angZ   = angZ   ?? 0;
        this.radius = radius ?? 4;
        this.width  = width  ?? 2;
        this.initBuffers();
    }
 
    initBuffers() {
        const R   = this.radius;
        const rim = R * 0.18;
        const hub = R * 0.12;
        const sw  = R * 0.055;
        const N   = 12;
        
        this.tread = new MyCylinder(this.scene, this.width, R);

        this.rimA    = new MyRing(this.scene, R - rim, R);
        this.hubA    = new MyRing(this.scene, hub * 0.55, hub);
        this.dotA    = new MyRing(this.scene, 0, hub * 0.4);
        this.spokesA = [];
        for (let i = 0; i < N; i++)
            this.spokesA.push(new MySpoke(this.scene, (i / N) * 2 * Math.PI, hub, R - rim, sw));

        this.rimB    = new MyRing(this.scene, R - rim, R);
        this.hubB    = new MyRing(this.scene, hub * 0.55, hub);
        this.dotB    = new MyRing(this.scene, 0, hub * 0.4);
        this.spokesB = [];
        for (let i = 0; i < N; i++)
            this.spokesB.push(new MySpoke(this.scene, (i / N) * 2 * Math.PI, hub, R - rim, sw));
    }
 
    display(wheelSpin) {
        this.scene.pushMatrix();
        this.scene.translate(this.posX, this.posY, this.posZ);
        this.scene.rotate(this.angX, 1, 0, 0);
        this.scene.rotate(this.angY, 0, 1, 0);
        this.scene.rotate(this.angZ, 0, 0, 1);
        this.scene.rotate(Math.PI / 2, 0, 1, 0);

        this.scene.rotate(-wheelSpin ?? 0, 0, 0, 1);

        this.rimA.display();
        for (const s of this.spokesA) s.display();
        this.hubA.display();
        this.dotA.display();

        this.scene.pushMatrix();
        this.scene.rotate(Math.PI / 2, 1, 0, 0)
        this.tread.display();
        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(0, 0, this.width);
        this.scene.rotate(Math.PI, 0, 1, 0);
        this.rimB.display();
        for (const s of this.spokesB) s.display();
        this.hubB.display();
        this.dotB.display();
        this.scene.popMatrix();

        this.scene.popMatrix();
    }
}