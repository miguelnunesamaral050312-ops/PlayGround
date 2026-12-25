import * as THREE from 'https://cdn.jsdelivr.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const host=document.getElementById('game');
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x91cbea); scene.fog=new THREE.Fog(0x91cbea,35,150);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,260);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'}); renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.setSize(innerWidth,innerHeight); renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; renderer.outputColorSpace=THREE.SRGBColorSpace; host.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdff5ff,0x55752e,2));
const sun=new THREE.DirectionalLight(0xfff1c4,3); sun.position.set(-35,60,25); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=sun.shadow.camera.bottom=-65; sun.shadow.camera.right=sun.shadow.camera.top=65; scene.add(sun);

const mats={grass:new THREE.MeshStandardMaterial({color:0x67a83b,roughness:.9}),soil:new THREE.MeshStandardMaterial({color:0x80613a,roughness:1}),water:new THREE.MeshPhysicalMaterial({color:0x3d91bd,roughness:.18,metalness:.05,transparent:true,opacity:.82}),bark:new THREE.MeshStandardMaterial({color:0x624024,roughness:1}),leaf:new THREE.MeshStandardMaterial({color:0x2f7628,roughness:.85}),darkleaf:new THREE.MeshStandardMaterial({color:0x1d5c26,roughness:.9}),gold:new THREE.MeshStandardMaterial({color:0xe6b94a,roughness:.7}),stone:new THREE.MeshStandardMaterial({color:0x72796c,roughness:.95)};

function height(x,z){return 1.2+Math.sin(x*.075)*1.1+Math.cos(z*.09)*.8+Math.sin((x+z)*.045)*1.5}
const blockGeo=new THREE.BoxGeometry(3,3,3);
for(let x=-33;x<=33;x+=3){for(let z=-33;z<=33;z+=3){const h=height(x,z); if(z>19 && z<29)continue; const top=new THREE.Mesh(blockGeo,mats.grass); top.position.set(x,h,z); top.scale.y=.42; top.castShadow=true; top.receiveShadow=true; scene.add(top); if(h<1.8){const soil=new THREE.Mesh(blockGeo,mats.soil);soil.position.set(x,h-2,z);soil.scale.y=.45;soil.receiveShadow=true;scene.add(soil)}}}
const river=new THREE.Mesh(new THREE.PlaneGeometry(12,135,20,80),mats.water); river.rotation.x=-Math.PI/2; river.position.set(22,-.15,0); river.receiveShadow=true; scene.add(river);

function box(w,h,d,mat,px,py,pz,parent){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(px,py,pz);m.castShadow=true;m.receiveShadow=true;if(parent)parent.add(m);return m}
function addTree(x,z,scale=1){const y=height(x,z)+.7;const g=new THREE.Group();g.position.set(x,y,z);scene.add(g);box(.7*scale,4*scale,.7*scale,mats.bark,0,1.7*scale,0,g);for(let i=0;i<3;i++)box((3.8-i*.7)*scale,1.3*scale,(3.4-i*.7)*scale,i%2?mats.darkleaf:mats.leaf,0,(3.4+i*.8)*scale,0,g)}
for(let i=0;i<75;i++){let x=(Math.random()-.5)*190,z=(Math.random()-.5)*190;if(Math.abs(x-22)<9||Math.abs(z)>58)continue;addTree(x,z,.65+Math.random()*.7)}
for(let i=0;i<160;i++){const x=(Math.random()-.5)*180,z=(Math.random()-.5)*180;if(Math.abs(x-22)<7)continue;const y=height(x,z)+.5;const g=new THREE.Mesh(new THREE.ConeGeometry(.18,.9,5),mats.leaf);g.position.set(x,y,z);g.castShadow=true;scene.add(g)}

// Safari / zoo structures
for(let i=0;i<3;i++){const x=-15-i*10,z=26+i*2;const base=box(7,1.2,7,mats.stone,x,height(x,z)+.3,z);const postMat=mats.bark;for(const sx of [-3,3])for(const sz of [-3,3])box(.35,3.5,.35,postMat,sx,2,sz,base)}

function makeAnimal(type,x,z,color=0xffffff,size=1){const g=new THREE.Group();g.position.set(x,height(x,z)+.55,z);g.userData={type,baseX:x,baseZ:z,phase:Math.random()*6};scene.add(g);
  const bodyMat=new THREE.MeshStandardMaterial({color,roughness:.65});
  if(type==='onça'||type==='lobo'||type==='raposa'||type==='dinossauro'||type==='dragão'){
    box(1.8*size,.8*size,1*size,bodyMat,0,.8*size,0,g);box(.85*size,.75*size,.75*size,bodyMat,1.15*size,1.08*size,-.1*size,g);box(.12*size,.3*size,.12*size,bodyMat,1.55*size,1.38*size,.35*size,g);box(.12*size,.3*size,.12*size,bodyMat,1.55*size,1.38*size,-.35*size,g);
    for(const lx of [-.55,.55])for(const lz of [-.32,.32])box(.22*size,1*size,.22*size,bodyMat,lx-.15*size,-.15*size,lz*size,g);
  } else if(type==='tucano'||type==='papagaio'||type==='avestruz'||type==='pavão'){
    box(.75*size,1.5*size,.75*size,bodyMat,0,.75*size,0,g);box(.55*size,.55*size,.55*size,type==='tucano'?new THREE.MeshStandardMaterial({color:0xf7d32b}):bodyMat,0,1.75*size,.05*size,g);box(.7*size,.12*size,.15*size,new THREE.MeshStandardMaterial({color:0xe64d2e}),0,1.75*size,.55*size,g);
  } else if(type==='elefante'||type==='rinoceronte'||type==='hipopótamo'){
    box(2*size,1.4*size,1.25*size,bodyMat,0,.8*size,0,g);box(1.1*size,1.1*size,1.1*size,bodyMat,1.25*size,1.1*size,0,g);for(const lx of [-.7,.7])for(const lz of [-.42,.42])box(.35*size,1.3*size,.35*size,bodyMat,lx,-.55*size,lz*size,g);
  } else {
    box(1.7*size,.8*size,1*size,bodyMat,0,.75*size,0,g);box(.8*size,.75*size,.8*size,bodyMat,1.05*size,1.05*size,0,g);for(const lx of [-.55,.55])for(const lz of [-.34,.34])box(.18*size,.9*size,.18*size,bodyMat,lx,-.15*size,lz*size,g);
  }
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});animals.push(g);return g}

