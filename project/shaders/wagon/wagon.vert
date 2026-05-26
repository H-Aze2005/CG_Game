attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform mat4 uNMatrix;

uniform sampler2D uSampler;

varying vec2 vTextureCoord;
varying vec3 vNormal;

void main() {
	vec4 mvPos = uMVMatrix * vec4(aVertexPosition, 1.0);
	gl_Position = uPMatrix * mvPos;

	vNormal = (uNMatrix * vec4(aVertexNormal, 0.0)).xyz;
	vTextureCoord = aTextureCoord;
}
