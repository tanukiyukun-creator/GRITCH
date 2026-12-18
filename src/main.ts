import * as THREE from 'three';

const root=document.getElementById('game')!;
const fade=document.getElementById('fade')!;
const hint=document.getElementById('hint')!;

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x171717);
scene.fog=new THREE.FogExp2(0x171717,0.035);

const camera=new THREE.PerspectiveCamera(72,innerWidth/innerHeight,0.05,100);
camera.position.set(0,1.55,4.1);
camera.rotation.order='YXZ';

const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
root.appendChild(renderer.domElement);

const ambient=new THREE.HemisphereLight(0xaaa99d,0x252525,1.2);
scene.add(ambient);
const sun=new THREE.DirectionalLight(0xffe8c5,1.8);
sun.position.set(-3,5,4); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024);
scene.add(sun);

const mat=(color:number,rough=0.9)=>new THREE.MeshStandardMaterial({color,roughness:rough});
const floorMat=mat(0x554c42), wallMat=mat(0x777268), darkMat=mat(0x242322), woodMat=mat(0x60483a);
function box(x:number,y:number,z:number,sx:number,sy:number,sz:number,m:THREE.Material){
  const o=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),m); o.position.set(x,y,z); o.castShadow=true;o.receiveShadow=true;scene.add(o);return o;
}

// Child's room: intentionally slightly dated/low-poly.
box(0,-0.08,0,7,0.16,7,floorMat);
box(0,3.1,-3.45,7,6.2,0.16,wallMat);
box(-3.45,3.1,0,0.16,6.2,7,wallMat);
box(3.45,3.1,0,0.16,6.2,7,wallMat);
box(0,3.1,3.45,7,6.2,0.16,wallMat);
box(0,6.2,0,7,0.16,7,darkMat);

// Bed
box(-1.5,0.45,-0.9,2.2,0.25,3.0,woodMat);
box(-1.5,0.72,-1.9,2.2,0.35,0.25,darkMat);
box(-1.5,0.68,-0.8,2.0,0.18,2.0,mat(0x777b7c));

// Desk + chair
box(1.5,0.9,-2.35,2.2,0.12,0.8,woodMat);
box(1.5,0.45,-2.35,0.12,0.9,0.12,woodMat);
box(0.55,0.45,-2.35,0.12,0.9,0.12,woodMat);
box(2.45,0.45,-2.35,0.12,0.9,0.12,woodMat);
box(1.5,0.42,-1.45,0.8,0.08,0.8,darkMat);
box(1.5,0.78,-1.8,0.8,0.65,0.08,darkMat);

// School backpack
const bag=box(2.55,0.45,-0.7,0.62,0.9,0.28,mat(0x33363a));
box(2.55,0.94,-0.7,0.12,0.15,0.05,mat(0x44484b));

// Window
box(-2.2,2.6,3.34,2.4,2.0,0.08,mat(0x20282b));
box(-2.2,2.6,3.29,2.05,1.65,0.04,mat(0x8b9999,0.25));
box(-2.2,2.6,3.23,0.06,1.7,0.1,woodMat);
box(-2.2,2.6,3.23,2.1,0.06,0.1,woodMat);

// Clock
const clock=new THREE.Mesh(new THREE.CircleGeometry(0.48,24),mat(0xd5d0c6));
clock.position.set(2.65,2.35,-3.32);clock.rotation.y=Math.PI;scene.add(clock);
const hand=box(2.65,2.62,-3.39,0.04,0.48,0.03,darkMat);hand.rotation.z=0.35;

// Family photo
box(-0.25,1.55,-3.34,0.9,0.7,0.05,mat(0x3a302b));
box(-0.25,1.55,-3.30,0.78,0.58,0.03,mat(0x9b8e7d));

// Door
const door=box(2.9,1.5,2.95,0.9,3.0,0.12,woodMat);
const knob=new THREE.Mesh(new THREE.SphereGeometry(0.07,12,8),mat(0xb5a17d));knob.position.set(2.55,1.45,2.82);scene.add(knob);

// Small objects
box(0.9,1.0,-2.8,0.5,0.05,0.35,mat(0xb5b1a4));
box(0.9,1.18,-2.8,0.3,0.25,0.05,mat(0x343638));

const keys={w:false,a:false,s:false,d:false};
let yaw=0,pitch=0,started=false,doorEvent=false,knockTimer=0;
const velocity=new THREE.Vector3();

function fadeToRoom(){
  fade.classList.add('on');
  setTimeout(()=>{fade.classList.remove('on');started=true;hint.textContent='';},1900);
}
fadeToRoom();

addEventListener('keydown',e=>{
  if(e.key in keys)(keys as any)[e.key]=true;
  if(e.key==='e' && doorEvent){ hint.textContent=''; }
});
addEventListener('keyup',e=>{if(e.key in keys)(keys as any)[e.key]=false;});

let touchStart:{x:number,y:number}|null=null;
addEventListener('pointerdown',e=>{touchStart={x:e.clientX,y:e.clientY};});
addEventListener('pointermove',e=>{
  if(!touchStart||!started)return;
  const dx=e.clientX-touchStart.x,dy=e.clientY-touchStart.y;
  yaw-=dx*0.003; pitch-=dy*0.002;
  pitch=Math.max(-1.2,Math.min(1.2,pitch));
  touchStart={x:e.clientX,y:e.clientY};
});
addEventListener('pointerup',()=>touchStart=null);

function triggerKnock(){
  if(doorEvent)return;
  doorEvent=true; knockTimer=0;
  hint.textContent='ドンッ！！';
  setTimeout(()=>hint.textContent='ドンドンドンドン！！',520);
  setTimeout(()=>hint.textContent='……起きてる？',1250);
}

const clock3=new THREE.Clock();
function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock3.getDelta(),0.05);
  if(started){
    const dir=new THREE.Vector3((keys.d?1:0)-(keys.a?1:0),0,(keys.s?1:0)-(keys.w?1:0));
    if(dir.lengthSq()>0){dir.normalize();dir.applyAxisAngle(new THREE.Vector3(0,1,0),yaw);velocity.lerp(dir.multiplyScalar(2.0),1-Math.pow(0.001,dt));}
    else velocity.multiplyScalar(Math.pow(0.001,dt));
    camera.position.addScaledVector(velocity,dt);
    camera.position.x=THREE.MathUtils.clamp(camera.position.x,-3.0,3.0);
    camera.position.z=THREE.MathUtils.clamp(camera.position.z,-2.9,2.9);
    camera.position.y=1.55;
    camera.rotation.set(pitch,yaw,0,'YXZ');
    if(!doorEvent && camera.position.distanceTo(new THREE.Vector3(2.9,1.55,2.8))<1.45) triggerKnock();
    if(doorEvent){
      knockTimer+=dt;
      if(knockTimer<0.3){camera.rotation.z=Math.sin(knockTimer*80)*0.012;}
      else camera.rotation.z=0;
    }
  }
  renderer.render(scene,camera);
}
animate();

addEventListener('resize',()=>{
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);
});
