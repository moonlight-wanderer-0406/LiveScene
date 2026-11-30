const vec3 sunDirection = vec3(-0.16757, 0.09602, -0.98117);

vec3 horizonColor(vec3 ray) {
  float west=clamp(dot(normalize(ray.xz+vec2(.00001)),sunDirection.xz)*.5+.5,0.0,1.0);
  return mix(vec3(.37,.275,.347),vec3(1.56,.55,.235),west*west);
}

float hash(vec2 point) {
  vec3 p = fract(point.xyx * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

float noise(vec2 point) {
  vec2 cell = floor(point);
  vec2 ramp = fract(point);
  ramp = ramp * ramp * (3.0 - 2.0 * ramp);
  return mix(
    mix(hash(cell), hash(cell + vec2(1, 0)), ramp.x),
    mix(hash(cell + vec2(0, 1)), hash(cell + vec2(1, 1)), ramp.x),
    ramp.y
  );
}

float cloudNoise(vec2 point) {
  float cover = 0.0;
  float amplitude = 0.53;
  for (int i = 0; i < 5; i++) {
    cover += noise(point) * amplitude;
    point = mat2(1.62, 1.21, -1.21, 1.62) * point + 7.17;
    amplitude *= 0.49;
  }
  return cover;
}

vec3 duskGradient(vec3 ray) {
  float h=max(ray.y,0.0);
  vec3 rose=mix(horizonColor(ray),vec3(.39,.265,.39),1.0-exp(-h*8.3));
  return mix(rose,vec3(.045,.088,.184),1.0-exp(-h*h*11.5));
}

vec3 skyColor(vec3 ray) {
  float h=max(ray.y,0.0);
  float west=max(dot(ray,sunDirection),0.0);
  vec3 sky=duskGradient(ray)+vec3(.51,.206,.055)*pow(west,24.0);
  vec2 uv=ray.xz/(.13+h);
  float high=cloudNoise(uv*vec2(1.3,3.2)+vec2(8.1,3.4));
  sky=mix(sky,vec3(.83,.477,.418),smoothstep(.49,.72,high)*smoothstep(.04,.23,h)*.46);
  vec2 p=uv*vec2(1.52,2.13)+vec2(2.7,10.27);
  float mass=cloudNoise(p);
  float bank=smoothstep(.48,.67,mass)*smoothstep(.004,.047,h);
  float warmth=pow(west,3.0)*(.60+.40*exp(-8.0*h));
  vec3 lit=mix(vec3(.43,.314,.379),vec3(1.49,.521,.243),warmth);
  vec3 shade=mix(vec3(.195,.185,.283),vec3(.49,.278,.304),warmth);
  float core=smoothstep(.54,.72,mass+.043*noise(p*6.0));
  sky=mix(sky,mix(lit,shade,core),bank*.91);
  float disk=1.0-smoothstep(.011,.014,length(ray-sunDirection));
  sky+=vec3(5.8,3.20,1.02)*disk*(1.0-.81*bank);
  return sky;
}
