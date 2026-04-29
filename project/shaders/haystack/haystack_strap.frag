precision mediump float;

uniform sampler2D uSampler;
uniform sampler2D uHeightMap;
uniform sampler2D uNormalMap;
uniform sampler2D uRoughnessMap;
uniform sampler2D uAOMap;
uniform sampler2D uMetallicMap;

uniform vec3 uLightDir;

varying vec2 vTextureCoord;
varying vec3 vNormal;
varying vec3 vPosition;

void main(void) {
    vec2 uv = vTextureCoord;

    vec4 albedoSample = texture2D(uSampler, uv);
    vec3 normalSample = texture2D(uNormalMap, uv).rgb;
    float roughness = texture2D(uRoughnessMap, uv).r;
    float ao = texture2D(uAOMap, uv).r;
    float metallic = texture2D(uMetallicMap, uv).r;

    normalSample.g = 1.0 - normalSample.g;
    vec3 tsNormal = normalize(normalSample * 2.0 - 1.0);

    vec3 N = normalize(vNormal);
    vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
    vec3 T = normalize(cross(up, N));
    vec3 B = cross(N, T);
    vec3 normal = normalize(T * tsNormal.x + B * tsNormal.y + N * tsNormal.z);

    vec3 albedo = albedoSample.rgb;
    vec3 L = normalize(uLightDir);
    float NdotL = max(dot(normal, L), 0.0);

    vec3 ambient = albedo * 0.25 * ao;
    vec3 diffuse = albedo * NdotL * (1.0 - metallic * 0.8);

    vec3 V = normalize(-vPosition);
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(normal, H), 0.0), mix(2.0, 64.0, 1.0 - roughness));
    vec3 specular = vec3(spec) * mix(vec3(0.04), albedo, metallic);

    vec3 color = (ambient + diffuse + specular) * ao;

    gl_FragColor = vec4(color, albedoSample.a);
}
