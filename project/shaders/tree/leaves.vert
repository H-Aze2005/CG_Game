attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform mat4 uNMatrix;

uniform sampler2D uSampler;
uniform sampler2D uHeightMap;

varying vec2 vTextureCoord;
varying vec3 vNormal;
varying vec3 vPosition;

void main() {

	float height = 1.0 - texture2D(uHeightMap, aTextureCoord).r;
	vec3 displacedPosition = aVertexPosition + aVertexNormal * height * 1.0;

	vec4 mvPos = uMVMatrix * vec4(displacedPosition, 1.0);
	gl_Position = uPMatrix * mvPos;

	vPosition = mvPos.xyz;
	vNormal = (uNMatrix * vec4(aVertexNormal, 0.0)).xyz;
	vTextureCoord = aTextureCoord;
}

