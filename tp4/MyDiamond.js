import {CGFobject} from '../lib/CGF.js';
/**
 * MyDiamond
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyDiamond extends CGFobject {
	constructor(scene) {
		super(scene);
		this.initBuffers();
	}
	
	initBuffers() {
		this.vertices = [
			-1, 0, 0,	//0
			0, -1, 0,	//1
			0, 1, 0,	//2
			1, 0, 0		//3
		];

		//Counter-clockwise reference of vertices
		this.indices = [
			0, 1, 2,
			1, 3, 2
		];

		// Calculate normals for the vertices
        this.normals = [];
        for (var i = 0; i < this.vertices.length; i++) {
            this.normals.push(0, 0, 1);
        }

		// Texture coordinates for the diamond
		this.texCoords = [
			0, 0.5,		//0 - left
			0.25, 0.75,	//1 - bottom
			0.25, 0.25,	//2 - top
			0.5, 0.5	//3 - right
		];

		//The defined indices (and corresponding vertices)
		//will be read in groups of three to draw triangles
		this.primitiveType = this.scene.gl.TRIANGLES;

		this.initGLBuffers();
	}
}

