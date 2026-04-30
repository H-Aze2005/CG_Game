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

export function generateGroundPaths(seed, pathCount, radius) {
	const random = createSeededRandom(seed);
	const paths = [];
	const maxCenterOffset = radius * 0.45;

	for (let pathIndex = 0; pathIndex < pathCount; pathIndex++) {
		// orientation is now a continuous blend between axes to avoid strictly horizontal/vertical paths
		const orientation = random();
		const center = (random() * 2.0 - 1.0) * maxCenterOffset;
		// slightly wider paths and larger amplitudes for more visible curves
		const width = radius * (0.03 + random() * 0.02);
		const amplitude = radius * (0.03 + random() * 0.09);
		// lower-to-mid frequencies to create longer, smoother bends
		const frequency = 0.005 + random() * 0.03;
		const phase = random() * Math.PI * 2.0;
		const secondaryAmplitude = radius * (0.015 + random() * 0.09);
		const edgeNoiseAmount = width * (0.12 + random() * 0.12);

		paths.push({
			dataA: [orientation, center, width, amplitude],
			dataB: [frequency, phase, secondaryAmplitude, edgeNoiseAmount],
		});
	}

	return paths;
}