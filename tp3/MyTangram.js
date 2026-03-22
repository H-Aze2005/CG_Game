import {CGFobject, CGFappearance} from '../lib/CGF.js';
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
    constructor(scene, customMaterial) {
        super(scene);
        this.customMaterial = customMaterial;
        this.diamond = new MyDiamond(scene);
        this.triangle = new MyTriangle(scene);
        this.parallelogram = new MyParallelogram(scene);
        this.triangleSmall = new MyTriangleSmall(scene);
        this.triangleBig = new MyTriangleBig(scene);

        this.initMaterials();
    }

    initMaterials() {
        this.materialOrange = new CGFappearance(this.scene);
        this.materialOrange.setAmbient(1, 0.4, 0, 1.0);
        this.materialOrange.setDiffuse(1, 0.4, 0, 1.0);
        this.materialOrange.setSpecular(1, 0.4, 0, 1.0);
        this.materialOrange.setShininess(10.0);

        this.materialBlue = new CGFappearance(this.scene);
        this.materialBlue.setAmbient(0, 0, 1, 1.0);
        this.materialBlue.setDiffuse(0, 0, 1, 1.0);
        this.materialBlue.setSpecular(0, 0, 1, 1.0);
        this.materialBlue.setShininess(10.0);

        this.materialRed = new CGFappearance(this.scene);
        this.materialRed.setAmbient(1, 0, 0, 1.0);
        this.materialRed.setDiffuse(1, 0, 0, 1.0);
        this.materialRed.setSpecular(1, 0, 0, 1.0);
        this.materialRed.setShininess(10.0);

        this.materialPink = new CGFappearance(this.scene);
        this.materialPink.setAmbient(1, 0.55, 0.8, 1.0);
        this.materialPink.setDiffuse(1, 0.55, 0.8, 1.0);
        this.materialPink.setSpecular(1, 0.55, 0.8, 1.0);
        this.materialPink.setShininess(10.0);

        this.materialYellow = new CGFappearance(this.scene);
        this.materialYellow.setAmbient(1, 1, 0, 1.0);
        this.materialYellow.setDiffuse(1, 1, 0, 1.0);
        this.materialYellow.setSpecular(1, 1, 0, 1.0);
        this.materialYellow.setShininess(10.0);

        this.materialPurple = new CGFappearance(this.scene);
        this.materialPurple.setAmbient(0.5, 0, 1, 1.0);
        this.materialPurple.setDiffuse(0.5, 0, 1, 1.0);
        this.materialPurple.setSpecular(0.5, 0, 1, 1.0);
        this.materialPurple.setShininess(10.0);
    }

    enableNormalViz() {
        this.diamond.enableNormalViz();
        this.triangle.enableNormalViz();
        this.parallelogram.enableNormalViz();
        this.triangleSmall.enableNormalViz();
        this.triangleBig.enableNormalViz();
    }

    disableNormalViz() {
        this.diamond.disableNormalViz();
        this.triangle.disableNormalViz();
        this.parallelogram.disableNormalViz();
        this.triangleSmall.disableNormalViz();
        this.triangleBig.disableNormalViz();
    }
    
    display() {
        const deg = Math.PI / 180;

        // Green diamond: top (0,3), right (1,2), bottom (0,1), left (-1,2)
        this.customMaterial.apply();

        this.scene.pushMatrix();
        this.scene.translate(1.0, 2.75, 0.0);
        this.diamond.display();
        this.scene.popMatrix();
        
        // Orange large triangle: (-2,1), (2,1), (0,-1)
        this.materialOrange.apply();

        this.scene.pushMatrix();
        this.scene.translate(1.25, 1.75, 0.0);
        this.scene.rotate(180 * deg, 0, 0, 1);
        this.triangleBig.display();
        this.scene.popMatrix();

        // Blue large triangle: (-2,-2), (2,-2), top at y = 0
        this.materialBlue.apply();

        this.scene.pushMatrix();
        this.scene.translate(0.0, -1.0, 0.0);
        this.triangleBig.display();
        this.scene.popMatrix();

        // Red small triangle: top (-3,-1), bottom-left (-4,-2), bottom-right (-2,-2)
        this.materialRed.apply();

        this.scene.pushMatrix();
        this.scene.translate(-3.5, -1.0, 0.0);
        this.triangleSmall.display();
        this.scene.popMatrix();

        // Pink small triangle: top-left (-2,-2), top-right (0,-2), bottom (-1,-3)
        this.materialPink.apply();

        this.scene.pushMatrix();
        this.scene.translate(-1.4, -1.0, 0.0);
        this.scene.rotate(45 * deg, 0, 0, 1);
        this.triangle.display();
        this.scene.popMatrix();

        // Yellow parallelogram: top-left (0,-2), top-right (2,-2), bottom-left (1,-3), bottom-right (3,-3)
        this.materialYellow.apply();

        this.scene.pushMatrix();
        this.scene.translate(0.0, -1.0, 0.0);
        this.scene.rotate(180 * deg, 1, 0, 0);
        this.parallelogram.display();
        this.scene.popMatrix();

        // Purple small triangle: top-left (2,-3), top-right (4,-3), bottom (3,-4)
        this.materialPurple.apply();

        this.scene.pushMatrix();
        this.scene.translate(3.5, -2.0, 0.0);
        this.scene.rotate(180 * deg, 0, 0, 1);
        this.triangleSmall.display();
        this.scene.popMatrix();
    }
}