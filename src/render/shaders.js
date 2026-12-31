// Shaders для WebGL2

export const VERTEX_SHADER = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec2 aUV;
layout(location = 2) in float aLight;
layout(location = 3) in float aBlockId;

uniform mat4 uViewProj;
uniform mat4 uModel;
uniform float uTime;

out vec2 vUV;
out float vLight;
out float vBlockId;
out vec3 vWorldPos;

void main() {
    vec4 worldPos = uModel * vec4(aPosition, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = uViewProj * worldPos;
    vUV = aUV;
    vLight = aLight;
    vBlockId = aBlockId;
}
`;

export const FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 vUV;
in float vLight;
in float vBlockId;
in vec3 vWorldPos;

uniform sampler2D uAtlas;
uniform vec3 uFogColor;
uniform float uFogStart;
uniform float uFogEnd;
uniform vec3 uCameraPos;
uniform float uTime;
uniform float uDayLight; // 0.0 (ночь) - 1.0 (день)

out vec4 fragColor;

// Гаширование
float smoothstep(float edge0, float edge1, float x) {
    float t = clamp((x - edge0) / (edge1 - edge0), 0.0, 1.0);
    return t * t * (3.0 - 2.0 * t);
}

void main() {
    vec4 texColor = texture(uAtlas, vUV);
    
    // Отбрасывание полностью прозрачных пикселей
    if (texColor.a < 0.1) discard;
    
    // Освещение: комбинируем свет блока и солнечный свет
    float blockLight = vLight;
    float skyLight = uDayLight;
    float totalLight = max(blockLight, skyLight * 0.8 + 0.2);
    
    // Лёгкое затемнение по глубине для объёма
    float depthFade = smoothstep(uFogStart, uFogEnd, distance(vWorldPos, uCameraPos));
    
    vec3 color = texColor.rgb * totalLight;
    
    // Туман
    color = mix(color, uFogColor * uDayLight, depthFade);
    
    fragColor = vec4(color, texColor.a);
}
`;

export const SKY_VERTEX_SHADER = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPosition;

uniform mat4 uViewProj;
uniform float uTime;

out vec3 vWorldPos;

void main() {
    vWorldPos = aPosition;
    gl_Position = uViewProj * vec4(aPosition, 1.0);
}
`;

export const SKY_FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec3 vWorldPos;

uniform float uDayLight;
uniform float uTime;
uniform vec3 uSunDir;
uniform vec3 uMoonDir;

out vec4 fragColor;

void main() {
    vec3 dir = normalize(vWorldPos);
    float height = dir.y * 0.5 + 0.5;
    
    // Цвет неба в зависимости от времени суток
    vec3 dayColor = mix(vec3(0.5, 0.7, 1.0), vec3(0.3, 0.5, 0.9), height);
    vec3 nightColor = mix(vec3(0.02, 0.02, 0.1), vec3(0.0, 0.0, 0.05), height);
    vec3 sunsetColor = vec3(1.0, 0.5, 0.2);
    
    float dayFactor = uDayLight;
    vec3 skyColor = mix(nightColor, dayColor, dayFactor);
    
    // Закат/рассвет
    float sunHeight = uSunDir.y;
    float sunsetFactor = 1.0 - abs(sunHeight) * 4.0;
    sunsetFactor = clamp(sunsetFactor, 0.0, 1.0) * step(-0.1, sunHeight) * step(sunHeight, 0.3);
    skyColor = mix(skyColor, sunsetColor, sunsetFactor * 0.5);
    
    // Солнце
    float sunDot = dot(dir, normalize(uSunDir));
    if (sunDot > 0.995 && uDayLight > 0.3) {
        skyColor = vec3(1.0, 1.0, 0.8);
    }
    
    // Луна
    float moonDot = dot(dir, normalize(uMoonDir));
    if (moonDot > 0.998 && uDayLight < 0.5) {
        skyColor = vec3(0.9, 0.9, 0.8);
    }
    
    // Звёзды (псевдослучайные)
    if (uDayLight < 0.3 && height > 0.3) {
        vec3 starPos = floor(dir * 500.0);
        float star = fract(sin(dot(starPos, vec3(12.9898, 78.233, 45.164))) * 43758.5453);
        if (star > 0.995) {
            float twinkle = sin(uTime * 0.003 + star * 100.0) * 0.3 + 0.7;
            skyColor += vec3(twinkle) * (0.3 - uDayLight) * 2.0;
        }
    }
    
    fragColor = vec4(skyColor, 1.0);
}
`;
