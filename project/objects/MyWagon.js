import { CGFobject, CGFappearance, CGFtexture, CGFshader } from "../../lib/CGF.js";
import { MyCylinder } from "./MyCylinder.js";
import { MyHorse } from "./MyHorse.js";

/**
 * Wagon: 
 */
export class MyWagon extends CGFobject {
    constructor(scene, posX, posY, posZ, haystackNr) {
        super(scene);

        this.posX = posX ?? 0;
        this.posY = posY ?? 0;
        this.posZ = posZ ?? 0;
        this.haystackNr = haystackNr ?? 1;

        this.initBuffers();
        this.initMat();
    }

    initBuffers() {
        const D = 1;

        this.sides = [
            new MyWoodenPlanks(this.scene, 6.5, 1, -0.5, 0, 0, 0, 27, 17, D), // front
            new MyWoodenPlanks(this.scene, 6.5, 1, 40.5 - D, 0, 0, 0, 27, 17, D), // back
            new MyWoodenPlanks(this.scene, -7, 1, 18.5, 0, -Math.PI / 2, 0, 40, 17, D), // left
            new MyWoodenPlanks(this.scene, 20 - D, 1, 18.5, 0, -Math.PI / 2, 0, 40, 17, D), // right
            new MyWoodenPlanks(this.scene, 6.5, 0, -1.5, Math.PI / 2, 0, 0, 27, 41, D), // bottom
        ]

        this.wheels = [
            new MyWheel(this.scene, -8, 0, 3, 0, 0, 0, 8, D), // front left
            new MyWheel(this.scene, 20, 0, 3, 0, 0, 0, 8, D), // front right
            new MyWheel(this.scene, -8, 0, 35, 0, 0, 0, 8, D), // back left
            new MyWheel(this.scene, 20, 0, 35, 0, 0, 0, 8, D), // back right
        ];

        this.axis = [
            new MyCylinder(this.scene, 29, 0.5, 21, 0, 3, 0, 0, Math.PI / 2), // front
            
            new MyCylinder(this.scene, 32, 0.5, 7, 0, 3, Math.PI / 2, 0, 0), // central
            
            new MyCylinder(this.scene, 29, 0.5, 21, 0, 35, 0, 0, Math.PI / 2), // back
        ]

        this.horse = new MyHorse(this.scene, 0, 0, 0);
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
        this.scene.translate(this.posX, 14 + this.posY, this.posZ);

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
            wheel.display();
        }

        this.scene.setActiveShader(this.scene.defaultShader);
        this.axisMat.apply();

        for (let ax of this.axis) {
            ax.display();
        }

        this.scene.popMatrix();

        this.scene.pushMatrix();
        this.scene.translate(this.posX, this.posY, this.posZ);
        this.horse.display();
        this.scene.popMatrix();
    }

    enableNormalViz() {
        
    }

    disableNormalViz() {
        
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
        
        this.tread = new MyCylinder(this.scene, 1, R);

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
 
    display() {
        this.scene.pushMatrix();
        this.scene.translate(this.posX, this.posY, this.posZ);
        this.scene.rotate(this.angX, 1, 0, 0);
        this.scene.rotate(this.angY, 0, 1, 0);
        this.scene.rotate(this.angZ, 0, 0, 1);
        this.scene.rotate(Math.PI / 2, 0, 1, 0);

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