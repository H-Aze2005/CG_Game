#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;
uniform sampler2D uSampler;
uniform sampler2D uRoughnessMap;
void main() {
    vec4 albedoSample = texture2D(uSampler, vTextureCoord);
    float roughness = texture2D(uRoughnessMap, vTextureCoord).r;

    float factor = 1.0 - 0.25 * roughness;
    vec3 color = albedoSample.rgb * factor;

    gl_FragColor = vec4(color, albedoSample.a);
}


