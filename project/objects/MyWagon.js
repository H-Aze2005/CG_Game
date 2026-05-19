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
            new MyWoodenPlanks(this.scene, 6.5, 5, -0.5, 0, 0, 0, 27, 14, 1), // front
            new MyWoodenPlanks(this.scene, 6.5, 5, 37.5, 0, 0, 0, 27, 14, 1), // back
            
            new MyWoodenPlanks(this.scene, -7, 5, 18.5, 0, -Math.PI / 2, 0, 38, 14, 1), // left
            new MyWoodenPlanks(this.scene, 20, 5, 18.5, 0, -Math.PI / 2, 0, 38, 14, 1), // right
                
            new MyWoodenPlanks(this.scene, 6.5, 5, -0.5, Math.PI / 2, 0, 0, 27, 38, 1) // bottom
        ]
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
        this.scene.translate(this.posX, this.posY, this.posZ);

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