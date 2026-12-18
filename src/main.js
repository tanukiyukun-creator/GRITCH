import * as THREE from 'three';
import './style.css';

const $=s=>document.querySelector(s);
const game=$('#game'),fade=$('#fade'),titleUI=$('#title-ui'),hint=$('#hint'),message=$('#message');
const touch='ontouchstart' in window||navigator.maxTouchPoints>0;
if(touch)document.body.classList.add('touch-enabled');

const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=.9;
game.appendChild(renderer.domElement);

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x0b0c0b);
scene.fog=new THREE.FogExp2(0x11130f,.045);

const camera=new THREE.PerspectiveCamera(72,innerWidth/innerHeight,.05,100);
const player=new THREE.Object3D();
scene.add(player); player.add(camera);
camera.position.set(0,1.55,0);

scene.add(new THREE.HemisphereLight(0x8e968b,0x1b1b18,.72));
const sun=new THREE.DirectionalLight(0xd8d0b7,1.15);
sun.position.set(-3,7,2);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);

const M=(c,r=.82)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
const box=(n,p,s,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(...s),m);o.name=n;o.position.set(...p);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o};
const plane=(p,s,m)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(...s),m);o.position.set(...p);o.rotation.x=-Math.PI/2;o.receiveShadow=true;scene.add(o);return o};

const floor=M(0x514f48),wall=M(0xaaa79c),trim=M(0x6d6a61),wood=M(0x3d3028),dark=M(0x252521),paper=M(0xd6d0bd);
plane([0,0,0],[8,7],floor);
box('back',[0,2.2,-3.5],[8,4.4,.18],wall);
box('left',[-4,2.2,0],[.18,4.4,7],wall);
box('right',[4,2.2,0],[.18,4.4,7],wall);
box('frontL',[-3,2.2,3.5],[2,4.4,.18],wall);
box('frontR',[3,2.2,3.5],[2,4.4,.18],wall);
box('ceiling',[0,4.45,0],[8,.15,7],wall);

box('windowFrame',[1.1,2.35,-3.36],[3.2,2.3,.12],trim);
box('window',[1.1,2.35,-3.42],[2.85,1.95,.04],M(0x66706a,.3));
box('windowBar',[1.1,2.35,-3.49],[.07,2.05,.06],trim);
box('outside',[2.9,1.8,-5.1],[2.5,3.3,.4],M(0x363d3a));

plane([0,.015,.55],[4.2,2.7],M(0x44443e));
box('bed',[2.55,.62,-1.7],[2.2,1.15,3.1],wood);
box('mattress',[2.55,1.25,-1.7],[2.05,.35,2.95],M(0xbbb8ae));
box('pillow',[2.55,1.48,-2.65],[1.7,.25,.62],M(0xd2cfc5));
box('desk',[-2.25,1.05,-1.45],[1.7,.18,.85],wood);
box('book',[-2.25,1.18,-1.45],[.8,.08,.55],paper);
box('backpack',[-2.65,.55,-.15],[.85,1.05,.35],M(0x34383a));
box('toy',[1,.42,-.2],[.48,.48,.48],M(0x726b5d));
box('closet',[-3.15,2,-2.75],[1.15,3.7,.65],wood);
box('clock',[-3.89,2.85,-1],[.05,.75,.75],paper);
box('photo',[3.88,2.35,-.95],[.05,.95,1.2],wood);
box('door',[0,2,-3.39],[1.2,4,.12],wood);

const knob=new THREE.Mesh(new THREE.SphereGeometry(.09,12,8),M(0xb4a88b));
knob.position.set(.42,1.85,-3.5);scene.add(knob);
const lamp=new THREE.PointLight(0xd8cfb5,1,8);lamp.position.set(0,4,0);scene.add(lamp);

let control=false,started=false,knocked=false,yaw=0,pitch=0,explore=0;
const keys={};
addEventListener('keydown',e=>keys[e.code]=true);
addEventListener('keyup',e=>keys[e.code]=false);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

async function fadeBlack(){fade.style.opacity='1';await sleep(1900)}
async function fadeIn(){requestAnimationFrame(()=>fade.style.opacity='0');await sleep(1900)}
function H(t){hint.textContent=t;hint.style.opacity=t?'1':'0'}
function say(t,ms=1800){message.textContent=t;message.style.opacity='1';setTimeout(()=>message.style.opacity='0',ms)}

