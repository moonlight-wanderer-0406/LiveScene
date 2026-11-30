uniform float uTime;
uniform float uWaveHeight;
uniform float uTide;
uniform float uWind;
uniform sampler2D uReflection;
varying vec4 vMirror;
varying vec3 vSurface;
varying vec2 vSlope;

vec2 contactRipple(vec2 point,vec2 center,float phase) {
  vec2 offset=point-center;
  float r=length(offset);
  float packet=.52+.48*cos(r*3.2-uTime*1.65+phase);
  return offset/max(.08,r)*sin(r*18.5-uTime*5.1+phase)*packet*
    exp(-r*1.5)*smoothstep(.05,.29,r);
}

void main() {
  vec3 view = normalize(cameraPosition - vSurface);
  float distanceToEye = length(cameraPosition - vSurface);
  vec2 point = vSurface.xz;
  float detail = (1.0-smoothstep(14.0, 64.0, distanceToEye)) *
    (1.0-smoothstep(.08,.32,max(length(dFdx(point)),length(dFdy(point)))));
  float warp = noise(point*.45+vec2(uTime*.08,0.0))*3.8;
  float rippleStrength = (.008+.0024*uWind+.013*uWaveHeight)*detail;
  vec2 ripples = vec2(
    sin(dot(point, vec2(8.3, 3.7)) - uTime * 2.35+warp) + 0.55 * sin(point.x * 11.7 - point.y * 7.4 + uTime * 2.0+warp),
    sin(dot(point, vec2(4.7, -7.3)) - uTime * 1.9-warp) + 0.55 * sin(point.y * 13.1 + point.x * 6.8 + uTime * 2.3-warp)
  );
  vec2 crossing=vec2(.86,.51)*cos(dot(point,vec2(15.6,9.2))+warp*1.9-uTime*3.7);
  float ringScale=.025+.08*uWaveHeight;
  vec2 rings=contactRipple(point,vec2(2.87,1.32),.4)+contactRipple(point,vec2(-2.85,-1.30),2.0);
  float middle=1.0-smoothstep(.26,1.4,max(length(dFdx(point)),length(dFdy(point))));
  float cell=noise(point*.16+uTime*.06);
  vec2 wavelets=(vec2(.89,-.46)*sin(dot(point,vec2(3.01,-1.55))+warp-uTime*1.7)
      +vec2(.32,.95)*sin(dot(point,vec2(.98,2.91))-warp+uTime*1.38));
  vec2 slope = vSlope + (ripples+crossing*.36)*rippleStrength + rings*ringScale*detail
      + wavelets*middle*(.014+.024*cell)*(.21+.105*uWind);
  vec3 normal = normalize(vec3(-slope.x, 1.0, -slope.y));
  vec3 mirror = reflect(-view, normal);
  float fresnel = .021 + .979 * pow(1.0 - clamp(dot(normal, view), 0.0, 1.0), 5.0);
  float broadRipples = noise(point * 0.32 + vec2(0.05, 0.025) * uTime);
  float elevation = vSurface.y - uTide;
  float brightness = clamp(0.44 + 1.4 * elevation + 0.54 * normal.x + 0.16 * broadRipples, 0.0, 1.0);
  vec3 deep = vec3(.023,.050,.072);
  vec3 light = vec3(.078,.151,.154);
  vec3 water = mix(deep, light, brightness);
  float shadow = exp(-dot(point / vec2(3.1, 1.85), point / vec2(3.1, 1.85)) * 1.3);
  water *= 1.0 - shadow * 0.62;

  vec3 reflectedSky = duskGradient(mirror);
  float cloudPatch=noise(mirror.xz/(.17+abs(mirror.y))*vec2(2.3,3.1));
  reflectedSky*=.81+.24*cloudPatch;
  float sunglint = max(dot(mirror, sunDirection), 0.0);
  water = mix(water, reflectedSky, (.12+.72*fresnel) * (1.0-shadow*.73));
  vec3 glitter=vec3(2.48,1.14,.37)*(pow(sunglint,840.0)*1.6+pow(sunglint,125.0)*.26);
  water+=glitter*(1.0-.92*shadow);
  vec2 uv = vMirror.xy / vMirror.w * 0.5 + 0.5 + slope * (.024+.018*detail);
  vec4 reflected = texture2D(uReflection, clamp(uv, 0.001, 0.999));
  float inside = step(0.0, min(uv.x,uv.y)) * step(max(uv.x,uv.y),1.0);
  water = mix(water, reflected.rgb, reflected.a * inside * clamp(0.25 + fresnel * 0.68, 0.0, 0.79));
  vec2 offset = abs(point) - vec2(3.08,1.80);
  float rim = length(max(offset,0.0)) + min(max(offset.x,offset.y),0.0);
  float fleck = noise(point * 7.0 + vec2(uTime*.22,0.0));
  float lace = abs(rim-.16-.12*sin(point.x*3.6+point.y*2.1-uTime*2.1)-.13*fleck);
  float wash = (1.0-smoothstep(.015,.14,lace))*smoothstep(.36,.67,fleck) * smoothstep(.02,.42,uWaveHeight);
  float crest = smoothstep(.17,.44,elevation) * smoothstep(.54,.86,fleck)*smoothstep(.48,1.05,uWaveHeight);
  water = mix(water, vec3(.54,.53,.45), clamp(wash*.59 + crest*.53,0.0,1.0)*detail);

  float haze = 1.0-exp(-max(0.0,distanceToEye-12.0)*.021);
  vec3 horizon=horizonColor(-view)+vec3(.51,.206,.055)*pow(max(dot(-view,sunDirection),0.0),24.0);
  gl_FragColor = vec4(mix(water,horizon+glitter*.10,haze), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
