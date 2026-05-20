export function createSeededRandom(seed) {
	let state = 0;
	const seedString = String(seed);

	for (let i = 0; i < seedString.length; i++) {
		state = (state * 31 + seedString.charCodeAt(i)) >>> 0;
	}

	if (state === 0) {
		state = 1;
	}

	return () => {
		state = (1664525 * state + 1013904223) >>> 0;
		return state / 4294967296;
	};
}

export function generateNetworkPoints(seed, count, radius, edgeCount = 6) {
	const random = createSeededRandom(seed);
	const points = [];

	// Place edge points evenly around the perimeter with slight angular jitter
	const edgeRadius = radius * 0.96;
	for (let i = 0; i < edgeCount; i++) {
		const baseAngle = (i / edgeCount) * Math.PI * 2;
		const jitter = (random() - 0.5) * (Math.PI * 2 / edgeCount) * 0.4;
		const angle = baseAngle + jitter;
		points.push({ x: Math.cos(angle) * edgeRadius, z: Math.sin(angle) * edgeRadius });
	}

	// Fill remaining slots with interior points
	const interiorCount = count - edgeCount;
	const innerRadius = radius * 0.85;
	const innerRadiusSq = innerRadius * innerRadius;
	let attempts = 0;

	while (points.length < count) {
		attempts++;
		const x = (random() * 2 - 1) * innerRadius;
		const z = (random() * 2 - 1) * innerRadius;
		if (x * x + z * z < innerRadiusSq) {
			points.push({ x, z });
		}
		if (attempts > interiorCount * 50) {
			const remaining = count - points.length;
			for (let i = 0; i < remaining; i++) {
				const angle = (i / remaining) * Math.PI * 2;
				points.push({
					x: Math.cos(angle) * radius * 0.6,
					z: Math.sin(angle) * radius * 0.6,
				});
			}
			break;
		}
	}

	return points;
}

export function buildMST(points) {
	const parent = points.map((_, i) => i);

	function find(i) {
		while (parent[i] !== i) {
			parent[i] = parent[parent[i]];
			i = parent[i];
		}
		return i;
	}

	function union(a, b) {
		const ra = find(a);
		const rb = find(b);
		if (ra === rb) return false;
		parent[ra] = rb;
		return true;
	}

	const edges = [];
	for (let a = 0; a < points.length; a++) {
		for (let b = a + 1; b < points.length; b++) {
			const dx = points[a].x - points[b].x;
			const dz = points[a].z - points[b].z;
			edges.push({ a, b, dist: Math.sqrt(dx * dx + dz * dz) });
		}
	}
	edges.sort((e1, e2) => e1.dist - e2.dist);

	const mst = [];
	for (const edge of edges) {
		if (union(edge.a, edge.b)) {
			mst.push(edge);
			if (mst.length === points.length - 1) break;
		}
	}
	return mst;
}

export function addIntersectionEdges(points, mstEdges, extras) {
	const usedKeys = new Set(
		mstEdges.map(e => `${Math.min(e.a, e.b)}_${Math.max(e.a, e.b)}`)
	);

	const avgDist = mstEdges.reduce((sum, e) => sum + e.dist, 0) / mstEdges.length;
	const maxDist = avgDist * 1.5;

	// Minimum separation (world units) between edge midpoints to avoid clutter
	const minSeparation = 150;
	const minSepSq = minSeparation * minSeparation;

	const candidates = [];
	for (let a = 0; a < points.length; a++) {
		for (let b = a + 1; b < points.length; b++) {
			const key = `${a}_${b}`;
			if (usedKeys.has(key)) continue;
			const dx = points[a].x - points[b].x;
			const dz = points[a].z - points[b].z;
			const dist = Math.sqrt(dx * dx + dz * dz);
			if (dist < maxDist) {
				const mx = (points[a].x + points[b].x) * 0.5;
				const mz = (points[a].z + points[b].z) * 0.5;

				// reject if too close to any existing MST edge midpoint
				let tooClose = false;
				for (const e of mstEdges) {
					const emx = (points[e.a].x + points[e.b].x) * 0.5;
					const emz = (points[e.a].z + points[e.b].z) * 0.5;
					const ddx = mx - emx;
					const ddz = mz - emz;
					if (ddx * ddx + ddz * ddz < minSepSq) {
						tooClose = true;
						break;
					}
				}
				if (tooClose) continue;

				candidates.push({ a, b, dist, mx, mz });
			}
		}
	}
	candidates.sort((e1, e2) => e1.dist - e2.dist);

	const selected = [];
	for (const c of candidates) {
		if (selected.length >= extras) break;

		let conflict = false;
		for (const s of selected) {
			const ddx = c.mx - s.mx;
			const ddz = c.mz - s.mz;
			if (ddx * ddx + ddz * ddz < minSepSq) {
				conflict = true;
				break;
			}
		}
		if (!conflict) selected.push(c);
	}

	const extra = selected.map(s => ({ a: s.a, b: s.b, dist: s.dist }));
	return [...mstEdges, ...extra];
}

