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
scene.background=new THREE.Color(0x11150f);
scene.fog=new THREE.FogExp2(0x11150f,0.028);

const camera=new THREE.PerspectiveCamera(68,innerWidth/innerHeight,0.05,100);
camera.position.set(0,1.55,4.1);
camera.rotation.order='YXZ';

const renderer=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:false});
renderer.setPixelRatio(1);
const retroSize=()=>{
  const aspect=innerWidth/innerHeight;
  // Bad Parenting's look is low-resolution, but not simply blurry: keep a
  // readable 4:3-ish internal image and let the small textures do the work.
  const w=innerWidth<innerHeight?480:800;
  const h=Math.max(270,Math.round(w/aspect));
  renderer.setSize(w,h,false);
};
retroSize();
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.NoToneMapping;
root.appendChild(renderer.domElement);

const ambient=new THREE.HemisphereLight(0x65715b,0x0b0d0a,0.48);
scene.add(ambient);
const sun=new THREE.DirectionalLight(0xc2b27f,0.82);
sun.position.set(-3,5,4); sun.castShadow=true; sun.shadow.mapSize.set(512,512);
scene.add(sun);

function makeSurfaceTexture(color:number,seed=0){
  const c=document.createElement('canvas'); c.width=64; c.height=64;
  const g=c.getContext('2d')!;
  const r=(color>>16)&255, gr=(color>>8)&255, b=color&255;
  g.fillStyle='rgb('+r+','+gr+','+b+')'; g.fillRect(0,0,64,64);
  let n=seed*997+17;
  const rand=()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296};
  // Coarse, intentionally repeated texture — the important part of the old-game look.
  for(let y=0;y<64;y+=2) for(let x=0;x<64;x+=2){
    const v=Math.floor((rand()-.5)*34);
    g.fillStyle='rgb('+Math.max(0,r+v)+','+Math.max(0,gr+v)+','+Math.max(0,b+v)+')';
    g.fillRect(x,y,2,2);
  }
  // Fine horizontal compression-like streaks.
  g.globalAlpha=.16;
  for(let y=1;y<64;y+=5){g.fillStyle='#000';g.fillRect(0,y,64,1);}
  g.globalAlpha=1;
  const t=new THREE.CanvasTexture(c);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.magFilter=THREE.NearestFilter; t.minFilter=THREE.NearestMipmapNearestFilter;
  t.generateMipmaps=true;
  t.colorSpace=THREE.SRGBColorSpace;
  return t;
}
let surfaceSeed=1;
const mat=(color:number,_rough=0.9)=>{
  const m=new THREE.MeshLambertMaterial({color,map:makeSurfaceTexture(color,surfaceSeed++)});
  m.flatShading=true;
  return m;
};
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

// TITLE SCENE — old domestic 3D psychological-horror presentation
const titleFloor=box(10,-0.08,-0.6,16,0.16,12,mat(0x403b35));
box(10,2.85,-6.25,16,5.8,0.16,mat(0x625c52));
box(2.05,2.85,-0.6,0.16,12,5.8,mat(0x4f4a43));
box(17.95,2.85,-0.6,0.16,12,5.8,mat(0x4f4a43));
box(10,5.7,-0.6,16,0.16,12,mat(0x20201e));

// Slightly uneven rug
const rugMat=mat(0x4b4741);
box(9.7,0.025,0.25,5.2,0.04,3.15,rugMat);

// Sofa — chunky late-90s/early-2000s proportions
box(7.55,0.62,1.05,4.25,0.42,1.05,mat(0x514d47));
box(7.55,1.18,1.42,4.15,0.82,0.34,mat(0x494641));
box(5.63,0.88,1.05,0.42,0.78,1.08,mat(0x45423d));
box(9.48,0.88,1.05,0.42,0.78,1.08,mat(0x45423d));
box(6.4,0.88,0.58,0.7,0.18,0.7,mat(0x5a5148));

// CRT television
box(12.35,0.62,-3.05,2.85,0.18,0.68,mat(0x302d29));
box(12.35,1.85,-3.28,2.55,1.55,0.48,mat(0x1c1d1c));
const tvScreen=new THREE.Mesh(new THREE.BoxGeometry(2.18,1.16,0.08),mat(0x73786f,0.7));
tvScreen.position.set(12.35,1.87,-3.52);scene.add(tvScreen);
box(12.35,0.88,-3.28,0.5,0.12,0.55,mat(0x262522));
const tvLight=new THREE.PointLight(0x9aa39b,0.55,6);tvLight.position.set(12.35,1.9,-2.65);scene.add(tvLight);

// TV antenna / little remote
const antenna1=box(11.75,2.72,-3.28,0.04,0.65,0.04,mat(0x282725));antenna1.rotation.z=-0.35;
const antenna2=box(12.95,2.72,-3.28,0.04,0.65,0.04,mat(0x282725));antenna2.rotation.z=0.35;
box(11.05,0.74,-2.55,0.28,0.05,0.12,mat(0x171716));

