import {
  ACESFilmicToneMapping, BackSide, DirectionalLight, HemisphereLight, MathUtils, Mesh,
  Matrix4, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, PointLight, Scene, ShaderMaterial, SphereGeometry,
  Spherical, Vector3, Vector4, WebGLRenderer, WebGLRenderTarget,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { makePlatform } from './platform.js';
import { makeHouse } from './house.js';
import { loadFinishes } from './finishes.js';
import { attachSurf } from './surf.js';
import atmosphere from './atmosphere.glsl';
import skyVertex from './sky.vert.glsl';
import skyFragment from './sky.frag.glsl';
import oceanVertex from './ocean.vert.glsl';
import oceanFragment from './ocean.frag.glsl';

// The GPU surface and the four flotation samples use the same wave field.
const waveDefinitions = [
  [10.6, 0.48, 0.39, 1.8],
  [6.7, 1.59, 0.24, 0.4],
  [3.8, -.41, 0.16, 2.6],
  [2.15, 2.07, 0.11, 1.7],
  [1.26, .92, 0.065, 4.9],
  [.78, -.76, .035, 2.1],
];
const waves = waveDefinitions.map(([length, heading, weight]) => {
  const k = 2 * Math.PI / length;
  return new Vector4(k * Math.cos(heading), k * Math.sin(heading), Math.sqrt(9.81 * k) * 0.72, weight);
});
const phases = waveDefinitions.map(wave => wave[3]);
const home = new Vector3(8.1, 5.3, 13.1);
const focus = new Vector3(0, 3.45, 0);
const filming = document.documentElement.hasAttribute('data-film') || new URLSearchParams(location.search).has('film');

const canvas = document.querySelector('#sea');
const ui = document.querySelector('#controls');
const slider = document.querySelector('#wave-height');
const readout = document.querySelector('#height-value');
const status = document.querySelector('#status');

function heightAt(x, z, time, height) {
  let level = 0;
  for (let i = 0; i < waves.length; i++) {
    const wave = waves[i];
    const bend=.54*Math.sin(.102*x-.145*z+phases[i])+.32*Math.sin(.21*x+.083*z+2.1*phases[i]);
    const phase = wave.x * x + wave.y * z - wave.z * time + phases[i]+bend;
    level += (Math.sin(phase)-.10*Math.cos(2*phase)) * wave.w;
  }
  return level * height * 0.5;
}

function createOcean() {
  const size = 445;
  const grid = new PlaneGeometry(2, 2, 164, 164);
  const vertex = grid.attributes.position;
  for (let i = 0; i < vertex.count; i++) {
    const x = vertex.getX(i);
    const z = vertex.getY(i);
    vertex.setXYZ(i, Math.sign(x) * Math.pow(Math.abs(x), 2.56) * size, 0,
      -Math.sign(z) * Math.pow(Math.abs(z), 2.56) * size);
  }
  const water = new ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uWaveHeight: { value: slider.valueAsNumber },
      uTide: { value: 0 },
      uWind: { value: 6 },
      uReflection: { value: null },
      uMirrorMatrix: { value: new Matrix4() },
      uWaves: { value: waves },
      uPhases: { value: phases },
    },
    defines: { WAVE_COUNT: waves.length },
    vertexShader: oceanVertex,
    fragmentShader: atmosphere + '\n' + oceanFragment,
  });
  const mesh = new Mesh(grid, water);
  mesh.frustumCulled = false;
  return mesh;
}

