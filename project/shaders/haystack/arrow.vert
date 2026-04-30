attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform mat3 uNMatrix;

varying vec2 vTextureCoord;
uniform float timeFactor;

void main() {
    float translateY = sin(timeFactor) * 0.2;
    vec3 offsetWave = vec3(0.0, translateY, 0.0);

    gl_Position = uPMatrix * uMVMatrix * vec4(aVertexPosition + offsetWave, 1.0);
    vTextureCoord = aTextureCoord;
}