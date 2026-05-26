#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;
varying vec3 vNormal;

uniform sampler2D uSampler;
uniform sampler2D uNormalMap;
uniform vec3 uLightDir;

void main() {
	vec4 albedo = texture2D(uSampler, vTextureCoord);

	vec3 N = normalize(vNormal);
	vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 1.0, 0.0);
	vec3 T = normalize(cross(up, N));
	vec3 B = cross(N, T);
	mat3 TBN = mat3(T, B, N);

	vec3 nmap = texture2D(uNormalMap, vTextureCoord).rgb;
	vec3 mappedNormal = normalize(TBN * (nmap * 2.0 - 1.0));

	vec3 lightDir = normalize(uLightDir);
	float diff = max(dot(mappedNormal, lightDir), 0.0);

	vec3 color = albedo.rgb * (0.5 + 0.75 * diff);
	gl_FragColor = vec4(color, albedo.a);
}
