import { CGFappearance, CGFobject } from '../lib/CGF.js';
import { MyQuad } from './MyQuad.js';

/**
 * MyUnitCubeQuad
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyUnitCubeQuad extends CGFobject {
    constructor(scene, topTexture = null, frontTexture = null, rightTexture = null, backTexture = null, leftTexture = null, bottomTexture = null) {
        super(scene);
        this.quad = new MyQuad(scene);

        this.topTexture = topTexture;
        this.frontTexture = frontTexture;
        this.rightTexture = rightTexture;
        this.backTexture = backTexture;
        this.leftTexture = leftTexture;
        this.bottomTexture = bottomTexture;

        this.faceMaterial = new CGFappearance(scene);
        this.faceMaterial.setAmbient(0.1, 0.1, 0.1, 1.0);
        this.faceMaterial.setDiffuse(0.9, 0.9, 0.9, 1.0);
        this.faceMaterial.setSpecular(0.1, 0.1, 0.1, 1.0);
        this.faceMaterial.setShininess(10.0);
    }

    applyTexture(texture) {
        this.faceMaterial.setTexture(texture);
        this.faceMaterial.apply();
        this.scene.gl.texParameteri(this.scene.gl.TEXTURE_2D, this.scene.gl.TEXTURE_MAG_FILTER, this.scene.gl.NEAREST);
    }

    enableNormalViz() {
        this.quad.enableNormalViz();
    }

    disableNormalViz() {
        this.quad.disableNormalViz();
    }

    updateBuffers(complexity) {
        this.quad.updateBuffers(complexity);
    }

    display() {
        const degToRad = Math.PI / 180.0;

        this.applyTexture(this.frontTexture);
        // Front face (+z)
        this.scene.pushMatrix();
        this.scene.translate(0.0, 0.0, 0.5);
        this.quad.display();
        this.scene.popMatrix();

        this.applyTexture(this.backTexture);
        // Back face (-z)
        this.scene.pushMatrix();
        this.scene.translate(0.0, 0.0, -0.5);
        this.scene.rotate(180 * degToRad, 0, 1, 0);
        this.quad.display();
        this.scene.popMatrix();

        this.applyTexture(this.leftTexture);
        // Left face (-x)
        this.scene.pushMatrix();
        this.scene.translate(-0.5, 0.0, 0.0);
        this.scene.rotate(-90 * degToRad, 0, 1, 0);
        this.quad.display();
        this.scene.popMatrix();

        this.applyTexture(this.rightTexture);
        // Right face (+x)
        this.scene.pushMatrix();
        this.scene.translate(0.5, 0.0, 0.0);
        this.scene.rotate(90 * degToRad, 0, 1, 0);
        this.quad.display();
        this.scene.popMatrix();

        this.applyTexture(this.topTexture);
        // Top face (+y)
        this.scene.pushMatrix();
        this.scene.translate(0.0, 0.5, 0.0);
        this.scene.rotate(-90 * degToRad, 1, 0, 0);
        this.quad.display();
        this.scene.popMatrix();

        this.applyTexture(this.bottomTexture);
        // Bottom face (-y)
        this.scene.pushMatrix();
        this.scene.translate(0.0, -0.5, 0.0);
        this.scene.rotate(90 * degToRad, 1, 0, 0);
        this.quad.display();
        this.scene.popMatrix();
    }
}
