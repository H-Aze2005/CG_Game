import { CGFobject } from '../lib/CGF.js';
import { MyQuad } from './MyQuad.js';

/**
 * MyUnitCubeQuad
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyUnitCubeQuad extends CGFobject {
    constructor(scene) {
        super(scene);
        this.quad = new MyQuad(scene, 4);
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

        // Front face (+z)
        this.scene.pushMatrix();
        this.scene.translate(0.0, 0.0, 0.5);
        this.quad.display();
        this.scene.popMatrix();

        // Back face (-z)
        this.scene.pushMatrix();
        this.scene.translate(0.0, 0.0, -0.5);
        this.scene.rotate(180 * degToRad, 0, 1, 0);
        this.quad.display();
        this.scene.popMatrix();

        // Left face (-x)
        this.scene.pushMatrix();
        this.scene.translate(-0.5, 0.0, 0.0);
        this.scene.rotate(-90 * degToRad, 0, 1, 0);
        this.quad.display();
        this.scene.popMatrix();

        // Right face (+x)
        this.scene.pushMatrix();
        this.scene.translate(0.5, 0.0, 0.0);
        this.scene.rotate(90 * degToRad, 0, 1, 0);
        this.quad.display();
        this.scene.popMatrix();

        // Top face (+y)
        this.scene.pushMatrix();
        this.scene.translate(0.0, 0.5, 0.0);
        this.scene.rotate(-90 * degToRad, 1, 0, 0);
        this.quad.display();
        this.scene.popMatrix();

        // Bottom face (-y)
        this.scene.pushMatrix();
        this.scene.translate(0.0, -0.5, 0.0);
        this.scene.rotate(90 * degToRad, 1, 0, 0);
        this.quad.display();
        this.scene.popMatrix();
    }
}
