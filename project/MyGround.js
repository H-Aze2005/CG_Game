import { CGFobject, CGFtexture } from '../lib/CGF.js';

export class MyGround extends CGFobject {
	constructor(scene, radius = 50, slices = 64) {
		super(scene);
		this.radius = radius;
		this.slices = slices;
		this.texture = new CGFtexture(scene, './textures/grass.jpg');
		this.initBuffers();
	}

	initBuffers() {
		this.vertices = [0, 0, 0];
		this.normals = [0, 1, 0];
		this.texCoords = [0.5, 0.5];
		this.indices = [];

		for (let slice = 0; slice <= this.slices; slice++) {
			const angle = (2 * Math.PI * slice) / this.slices;
			const x = this.radius * Math.cos(angle);
			const z = this.radius * Math.sin(angle);

			this.vertices.push(x, 0, z);
			this.normals.push(0, 1, 0);
			this.texCoords.push(0.5 + x / (2 * this.radius), 0.5 - z / (2 * this.radius));
		}

		for (let slice = 1; slice <= this.slices; slice++) {
			this.indices.push(0, slice + 1, slice);
		}

		this.primitiveType = this.scene.gl.TRIANGLES;
		this.initGLBuffers();
	}

	display() {
		this.texture.bind(0);
		super.display();
		this.texture.unbind(0);
	}
}
