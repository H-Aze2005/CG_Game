attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform mat4 uNMatrix;

uniform sampler2D uHeightMap;
uniform float uHeightScale;

varying vec2 vTextureCoord;
varying vec3 vNormal;
varying vec3 vPosition;

void main() {
    vTextureCoord = aTextureCoord;

    float height = 1.0 - texture2D(uHeightMap, aTextureCoord).r;

    vec3 displacedPosition = aVertexPosition + aVertexNormal * height * uHeightScale;

    vec4 mvPosition = uMVMatrix * vec4(displacedPosition, 1.0);
    vPosition = mvPosition.xyz;
    vNormal = normalize(mat3(uNMatrix) * aVertexNormal);

    gl_Position = uPMatrix * mvPosition;
}
