import './style.css';
import * as THREE from 'three';

const root=document.getElementById('game')!;
const fade=document.getElementById('fade')!;
const hint=document.getElementById('hint')!;
const touchUI=document.createElement('div');
touchUI.id='touch-ui';
touchUI.innerHTML='<div id="look-zone"></div><div id="joystick"><div id="stick"></div></div><button id="action">E</button>';
document.body.appendChild(touchUI);
const joystick=document.getElementById('joystick')!;
const stick=document.getElementById('stick')!;
const lookZone=document.getElementById('look-zone')!;
const action=document.getElementById('action')!;
const wakeOverlay=document.createElement('div');
wakeOverlay.id='wake-overlay';
wakeOverlay.innerHTML='<div class="eyelid top"></div><div class="eyelid bottom"></div>';
document.body.appendChild(wakeOverlay);
const eyelidTop=wakeOverlay.querySelector('.top') as HTMLElement;
const eyelidBottom=wakeOverlay.querySelector('.bottom') as HTMLElement;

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

// Title scene: an ordinary apartment living room, deliberately low-poly and slightly dated.
const titleFloor=box(10,-0.08,0,10,0.16,8,mat(0x3f3a35));
box(10,2.8,-3.9,10,5.7,0.16,mat(0x625e57));
box(5.05,2.8,0,0.16,8,5.7,mat(0x55514b));
box(14.95,2.8,0,0.16,8,5.7,mat(0x55514b));
box(10,5.65,0,10,0.16,8,mat(0x222221));

// Sofa
box(8.0,0.72,0.9,3.8,0.5,1.05,mat(0x514d49));
box(8.0,1.18,1.25,3.8,0.95,0.35,mat(0x4a4743));
box(6.25,0.92,0.9,0.35,0.8,1.05,mat(0x47443f));
box(9.75,0.92,0.9,0.35,0.8,1.05,mat(0x47443f));

// TV and low cabinet
box(12.25,1.15,-3.15,2.7,0.75,0.45,mat(0x332f2b));
box(12.25,2.35,-3.38,2.45,1.45,0.18,mat(0x191a19));
box(12.25,2.35,-3.27,2.18,1.18,mat(0x6f766f,0.65));
box(12.25,2.35,-3.16,0.18,0.75,0.04,mat(0x8c9189));
const tvLight=new THREE.PointLight(0x9da7a0,0.75,6);
tvLight.position.set(12.25,2.35,-2.5); scene.add(tvLight);

// Coffee table and breakfast
box(10.0,0.55,-0.05,2.5,0.12,1.25,mat(0x59483d));
box(10.0,0.25,-0.05,0.12,0.55,0.12,mat(0x59483d));
box(8.95,0.25,-0.05,0.12,0.55,0.12,mat(0x59483d));
box(11.05,0.25,-0.05,0.12,0.55,0.12,mat(0x59483d));
box(10.0,0.72,-0.05,0.7,0.08,0.5,mat(0xddd5c4));
const plate=new THREE.Mesh(new THREE.CylinderGeometry(0.28,0.28,0.035,16),mat(0xc9c4b7));
plate.position.set(10.0,0.79,-0.05); scene.add(plate);
const cup=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.08,0.16,10),mat(0xebe7da));
cup.position.set(10.45,0.86,0.08); scene.add(cup);

// Morning window and distant apartment blocks
box(7.2,2.9,3.72,3.7,2.8,0.08,mat(0x202729));
box(7.2,2.9,3.66,3.35,2.45,0.04,mat(0x8b9895,0.35));
box(7.2,2.9,3.60,0.07,2.5,0.1,mat(0x403d38));
box(7.2,2.9,3.60,3.4,0.07,0.1,mat(0x403d38));
for(let i=0;i<5;i++) for(let j=0;j<3;j++){
  const b=box(5.4+i*0.95,1.2+j*0.72,3.45,0.55,0.55,0.08,mat(j===1?0x767a75:0x666b67));
  b.castShadow=false;
}

// Floor lamp
box(13.8,1.45,1.9,0.08,2.9,0.08,mat(0x3a3936));
const lamp=new THREE.Mesh(new THREE.CylinderGeometry(0.38,0.28,0.38,12),mat(0xb8ad98));
lamp.position.set(13.8,2.9,1.9); scene.add(lamp);
const lampLight=new THREE.PointLight(0xffd7a1,0.55,4);
lampLight.position.set(13.8,2.65,1.9); scene.add(lampLight);

// Small ordinary details
box(6.2,0.9,-2.6,0.55,0.12,0.55,mat(0x6c584a));
box(13.6,0.95,-2.8,0.55,0.1,0.4,mat(0x302e2b));
\n// Door
const door=box(2.9,1.5,2.95,0.9,3.0,0.12,woodMat);
const knob=new THREE.Mesh(new THREE.SphereGeometry(0.07,12,8),mat(0xb5a17d));knob.position.set(2.55,1.45,2.82);scene.add(knob);

