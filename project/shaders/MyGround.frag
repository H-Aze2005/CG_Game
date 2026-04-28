#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;
uniform sampler2D uSampler;
uniform sampler2D uHeightSampler;
uniform float uHeightScale;
uniform float uHeightSampleOffset;

vec3 sampleBumpNormal(vec2 uv) {
	float heightL = texture2D(uHeightSampler, uv - vec2(uHeightSampleOffset, 0.0)).r;
	float heightR = texture2D(uHeightSampler, uv + vec2(uHeightSampleOffset, 0.0)).r;
	float heightD = texture2D(uHeightSampler, uv - vec2(0.0, uHeightSampleOffset)).r;
	float heightU = texture2D(uHeightSampler, uv + vec2(0.0, uHeightSampleOffset)).r;
	vec3 normal = vec3((heightL - heightR) * uHeightScale, 2.0, (heightD - heightU) * uHeightScale);
	return normalize(normal);
}

void main() {
	vec4 color = texture2D(uSampler, vTextureCoord);
	vec3 normal = sampleBumpNormal(vTextureCoord);
	vec3 lightDir = normalize(vec3(0.4, 1.0, 0.6));
	float diffuse = max(dot(normal, lightDir), 0.0);
	float lighting = 0.35 + diffuse * 1.8;
	gl_FragColor = vec4(color.rgb * lighting, color.a);
}


