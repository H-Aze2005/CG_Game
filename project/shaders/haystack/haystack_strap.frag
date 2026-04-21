precision mediump float;

uniform sampler2D uSampler;
uniform sampler2D uHeightMap;
uniform sampler2D uNormalMap;
uniform sampler2D uRoughnessMap;
uniform sampler2D uAOMap;
uniform sampler2D uMetallicMap;

uniform vec3 uLightDir;

varying vec2 vTexCoord;
varying vec3 vNormal;
varying vec3 vFragPos;

void main(void) {
    vec2 uv = vTexCoord;

    vec3 albedo = texture2D(uSampler, uv).rgb;

    vec3 mapN   = texture2D(uNormalMap, uv).rgb * 2.0 - 1.0;

    vec3 N      = normalize(vNormal);
    vec3 up     = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
    vec3 T      = normalize(cross(up, N));
    vec3 B      = cross(N, T);
    vec3 normal = normalize(T * mapN.x + B * mapN.y + N * mapN.z);

    float roughness = texture2D(uRoughnessMap, uv).r;
    float ao        = texture2D(uAOMap,        uv).r;
    float metallic  = texture2D(uMetallicMap,  uv).r;

    vec3  L         = normalize(uLightDir);
    float NdotL     = max(dot(normal, L), 0.0);

    vec3 ambient    = albedo * 0.25 * ao;

    vec3 diffuse    = albedo * NdotL * (1.0 - metallic * 0.8);

    vec3 V          = vec3(0.0, 0.0, 1.0);
    vec3 H          = normalize(L + V);
    float spec      = pow(max(dot(normal, H), 0.0), mix(2.0, 64.0, 1.0 - roughness));
    vec3 specular   = vec3(spec) * mix(vec3(0.04), albedo, metallic);

    vec3 color      = (ambient + diffuse + specular) * ao;

    gl_FragColor    = vec4(color, 1.0);
}
