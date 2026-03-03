import {CGFobject} from '../lib/CGF.js';
import { MyDiamond } from "./MyDiamond.js";
import { MyTriangle } from "./MyTriangle.js";
import { MyParallelogram } from "./MyParallelogram.js";
import { MyTriangleSmall } from "./MyTriangleSmall.js";
import { MyTriangleBig } from "./MyTriangleBig.js";

/**
 * MyTangram - Composite object made of various shapes
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyTangram extends CGFobject {
    constructor(scene) {
        super(scene);
        this.diamond = new MyDiamond(scene);
        this.triangle = new MyTriangle(scene);
        this.parallelogram = new MyParallelogram(scene);
        this.triangleSmall = new MyTriangleSmall(scene);
        this.triangleBig = new MyTriangleBig(scene);
    }
    
    display() {
        const deg = Math.PI / 180;

        // Green diamond: top (0,3), right (1,2), bottom (0,1), left (-1,2)
        this.scene.pushMatrix();
        this.scene.translate(1.0, 2.75, 0.0);
        this.scene.setDiffuse(0.0, 1.0, 0.0, 1.0);
        this.diamond.display();
        this.scene.popMatrix();

        // Orange large triangle: (-2,1), (2,1), (0,-1)
        this.scene.pushMatrix();
        this.scene.translate(1.25, 1.75, 0.0);
        this.scene.rotate(180 * deg, 0, 0, 1);
        this.scene.setDiffuse(1.0, 0.65, 0.0, 1.0);
        this.triangleBig.display();
        this.scene.popMatrix();

        // Blue large triangle: (-2,-2), (2,-2), top at y = 0
        this.scene.pushMatrix();
        this.scene.translate(0.0, -1.0, 0.0);
        this.scene.setDiffuse(0.1, 0.6, 0.95, 1.0);
        this.triangleBig.display();
        this.scene.popMatrix();

        // Red small triangle: top (-3,-1), bottom-left (-4,-2), bottom-right (-2,-2)
        this.scene.pushMatrix();
        this.scene.translate(-3.5, -1.0, 0.0);
        this.scene.setDiffuse(1.0, 0.0, 0.0, 1.0);
        this.triangleSmall.display();
        this.scene.popMatrix();

        // Pink small triangle: top-left (-2,-2), top-right (0,-2), bottom (-1,-3)
        this.scene.pushMatrix();
        this.scene.translate(-1.4, -1.0, 0.0);
        this.scene.rotate(45 * deg, 0, 0, 1);
        this.scene.setDiffuse(0.9, 0.55, 0.75, 1.0);
        this.triangle.display();
        this.scene.popMatrix();

        // Yellow parallelogram: top-left (0,-2), top-right (2,-2), bottom-left (1,-3), bottom-right (3,-3)
        this.scene.pushMatrix();
        this.scene.translate(0.0, -1.0, 0.0);
        //this.scene.scale(1, -1, 1);
        this.scene.rotate(180 * deg, 1, 0, 0);
        this.scene.setDiffuse(1.0, 1.0, 0.0, 1.0);
        this.parallelogram.display();
        this.scene.popMatrix();

        // Purple small triangle: top-left (2,-3), top-right (4,-3), bottom (3,-4)
        this.scene.pushMatrix();
        this.scene.translate(3.5, -2.0, 0.0);
        this.scene.rotate(180 * deg, 0, 0, 1);
        this.scene.setDiffuse(0.65, 0.3, 0.8, 1.0);
        this.triangleSmall.display();
        this.scene.popMatrix();
    }
}