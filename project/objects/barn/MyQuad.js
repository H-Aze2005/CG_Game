import { CGFobject } from '../../../lib/CGF.js';

export class MyQuad extends CGFobject {
    constructor(scene) {
        super(scene);
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [
            -1, -1, 0,  // 0 bottom-left
             1, -1, 0,  // 1 bottom-right
             1,  1, 0,  // 2 top-right
            -1,  1, 0,  // 3 top-left
        ];

        this.indices = [
            0, 1, 2,
            0, 2, 3,
        ];

        this.normals = [
            0, 0, 1,
            0, 0, 1,
            0, 0, 1,
            0, 0, 1,
        ];

        this.texCoords = [
            0, 1,  // bottom-left
            1, 1,  // bottom-right
            1, 0,  // top-right
            0, 0,  // top-left
        ];

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