// Small objects
box(0.9,1.0,-2.8,0.5,0.05,0.35,mat(0xb5b1a4));
box(0.9,1.18,-2.8,0.3,0.25,0.05,mat(0x343638));

const keys={w:false,a:false,s:false,d:false};
let yaw=0,pitch=0,started=false,doorEvent=false,knockTimer=0;
const titleScreen=document.getElementById('title-screen')!;\nconst panel=document.getElementById('panel')!;\nconst panelTitle=document.getElementById('panel-title')!;\nconst panelContent=document.getElementById('panel-content')!;\nconst panelClose=document.getElementById('panel-close')!;
const startBtn=document.getElementById('start-btn')!;
const loadBtn=document.getElementById('load-btn')!;
const optionsBtn=document.getElementById('options-btn')!;\nlet mouseSensitivity=0.003;
let joyPointer:number|null=null,lookPointer:number|null=null;
let waking=false,wakeStart=0;
let joyCenter={x:0,y:0};
const velocity=new THREE.Vector3();
const playerRadius=0.28;
const solidFurniture=[
  new THREE.Box3(new THREE.Vector3(-2.6,0,-2.4),new THREE.Vector3(-0.4,1.25,0.2)), // bed
  new THREE.Box3(new THREE.Vector3(0.35,0,-2.85),new THREE.Vector3(2.65,1.55,-1.85)), // desk
  new THREE.Box3(new THREE.Vector3(1.05,0,-1.9),new THREE.Vector3(1.95,1.2,-1.0)), // chair
  new THREE.Box3(new THREE.Vector3(2.2,0,-0.95),new THREE.Vector3(2.9,1.5,-0.45)), // backpack
];
function blockedAt(x:number,z:number){
  for(const box of solidFurniture){
    if(x>box.min.x-playerRadius && x<box.max.x+playerRadius &&
       z>box.min.z-playerRadius && z<box.max.z+playerRadius) return true;
  }
  return false;
}
function moveWithCollision(next:THREE.Vector3){
  const oldX=camera.position.x,oldZ=camera.position.z;
  if(!blockedAt(next.x,oldZ)) camera.position.x=next.x;
  if(!blockedAt(camera.position.x,next.z)) camera.position.z=next.z;
}

function openPanel(title:string,html:string){ panelTitle.textContent=title; panelContent.innerHTML=html; panel.classList.remove('hidden'); }\nfunction closePanel(){ panel.classList.add('hidden'); }\npanelClose.addEventListener('click',closePanel);\npanel.addEventListener('click',e=>{if(e.target===panel)closePanel();});\n\nfunction startGame(){
  if(started||waking)return;
  waking=true;
  fade.classList.add('on');
  titleScreen.classList.add('hidden');
  setTimeout(()=>{
    fade.classList.remove('on');
    camera.position.set(-1.5,0.88,-0.45);
    camera.rotation.set(-1.0,0.05,0,'YXZ');
    yaw=0.05; pitch=-1.0;
    wakeStart=performance.now();
    wakeOverlay.classList.add('active');
  },1900);
}
startBtn.addEventListener('click',startGame);
startBtn.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')startGame();});
loadBtn.addEventListener('click',()=>{hint.textContent='セーブデータがありません';});
optionsBtn.addEventListener('click',()=>{hint.textContent='OPTIONSは準備中です';});

addEventListener('keydown',e=>{
  if(e.key in keys)(keys as any)[e.key]=true;
  if(e.key==='e' && doorEvent){ hint.textContent=''; }
});
addEventListener('keyup',e=>{if(e.key in keys)(keys as any)[e.key]=false;});

let mouseX=0,mouseY=0;
addEventListener('pointermove',e=>{
  if(!started||e.pointerType!=='mouse')return;
  const dx=e.clientX-mouseX,dy=e.clientY-mouseY;
  yaw-=dx*mouseSensitivity; pitch-=dy*mouseSensitivity*0.67;
  pitch=Math.max(-1.2,Math.min(1.2,pitch)); mouseX=e.clientX;mouseY=e.clientY;
});
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mouseX=e.clientX;mouseY=e.clientY;}});