async function start(){
 if(started)return;
 started=true;titleUI.classList.add('hidden');
 await fadeBlack();
 player.position.set(0,0,1.8);yaw=0;pitch=0;
 camera.position.set(0,1.05,-.45);
 await fadeIn();
 control=false;
 for(let i=0;i<35;i++){
  const t=i/34;
  camera.position.y=1.05+.5*t;
  camera.position.z=-.45+.45*t;
  await sleep(38);
 }
 control=true;
 H(touch?'左下を動かして歩く。右側をドラッグして見る。':'WASDで歩く。マウスで見る。');
}

document.querySelectorAll('[data-action]').forEach(b=>b.addEventListener('click',async()=>{
 const a=b.dataset.action;
 if(a==='start')await start();
 if(a==='load')say('保存データはまだありません。');
 if(a==='options')say('OPTIONSは開発中です。');
}));

renderer.domElement.addEventListener('click',()=>{
 if(control&&!touch)renderer.domElement.requestPointerLock();
});
addEventListener('mousemove',e=>{
 if(document.pointerLockElement===renderer.domElement&&control){
  yaw-=e.movementX*.0022;
  pitch-=e.movementY*.0018;
  pitch=Math.max(-1.25,Math.min(1.25,pitch));
 }
});

let joy={x:0,y:0,id:null},lookId=null,lx=0,ly=0;
const stick=$('#touch-stick'),look=$('#touch-look');
function updateJoy(x,y){
 const r=stick.getBoundingClientRect(),dx=x-(r.left+r.width/2),dy=y-(r.top+r.height/2),l=Math.hypot(dx,dy),k=l>42?42/l:1;
 joy.x=dx*k/42;joy.y=dy*k/42;
 stick.querySelector('span').style.transform='translate('+dx*k+'px,'+dy*k+'px)';
}
if(stick){
 stick.addEventListener('touchstart',e=>{const t=e.changedTouches[0];joy.id=t.identifier;updateJoy(t.clientX,t.clientY);e.preventDefault()},{passive:false});
 stick.addEventListener('touchmove',e=>{const t=[...e.changedTouches].find(x=>x.identifier===joy.id);if(t)updateJoy(t.clientX,t.clientY);e.preventDefault()},{passive:false});
 stick.addEventListener('touchend',()=>{joy.x=joy.y=0;joy.id=null;stick.querySelector('span').style.transform='translate(0,0)'});
}
if(look){
 look.addEventListener('touchstart',e=>{const t=e.changedTouches[0];lookId=t.identifier;lx=t.clientX;ly=t.clientY},{passive:false});
 look.addEventListener('touchmove',e=>{const t=[...e.changedTouches].find(x=>x.identifier===lookId);if(t){yaw-=(t.clientX-lx)*.008;pitch-=(t.clientY-ly)*.006;pitch=Math.max(-1.25,Math.min(1.25,pitch));lx=t.clientX;ly=t.clientY}e.preventDefault()},{passive:false});
 look.addEventListener('touchend',()=>lookId=null);
}

const clock=new THREE.Clock();
function update(dt){
 if(!control)return;
 let f=(keys.KeyW?1:0)-(keys.KeyS?1:0),s=(keys.KeyD?1:0)-(keys.KeyA?1:0);
 if(touch){f+=-joy.y;s+=joy.x}
 const l=Math.hypot(f,s);if(l>1){f/=l;s/=l}
 const d=new THREE.Vector3(s,0,-f).applyAxisAngle(new THREE.Vector3(0,1,0),yaw);
 player.position.addScaledVector(d,2.1*dt);
 player.position.x=THREE.MathUtils.clamp(player.position.x,-3.35,3.35);
 player.position.z=THREE.MathUtils.clamp(player.position.z,-2.95,2.75);
 camera.rotation.set(pitch,yaw,0,'YXZ');
}

function event(dt){
 if(!control||knocked)return;
 explore+=dt;
 if(explore>12){
  knocked=true;control=false;H('');
  say('ドンッ！！',800);
  setTimeout(()=>say('ドンドンドンドン！！',1100),950);
  setTimeout(()=>say('……起きてる？',2200),2200);
  setTimeout(()=>{control=true;H('ドアの前へ行く。')},4800);
 }
}

function loop(){requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.05);update(dt);event(dt);renderer.render(scene,camera)}
loop();
setTimeout(()=>fadeIn(),300);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2))});