function createSky() {
  const material = new ShaderMaterial({
    vertexShader: skyVertex,
    fragmentShader: atmosphere + '\n' + skyFragment,
    side: BackSide,
    depthWrite: false,
    depthTest: false,
  });
  const mesh = new Mesh(new SphereGeometry(48, 32, 16), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return mesh;
}

async function start() {
  const finishes=await loadFinishes();
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const camera = new PerspectiveCamera(40, 1, 0.15, 990);
  camera.position.copy(home);
  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(focus);
  controls.enableDamping = true;
  controls.dampingFactor = 0.093;
  controls.enablePan = false;
  controls.minPolarAngle = 0.33;
  controls.maxPolarAngle = Math.PI * 0.5 - 0.046;
  controls.rotateSpeed = 0.55;
  controls.zoomSpeed = 0.72;

  const scene = new Scene();
  const key = new DirectionalLight(0xffbf82, 2.45);
  key.position.set(-3.35,4.92,-19.62);
  key.target.position.y = 3;
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -6, right: 6, bottom: -6, top: 6, near: 0.5, far: 29 });
  key.shadow.normalBias = 0.025;
  key.shadow.bias = -0.00022;
  const fill = new HemisphereLight(0xffdae0, 0x708999, 1.20);
  const sky = createSky();
  const lightDome=new Scene();
  lightDome.add(sky);
  const prefilter=new PMREMGenerator(renderer);
  scene.environment=prefilter.fromScene(lightDome,.045,.1,110).texture;
  scene.environmentIntensity=.69;
  prefilter.dispose();
  const ocean = createOcean();
  const platform = makePlatform(finishes);
  const { house, tree } = makeHouse(finishes);
  platform.add(house);
  for(const [x,y,z,power] of [[-.35,3.92,1.49,1.15],[2.12,1.98,1.87,1.6]]){
    const light=new PointLight(0xffb363,power,3.3,2);
    light.position.set(x,y,z);
    platform.add(light);
  }
  scene.add(sky, ocean, platform, key, key.target, fill);
  const mirrorTarget = new WebGLRenderTarget(620,360);
  const mirrorCamera = new PerspectiveCamera();
  const mirrorAim = new Vector3();
  ocean.material.uniforms.uReflection.value = mirrorTarget.texture;
  const viewSelector = document.querySelector('#camera-view');
  const wind = document.querySelector('#wind');
  const tide = document.querySelector('#tide');
  const updateSurf = attachSurf(document.querySelector('#surf-sound'));

  const up = new Vector3(0, 1, 0);
  const buoyNormal = new Vector3();
  const cameraOffset = new Vector3();
  const orbit = new Spherical();
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let homeScale = 1;
  let targetHeight = slider.valueAsNumber;
  let height = targetHeight;
  let time = 0;
  let level = 0;
  let previousFrame;

  function syncHeight() {
    targetHeight = slider.valueAsNumber;
    readout.value = targetHeight.toFixed(2) + ' m';
    slider.setAttribute('aria-valuetext', targetHeight.toFixed(2) + ' 米');
  }

  function resetCamera() {
    controls.enableDamping = false;
    controls.update();
    camera.position.copy(home).sub(focus).multiplyScalar(homeScale).add(focus);
    controls.target.copy(focus);
    controls.update();
    controls.enableDamping = true;
    viewSelector.value = 'home';
  }

  const viewpoints = {
    facade: [new Vector3(3.45,3.96,5.12), new Vector3(.12,3.78,.32)],
    roof: [new Vector3(4.7,9.2,7.4), new Vector3(-.15,5.15,-.12)],
    deck: [new Vector3(4.9,1.78,5.6), new Vector3(.12,1.64,.08)],
    rear: [new Vector3(-7,5.3,-10.5), new Vector3(0,3.4,0)],
  };
  function selectView() {
    if (viewSelector.value === 'home') return resetCamera();
    const [position,target] = viewpoints[viewSelector.value];
    controls.enableDamping = false;
    controls.update();
    controls.target.copy(target);
    camera.position.copy(position).sub(target).multiplyScalar(homeScale).add(target);
    controls.update();
    controls.enableDamping = true;
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    const aspect = width / height;
    const nextScale = 1 + Math.max(0, 1 - aspect) * 0.85;
    camera.position.sub(controls.target).multiplyScalar(nextScale / homeScale).add(controls.target);
    homeScale = nextScale;
    controls.minDistance = 3.55 * homeScale;
    controls.maxDistance = 35 * homeScale;
    camera.aspect = aspect;
    camera.fov = 40 + Math.max(0, 1 - aspect) * 23;
    camera.updateProjectionMatrix();
    const pixelBudget = Math.sqrt(2350000 / (width * height));
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65, pixelBudget));
    renderer.setSize(width, height, false);
    const reflectedWidth = Math.min(750, Math.round(width*.7));
    mirrorTarget.setSize(reflectedWidth, Math.min(880,Math.round(reflectedWidth/aspect)));
    controls.update();
  }

  function moveWithKeys(event) {
    const step = {
      ArrowLeft: [-0.10, 0, 1], ArrowRight: [0.10, 0, 1],
      ArrowUp: [0, -0.08, 1], ArrowDown: [0, 0.08, 1],
      '+': [0, 0, 0.9], '=': [0, 0, 0.9], '-': [0, 0, 1.11],
    }[event.key];
    if (!step || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    viewSelector.value = 'free';
    orbit.setFromVector3(cameraOffset.copy(camera.position).sub(controls.target));
    orbit.theta += step[0];
    orbit.phi = MathUtils.clamp(orbit.phi + step[1], controls.minPolarAngle, controls.maxPolarAngle);
    orbit.radius = MathUtils.clamp(orbit.radius * step[2], controls.minDistance, controls.maxDistance);
    camera.position.setFromSpherical(orbit).add(controls.target);
    controls.update();
  }

  function renderScene() {
    ocean.material.uniforms.uTime.value = time;
    ocean.material.uniforms.uWaveHeight.value = height;
    ocean.material.uniforms.uTide.value = level;
    ocean.material.uniforms.uWind.value = wind.valueAsNumber;

    const leftBack = heightAt(-2.55, -1.48, time, height);
    const rightBack = heightAt(2.55, -1.48, time, height);
    const leftFront = heightAt(-2.55, 1.48, time, height);
    const rightFront = heightAt(2.55, 1.48, time, height);
    platform.position.y = level + 0.14 + (leftBack + rightBack + leftFront + rightFront) * 0.25;
    buoyNormal.set((leftBack + leftFront - rightBack - rightFront) / 10.2, 1,
      (leftBack + rightBack - leftFront - rightFront) / 5.92).normalize();
    platform.quaternion.setFromUnitVectors(up, buoyNormal);
    tree.rotation.z = wind.valueAsNumber*.0021*(Math.sin(time*1.37)+.34*Math.sin(time*2.93));
    tree.rotation.x = wind.valueAsNumber*.0009*Math.cos(time*1.67);
    camera.updateMatrixWorld();
    mirrorCamera.copy(camera,false);
    mirrorCamera.position.y = 2*level-camera.position.y;
    camera.getWorldDirection(mirrorAim);
    mirrorAim.y *= -1;
    mirrorAim.add(mirrorCamera.position);
    mirrorCamera.up.setFromMatrixColumn(camera.matrixWorld,1);
    mirrorCamera.up.y *= -1;
    mirrorCamera.lookAt(mirrorAim);
    mirrorCamera.updateMatrixWorld();
    ocean.material.uniforms.uMirrorMatrix.value.multiplyMatrices(mirrorCamera.projectionMatrix, mirrorCamera.matrixWorldInverse);
    ocean.visible = sky.visible = false;
    renderer.shadowMap.needsUpdate = true;
    renderer.setClearColor(0x000000,0);
    renderer.setRenderTarget(mirrorTarget);
    renderer.render(scene, mirrorCamera);
    renderer.setRenderTarget(null);
    ocean.visible = sky.visible = true;
    sky.position.copy(camera.position);
    renderer.render(scene, camera);
  }

  function draw(frame) {
    const delta = previousFrame === undefined ? 0 : Math.min((frame - previousFrame) / 1000, 0.075);
    previousFrame = frame;
    time += delta * (reducedMotion.matches ? .30 : 1) * (.65 + wind.valueAsNumber*.058);
    height = MathUtils.damp(height,targetHeight,4,delta);
    level = MathUtils.damp(level,tide.valueAsNumber,3,delta);
    controls.update();
    updateSurf(time,height,wind.valueAsNumber);
    renderScene();
  }

  function placeFilmCamera(t) {
    if(t<5.2){
      const angle=.45+.16*t/5.2,radius=16.4-.41*t;
      camera.position.set(Math.sin(angle)*radius,4.0+.12*t,Math.cos(angle)*radius);
      camera.lookAt(0,3.56,0);
      return;
    }
    if(t<10.2){
      const f=(t-5.2)/5,angle=.23+.81*f;
      camera.position.set(6.3*Math.sin(angle),3.86+.34*f,5.91*Math.cos(angle)+.33);
      camera.lookAt(.09+.62*f,3.84-.12*f,.20);
      return;
    }
    const f=(t-10.2)/4.8,angle=.90-.40*f,radius=12.8+2.6*f;
    camera.position.set(Math.sin(angle)*radius,7.6-2.0*f,Math.cos(angle)*radius);
    camera.lookAt(0,3.51,0);
  }

  function filmFrame(seconds) {
    time=seconds+1.8;
    height=.69;
    placeFilmCamera(MathUtils.clamp(seconds,0,15));
    renderScene();
  }

  slider.addEventListener('input', syncHeight);
  wind.addEventListener('input',()=>{document.querySelector('#wind-value').value=wind.value+' m/s';});
  tide.addEventListener('input',()=>{document.querySelector('#tide-value').value=tide.valueAsNumber.toFixed(2)+' m';});
  viewSelector.addEventListener('change',selectView);
  controls.addEventListener('start',()=>{viewSelector.value='free';});
  document.querySelector('#reset-camera').addEventListener('click', resetCamera);
  canvas.addEventListener('keydown', moveWithKeys);
  canvas.addEventListener('webglcontextlost', () => {
    status.textContent = '3D 渲染已暂停，正在等待浏览器恢复。';
    status.hidden = false;
  });
  canvas.addEventListener('webglcontextrestored', () => { status.hidden = true; });
  window.addEventListener('resize', resize);
  syncHeight();
  resize();
  resetCamera();
  status.hidden=true;
  document.documentElement.dataset.ready='true';
  if (filming) {
    window.addEventListener('hf-seek', event => filmFrame(event.detail.time));
    filmFrame(0);
    return;
  }
  renderer.setAnimationLoop(draw);
  ui.hidden = false;
  document.querySelector('#views').hidden = false;
}

start().catch(error=>{
  console.error(error);
  canvas.hidden = true;
  document.querySelector('#camera-help').hidden = true;
  status.textContent = '此浏览器暂时无法运行 3D 场景。可在支持 WebGL 2 的浏览器中重新打开。';
  status.hidden = false;
});
