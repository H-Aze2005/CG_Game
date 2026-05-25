import {CGFobject} from '../../../lib/CGF.js';
/**
 * MyTriangleSmall
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyTriangleSmall extends CGFobject {
    constructor(scene) {
        super(scene);
        this.initBuffers();
    }
    
    initBuffers() {
        this.vertices = [
            // front face
            -1, 0, 0,   // 0
             1, 0, 0,   // 1
             0, 1, 0,   // 2
            // back face
            -1, 0, 0,   // 3
             1, 0, 0,   // 4
             0, 1, 0,   // 5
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
            0,   1,   // (-1, 0) left
            1,   1,   // ( 1, 0) right
            0.5, 0,   // ( 0, 1) apex
            0,   1,
            1,   1,
            0.5, 0,
        ];

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}

