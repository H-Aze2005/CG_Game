precision mediump float;

uniform float uTime;
uniform float uActive;

varying vec2 vTextureCoord;
varying vec3 vNormal;

void main() {
    // Inactive: amber/orange. Active: bright green.
    vec3 inactiveColor = vec3(1.0, 0.15, 0.15);
    vec3 activeColor   = vec3(0.15, 1.0, 0.15);
    vec3 color = mix(inactiveColor, activeColor, uActive);

    // Pulse faster when active
    float speed = 2.0 + uActive * 3.0;
    float brightness = 0.65 + 0.35 * sin(uTime * speed);

    // Subtle edge highlight using normal
    float rim = abs(dot(normalize(vNormal), vec3(0.0, 1.0, 0.0)));
    brightness *= 0.75 + 0.25 * rim;

    gl_FragColor = vec4(color * brightness, 1.0);
}
