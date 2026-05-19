import {CGFobject} from '../../../lib/CGF.js';
/**
 * MyTriangleBig
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyTriangleBig extends CGFobject {
    constructor(scene) {
        super(scene);
        this.initBuffers();
    }
    
    initBuffers() {
        this.vertices = [
            // front face
            -2, 0, 0,   // 0
             2, 0, 0,   // 1
             0, 2, 0,   // 2
            // back face (duplicate vertices with opposite normals)
            -2, 0, 0,   // 3
             2, 0, 0,   // 4
             0, 2, 0,   // 5
        ];

        this.indices = [
            0, 1, 2,    // front (CCW)
            3, 5, 4,    // back  (CW from front = CCW from behind)
        ];

        this.normals = [
            0, 0, 1,    // 0
            0, 0, 1,    // 1
            0, 0, 1,    // 2
            0, 0, -1,   // 3
            0, 0, -1,   // 4
            0, 0, -1,   // 5
        ];

        this.texCoords = [
            0,   1,   // (-2, 0) left
            1,   1,   // ( 2, 0) right
            0.5, 0,   // ( 0, 2) apex
            0,   1,
            1,   1,
            0.5, 0,
        ];

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}

