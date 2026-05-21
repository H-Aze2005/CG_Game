import { CGFobject, CGFappearance, CGFtexture, CGFshader } from "../../lib/CGF.js";
import { MyCylinder } from "./MyCylinder.js";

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
        this.sides = [
            new MyWoodenPlanks(this.scene, 6.5, 1, -0.5, 0, 0, 0, 27, 17, 1), // front
            new MyWoodenPlanks(this.scene, 6.5, 1, 37.5, 0, 0, 0, 27, 17, 1), // back
            
            new MyWoodenPlanks(this.scene, -7, 1, 18.5, 0, -Math.PI / 2, 0, 38, 17, 1), // left
            new MyWoodenPlanks(this.scene, 20, 1, 18.5, 0, -Math.PI / 2, 0, 38, 17, 1), // right
                
            new MyWoodenPlanks(this.scene, 6.5, 1, -0.5, Math.PI / 2, 0, 0, 27, 38, 1), // bottom
        ]

        this.wheels = [
            new MyWheel(this.scene, -7, 0, 5, 0, 0, 0, 10, 1), // front left
            new MyWheel(this.scene, 20, 0, 5, 0, 0, 0, 10, 1), // front right
            new MyWheel(this.scene, -7, 0, 33, 0, 0, 0, 10, 1), // back left
            new MyWheel(this.scene, 20, 0, 33, 0, 0, 0, 10, 1), // back right
        ];
    }

    initMat() {
        this.planksTexAlbedo    = new CGFtexture(this.scene, 'textures/wagon/agedplanks1-albedo.png');
        this.planksTexNormal    = new CGFtexture(this.scene, 'textures/wagon/agedplanks1-normal4-ogl.png');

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
    }
    
    display() {
        this.scene.pushMatrix();
        this.scene.translate(this.posX, 15 + this.posY, this.posZ);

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
            -0.5, 0, 0,	//0
            0.5, 0, 0,	//1
            0.5, 1, 0,	//2
            -0.5, 1, 0	//3
        ];

        this.indices = [
            0, 1, 2,
            0, 2, 3,

            0, 2, 1,
            0, 3, 2
        ];

        this.normals = [
            0, 0, 1,
            0, 0, 1,
            0, 0, 1,
            0, 0, 1
        ];

        this.texCoords = [
            0, 0,
            1, 0,
            1, 1,
            0, 1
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
        this.posX = posX ?? 0; this.posY = posY ?? 0; this.posZ = posZ ?? 0;
        this.angX = angX ?? 0; this.angY = angY ?? 0; this.angZ = angZ ?? 0;
        this.radius = radius ?? 4;
        this.initBuffers();
    }
 
    initBuffers() {
        const R   = this.radius;
        const rim = R * 0.18;
        const hub = R * 0.12;
        const sw  = R * 0.055;
        const N   = 12;
 
        this.rim    = new MyRing(this.scene, R - rim, R);
        this.hub    = new MyRing(this.scene, hub * 0.55, hub);
        this.hubDot = new MyRing(this.scene, 0, hub * 0.4);
 
        this.spokes = [];
        for (let i = 0; i < N; i++)
            this.spokes.push(new MySpoke(this.scene, (i / N) * 2 * Math.PI, hub, R - rim, sw));
    }
 
    display() {
        this.scene.pushMatrix();
        this.scene.translate(this.posX, this.posY, this.posZ);
        this.scene.rotate(this.angX, 1, 0, 0);
        this.scene.rotate(this.angY, 0, 1, 0);
        this.scene.rotate(this.angZ, 0, 0, 1);
        this.scene.rotate(Math.PI / 2, 0, 1, 0);
 
        this.rim.display();
        for (const s of this.spokes) s.display();
        this.hub.display();
        this.hubDot.display();
 
        this.scene.popMatrix();
    }
}