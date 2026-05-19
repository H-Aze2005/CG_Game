#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;
varying vec3 vNormal;
varying vec3 vPosition;

uniform vec3 uGrassColor;
uniform vec3 uLightDir;

void main() {
	vec3 N = normalize(vNormal);
	vec3 L = normalize(uLightDir);
	float diff = max(dot(N, L), 0.0);
	float ambient = 0.28;
	float shade = ambient + 0.72 * diff;

	vec3 color = uGrassColor * shade;
	float alpha = 1.0;

	gl_FragColor = vec4(color, alpha);
}
