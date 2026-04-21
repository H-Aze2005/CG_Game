#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;
varying vec3 vNormal;
varying vec3 vPosition;

uniform sampler2D uSampler;    // albedo (haystack-albedo.png)
uniform sampler2D uHeightMap;  // height map (haystack-height.png)

void main() {
    vec4 albedo = texture2D(uSampler, vTextureCoord);

    vec3 normal = normalize(vNormal);

    vec3 lightDir = normalize(vec3(0.6, 1.0, 0.8));
    float diff = max(dot(normal, lightDir), 0.0);

    float ambient = 0.35;

    float lighting = ambient + (1.0 - ambient) * diff;

    gl_FragColor = vec4(albedo.rgb * lighting, albedo.a);
}
