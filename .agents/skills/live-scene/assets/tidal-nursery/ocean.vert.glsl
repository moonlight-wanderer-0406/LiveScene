uniform float uTime;
uniform float uWaveHeight;
uniform float uTide;
uniform mat4 uMirrorMatrix;
varying vec4 vMirror;
uniform vec4 uWaves[WAVE_COUNT];
uniform float uPhases[WAVE_COUNT];
varying vec3 vSurface;
varying vec2 vSlope;

void main() {
  vec3 point = position;
  vec2 slope = vec2(0.0);
  float range = length(point.xz);
  for (int i = 0; i < WAVE_COUNT; i++) {
    vec4 wave = uWaves[i];
    vec2 a=vec2(.102,-.145),b=vec2(.21,.083);
    vec2 bend=vec2(dot(a,point.xz)+uPhases[i],dot(b,point.xz)+2.1*uPhases[i]);
    float phase = dot(wave.xy, point.xz) - wave.z * uTime + uPhases[i]+dot(sin(bend),vec2(.54,.32));
    vec2 gradient=wave.xy+.54*a*cos(bend.x)+.32*b*cos(bend.y);
    float wavelength = 6.283185 / length(wave.xy);
    // Fade smaller waves where the wider grid spacing can no longer resolve them.
    float detail = 1.0 - smoothstep(5.0 + wavelength * 3.5, 12.0 + wavelength * 8.0, range);
    float amplitude = wave.w * uWaveHeight * 0.5 * detail;
    point.y += (sin(phase)-.10*cos(2.0*phase)) * amplitude;
    slope += (cos(phase)+.20*sin(2.0*phase)) * amplitude * gradient;
  }
  point.y += uTide;
  vMirror = uMirrorMatrix * vec4(point.x, uTide, point.z, 1.0);
  vSurface = point;
  vSlope = slope;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(point, 1.0);
}
