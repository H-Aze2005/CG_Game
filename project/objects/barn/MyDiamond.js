import {CGFobject} from '../../../lib/CGF.js';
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
			// front face
			-1,  0, 0,  // 0
			 0, -1, 0,  // 1
			 0,  1, 0,  // 2
			 1,  0, 0,  // 3
			// back face
			-1,  0, 0,  // 4
			 0, -1, 0,  // 5
			 0,  1, 0,  // 6
			 1,  0, 0,  // 7
		];

		this.indices = [
			0, 1, 2,  1, 3, 2,  // front
			4, 6, 5,  5, 6, 7,  // back
		];

		this.normals = [
			0,0,1,  0,0,1,  0,0,1,  0,0,1,
			0,0,-1, 0,0,-1, 0,0,-1, 0,0,-1,
		];

		this.primitiveType = this.scene.gl.TRIANGLES;
		this.initGLBuffers();
	}
}

