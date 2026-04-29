attribute vec3 aVertexPosition;
attribute vec3 aVertexNormal;
attribute vec2 aTextureCoord;

uniform mat4 uMVMatrix;
uniform mat4 uPMatrix;
uniform mat4 uNMatrix;

uniform sampler2D uHeightMap;
uniform float uHeightScale;

uniform float s1max;
uniform float s1min;
uniform float s2max;
uniform float s2min;

varying vec2 vTextureCoord;
varying vec3 vNormal;
varying vec3 vPosition;

varying vec3 vTangent;
varying vec3 vBitangent;

void main() {
    vTextureCoord = aTextureCoord;

    if ((aVertexPosition.z < s1max && aVertexPosition.z > s1min) || (aVertexPosition.z < s2max && aVertexPosition.z > s2min)) {
        
        gl_Position = uPMatrix * uMVMatrix * vec4(aVertexPosition, 1.0);
        
    } else {
        
        float height = 1.0 - texture2D(uHeightMap, aTextureCoord).r;
        vec3 displacedPosition = aVertexPosition + aVertexNormal * height * uHeightScale;

        vec4 mvPosition = uMVMatrix * vec4(displacedPosition, 1.0);
        vPosition = mvPosition.xyz;

        vec3 N = normalize(mat3(uNMatrix) * aVertexNormal);
        vNormal = N;

        vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
        vTangent   = normalize(cross(up, N));
        vBitangent = normalize(cross(N, vTangent));

        gl_Position = uPMatrix * mvPosition;

    }
}
