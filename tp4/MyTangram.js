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
    constructor(scene) {
        super(scene);
        this.diamond = new MyDiamond(scene);
        this.triangle = new MyTriangle(scene);
        this.parallelogram = new MyParallelogram(scene);
        
        // Create two big triangles with different texture coordinates
        this.triangleBig1 = new MyTriangleBig(scene);
        this.triangleBig2 = new MyTriangleBig(scene);
        
        // Customize texture coordinates for each triangle
        this.triangleBig1.texCoords = [
            1, 0,
            1, 1,
            0.5, 0.5,
        ];
        
        this.triangleBig2.texCoords = [
            0, 0,
            1, 0,
            0.5, 0.5,
        ];
        
        // Update the buffers with new texture coordinates
        this.triangleBig1.updateTexCoordsGLBuffers();
        this.triangleBig2.updateTexCoordsGLBuffers();


        // Create two small triangles with different texture coordinates
        this.triangleSmall1 = new MyTriangleSmall(scene);
        this.triangleSmall2 = new MyTriangleSmall(scene);
        
        // Customize texture coordinates for each triangle
        this.triangleSmall1.texCoords = [
            0.75, 0.75,
            0.25, 0.75,
            0.5, 0.5,
        ];
        
        this.triangleSmall2.texCoords = [
            0, 0.5,
            0, 0,
            0.25, 0.25,
        ];
        
        // Update the buffers with new texture coordinates
        this.triangleSmall1.updateTexCoordsGLBuffers();
        this.triangleSmall2.updateTexCoordsGLBuffers();

        this.initMaterials();
    }

    initMaterials() {
        this.tangramMaterial = new CGFappearance(this.scene);
        this.tangramMaterial.setAmbient(0.1, 0.1, 0.1, 1);
        this.tangramMaterial.setDiffuse(0.9, 0.9, 0.9, 1);
        this.tangramMaterial.setSpecular(0.1, 0.1, 0.1, 1);
        this.tangramMaterial.setShininess(10.0);
        this.tangramMaterial.loadTexture('images/tangram.png');
        this.tangramMaterial.setTextureWrap('REPEAT', 'REPEAT');
    }

    enableNormalViz() {
        this.diamond.enableNormalViz();
        this.triangle.enableNormalViz();
        this.parallelogram.enableNormalViz();
        this.triangleSmall1.enableNormalViz();
        this.triangleSmall2.enableNormalViz();
        this.triangleBig1.enableNormalViz();
        this.triangleBig2.enableNormalViz();
    }

    disableNormalViz() {
        this.diamond.disableNormalViz();
        this.triangle.disableNormalViz();
        this.parallelogram.disableNormalViz();
        this.triangleSmall1.disableNormalViz();
        this.triangleSmall2.disableNormalViz();
        this.triangleBig1.disableNormalViz();
        this.triangleBig2.disableNormalViz();
    }
    
    display() {
        const deg = Math.PI / 180;
        this.tangramMaterial.apply();

        // Green diamond: top (0,3), right (1,2), bottom (0,1), left (-1,2)
        this.scene.pushMatrix();
        this.scene.translate(1.0, 2.75, 0.0);
        this.diamond.display();
        this.scene.popMatrix();
        
        // Orange large triangle: (-2,1), (2,1), (0,-1)
        this.scene.pushMatrix();
        this.scene.translate(1.25, 1.75, 0.0);
        this.scene.rotate(180 * deg, 0, 0, 1);
        this.triangleBig1.display();
        this.scene.popMatrix();

        // Blue large triangle: (-2,-2), (2,-2), top at y = 0
        this.scene.pushMatrix();
        this.scene.translate(0.0, -1.0, 0.0);
        this.triangleBig2.display();
        this.scene.popMatrix();

        // Red small triangle: top (-3,-1), bottom-left (-4,-2), bottom-right (-2,-2)
        this.scene.pushMatrix();
        this.scene.translate(-3.5, -1.0, 0.0);
        this.triangleSmall1.display();
        this.scene.popMatrix();

        // Pink small triangle: top-left (-2,-2), top-right (0,-2), bottom (-1,-3)
        this.scene.pushMatrix();
        this.scene.translate(-1.4, -1.0, 0.0);
        this.scene.rotate(45 * deg, 0, 0, 1);
        this.triangle.display();
        this.scene.popMatrix();

        // Yellow parallelogram: top-left (0,-2), top-right (2,-2), bottom-left (1,-3), bottom-right (3,-3)
        this.scene.pushMatrix();
        this.scene.translate(0.0, -1.0, 0.0);
        this.scene.rotate(180 * deg, 1, 0, 0);
        this.parallelogram.display();
        this.scene.popMatrix();

        // Purple small triangle: top-left (2,-3), top-right (4,-3), bottom (3,-4)
        this.scene.pushMatrix();
        this.scene.translate(3.5, -2.0, 0.0);
        this.scene.rotate(180 * deg, 0, 0, 1);
        this.triangleSmall2.display();
        this.scene.popMatrix();
    }
}