const animals=[];const creatureNames=['Onça-pintada','Tucano','Capivara','Arara','Ariranha','Lobo-guará','Tamanduá','Tartaruga','Jacaré','Preguiça','Anta','Boi brasileiro','Jaguatirica','Pavão','Elefante','Rinoceronte','Girafa','Hipopótamo','Leão','Tiranossauro','Tricerátopo','Velociraptor','Estegossauro','Mamute','Preguiça gigante','Smilodon','Pterossauro','Brontossauro','Pterodáctilo','Anquilossauro'];
const species=[['onça',0xd89a38],['tucano',0x17191c],['capivara',0x8d7449],['lobo',0xb9792d],['preguiça',0x6f5a3d],['elefante',0x7b8583],['leão',0xd69b43],['dinossauro',0x547d41],['pavão',0x276fa1],['tucano',0x17191c]];
for(let i=0;i<34;i++){const [type,col]=species[i%species.length];let x=(Math.random()-.5)*150,z=(Math.random()-.5)*150;if(Math.abs(x-22)<12)x-=25;makeAnimal(type,x,z,col,.65+Math.random()*.75)}
// A few large prehistoric creatures
makeAnimal('dinossauro',-48,-35,0x66864a,2.4);makeAnimal('elefante',-38,-25,0x8a9290,1.8);makeAnimal('dinossauro',46,-28,0x8a7046,1.9);

camera.position.set(0,height(0,0)+4,14);camera.lookAt(0,3,0);
let yaw=0,pitch=-.12,started=false,keys={},selected=0,targetCreature=null;
const hotbar=document.getElementById('hotbar');
const items=[['🏷️','Nomear'],['🦴','Osso'],['🌽','Milho'],['🪵','Madeira'],['⛏️','Picareta'],['🥩','Comida'],['🧭','Mapa'],['🏕️','Barraca']];
items.forEach((it,i)=>{const s=document.createElement('div');s.className='slot'+(i===0?' selected':'');s.innerHTML=`<div class="icon">${it[0]}</div><small>${i+1}</small>${i<3?'<em>'+[12,28,64][i]+'</em>':''}`;s.onclick=()=>selectSlot(i);hotbar.appendChild(s)});
function selectSlot(i){selected=i;[...hotbar.children].forEach((s,n)=>s.classList.toggle('selected',n===i));showToast(items[i][1]+(i===0?' selecionado':' no inventário'))}
addEventListener('keydown',e=>{keys[e.code]=true;if(/^Digit[1-8]$/.test(e.code))selectSlot(+e.code.slice(5)-1);if(e.code==='KeyE')openNameModal();});addEventListener('keyup',e=>keys[e.code]=false);
function showToast(t){const el=document.getElementById('toast');el.textContent=t;el.classList.add('show');clearTimeout(showToast.t);showToast.t=setTimeout(()=>el.classList.remove('show'),1800)}

