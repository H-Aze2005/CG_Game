#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;
varying vec3 vNormal;
varying vec3 vPosition;
varying vec3 vTangent;
varying vec3 vBitangent;

uniform sampler2D uSampler;
uniform sampler2D uHeightMap;
uniform sampler2D uNormalMap;
uniform sampler2D uRoughnessMap;
uniform sampler2D uAOMap;
uniform sampler2D uMetallicMap;

uniform vec3 uLightDir;

void main() {
    vec2 uv = vTextureCoord;

    vec4  albedoSample    = texture2D(uSampler,      uv);
    vec3  normalSample    = texture2D(uNormalMap,    uv).rgb;
    float roughness       = texture2D(uRoughnessMap, uv).r;
    float ao              = texture2D(uAOMap,        uv).r;
    float metallic        = texture2D(uMetallicMap,  uv).r;

    normalSample.g = 1.0 - normalSample.g;
    vec3 tsNormal = normalize(normalSample * 2.0 - 1.0);

    mat3 TBN = mat3(vTangent, vBitangent, vNormal);
    vec3 N = normalize(TBN * tsNormal);

    vec3 L = normalize(uLightDir);
    vec3 V = normalize(-vPosition);
    vec3 H = normalize(L + V);

    float diff = max(dot(N, L), 0.0);

    float shininess = mix(256.0, 2.0, roughness);
    float spec = pow(max(dot(N, H), 0.0), shininess);

    vec3 albedo   = albedoSample.rgb;
    vec3 specColor = mix(vec3(0.04), albedo, metallic);

    float ambientStr = 0.25;
    vec3  ambient    = albedo * ambientStr * ao;
    vec3  diffuse    = albedo * diff * (1.0 - metallic);
    vec3  specular   = specColor * spec * (1.0 - roughness) * 0.5;

    vec3 color = ambient + (diffuse + specular) * ao;

    gl_FragColor = vec4(color, albedoSample.a);
}
