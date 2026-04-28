#ifdef GL_ES
precision highp float;
#endif

uniform float timeFactor;
uniform float seed;
uniform vec3 uSeedOffset;

varying vec3 vPosition;

// Returns a pseudo-random gradient vector for lattice point p
vec3 grad3(vec3 p) {
    p = vec3(dot(p, vec3(127.1, 311.7,  74.7)),
             dot(p, vec3(269.5, 183.3, 246.1)),
             dot(p, vec3(113.5, 271.9, 124.6)));
    return -1.0 + 2.0 * fract(sin(p) * 43758.5453);
}

// Classic Perlin gradient noise — no lattice-aligned cell artifacts
float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    vec3 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    return mix(
        mix(mix(dot(grad3(i + vec3(0,0,0)), f - vec3(0,0,0)),
                dot(grad3(i + vec3(1,0,0)), f - vec3(1,0,0)), u.x),
            mix(dot(grad3(i + vec3(0,1,0)), f - vec3(0,1,0)),
                dot(grad3(i + vec3(1,1,0)), f - vec3(1,1,0)), u.x), u.y),
        mix(mix(dot(grad3(i + vec3(0,0,1)), f - vec3(0,0,1)),
                dot(grad3(i + vec3(1,0,1)), f - vec3(1,0,1)), u.x),
            mix(dot(grad3(i + vec3(0,1,1)), f - vec3(0,1,1)),
                dot(grad3(i + vec3(1,1,1)), f - vec3(1,1,1)), u.x), u.y),
        u.z);
}

// fBm over gradient noise; output remapped from [-~1,~1] to [0,1]
float fbm(vec3 p) {
    float value = 0.0;
    float amplitude = 0.5;
    for (int i = 0; i < 5; i++) {
        value += amplitude * noise3(p);
        p *= 2.0;
        amplitude *= 0.5;
    }
    return value * 0.5 + 0.5;
}

void main() {
    // Rotate around Y axis over time — smooth animation, no UV seams
    float angle = timeFactor * 0.008;
    float c = cos(angle);
    float s = sin(angle);
    vec3 p = vec3(c * vPosition.x - s * vPosition.z, vPosition.y, s * vPosition.x + c * vPosition.z) + seed;

    // Second layer at different scale and slower speed for depth
    float angle2 = timeFactor * 0.005;
    float c2 = cos(angle2);
    float s2 = sin(angle2);
    vec3 p2 = vec3(c2 * vPosition.x - s2 * vPosition.z, vPosition.y, s2 * vPosition.x + c2 * vPosition.z) + seed * 0.7;

    // Single layer for primary shape, second layer adds fine detail
    float cloud = fbm((p + uSeedOffset) * 3.0) * 0.7 + fbm((p2 + uSeedOffset) * 6.0) * 0.3;

    // Mean fBm ≈ 0.48; threshold well above mean → sparse broken cloud cover
    float alpha = smoothstep(0.50, 0.70, cloud);
    alpha *= smoothstep(0.08, 0.20, vPosition.y);

    gl_FragColor = vec4(1.0, 1.0, 1.0, alpha);
}