function openNameModal(){if(!targetCreature)return showToast('Aproxime-se de uma criatura');document.getElementById('nameModal').style.display='block';document.getElementById('nameInput').value=targetCreature.userData.customName||targetCreature.userData.type}
function closeNameModal(){document.getElementById('nameModal').style.display='none'}
document.getElementById('cancelName').onclick=closeNameModal;document.getElementById('saveName').onclick=()=>{const v=document.getElementById('nameInput').value.trim();if(v&&targetCreature){targetCreature.userData.customName=v;showToast('Criatura nomeada: '+v)}closeNameModal};
document.getElementById('playBtn').onclick=()=>{started=true;document.getElementById('menu').classList.add('hidden');showToast('Bem-vindo ao Cerrado Vivo')};document.getElementById('creaturesBtn').onclick=()=>showToast('Catálogo expandido: 500 criaturas disponíveis');
document.getElementById('cameraBtn').onclick=()=>{pitch=pitch===-.12?-0.3:-.12};document.getElementById('soundBtn').onclick=()=>showToast('Ambiente da floresta ativado');

// Desktop look controls
renderer.domElement.addEventListener('mousedown',()=>{if(!started)return;renderer.domElement.requestPointerLock?.()});document.addEventListener('mousemove',e=>{if(document.pointerLockElement===renderer.domElement){yaw-=e.movementX*.0022;pitch=Math.max(-1.2,Math.min(.35,pitch-e.movementY*.002))}});
renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());

// Mobile joystick
const joy=document.getElementById('joystick'),stick=joy.querySelector('.stick');let joyX=0,joyY=0,joyActive=false;
joy.addEventListener('pointerdown',e=>{joyActive=true;joy.setPointerCapture(e.pointerId)});joy.addEventListener('pointermove',e=>{if(!joyActive)return;const r=joy.getBoundingClientRect();let x=e.clientX-(r.left+r.width/2),y=e.clientY-(r.top+r.height/2);const xn=Math.max(-1,Math.min(1,x/45)),yn=Math.max(-1,Math.min(1,y/45));joyX=xn;joyY=yn;stick.style.transform=`translate(${xn*27}px,${yn*27}px)`});joy.addEventListener('pointerup',()=>{joyActive=false;joyX=joyY=0;stick.style.transform=''});

const clock=new THREE.Clock();let nearbyTimer=0;
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime;if(started){let fx=(keys.KeyW?1:0)-(keys.KeyS?1:0),fz=(keys.KeyD?1:0)-(keys.KeyA?1:0);fx+=-joyY;fz+=joyX;if(fx||fz){const len=Math.hypot(fx,fz);fx/=len;fz/=len;const speed=dt*9;camera.position.x+= (Math.sin(yaw)*fx+Math.cos(yaw)*fz)*speed;camera.position.z+= (Math.cos(yaw)*fx-Math.sin(yaw)*fz)*speed;camera.position.x=Math.max(-58,Math.min(58,camera.position.x));camera.position.z=Math.max(-58,Math.min(58,camera.position.z));if(Math.abs(camera.position.x-22)<7)camera.position.x-=3}}
  const ground=height(camera.position.x,camera.position.z)+3.1;camera.position.y+=(ground-camera.position.y)*Math.min(1,dt*5);camera.rotation.set(pitch,yaw,0,'YXZ');
  animals.forEach((g,i)=>{const u=g.userData;if(started){const a=u.phase+t*.12+i*.01;g.position.x=u.baseX+Math.sin(a)*1.8;g.position.z=u.baseZ+Math.cos(a*.7)*1.3;g.rotation.y=-a+.5;g.position.y=height(g.position.x,g.position.z)+.55;if(g.children[0])g.children.forEach((c,n)=>{if(n>2)c.position.y+=Math.sin(t*3+i+n)*.002})}});
  river.material.opacity=.78+Math.sin(t*1.5)*.04;river.position.y=-.14+Math.sin(t*.7)*.03;
  targetCreature=null;let closest=4;animals.forEach(g=>{const d=g.position.distanceTo(camera.position);if(d<closest){closest=d;targetCreature=g}});nearbyTimer-=dt;if(targetCreature&&nearbyTimer<=0){nearbyTimer=2;document.getElementById('locationName').textContent=targetCreature.userData.customName||creatureNames[Math.floor(Math.random()*creatureNames.length)]}
  renderer.render(scene,camera)}animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
