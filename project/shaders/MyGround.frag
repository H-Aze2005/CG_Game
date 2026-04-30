#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;
varying vec2 vGroundCoord;
uniform sampler2D uSampler;
uniform sampler2D uMeadowHeightSampler;
uniform sampler2D uRoadSampler;
uniform sampler2D uRoadHeightSampler;
uniform sampler2D uPathMask;
uniform float uMeadowHeightScale;
uniform float uRoadHeightScale;
uniform float uHeightSampleOffset;
uniform float uRoadTileFactor;
uniform float uTerrainRadius;
uniform float uPathEdgeNoiseAmount;

float hash(vec2 p) {
	return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

vec3 sampleMeadowBumpNormal(vec2 uv) {
	float heightL = texture2D(uMeadowHeightSampler, uv - vec2(uHeightSampleOffset, 0.0)).r;
	float heightR = texture2D(uMeadowHeightSampler, uv + vec2(uHeightSampleOffset, 0.0)).r;
	float heightD = texture2D(uMeadowHeightSampler, uv - vec2(0.0, uHeightSampleOffset)).r;
	float heightU = texture2D(uMeadowHeightSampler, uv + vec2(0.0, uHeightSampleOffset)).r;
	vec3 normal = vec3((heightL - heightR) * uMeadowHeightScale, 2.0, (heightD - heightU) * uMeadowHeightScale);
	return normalize(normal);
}

vec3 sampleRoadBumpNormal(vec2 uv) {
	float heightL = texture2D(uRoadHeightSampler, uv - vec2(uHeightSampleOffset, 0.0)).r;
	float heightR = texture2D(uRoadHeightSampler, uv + vec2(uHeightSampleOffset, 0.0)).r;
	float heightD = texture2D(uRoadHeightSampler, uv - vec2(0.0, uHeightSampleOffset)).r;
	float heightU = texture2D(uRoadHeightSampler, uv + vec2(0.0, uHeightSampleOffset)).r;
	vec3 normal = vec3((heightL - heightR) * uRoadHeightScale, 2.0, (heightD - heightU) * uRoadHeightScale);
	return normalize(normal);
}

float sampleBakedPathMask(vec2 worldPos) {
	vec2 uv = (worldPos / (2.0 * uTerrainRadius)) + 0.5;
	float rawMask = texture2D(uPathMask, uv).r;
	// Shift threshold at boundaries to fray road edges without eroding the interior
	float noise = (hash(worldPos * 0.08) - 0.5) * uPathEdgeNoiseAmount;
	return clamp(rawMask - noise, 0.0, 1.0);
}

void main() {
	vec2 roadUv = vGroundCoord * uRoadTileFactor;
	float roadMask = sampleBakedPathMask(vGroundCoord);
	roadMask = clamp(roadMask, 0.0, 1.0);

	vec4 meadowColor = texture2D(uSampler, vTextureCoord);
	vec4 roadColor = texture2D(uRoadSampler, roadUv);
	vec4 color = mix(meadowColor, roadColor, roadMask);
	vec3 meadowNormal = sampleMeadowBumpNormal(vTextureCoord);
	vec3 roadNormal = sampleRoadBumpNormal(roadUv);
	vec3 normal = normalize(mix(meadowNormal, roadNormal, roadMask));
	vec3 lightDir = normalize(vec3(0.4, 1.0, 0.6));
	float diffuse = max(dot(normal, lightDir), 0.0);
	float lighting = 0.35 + diffuse * 1.8;
	gl_FragColor = vec4(color.rgb * lighting, color.a);
}
