attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform mat4 uNMatrix;

uniform float uTime;
uniform float uWindStrength;
uniform float uWindSpeed;
uniform float uWindPhase;

varying vec2 vTextureCoord;
varying vec3 vNormal;
varying vec3 vPosition;

void main() {
	float heightFactor = pow(clamp(aVertexPosition.y / 1.4, 0.0, 1.0), 1.8);
	float phase = uTime * uWindSpeed + uWindPhase;
	float sway = sin(phase + aVertexPosition.y * 0.8);
	float gust = sin(phase * 1.8 + aVertexPosition.y * 2.6);
	float bend = uWindStrength * heightFactor * (0.75 * sway + 0.25 * gust);

	vec3 displacedPosition = aVertexPosition;
	displacedPosition.x += bend;
	displacedPosition.z += bend * 0.35;

	vec4 mvPos = uMVMatrix * vec4(displacedPosition, 1.0);
	gl_Position = uPMatrix * mvPos;

	vPosition = mvPos.xyz;
	vNormal = normalize((uNMatrix * vec4(aVertexNormal, 0.0)).xyz);
	vTextureCoord = aTextureCoord;
}