joystick.addEventListener('pointerdown',e=>{
  if(!started)return; joyPointer=e.pointerId; joyCenter={x:e.clientX,y:e.clientY};
  joystick.setPointerCapture(e.pointerId); updateJoystick(e.clientX,e.clientY);
});
joystick.addEventListener('pointermove',e=>{if(e.pointerId===joyPointer)updateJoystick(e.clientX,e.clientY);});
joystick.addEventListener('pointerup',e=>{if(e.pointerId===joyPointer){joyPointer=null;keys.w=keys.a=keys.s=keys.d=false;stick.style.transform='translate(-50%,-50%)';}});
joystick.addEventListener('pointercancel',e=>{if(e.pointerId===joyPointer){joyPointer=null;keys.w=keys.a=keys.s=keys.d=false;stick.style.transform='translate(-50%,-50%)';}});
function updateJoystick(x:number,y:number){
  const dx=x-joyCenter.x,dy=y-joyCenter.y,max=48,len=Math.hypot(dx,dy),scale=Math.min(1,max/Math.max(len,1));
  const px=dx*scale,py=dy*scale; stick.style.transform='translate(calc(-50% + '+px+'px),calc(-50% + '+py+'px))';
  const nx=px/max,ny=py/max; keys.a=nx<-.25; keys.d=nx>.25; keys.w=ny<-.25; keys.s=ny>.25;
}
let lookX=0,lookY=0;
lookZone.addEventListener('pointerdown',e=>{if(!started)return;lookPointer=e.pointerId;lookX=e.clientX;lookY=e.clientY;lookZone.setPointerCapture(e.pointerId);});
lookZone.addEventListener('pointermove',e=>{
  if(e.pointerId!==lookPointer)return;
  yaw-=(e.clientX-lookX)*0.004; pitch-=(e.clientY-lookY)*0.003;
  pitch=Math.max(-1.2,Math.min(1.2,pitch)); lookX=e.clientX;lookY=e.clientY;
});
lookZone.addEventListener('pointerup',e=>{if(e.pointerId===lookPointer)lookPointer=null;});
lookZone.addEventListener('pointercancel',e=>{if(e.pointerId===lookPointer)lookPointer=null;});
action.addEventListener('pointerdown',e=>{e.preventDefault();if(doorEvent)hint.textContent='';});

function updateWake(now:number){
  const t=(now-wakeStart)/1000;

  // Start with the eyes fully closed, then three irregular, slow blinks.
  const phases=[
    [0.00,0.62,0,1], [0.62,0.86,1,0],
    [0.86,1.35,0,1], [1.35,1.58,1,0],
    [1.58,2.02,0,1], [2.02,2.24,1,0],
    [2.24,2.70,0,1]
  ];
  let eyeOpen=0;
  for(const [a,b,from,to] of phases){
    if(t>=a && t<b){
      const p=(t-a)/(b-a);
      const eased=p*p*(3-2*p);
      eyeOpen=THREE.MathUtils.lerp(from,to,eased);
      break;
    }
  }
  if(t>=2.70) eyeOpen=1;
  const lid=50*(1-eyeOpen);
  eyelidTop.style.height=lid+'%';
  eyelidBottom.style.height=lid+'%';

  // After the last blink, the child slowly raises their head and body.
  const riseStart=2.70, riseEnd=6.30;
  if(t>=riseStart && t<riseEnd){
    const p=THREE.MathUtils.smoothstep(t,riseStart,riseEnd);
    camera.position.x=THREE.MathUtils.lerp(-1.5,-0.15,p);
    camera.position.y=THREE.MathUtils.lerp(0.88,1.55,p);
    camera.position.z=THREE.MathUtils.lerp(-0.45,-0.38,p);
    pitch=THREE.MathUtils.lerp(-1.0,-0.02,p);
    yaw=THREE.MathUtils.lerp(0.05,0.02,p);
    camera.rotation.set(pitch,yaw,0,'YXZ');
  }

  // A slow, natural scan of the room.
  const lookStart=6.30, lookEnd=10.80;
  if(t>=lookStart && t<lookEnd){
    const p=(t-lookStart)/(lookEnd-lookStart);
    const sweep=Math.sin(p*Math.PI*2)*0.55;
    const nod=Math.sin(p*Math.PI*2+0.5)*0.035;
    yaw=0.02+sweep;
    pitch=-0.02+nod;
    camera.rotation.set(pitch,yaw,0,'YXZ');
  }

  if(t>=lookEnd){
    waking=false;
    started=true;
    wakeOverlay.classList.remove('active');
    eyelidTop.style.height='0%';
    eyelidBottom.style.height='0%';
    camera.position.set(-0.15,1.55,-0.38);
    camera.rotation.set(pitch,yaw,0,'YXZ');
    hint.textContent='';
  }
}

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
  if(waking) updateWake(performance.now());\n  if(!started && !waking){ camera.position.set(10.2,1.72,6.4); camera.lookAt(10.2,1.45,0.4); }
  if(started){
    const dir=new THREE.Vector3((keys.d?1:0)-(keys.a?1:0),0,(keys.s?1:0)-(keys.w?1:0));
    if(dir.lengthSq()>0){dir.normalize();dir.applyAxisAngle(new THREE.Vector3(0,1,0),yaw);velocity.lerp(dir.multiplyScalar(2.0),1-Math.pow(0.001,dt));}
    else velocity.multiplyScalar(Math.pow(0.001,dt));
    const next=camera.position.clone().addScaledVector(velocity,dt);
    next.x=THREE.MathUtils.clamp(next.x,-3.0,3.0);
    next.z=THREE.MathUtils.clamp(next.z,-2.9,2.9);
    moveWithCollision(next);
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
