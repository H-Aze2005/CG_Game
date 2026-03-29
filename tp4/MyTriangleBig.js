import {CGFobject} from '../lib/CGF.js';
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
            -2, 0, 0,	//0
            2, 0, 0,	//1
            0, 2, 0,	//2
        ];

        //Counter-clockwise reference of vertices
        this.indices = [
            0, 1, 2
        ];

        // Calculate normals for the vertices
        this.normals = [];
        for (var i = 0; i < this.vertices.length; i++) {
            this.normals.push(0, 0, 1);
        }

        this.texCoords = [
            1, 0,
            1, 1,
            0.5, 0.5,
        ]

        //The defined indices (and corresponding vertices)
        //will be read in groups of three to draw triangles
        this.primitiveType = this.scene.gl.TRIANGLES;

        this.initGLBuffers();
    }

    updateTexCoordsGLBuffers() {
        this.texCoordsBuffer = null;
        this.initGLBuffers();
    }
}

