#ifdef GL_ES
precision highp float;
#endif

attribute vec3 aVertexPosition;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;

// Seconds elapsed — used to slowly scroll cloud UVs
uniform float timeFactor;

varying vec2 vTexCoord;

void main() {
    gl_Position = uPMatrix * uMVMatrix * vec4(aVertexPosition, 1.0);

    // Scroll clouds horizontally at a gentle pace
    vTexCoord = aTextureCoord + vec2(timeFactor * 0.008, 0.0);
}
