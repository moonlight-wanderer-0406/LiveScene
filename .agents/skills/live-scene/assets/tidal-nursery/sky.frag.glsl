varying vec3 vRay;

void main() {
  gl_FragColor = vec4(skyColor(normalize(vRay)), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
