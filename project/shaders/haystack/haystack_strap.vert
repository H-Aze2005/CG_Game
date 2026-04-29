attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform mat3 uNMatrix;

varying vec2 vTextureCoord;
varying vec3 vNormal;
varying vec3 vPosition;

void main(void) {
    vec4 worldPos = uMVMatrix * vec4(aVertexPosition, 1.0);
    vPosition = worldPos.xyz;
    vNormal = normalize(uNMatrix * aVertexNormal);
    vTextureCoord = aTextureCoord;
    gl_Position = uPMatrix * worldPos;
}
