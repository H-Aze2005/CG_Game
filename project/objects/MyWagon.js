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
    }
    
    display() {
        this.scene.pushMatrix();
        this.scene.translate(this.posX, this.posY, this.posZ);
        for (let side of this.sides) {
            side.display();
        }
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

        this.texCoord = [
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