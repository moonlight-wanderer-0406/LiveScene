import {
  BoxGeometry, BufferGeometry, CatmullRomCurve3, Color, CylinderGeometry, PlaneGeometry,
  DoubleSide, Float32BufferAttribute, Group, Matrix4, Mesh, MeshStandardMaterial,
  SphereGeometry, TorusGeometry, TubeGeometry, Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const up = new Vector3(0, 1, 0);
const vec = (x, y, z) => new Vector3(x, y, z);
const surface = (color, options = {}) => new MeshStandardMaterial({ color, roughness: 0.78, ...options });
const unitBox = new BoxGeometry();
const sphere = new SphereGeometry(1, 10, 7);

function seeded(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

// Collapse static parts by material so the planks and foliage can share draw calls.
function batch(group) {
  group.updateMatrixWorld(true);
  const inverse = new Matrix4().copy(group.matrixWorld).invert();
  const materials = new Map();
  group.traverse(part => {
    if (!part.isMesh) return;
    const list = materials.get(part.material) || [];
    const geometry = part.geometry.index ? part.geometry.toNonIndexed() : part.geometry.clone();
    if (!geometry.attributes.uv) geometry.setAttribute('uv', new Float32BufferAttribute(new Float32Array(geometry.attributes.position.count * 2), 2));
    geometry.applyMatrix4(new Matrix4().multiplyMatrices(inverse, part.matrixWorld));
    list.push(geometry);
    materials.set(part.material, list);
  });
  group.clear();
  for (const [material, parts] of materials) {
    const mesh = new Mesh(mergeGeometries(parts), material);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    parts.forEach(part => part.dispose());
  }
  return group;
}

function piece(parent, geometry, material, x, y, z) {
  const mesh = new Mesh(geometry, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function box(parent, material, x, y, z, width, height, depth) {
  const geometry=material.userData.timber?unitBox.clone():unitBox;
  if(material.userData.timber){
    const uv=geometry.attributes.uv;
    // Align fibres with the length of each beam on each box face.
    const turn=[height>depth,height>depth,depth>width,depth>width,height>width,height>width];
    for(let i=0;i<uv.count;i++){
      if(turn[Math.floor(i/4)]) uv.setXY(i,uv.getY(i),1-uv.getX(i));
    }
  }
  const mesh = piece(parent, geometry, material, x, y, z);
  mesh.scale.set(width, height, depth);
  return mesh;
}

function rod(parent, material, start, end, base, tip = base, sides = 8) {
  const delta = end.clone().sub(start);
  const mid = start.clone().lerp(end, 0.5);
  const mesh = piece(parent, new CylinderGeometry(tip, base, delta.length(), sides), material, mid.x, mid.y, mid.z);
  mesh.quaternion.setFromUnitVectors(up, delta.normalize());
}

function cord(parent, material, points, radius = 0.025) {
  const path = new CatmullRomCurve3(points);
  piece(parent, new TubeGeometry(path, Math.max(12, points.length * 3), radius, 5, false), material, 0, 0, 0);
}

function makeFoliage(blades) {
  const vertices = [], colors = [];
  const tint = new Color();
  for (const { x, y, z, length, width, angle, rise, color } of blades) {
    const dx = Math.cos(angle), dz = Math.sin(angle);
    const mid = [x + dx * length * 0.52, y + rise * 0.64, z + dz * length * 0.52];
    const left = [mid[0] - dz * width, mid[1], mid[2] + dx * width];
    const right = [mid[0] + dz * width, mid[1], mid[2] - dx * width];
    const ridge = [mid[0], mid[1] + width * 0.43, mid[2]];
    const root = [x, y, z], tip = [x + dx * length, y + rise, z + dz * length];
    for (const [a,b,c,k] of [[root,left,ridge,.84],[left,tip,ridge,1],[root,ridge,right,.76],[ridge,tip,right,.93]]) {
      vertices.push(...a,...b,...c);
      tint.set(color).multiplyScalar(k);
      for (let i=0; i<3; i++) colors.push(tint.r,tint.g,tint.b);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color', new Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  const leaves = new Mesh(geometry, surface(0xffffff,{ vertexColors:true, side:DoubleSide }));
  leaves.castShadow = leaves.receiveShadow = true;
  return leaves;
}

export function makeHouse(finishes,{mergeStatic=true}={}) {
  const house = new Group();
  const random = seeded(26);
  const {siding,wood,glass}=finishes;
  const timber=surface(0xebd8b9,wood), dark=surface(0xac9279,wood), ivory=surface(0xead9b8);
  const teal=surface(0x386e67), door=surface(0xffcb7b,wood), iron=surface(0x586160,{metalness:0.67,roughness:.47});
  for(const m of [timber,dark,door]) m.userData.timber=true;
  const soil=surface(0x503e2f), terracotta=surface(0xb56844), clay=surface(0xe4af78);
  const gold=surface(0xe4b761), coral=surface(0xd56c42);
  const rope=surface(0xb79c70), fabric=surface(0xe9ce9b,{side:DoubleSide});
  const redCloth=surface(0xb8583d,{side:DoubleSide}), leaves=[];
  const b=(m,x,y,z,w,h,d)=>box(house,m,x,y,z,w,h,d);
  for(const [name,mat] of Object.entries({timber,dark,ivory,teal,door,iron,glass,terracotta,clay,soil,gold,coral,rope,fabric,redCloth})) mat.name=name;
  siding.forEach((mat,i)=>{mat.name='Painted board '+(i+1);});
  const dust=surface(0xffffff,{map:finishes.dust,transparent:true,depthWrite:false,roughness:1});
  dust.name='Settled salt and dust';
  function dustOn(parent,x,y,z,width,depth){
    const layer=piece(parent,new PlaneGeometry(width,depth),dust,x,y,z);
    layer.rotation.x=-Math.PI/2;
  }

  // Four full-height posts and short knee braces leave the lower deck open.
  for (const x of [-2.12,2.12]) for (const z of [-1.33,1.33]) {
    b(timber,x,1.44,z,.20,2.12,.20);
    b(iron,x,.49,z,.235,.18,.235);
    b(dark,x,2.29,z,.24,.12,.24);
    rod(house,timber,vec(x,1.77,z),vec(x-Math.sign(x)*.72,2.44,z),.065,.083,4);
    rod(house,timber,vec(x,1.8,z),vec(x,2.44,z-Math.sign(z)*.57),.065,.079,4);
  }
  for (const z of [-1.4,1.4]) b(dark,0,2.39,z,4.92,.18,.17);
  for (const x of [-2.19,0,2.19]) b(timber,x,2.38,.03,.19,.19,3.33);
  for (let i=0; i<20; i++) b(i%3?timber:dark,-2.37+i*.251,2.54,.05,.242,.16,3.54);

  const floor=2.62, wallHeight=2.16, roof=4.84;
  // Wall openings are cut into the siding, with recessed panes and projecting sills.
  function wall(width,x,z,angle,openings) {
    const side=new Group();
    side.position.set(x,floor,z);
    side.name='Cladding and joinery '+angle.toFixed(2);
    side.rotation.y=angle;
    house.add(side);
    const boardCount=Math.round(width/.185), pitch=width/boardCount;
    for (let i=0;i<boardCount;i++){
      const px=(i+.5)*pitch-width/2;
      const hole=openings.find(v=>Math.abs(px-v.x)<v.w/2);
      const spans=hole?[[0,hole.y],[hole.y+hole.h,wallHeight]]:[[0,wallHeight]];
      for(const [low,high] of spans){
        if(high-low<.01) continue;
        box(side,siding[i%4],px,(low+high)/2,0,pitch-.006,high-low,.095);
      }
    }
    for(const o of openings){
      const {x:px,y,w,h}=o;
      const center=y+h/2, window=o.kind!=='door';
      box(side,dark,px,center,-.025,w+.14,h+.11,.05);
      box(side,window?glass:door,px,center,.022,w-.04,h-.04,.055);
      for(const sign of [-1,1]) box(side,ivory,px+sign*w/2,center,.097,.091,h+.13,.12);
      box(side,ivory,px,y+h,.101,w+.18,.10,.13);
      box(side,timber,px,y,.138,w+.22,.105,.24);
      if(window) dustOn(side,px,y+.054,.139,w+.215,.235);
      if(!window){
        for(let i=1;i<6;i++) box(side,timber,px-w*.48+i*w/6,center,.057,.011,h-.11,.012);
        box(side,glass,px,y+h*.73,.061,w*.66,.52,.025);
        box(side,ivory,px,y+h*.73,.09,.036,.53,.034);
        box(side,iron,px+w*.31,y+h*.43,.12,.072,.15,.074);
        continue;
      }
      box(side,ivory,px,center,.103,.047,h-.04,.065);
      box(side,ivory,px,center+.03,.108,w-.03,.051,.065);
      box(side,timber,px,y+h+.071,.137,w+.23,.044,.21);
      box(side,iron,px+.038,center+.043,.15,.103,.028,.032);
      if(o.shutter){
        for(const sign of [-1,1]){
          const sx=px+sign*(w*.5+.17);
          box(side,teal,sx,center,.093,.25,h+.03,.065);
          for(let i=0;i<7;i++) box(side,siding[2],sx,y+.09+i*h*.13,.145,.22,.042,.052);
        }
      }
    }
    for(const sign of [-1,1]) box(side,ivory,sign*(width/2-.037),wallHeight/2,.045,.088,wallHeight,.105);
    box(side,dark,0,.075,.08,width,.11,.09);
  }
  wall(4.22,0,1.00,0,[{x:-1.06,y:.03,w:.78,h:1.80,kind:'door'},{x:.85,y:.74,w:1.23,h:1.02,shutter:true}]);
  wall(4.22,0,-1.44,Math.PI,[{x:-.79,y:.72,w:1.09,h:.99},{x:1.11,y:1.06,w:.57,h:.61}]);
  wall(2.44,2.11,-.22,Math.PI/2,[{x:.02,y:.77,w:.93,h:.94,shutter:true}]);
  wall(2.44,-2.11,-.22,-Math.PI/2,[{x:.1,y:.84,w:.82,h:.85}]);
  b(dark,0,roof,-.22,4.69,.17,2.88);
  for(let i=0;i<18;i++) b(i%4?timber:dark,-2.2+i*.26,roof+.105,-.22,.251,.08,2.93);
  for(const z of [-1.70,1.26]) b(teal,0,roof+.14,z,4.74,.16,.10);
  for(const x of [-2.32,2.32]) b(teal,x,roof+.14,-.22,.1,.16,3.02);

  // Side ladder, sun awning and a low rope rail around the landing.
  for(const x of [-1.55,-.92]) rod(house,timber,vec(x,.40,1.85),vec(x,2.87,1.53),.049,.049);
  for(let i=0;i<8;i++) {
    const f=(i+.45)/8;
    rod(house,ivory,vec(-1.56,.40+2.47*f,1.85-.32*f),vec(-.91,.40+2.47*f,1.85-.32*f),.041);
  }
  for(const x of [-2.32,-1.68,-.69,1.00,2.32]) b(timber,x,2.91,1.72,.065,.58,.065);
  for(const [l,r] of [[-2.32,-1.68],[-.69,1],[1,2.32]]) {
    cord(house,rope,[vec(l,3.18,1.72),vec((l+r)/2,3.065,1.74),vec(r,3.18,1.72)],.018);
  }
  for(let i=0;i<9;i++){
    const m=i%2?fabric:redCloth, x=-1.69+i*.16;
    const cloth=new PlaneGeometry(.16,1,6,12);
    const pos=cloth.attributes.position;
    for(let j=0;j<pos.count;j++){
      const u=pos.getX(j),v=.5-pos.getY(j);
      const run=Math.min(1,v/.84);
      const hem=Math.max(0,(v-.84)/.16);
      const scallop=.058*Math.cos(u/.16*Math.PI);
      pos.setXYZ(j,u,4.58-run*.15-Math.sin(run*Math.PI)*.048-hem*(.10+scallop),
        1.005+run*.803+hem*.012+.014*Math.cos(u/.16*Math.PI)*run);
    }
    cloth.computeVertexNormals();
    piece(house,cloth,m,x,0,0);
  }
  for(const x of [-1.78,-.33]) rod(house,iron,vec(x,4.10,1.05),vec(x,4.37,1.78),.021);

  function pot(x,y,z,size,flower=false){
    const potMat=random()>.34?terracotta:clay;
    const top=size*.52, h=size*.82;
    piece(house,new CylinderGeometry(top,top*.70,h,12),potMat,x,y+h/2,z);
    piece(house,new CylinderGeometry(top*1.10,top*1.08,size*.14,12),potMat,x,y+h-.018,z);
    piece(house,new CylinderGeometry(top*.94,top*.94,.02,12),soil,x,y+h+.027,z);
    for(let i=0;i<19;i++){
      const angle=random()*Math.PI*2, length=size*(.35+random()*.55);
      leaves.push({x:x+Math.cos(angle)*top*.32,y:y+h+.028,z:z+Math.sin(angle)*top*.32,
        angle,length,width:length*(.10+random()*.10),rise:size*(.24+random()*.67),
        color:[0x4f8246,0x92ac59,0x64934b,0x346e5a][i%4]});
      if(!flower || i%4) continue;
      const bloom=vec(x+Math.cos(angle)*length,y+h+size*.66,z+Math.sin(angle)*length);
      rod(house,teal,vec(x,y+h,z),bloom,.009,.005,5);
      for(let petal=0;petal<5;petal++){
        const a=petal*2*Math.PI/5;
        const bud=piece(house,sphere,i%8?coral:ivory,bloom.x+Math.cos(a)*size*.071,bloom.y,bloom.z+Math.sin(a)*size*.071);
        bud.scale.set(size*.078,size*.053,size*.078);
      }
      piece(house,sphere,gold,bloom.x,bloom.y+.012,bloom.z).scale.setScalar(size*.044);
    }
  }
  for(const [x,z] of [[-1.95,-1.2],[-1.12,-1.22],[1.8,-1.17],[1.86,.70],[-1.96,.77]]) {
    pot(x,5.00,z,.37+random()*.15,true);
  }
  for(let i=0;i<4;i++) pot(.33+i*.33,3.25,1.23,.235,true);
  b(teal,.83,3.26,1.24,1.47,.19,.35);
  b(dark,.83,3.359,1.414,1.51,.042,.042);
  for(const x of [.25,.84,1.42]){
    b(iron,x,3.26,1.42,.033,.166,.018);
    b(gold,x,3.301,1.434,.017,.017,.012);
  }
  for(const [x,z,s] of [[2.10,1.40,.35],[-1.96,1.38,.32],[2.6,-.64,.53],[-2.73,.66,.42]]) {
    pot(x,Math.abs(x)>2.5?.40:2.62,z,s);
  }
  b(timber,1.25,.90,-1.18,1.78,.10,.47);
  dustOn(house,1.25,.952,-1.18,1.77,.46);
  for(const x of [.57,1.90]) b(dark,x,.66,-1.18,.13,.50,.35);
  for(let i=0;i<3;i++) pot(.65+i*.53,.96,-1.18,.36);
  // Rain barrel, copper hoops and a ring buoy on the sunny side.
  piece(house,new CylinderGeometry(.31,.29,.84,16),teal,-1.75,.83,-1.00);
  for(const y of [.56,1.08]) piece(house,new CylinderGeometry(.318,.318,.047,16),iron,-1.75,y,-1.0);
  const ringCenter=vec(2.21,1.55,1.28);
  for(let i=0;i<8;i++){
    const segment=piece(house,new TorusGeometry(.29,.079,9,8,Math.PI/4),i%2?ivory:coral,ringCenter.x,ringCenter.y,ringCenter.z);
    segment.rotation.set(0,Math.PI/2,i*Math.PI/4,'YXZ');
  }
  for(const x of [-2.18,-.86,.55,2.18]) b(timber,x,5.32,-1.51,.06,.68,.06);
  cord(house,rope,[vec(-2.18,5.60,-1.51),vec(-1.53,5.51,-1.51),vec(-.86,5.60,-1.51),vec(-.14,5.5,-1.51),vec(.55,5.6,-1.51),vec(1.35,5.5,-1.51),vec(2.18,5.6,-1.51)],.021);
  b(timber,-.78,5.07,-.22,1.13,.18,.88);
  b(soil,-.78,5.17,-.22,1.02,.045,.78);
  // A bed of trailing plants folds over the starboard roof edge.
  b(terracotta,2.04,5.12,-.26,.43,.27,1.12);
  for(let i=0;i<18;i++){
    const z=-.76+random()*1.05, drop=.25+random()*.81;
    const stem=[];
    for(let j=0;j<8;j++){
      const f=j/7;
      const x=2.06+.40*Math.sin(Math.min(f*2.9,1.55))+.055*Math.sin(f*6+i);
      const y=5.30+.10*Math.sin(f*3.0)-f*f*drop;
      const vz=z+.075*Math.sin(f*6+i);
      stem.push(vec(x,y,vz));
      for(const sign of [-1,1]) leaves.push({x,y,z:vz,length:.11+random()*.08,width:.047,
        angle:sign*(1.0+random()),rise:.025-f*.085,color:[0x648748,0x8eaa51,0x4e8056][j%3]});
    }
    cord(house,teal,stem,.009);
  }
  // Slatted storage boxes on the sheltered lower deck.
  for(let layer=0;layer<2;layer++){
    const y=.42+layer*.37,x=-2.22+layer*.09,z=-.26;
    b(dark,x,y+.04,z,.74,.08,.62);
    for(const dz of [-.30,.30]) for(let row=0;row<3;row++) b(timber,x,y+.09+row*.10,z+dz,.75,.082,.036);
    for(const dx of [-.34,.34]) for(const dz of [-.26,.26]) b(dark,x+dx,y+.18,z+dz,.053,.35,.05);
  }
  b(timber,1.55,5.84,.91,.055,1.72,.055);
  cord(house,rope,[vec(-1.10,6.69,-.44),vec(.26,6.25,.24),vec(1.55,6.68,.91)],.017);
  for(let i=0;i<5;i++){
    const f=(i+.65)/5.5, x=-1.10+2.65*f,z=-.44+1.35*f,y=6.69-1.68*f*(1-f);
    const geom=new BufferGeometry();
    geom.setAttribute('position',new Float32BufferAttribute([x-.10,y,z-.045,x+.10,y,z+.045,x+.027,y-.22,z+.105],3));
    geom.computeVertexNormals();
    piece(house,geom,i%2?fabric:redCloth,0,0,0);
  }
  function paintedFace(map,x,y,z,width,height,turn=0) {
    const material=surface(0xffffff,{map,roughness:.91,alphaTest:.44});
    const marking=piece(house,new PlaneGeometry(width,height),material,x,y,z);
    marking.rotation.y=turn;
  }
  b(dark,.08,4.89,1.326,2.54,.48,.10);
  paintedFace(finishes.sign,.08,4.89,1.380,2.55,.493);
  paintedFace(finishes.fish,2.162,3.051,-.20,1.99,.50,Math.PI/2);
  paintedFace(finishes.labels,-1.79,3.74,1.052,.26,.338);
  paintedFace(finishes.labels,-1.03,3.34,1.075,.20,.26);
  if(mergeStatic) batch(house);
  // Keep the Blender fittings as a separate group for native editing.
  finishes.kit.name='Harbor fittings';
  finishes.kit.traverse(part=>{if(part.isMesh) part.castShadow=part.receiveShadow=true;});
  house.add(finishes.kit);
  house.add(makeFoliage(leaves));

  const tree=new Group(), bark=surface(0x796044), twigs=surface(0x85704c);
  tree.name='Rooftop tree';
  tree.position.set(-.78,5.18,-.22);
  const crown=[];
  function limb(a,b,r1,r2){
    rod(tree,bark,a,b,r1,r2,9);
    piece(tree,sphere,bark,b.x,b.y,b.z).scale.setScalar(r2);
  }
  const fork=vec(-.04,.90,.02);
  limb(vec(0,0,0),vec(.10,.48,.005),.14,.11);
  limb(vec(.10,.48,.005),fork,.11,.088);
  limb(fork,vec(-.06,1.13,.025),.087,.052);
  for(let i=0;i<10;i++){
    const angle=i*2.39996, radius=.57+random()*.60;
    const elbow=vec(Math.cos(angle)*radius*.48,.99+random()*.62,Math.sin(angle)*radius*.42);
    const tip=vec(Math.cos(angle)*radius,1.40+random()*.65,Math.sin(angle)*radius*.82);
    const origin=fork.clone().add(vec(-.015,((i%4)-1)*.09,.005));
    limb(origin,elbow,.071,.047);limb(elbow,tip,.049,.026);
    for(let j=0;j<8;j++){
      const yaw=angle+(random()-.5)*3.8;
      const end=tip.clone().add(vec(Math.cos(yaw)*(.18+random()*.42),.05+random()*.44,Math.sin(yaw)*(.17+random()*.37)));
      rod(tree,twigs,tip,end,.023,.006,5);
      for(let k=0;k<40;k++){
        const t=random()*Math.PI*2,r=Math.sqrt(random());
        crown.push({x:end.x+Math.cos(t)*r*.33,y:end.y+random()*.19-r*.16,z:end.z+Math.sin(t)*r*.29,
          length:.115+random()*.13,width:.035+random()*.035,angle:random()*Math.PI*2,rise:(random()-.37)*.12,
          color:[0x477641,0x639043,0x82a447,0x789748,0x375d39,0xa9b953,0xa0ad51][k%7]});
      }
    }
  }
  batch(tree);
  tree.add(makeFoliage(crown));
  house.add(tree);
  return {house,tree};
}
