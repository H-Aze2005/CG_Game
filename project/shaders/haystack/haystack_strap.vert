attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform mat3 uNMatrix;

varying vec2 vTexCoord;
varying vec3 vNormal;
varying vec3 vFragPos;

void main(void) {
    vec4 worldPos = uMVMatrix * vec4(aVertexPosition, 1.0);
    vFragPos = worldPos.xyz;
    vNormal = normalize(uNMatrix * aVertexNormal);
    vTexCoord = aTextureCoord;
    gl_Position = uPMatrix * worldPos;
}
