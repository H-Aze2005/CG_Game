import { CGFobject, CGFtexture, CGFshader } from '../lib/CGF.js';
import {
	createSeededRandom,
	generateNetworkPoints,
	buildMST,
	addIntersectionEdges,
	buildCatmullRomSplines,
	createPathMaskCanvas,
	generatePathMaskTexture,
} from './MyGroundPaths.js';

function lerp(a, b, t) {
	return a + (b - a) * t;
}

function fade(t) {
	return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

function createPerlinNoise(seed) {
	const random = createSeededRandom(seed);
	const permutation = Array.from({ length: 256 }, (_, index) => index);

	for (let index = permutation.length - 1; index > 0; index--) {
		const swapIndex = Math.floor(random() * (index + 1));
		const temp = permutation[index];
		permutation[index] = permutation[swapIndex];
		permutation[swapIndex] = temp;
	}

	const p = permutation.concat(permutation);

	function grad(hash, x, y) {
		switch (hash & 3) {
			case 0: return x + y;
			case 1: return -x + y;
			case 2: return x - y;
			default: return -x - y;
		}
	}

	return (x, y) => {
		const xi = Math.floor(x) & 255;
		const yi = Math.floor(y) & 255;
		const xf = x - Math.floor(x);
		const yf = y - Math.floor(y);
		const u = fade(xf);
		const v = fade(yf);

		const aa = p[p[xi] + yi];
		const ab = p[p[xi] + yi + 1];
		const ba = p[p[xi + 1] + yi];
		const bb = p[p[xi + 1] + yi + 1];

		const x1 = lerp(grad(aa, xf, yf), grad(ba, xf - 1.0, yf), u);
		const x2 = lerp(grad(ab, xf, yf - 1.0), grad(bb, xf - 1.0, yf - 1.0), u);
		return lerp(x1, x2, v);
	};
}

function createFractalNoise(seed, octaves = 4) {
	const noise2D = createPerlinNoise(`${seed}:hills`);

	return (x, z) => {
		let value = 0;
		let amplitude = 1;
		let frequency = 1;
		let normalization = 0;

		for (let octave = 0; octave < octaves; octave++) {
			value += noise2D(x * frequency, z * frequency) * amplitude;
			normalization += amplitude;
			amplitude *= 0.5;
			frequency *= 2.0;
		}

		return value / normalization;
	};
}

export class MyGround extends CGFobject {
	constructor(scene, radius = 50, slices = 64, rings = 48, pathSeed = Date.now()) {
		super(scene);
		this.radius = radius;
		this.slices = slices;
		this.rings = rings;
		this.pathSeed = pathSeed;
		this.hillNoise = createFractalNoise(this.pathSeed);
		this.regionNoise        = createFractalNoise(`${this.pathSeed}:region`, 2);
		this.regionFrequency    = 0.008;
		this.regionMinAmplitude = 0.05;
		this.regionMaxAmplitude = 1.0;
		this.hillFrequency = 0.03;
		this.hillHeight = 20;
		this.hillBaseHeight = 0;
		this.hillNormalStep = this.radius / Math.max(this.slices, this.rings) * 0.5;
		this.tileFactor = 8.0;
		this.heightScale = 15.0;
		this.roadHeightScale = 50.0;
		this.roadTileFactor = 0.08;
		// use a slightly larger sampling offset to match typical heightmap sizes
		this.heightSampleOffset = 1.0 / 1024.0;
		this.shader = new CGFshader(scene.gl, './shaders/MyGround.vert', './shaders/MyGround.frag');
		this.texture = new CGFtexture(scene, './textures/patchy_meadow/patchy-meadow_albedo.png');
		this.heightTexture = new CGFtexture(scene, './textures/patchy_meadow/patchy-meadow_height.png');
		this.roadTexture = new CGFtexture(scene, './textures/dusty_cobble/dusty-cobble_albedo.png');
		this.roadHeightTexture = new CGFtexture(scene, './textures/dusty_cobble/dusty-cobble_height.png');

		const networkPoints = generateNetworkPoints(this.pathSeed, 18, this.radius);
		const mstEdges      = buildMST(networkPoints);
		const allEdges      = addIntersectionEdges(networkPoints, mstEdges, 4);
		const splines       = buildCatmullRomSplines(networkPoints, allEdges);
		this.pathSplines = splines;
		this.roadWorldWidth = 22;
		this.pathMaskSize = 2048;
		this.pathMaskCanvas = createPathMaskCanvas(splines, this.radius, this.pathMaskSize);
		this.pathMaskContext = this.pathMaskCanvas.getContext('2d');
		this.pathMaskImageData = this.pathMaskContext.getImageData(0, 0, this.pathMaskSize, this.pathMaskSize);
		this.pathMaskTexture = generatePathMaskTexture(scene.gl, splines, this.radius, 2048);

		this.shader.setUniformsValues({
			uMeadowHeightSampler: 1,
			uRoadSampler: 2,
			uRoadHeightSampler: 3,
			uPathMask: 4,
			uMeadowHeightScale: this.heightScale,
			uRoadHeightScale: this.roadHeightScale,
			uHeightSampleOffset: this.heightSampleOffset,
			uRoadTileFactor: this.roadTileFactor,
			uTerrainRadius: this.radius,
			uPathEdgeNoiseAmount: 0.10,
		});

		this.initBuffers();
	}

	sampleTerrainHeight(x, z) {
		const rawRegion = this.regionNoise(x * this.regionFrequency, z * this.regionFrequency);
		const regionT = (rawRegion + 1.0) * 0.5;
		const amplitude = this.regionMinAmplitude + regionT * (this.regionMaxAmplitude - this.regionMinAmplitude);
		const noise = this.hillNoise(x * this.hillFrequency, z * this.hillFrequency);
		return this.hillBaseHeight + ((noise + 1.0) * 0.5) * this.hillHeight * amplitude;
	}

	getHeightAt(x, z) {
		return this.sampleTerrainHeight(x, z);
	}

	isOnPath(x, z) {
		if (!this.pathMaskImageData) {
			return false;
		}

		const sample = this.samplePathMask(x, z);
		return sample > 127;
	}

	isNearPath(x, z, extraMargin = 0) {
		if (!this.pathMaskImageData) {
			return false;
		}

		const pixelMargin = Math.max(0, Math.ceil((extraMargin / (2 * this.radius)) * this.pathMaskSize));
		const baseSample = this.samplePathMask(x, z);

		if (baseSample > 127) {
			return true;
		}

		if (pixelMargin === 0) {
			return false;
		}

		for (let dy = -pixelMargin; dy <= pixelMargin; dy++) {
			for (let dx = -pixelMargin; dx <= pixelMargin; dx++) {
				if (dx * dx + dy * dy > pixelMargin * pixelMargin) {
					continue;
				}

				const sample = this.samplePathMask(x, z, dx, dy);
				if (sample > 127) {
					return true;
				}
			}
		}

		return false;
	}

	samplePathMask(x, z, pixelOffsetX = 0, pixelOffsetY = 0) {
		if (!this.pathMaskImageData) {
			return 0;
		}

		const radius = this.radius;
		const size = this.pathMaskSize;
		const u = (x + radius) / (2 * radius);
		const v = (radius - z) / (2 * radius);

		if (u < 0 || u > 1 || v < 0 || v > 1) {
			return 0;
		}

		const px = Math.min(size - 1, Math.max(0, Math.floor(u * size) + pixelOffsetX));
		const py = Math.min(size - 1, Math.max(0, Math.floor((1 - v) * size) + pixelOffsetY));
		const index = (py * size + px) * 4;
		return this.pathMaskImageData.data[index];
	}

	pointSegmentDistanceSq(px, pz, ax, az, bx, bz) {
		const abx = bx - ax;
		const abz = bz - az;
		const apx = px - ax;
		const apz = pz - az;
		const abLenSq = abx * abx + abz * abz;

		if (abLenSq === 0) {
			const dx = px - ax;
			const dz = pz - az;
			return dx * dx + dz * dz;
		}

		const t = Math.max(0, Math.min(1, (apx * abx + apz * abz) / abLenSq));
		const cx = ax + abx * t;
		const cz = az + abz * t;
		const dx = px - cx;
		const dz = pz - cz;
		return dx * dx + dz * dz;
	}

	initBuffers() {
		this.vertices = [0, 0, 0];
		this.normals = [0, 1, 0];
		this.texCoords = [0.5, 0.5];
		this.indices = [];
		const rowStride = this.slices + 1;
		const sampleHeight = (x, z) => this.sampleTerrainHeight(x, z);
		const sampleNormal = (x, z) => {
			const step = this.hillNormalStep;
			const left = sampleHeight(x - step, z);
			const right = sampleHeight(x + step, z);
			const down = sampleHeight(x, z - step);
			const up = sampleHeight(x, z + step);
			const nx = left - right;
			const ny = step * 2.0;
			const nz = down - up;
			const length = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1.0;
			return [nx / length, ny / length, nz / length];
		};

		const centerHeight = sampleHeight(0, 0);
		this.vertices[1] = centerHeight;
		this.normals[0] = sampleNormal(0, 0)[0];
		this.normals[1] = sampleNormal(0, 0)[1];
		this.normals[2] = sampleNormal(0, 0)[2];

		for (let ring = 1; ring <= this.rings; ring++) {
			const ringRadius = (this.radius * ring) / this.rings;
			for (let slice = 0; slice <= this.slices; slice++) {
				const angle = (2 * Math.PI * slice) / this.slices;
				const x = ringRadius * Math.cos(angle);
				const z = ringRadius * Math.sin(angle);
				const y = sampleHeight(x, z);
				const normal = sampleNormal(x, z);

				this.vertices.push(x, y, z);
				this.normals.push(normal[0], normal[1], normal[2]);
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
		this.roadTexture.bind(2);
		this.roadHeightTexture.bind(3);

		const gl = this.scene.gl;
		gl.activeTexture(gl.TEXTURE4);
		gl.bindTexture(gl.TEXTURE_2D, this.pathMaskTexture);

		super.display();

		gl.activeTexture(gl.TEXTURE4);
		gl.bindTexture(gl.TEXTURE_2D, null);

		this.texture.unbind();
		this.heightTexture.unbind(1);
		this.roadTexture.unbind(2);
		this.roadHeightTexture.unbind(3);
		this.scene.setActiveShader(this.scene.defaultShader);
	}

	dispose() {
		if (this.pathMaskTexture) {
			this.scene.gl.deleteTexture(this.pathMaskTexture);
			this.pathMaskTexture = null;
		}
	}
}
