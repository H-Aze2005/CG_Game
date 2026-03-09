import { CGFobject } from '../lib/CGF.js';

/**
 * MyUnitCube
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyUnitCube extends CGFobject {
    constructor(scene) {
        super(scene);
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [
            // Front face (z = 0.5)
            -0.5, -0.5, 0.5,  // 0
             0.5, -0.5, 0.5,  // 1
             0.5,  0.5, 0.5,  // 2
            -0.5,  0.5, 0.5,  // 3

            // Back face (z = -0.5)
            -0.5, -0.5, -0.5, // 4
             0.5, -0.5, -0.5, // 5
             0.5,  0.5, -0.5, // 6
            -0.5,  0.5, -0.5  // 7
        ];

        // Counter-clockwise reference of vertices (outside view)
        this.indices = [
            // Front
            0, 1, 2,
            0, 2, 3,

            // Right
            1, 5, 6,
            1, 6, 2,

            // Back
            5, 4, 7,
            5, 7, 6,

            // Left
            4, 0, 3,
            4, 3, 7,

            // Top
            3, 2, 6,
            3, 6, 7,

            // Bottom
            4, 5, 1,
            4, 1, 0
        ];

        this.primitiveType = this.scene.gl.TRIANGLES;

        this.initGLBuffers();
    }
}