// Coffee table, breakfast and newspaper
box(10.0,0.58,-0.15,2.65,0.14,1.3,mat(0x57463b));
for(const x of [8.95,11.05]) box(x,0.29,-0.15,0.12,0.58,0.12,mat(0x57463b));
box(10.0,0.29,0.34,0.12,0.58,0.12,mat(0x57463b));
const plate=new THREE.Mesh(new THREE.CylinderGeometry(0.32,0.32,0.035,16),mat(0xc9c4b7));
plate.position.set(9.65,0.68,-0.18);scene.add(plate);
const breakfast=new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.14,0.055,12),mat(0x8d6c48));
breakfast.position.set(9.65,0.73,-0.18);scene.add(breakfast);
const cup=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.085,0.17,10),mat(0xe4dfd3));
cup.position.set(10.35,0.75,0.05);scene.add(cup);
box(10.85,0.68,-0.2,0.72,0.025,0.5,mat(0xb9b2a3));

// Father's work items — ordinary clues
box(13.55,0.76,-2.2,0.82,0.06,0.56,mat(0x252625));
box(13.55,0.93,-2.2,0.55,0.28,0.05,mat(0x3b3d3a));
box(13.55,0.75,-1.72,0.48,0.06,0.28,mat(0x8c8b82));

// Morning window, curtains and distant apartments
box(7.15,2.95,3.72,4.15,2.9,0.08,mat(0x202728));
box(7.15,2.95,3.65,3.75,2.52,0.04,mat(0x89938f,0.35));
box(5.25,2.95,3.58,0.3,3.0,0.12,mat(0x766c61));
box(9.05,2.95,3.58,0.3,3.0,0.12,mat(0x766c61));
for(let i=0;i<7;i++) for(let j=0;j<4;j++){
  const b=box(5.15+i*0.7,1.1+j*0.68,3.42,0.48,0.5,0.08,mat(j===1?0x72756f:0x5f6460));
  b.castShadow=false;
}
box(7.15,4.42,3.56,4.0,0.08,0.12,mat(0x3b3834));

// Apartment entrance door + mail/keys
const titleDoor=box(13.95,1.55,2.95,1.35,3.1,0.13,mat(0x5b4b40));
box(13.95,2.55,2.87,0.72,0.95,0.03,mat(0x423a33));
const titleKnob=new THREE.Mesh(new THREE.SphereGeometry(0.075,12,8),mat(0xb3a27e));
titleKnob.position.set(13.48,1.48,2.82);scene.add(titleKnob);
box(13.05,0.95,2.55,0.45,0.05,0.18,mat(0x242423));
box(13.28,1.08,2.55,0.08,0.2,0.03,mat(0xaaa28f));

// Floor lamp and warm pool of light
box(5.95,1.48,1.95,0.07,2.95,0.07,mat(0x373633));
const lamp=new THREE.Mesh(new THREE.CylinderGeometry(0.4,0.3,0.42,12),mat(0xb2a58f));
lamp.position.set(5.95,2.98,1.95);scene.add(lamp);
const lampLight=new THREE.PointLight(0xffd4a0,0.48,4.8);lampLight.position.set(5.95,2.6,1.95);scene.add(lampLight);

// Wall clock — slightly too early
const titleClock=new THREE.Mesh(new THREE.CircleGeometry(0.34,20),mat(0xd0cbc0));
titleClock.position.set(11.0,3.95,-3.78);titleClock.rotation.y=Math.PI;scene.add(titleClock);
const clockHand=box(11.0,4.12,-3.84,0.035,0.28,0.025,darkMat);clockHand.rotation.z=0.6;

// Family photo and a child's school bag in the living room
box(7.05,1.28,-3.76,0.72,0.58,0.05,mat(0x3b322c));
box(7.05,1.28,-3.72,0.61,0.46,0.025,mat(0x8e8171));
const titleBag=box(6.15,0.45,-2.5,0.58,0.8,0.3,mat(0x30343a));
box(6.15,0.9,-2.5,0.11,0.16,0.05,mat(0x45494b));

// Lighting deliberately resembles old baked game lighting
const titleCool=new THREE.DirectionalLight(0x9aaa86,0.72);
titleCool.position.set(7,5,5);titleCool.castShadow=true;titleCool.shadow.mapSize.set(1024,1024);scene.add(titleCool);
const titleWarm=new THREE.PointLight(0xffc994,0.34,8);
titleWarm.position.set(9.5,2.3,0.4);scene.add(titleWarm);
const keys={w:false,a:false,s:false,d:false};
let yaw=0,pitch=0,started=false,doorEvent=false,knockTimer=0;
const titleScreen=document.getElementById('title-screen')!;
const panel=document.getElementById('panel')!;
const panelTitle=document.getElementById('panel-title')!;
const panelContent=document.getElementById('panel-content')!;
const panelClose=document.getElementById('panel-close')!;
const startBtn=document.getElementById('start-btn')!;
const loadBtn=document.getElementById('load-btn')!;
const optionsBtn=document.getElementById('options-btn')!;
let mouseSensitivity=0.003;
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

function openPanel(title:string,html:string){ panelTitle.textContent=title; panelContent.innerHTML=html; panel.classList.remove('hidden'); }
function closePanel(){ panel.classList.add('hidden'); }
panelClose.addEventListener('click',closePanel);
panel.addEventListener('click',e=>{if(e.target===panel)closePanel();});

function startGame(){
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
  if(waking) updateWake(performance.now());
  if(!started && !waking){
    camera.position.set(10.55,1.58,7.35);
    camera.rotation.set(-0.035,0.03,0,'YXZ');
  }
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
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();retroSize();
});
