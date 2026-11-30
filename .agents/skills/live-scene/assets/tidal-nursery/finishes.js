import { CanvasTexture, MeshStandardMaterial, SRGBColorSpace, TextureLoader, Vector2 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import fittingsBytes from './assets/fittings.glb';
import panelColor from './assets/siding-color.jpg';
import panelNormal from './assets/siding-normal.png';
import panelOrm from './assets/siding-orm.png';
import deckColor from './assets/timber-color.jpg';
import deckNormal from './assets/timber-normal.png';
import deckOrm from './assets/timber-orm.png';
import signUrl from './assets/nursery-sign.png';
import fishUrl from './assets/shoal-paint.png';
import labelsUrl from './assets/harbor-labels.png';
import dustUrl from './assets/shelf-dust.png';

const loader = new TextureLoader();

async function texture(url, color = false) {
  const t = await loader.loadAsync(url);
  if (color) t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

async function woodSet(color, normal, orm) {
  const [map, normalMap, roughnessMap] = await Promise.all([texture(color,true),texture(normal),texture(orm)]);
  return {map, normalMap, roughnessMap, roughness:1, normalScale:new Vector2(.72,.72)};
}

function paneTexture() {
  const c=document.createElement('canvas');
  c.width=256;
  c.height=256;
  const ctx=c.getContext('2d');
  const g=ctx.createRadialGradient(151,171,3,136,135,177);
  g.addColorStop(0,'#efbd86');
  g.addColorStop(.56,'#bc8b61');
  g.addColorStop(1,'#6d5b52');
  ctx.fillStyle=g;
  ctx.fillRect(0,0,256,256);
  // Draw backlit linen folds and the uneven lower edge of each curtain.
  for(let i=0;i<256;i++){
    const x=i;
    const edge=Math.cos(x/256*Math.PI*2);
    const drop=18+Math.max(0,edge)*126+Math.sin(i*.29)*2;
    ctx.fillStyle='rgba(92,66,49,'+(.16+.12*(1+Math.cos(i*.29)))+')';
    ctx.fillRect(x,0,1,drop);
  }
  const t=new CanvasTexture(c);
  t.colorSpace=SRGBColorSpace;
  return t;
}

export async function loadFinishes() {
  const [panel,wood,sign,fish,labels,dust,kit] = await Promise.all([
    woodSet(panelColor,panelNormal,panelOrm),woodSet(deckColor,deckNormal,deckOrm),
    texture(signUrl,true),texture(fishUrl,true),texture(labelsUrl,true),texture(dustUrl,true),
    new GLTFLoader().parseAsync(fittingsBytes.buffer,''),
  ]);
  const siding = Array.from({length:4},(_,i)=>{
    const options = {...panel};
    for(const key of ['map','normalMap','roughnessMap']){
      const t=panel[key].clone();
      t.repeat.x=.245;
      t.offset.x=i*.25+.0025;
      options[key]=t;
    }
    return new MeshStandardMaterial({color:[0xf5f2e9,0xe9efeb,0xfdf7eb,0xdce8da][i],...options});
  });
  const pane=paneTexture();
  const glass=new MeshStandardMaterial({color:0xc7ad91, map:pane,emissive:0xffcf9c,
    emissiveMap:pane,emissiveIntensity:.39,roughness:.36,metalness:0});
  return {siding,wood,glass,sign,fish,labels,dust,kit:kit.scene};
}