export function buildCatmullRomSplines(points, edges) {
	const adj = points.map(() => []);
	for (const e of edges) {
		adj[e.a].push(e.b);
		adj[e.b].push(e.a);
	}

	function dot2(ax, az, bx, bz) {
		return ax * bx + az * bz;
	}

	function pickControlPoint(nodeIdx, towardIdx) {
		const node = points[nodeIdx];
		const toward = points[towardIdx];
		const dirX = toward.x - node.x;
		const dirZ = toward.z - node.z;
		const dirLen = Math.sqrt(dirX * dirX + dirZ * dirZ) || 1;
		const ndx = dirX / dirLen;
		const ndz = dirZ / dirLen;

		const neighbors = adj[nodeIdx].filter(n => n !== towardIdx);
		if (neighbors.length === 0) {
			return { x: node.x - dirX, z: node.z - dirZ };
		}

		let bestScore = -Infinity;
		let best = neighbors[0];
		for (const n of neighbors) {
			const nx = node.x - points[n].x;
			const nz = node.z - points[n].z;
			const nlen = Math.sqrt(nx * nx + nz * nz) || 1;
			const score = dot2(nx / nlen, nz / nlen, ndx, ndz);
			if (score > bestScore) {
				bestScore = score;
				best = n;
			}
		}
		return points[best];
	}

	const splines = [];
	const steps = 40;

	for (const edge of edges) {
		const p1 = points[edge.a];
		const p2 = points[edge.b];
		const p0 = pickControlPoint(edge.a, edge.b);
		const p3 = pickControlPoint(edge.b, edge.a);

		const polyline = [];
		for (let i = 0; i <= steps; i++) {
			const t = i / steps;
			const t2 = t * t;
			const t3 = t2 * t;
			const x = 0.5 * (
				2 * p1.x +
				(-p0.x + p2.x) * t +
				(2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
				(-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3
			);
			const z = 0.5 * (
				2 * p1.z +
				(-p0.z + p2.z) * t +
				(2 * p0.z - 5 * p1.z + 4 * p2.z - p3.z) * t2 +
				(-p0.z + 3 * p1.z - 3 * p2.z + p3.z) * t3
			);
			polyline.push({ x, z });
		}
		splines.push(polyline);
	}

	return splines;
}

export function createPathMaskCanvas(splines, radius, size) {
	let canvas;
	if (typeof OffscreenCanvas !== 'undefined') {
		canvas = new OffscreenCanvas(size, size);
	} else {
		canvas = document.createElement('canvas');
		canvas.width = size;
		canvas.height = size;
	}

	const ctx = canvas.getContext('2d');
	ctx.fillStyle = 'black';
	ctx.fillRect(0, 0, size, size);

	const roadWorldWidth = 22;
	ctx.lineWidth = (roadWorldWidth / (2 * radius)) * size;
	ctx.strokeStyle = 'white';
	ctx.lineCap = 'round';
	ctx.lineJoin = 'round';

	const toCanvas = (x, z) => ({
		px: (radius - x) / (2 * radius) * size,
		py: size - (z + radius) / (2 * radius) * size,
	});

	for (const polyline of splines) {
		if (polyline.length < 2) continue;
		ctx.beginPath();
		const start = toCanvas(polyline[0].x, polyline[0].z);
		ctx.moveTo(start.px, start.py);
		for (let i = 1; i < polyline.length; i++) {
			const pt = toCanvas(polyline[i].x, polyline[i].z);
			ctx.lineTo(pt.px, pt.py);
		}
		ctx.stroke();
	}

	return canvas;
}

export function generatePathMaskTexture(gl, splines, radius, size) {
	const canvas = createPathMaskCanvas(splines, radius, size);

	const tex = gl.createTexture();
	gl.bindTexture(gl.TEXTURE_2D, tex);
	gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
	gl.bindTexture(gl.TEXTURE_2D, null);

	return tex;
}
