import {CGFobject} from '../../../lib/CGF.js';
/**
 * MyTriangle
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyTriangle extends CGFobject {
    constructor(scene) {
        super(scene);
        this.initBuffers();
    }
    
    initBuffers() {
        this.vertices = [
            // front face
            -1,  1, 0,  // 0
            -1, -1, 0,  // 1
             1, -1, 0,  // 2
            // back face
            -1,  1, 0,  // 3
            -1, -1, 0,  // 4
             1, -1, 0,  // 5
        ];

        this.indices = [
            0, 1, 2,
            3, 5, 4,
        ];

        this.normals = [
            0, 0, 1,  0, 0, 1,  0, 0, 1,
            0, 0, -1, 0, 0, -1, 0, 0, -1,
        ];

        this.texCoords = [
            0, 0,   // (-1, 1)  top-left
            0, 1,   // (-1,-1)  bottom-left (right angle)
            1, 1,   // ( 1,-1)  bottom-right
            0, 0,
            0, 1,
            1, 1,
        ];

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}

