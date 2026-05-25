attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform mat3 uNMatrix;

uniform sampler2D uSampler;
uniform sampler2D uHeightMap;

varying vec2 vTextureCoord;

void main() {

    float height = texture2D(uHeightMap, aTextureCoord).r;
    vec3 displacedPosition = aVertexPosition + aVertexNormal * height * 1.0;

	gl_Position = uPMatrix * uMVMatrix * vec4(displacedPosition, 1.0);

	vTextureCoord = aTextureCoord;
}

