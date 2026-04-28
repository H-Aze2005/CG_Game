import { CGFobject, CGFtexture, CGFshader } from '../lib/CGF.js';

export class MyGround extends CGFobject {
	constructor(scene, radius = 50, slices = 64, rings = 48) {
		super(scene);
		this.radius = radius;
		this.slices = slices;
		this.rings = rings;
		this.tileFactor = 8.0;
		this.heightScale = 10.0;
		this.heightSampleOffset = 1.0 / 2048.0;
		this.shader = new CGFshader(scene.gl, './shaders/MyGround.vert', './shaders/MyGround.frag');
		this.texture = new CGFtexture(scene, './textures/patchy_meadow/patchy-meadow_albedo.png');
		this.heightTexture = new CGFtexture(scene, './textures/patchy_meadow/patchy-meadow_height.png');
		this.shader.setUniformsValues({
			uHeightSampler: 1,
			uHeightScale: this.heightScale,
			uHeightSampleOffset: this.heightSampleOffset,
		});

		this.initBuffers();
	}

	initBuffers() {
		this.vertices = [0, 0, 0];
		this.texCoords = [0.5, 0.5];
		this.indices = [];
		const rowStride = this.slices + 1;

		for (let ring = 1; ring <= this.rings; ring++) {
			const ringRadius = (this.radius * ring) / this.rings;
			for (let slice = 0; slice <= this.slices; slice++) {
				const angle = (2 * Math.PI * slice) / this.slices;
				const x = ringRadius * Math.cos(angle);
				const z = ringRadius * Math.sin(angle);

				this.vertices.push(x, 0, z);
				this.texCoords.push(
					0.5 + (x / (2 * this.radius)) * this.tileFactor,
					0.5 - (z / (2 * this.radius)) * this.tileFactor
				);
			}
		}

		for (let slice = 0; slice < this.slices; slice++) {
			const outer = 1 + slice;
			this.indices.push(0, outer + 1, outer);
		}

		for (let ring = 1; ring < this.rings; ring++) {
			const innerRow = 1 + (ring - 1) * rowStride;
			const outerRow = 1 + ring * rowStride;

			for (let slice = 0; slice < this.slices; slice++) {
				const innerCurrent = innerRow + slice;
				const innerNext = innerCurrent + 1;
				const outerCurrent = outerRow + slice;
				const outerNext = outerCurrent + 1;

				this.indices.push(innerCurrent, innerNext, outerNext);
				this.indices.push(innerCurrent, outerNext, outerCurrent);
			}
		}

		this.primitiveType = this.scene.gl.TRIANGLES;
		this.initGLBuffers();
	}

	display() {
		this.scene.setActiveShader(this.shader);
		this.texture.bind();
		this.heightTexture.bind(1);

		super.display();

		this.texture.unbind();
		this.heightTexture.unbind(1);
		this.scene.setActiveShader(this.scene.defaultShader);
	}
}
