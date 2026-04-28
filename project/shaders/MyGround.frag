#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;
varying vec2 vGroundCoord;
uniform sampler2D uSampler;
uniform sampler2D uMeadowHeightSampler;
uniform sampler2D uRoadSampler;
uniform sampler2D uRoadHeightSampler;
uniform float uMeadowHeightScale;
uniform float uRoadHeightScale;
uniform float uHeightSampleOffset;
uniform float uRoadTileFactor;
uniform vec4 uRoadPath0A;
uniform vec4 uRoadPath0B;
uniform vec4 uRoadPath1A;
uniform vec4 uRoadPath1B;
uniform float uShowHeightDebug;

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

float samplePathMask(vec2 pos, vec4 dataA, vec4 dataB) {
	float horizontal = step(0.5, dataA.x);
	float center = dataA.y;
	float width = dataA.z;
	float amplitude = dataA.w;
	float frequency = dataB.x;
	float phase = dataB.y;
	float secondaryAmplitude = dataB.z;
	float edgeNoiseAmount = dataB.w;

	float primary = mix(pos.y, pos.x, horizontal);
	float secondary = mix(pos.x, pos.y, horizontal);
	float curve = sin(primary * frequency + phase) * amplitude;
	curve += sin(primary * frequency * 0.37 + phase * 1.7) * amplitude * 0.35;
	curve += sin(primary * frequency * 0.14 + phase * 2.1) * secondaryAmplitude;
	float centerline = center + curve;
	float distance = abs(secondary - centerline);
	distance += (hash(vec2(primary * 0.12, secondary * 0.12 + phase)) - 0.5) * edgeNoiseAmount;
	float softness = max(width * 0.25, 0.6);
	return 1.0 - smoothstep(width - softness, width + softness, distance);
}

void main() {
	vec2 roadUv = vGroundCoord * uRoadTileFactor;
	float roadMask = max(samplePathMask(vGroundCoord, uRoadPath0A, uRoadPath0B), samplePathMask(vGroundCoord, uRoadPath1A, uRoadPath1B));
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


