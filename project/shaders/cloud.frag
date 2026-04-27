#ifdef GL_ES
precision highp float;
#endif

uniform float timeFactor;
uniform float seed;

varying vec3 vPosition;

float hash3(vec3 p) {
    p = fract(p * vec3(127.1, 311.7, 74.7));
    p += dot(p, p.yxz + 19.19);
    return fract((p.x + p.y) * p.z);
}

float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    vec3 u = f * f * (3.0 - 2.0 * f);
    return mix(
        mix(mix(hash3(i + vec3(0.0,0.0,0.0)), hash3(i + vec3(1.0,0.0,0.0)), u.x),
            mix(hash3(i + vec3(0.0,1.0,0.0)), hash3(i + vec3(1.0,1.0,0.0)), u.x), u.y),
        mix(mix(hash3(i + vec3(0.0,0.0,1.0)), hash3(i + vec3(1.0,0.0,1.0)), u.x),
            mix(hash3(i + vec3(0.0,1.0,1.0)), hash3(i + vec3(1.0,1.0,1.0)), u.x), u.y),
        u.z
    );
}

float fbm(vec3 p) {
    float value = 0.0;
    float amplitude = 0.5;
    float frequency = 1.0;
    for (int i = 0; i < 5; i++) {
        value += amplitude * noise3(p * frequency);
        amplitude *= 0.5;
        frequency *= 2.0;
    }
    return value;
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
    float cloud = fbm(p * 3.0) * 0.7 + fbm(p2 * 6.0) * 0.3;

    // Mean fBm ≈ 0.48; threshold well above mean → sparse broken cloud cover
    // Narrow range = fast opaque transition, less blue bleed from sky behind
    float alpha = smoothstep(0.58, 0.75, cloud);

    gl_FragColor = vec4(1.0, 1.0, 1.0, alpha);
}
