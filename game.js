import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const host=document.querySelector('#game');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9bcfe9);
scene.fog=new THREE.Fog(0x9bcfe9,65,235);
const camera=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,.1,330);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;host.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdff6ff,0x526a33,2.15));
const sun=new THREE.DirectionalLight(0xffe7bd,3.15);sun.position.set(-45,70,30);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-95;sun.shadow.camera.right=95;sun.shadow.camera.top=95;sun.shadow.camera.bottom=-95;sun.shadow.bias=-.0002;scene.add(sun);
const fill=new THREE.DirectionalLight(0x8ccaff,.65);fill.position.set(50,25,-50);scene.add(fill);

const mat=(color,roughness=.9,extra={})=>new THREE.MeshStandardMaterial({color,roughness,...extra});
const mats={grass:mat(0x659547),grass2:mat(0x789849),soil:mat(0x795b3a),sand:mat(0xc3ad75),water:new THREE.MeshPhysicalMaterial({color:0x3b9cbf,roughness:.13,metalness:.12,transparent:true,opacity:.84,clearcoat:.8}),bark:mat(0x664127),leaf:mat(0x397b38),leaf2:mat(0x245c32),leaf3:mat(0x77943e),stone:mat(0x777c72),wood:mat(0x8a5b2e),plank:mat(0xae7a42),white:mat(0xf0ead5),black:mat(0x181c19),eye:mat(0xf4e6bb),gold:mat(0xd9aa42),red:mat(0xaa4430)};
const rng=(()=>{let s=52981;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}})();
const terrainHeight=(x,z)=>1+Math.sin(x*.027)*1.3+Math.cos(z*.032)*1.1+Math.sin((x+z)*.018)*1.6+Math.cos((x-z)*.012)*.7;
const groundAt=(x,z)=>terrainHeight(x,z)+1.25;

// Vast block-world ground, rendered as instanced terrain for smooth performance.
const tileGeo=new THREE.BoxGeometry(2.5,2.5,2.5),tileInstances=[];
const terrainMat=[mats.grass,mats.grass2];
const worldRadius=90;
for(let x=-worldRadius;x<=worldRadius;x+=2.5){for(let z=-worldRadius;z<=worldRadius;z+=2.5){
  if(Math.abs(x-21)<7)continue;
  const y=terrainHeight(x,z),i=terrainMat[(Math.floor(x+z)&1)];
  const tile=new THREE.Mesh(tileGeo,i);tile.position.set(x,y,z);tile.scale.y=.25;tile.receiveShadow=true;tile.castShadow=false;scene.add(tile);
  if(y<.3){const under=new THREE.Mesh(tileGeo,mats.soil);under.position.set(x,y-1.7,z);under.scale.y=.35;scene.add(under)}
}}
// Layered river banks and reflective water.
const riverbed=new THREE.Mesh(new THREE.PlaneGeometry(11,250),mats.sand);riverbed.rotation.x=-Math.PI/2;riverbed.position.set(21,-.12,0);scene.add(riverbed);
const river=new THREE.Mesh(new THREE.PlaneGeometry(8,245,1,48),mats.water);river.rotation.x=-Math.PI/2;river.position.set(21,.03,0);scene.add(river);

function box(w,h,d,material,x,y,z,parent,cast=true){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;if(parent)parent.add(m);else scene.add(m);return m}
function sphere(r,material,x,y,z,parent,segments=10){const m=new THREE.Mesh(new THREE.SphereGeometry(r,segments,Math.max(6,segments-2)),material);m.position.set(x,y,z);m.castShadow=true;if(parent)parent.add(m);else scene.add(m);return m}
function addTree(x,z,scale=1,kind=0){const base=groundAt(x,z),tree=new THREE.Group();tree.position.set(x,base,z);scene.add(tree);
  if(kind===1){box(.55*scale,5.2*scale,.55*scale,mats.bark,0,2.2*scale,0,tree);for(let k=0;k<4;k++){const canopy=sphere((1.65-k*.2)*scale,k%2?mats.leaf2:mats.leaf,(rng()-.5)*.5,4.6*scale+k*.38*scale,(rng()-.5)*.5,tree,9);canopy.scale.y=.8}}
  else if(kind===2){box(.65*scale,4.5*scale,.65*scale,mats.bark,0,1.9*scale,0,tree);for(let k=0;k<3;k++)box((3.8-k*.75)*scale,1.15*scale,(3.4-k*.65)*scale,k===1?mats.leaf2:mats.leaf3,0,(3.2+k*.8)*scale,0,tree)}
  else {box(.7*scale,4.1*scale,.7*scale,mats.bark,0,1.75*scale,0,tree);for(let k=0;k<3;k++){const l=sphere((1.5-k*.14)*scale,k===1?mats.leaf2:mats.leaf,(rng()-.5)*.5,3.7*scale+k*.35*scale,(rng()-.5)*.45,tree,9);l.scale.y=.86}}
  return tree}
for(let i=0;i<250;i++){let x=(rng()-.5)*240,z=(rng()-.5)*240;if(Math.abs(x-21)<12||Math.abs(z)>112)continue;addTree(x,z,.72+rng()*.8,i%6===0?1:i%4===0?2:0)}
for(let i=0;i<350;i++){const x=(rng()-.5)*230,z=(rng()-.5)*230;if(Math.abs(x-21)<8)continue;const y=groundAt(x,z),size=.25+rng()*.5;const grass=new THREE.Mesh(new THREE.ConeGeometry(.11*size,.55*size,5),i%7===0?mats.leaf3:mats.leaf);grass.position.set(x,y+.25*size,z);grass.castShadow=false;scene.add(grass)}

// Brazilian field station, animal pens, signage, benches and furniture.
function buildStation(){const gx=-13,gz=7,y=groundAt(gx,gz);const floor=box(12,.55,9,mats.stone,gx,y,gz);box(12,.22,9,mats.plank,gx,y+.39,gz);
  for(const [x,z] of [[-5,-3],[5,-3],[-5,3],[5,3]])box(.34,4,.34,mats.bark,gx+x,y+2,gz+z);
  box(13,.45,10,mats.red,gx,y+4.1,gz);box(13.5,.25,10.5,mats.wood,gx,y+4.4,gz);
  box(2.4,2.8,.22,mats.wood,gx+2,y+1.8,gz-4.6);box(1.8,.65,.12,mats.gold,gx+2,y+2.2,gz-4.76);
  // counter and benches
  box(3,.9,.7,mats.plank,gx-2,y+.95,gz+1);box(2.2,.25,.62,mats.wood,gx+2,y+.7,gz+1.8);for(const dx of [-.8,.8])box(.12,.7,.12,mats.bark,gx+2+dx,y+.25,gz+1.8);
  for(let n=0;n<3;n++){const x=gx+13+n*8,z=gz+13;const base=groundAt(x,z);box(5,.5,6,mats.stone,x,base,z);for(const dx of [-2.35,2.35])for(const dz of [-2.85,2.85])box(.22,2.4,.22,mats.bark,x+dx,base+1.4,z+dz);box(5,.2,6,mats.wood,x,base+2.5,z);box(5,.14,6,mats.gold,x,base+2.62,z)}
}
buildStation();

// 500 field-guide entries, generated as individually named species/variants.
const baseCreatures=[
['Onça-pintada','felino',0xc28b43,'Cerrado'],['Capivara','roedor',0x92704c,'Pantanal'],['Tucano-toco','ave',0x151918,'Amazônia'],['Arara-azul','avecolorida',0x176cb3,'Pantanal'],['Lobo-guará','canídeo',0xb47638,'Cerrado'],['Tamanduá-bandeira','tamanduá',0x625648,'Cerrado'],['Anta-brasileira','anta',0x534e47,'Mata Atlântica'],['Jacaré-do-pantanal','réptil',0x516b43,'Pantanal'],['Boto-cor-de-rosa','aquático',0xd78f91,'Amazônia'],['Preguiça-de-bentinho','preguiça',0x81704b,'Amazônia'],['Jaguatirica','felino',0xb47c47,'Mata Atlântica'],['Mico-leão-dourado','primata',0xd99c3c,'Mata Atlântica'],['Ariranha','lontra',0x654d36,'Pantanal'],['Tatu-canastra','tatu',0x83745c,'Cerrado'],['Seriema','ave',0x9e7f5a,'Cerrado'],['Sucuri-verde','serpente',0x56743d,'Pantanal'],['Piranha-vermelha','peixe',0xa74a3b,'Amazônia'],['Veado-campeiro','cervo',0xa7835c,'Cerrado'],['Queixada','javali',0x51463a,'Amazônia'],['Perereca-verde','anfíbio',0x75a957,'Mata Atlântica'],['Tiranossauro rex','dino',0x6a784b,'Jurássico'],['Tricerátopo','dinochifre',0x75875c,'Cretáceo'],['Velociraptor','dino',0x987144,'Cretáceo'],['Estegossauro','dinoespinho',0x81915d,'Jurássico'],['Anquilossauro','dinocauda',0x696e51,'Cretáceo'],['Braquiossauro','dinopescoço',0x82916c,'Jurássico'],['Pteranodonte','voador',0x725d48,'Cretáceo'],['Espinossauro','dino',0x68847a,'Cretáceo'],['Mosasauro','aquático',0x5a7c7b,'Cretáceo'],['Mamute-lanoso','mamute',0x76624b,'Era do Gelo'],['Smilodon','felino',0xb17a42,'Era do Gelo'],['Megatério','preguiça',0x80694e,'Era do Gelo'],['Dodô','ave',0x85705a,'Pré-história'],['Auroque','cervo',0x624e39,'Pré-história'],['Gliptodonte','tatu',0x89816f,'Era do Gelo'],['Harpia','avecolorida',0x544840,'Amazônia'],['Pirarucu','peixe',0x8a5b4b,'Amazônia'],['Carcará','ave',0x876747,'Cerrado'],['Quati','roedor',0x9a7347,'Mata Atlântica'],['Lontra-neotropical','lontra',0x79583b,'Pantanal']
];
const suffixes=['do Sol','da Lua','da Serra','do Rio','da Mata','das Estrelas','Dourado','Ancestral','Gigante','Anão','Real','Raro','Bravio'];
const catalog=[];for(let i=0;i<500;i++){const b=baseCreatures[i%baseCreatures.length],variant=Math.floor(i/baseCreatures.length);catalog.push({id:i,name:variant===0?b[0]:`${b[0]} ${suffixes[(variant-1)%suffixes.length]} ${Math.floor((variant-1)/suffixes.length)+1}`,family:b[1],color:b[2],biome:b[3]})}
window.BIOMA_CREATURES=catalog;

const animals=[];
function createCreature(info,x,z,size=1){const g=new THREE.Group();g.position.set(x,groundAt(x,z),z);g.userData={...info,x,z,phase:rng()*Math.PI*2,customName:localStorage.getItem(`bioma-name-${info.id}`)||''};scene.add(g);
  const fur=mat(info.color,.78),dark=mat(new THREE.Color(info.color).multiplyScalar(.55)),accent=mat(info.color===0x151918?0xf2a325:0xdac78c,.62);
  const family=info.family;
  if(['felino','canídeo','dino','dinochifre','dinoespinho','dinocauda'].includes(family)){
    const long=family==='dino'||family==='dinochifre'||family==='dinoespinho'||family==='dinocauda';
    box(long?2.2:1.55,.82*size,1.0*size,fur,0,.85*size,0,g);box(.78*size,.76*size,.72*size,fur,.9*size,1.18*size,-.04*size,g);box(.8*size,.16*size,.16*size,accent,1.25*size,1.16*size,.34*size,g);sphere(.085*size,mats.black,1.2*size,1.34*size,.34*size,g,8);
    for(const dx of [-.65,.58])for(const dz of [-.34,.34])box(.23*size,.82*size,.23*size,fur,dx,-.05*size,dz*size,g);
    box(long?1.35:.75,.18*size,.2*size,fur,-1.35*size,.82*size,0,g);
    if(family==='dinochifre'){for(const dz of [-.22,.22])box(.45*size,.12*size,.12*size,accent,1.13*size,1.65*size,dz*size,g);box(.12*size,.35*size,.12*size,accent,.8*size,1.64*size,0,g)}
    if(family==='dinoespinho')for(let k=0;k<5;k++)box(.2*size,.6*size,.16*size,accent,-.6*size+k*.38*size,1.48*size,0,g);
    if(family==='dinocauda')box(.9*size,.18*size,.18*size,fur,-1.75*size,.82*size,0,g);
  }else if(['ave','avecolorida','voador'].includes(family)){
    sphere(.55*size,fur,0,.92*size,0,g,12);sphere(.36*size,fur,.2*size,1.42*size,0,g,10);box(.55*size,.12*size,.14*size,accent,.57*size,1.4*size,0,g);sphere(.065*size,mats.black,.35*size,1.5*size,.25*size,g,8);
    const wing=box(.12*size,.65*size,.8*size, family==='avecolorida'?mat(0x167cb2):dark,-.12*size,1.05*size,.48*size,g);wing.rotation.x=-.2;
    box(.12*size,.65*size,.8*size,family==='avecolorida'?mat(0xe9c338):dark,-.12*size,1.05*size,-.48*size,g);for(const dz of [-.17,.17])box(.09*size,.5*size,.09*size,dark,0,.25*size,dz*size,g);
  }else if(['mamute'].includes(family)){
    sphere(1.1*size,fur,0,1.12*size,0,g,12);sphere(.67*size,fur,.84*size,1.45*size,0,g,12);for(const dz of [-.36,.36]){const tusk=new THREE.Mesh(new THREE.ConeGeometry(.15*size,.9*size,8),accent);tusk.position.set(1.22*size,1.04*size,dz*size);tusk.rotation.z=-1.15;g.add(tusk)}for(const dx of [-.62,.62])for(const dz of [-.34,.34])box(.28*size,1.2*size,.28*size,dark,dx*size,.18*size,dz*size,g);sphere(.085*size,mats.black,1.12*size,1.56*size,.28*size,g,8);
  }else if(['tatu','anta'].includes(family)){
    sphere(.94*size,fur,0,1.0*size,0,g,12);const shell=sphere(.76*size,accent,-.05*size,1.36*size,0,g,12);shell.scale.set(1.1,.75,.8);sphere(.38*size,fur,.72*size,1.07*size,0,g,10);for(const dx of [-.52,.52])for(const dz of [-.33,.33])box(.22*size,.7*size,.22*size,dark,dx*size,.2*size,dz*size,g);
  }else if(['serpente'].includes(family)){
    for(let k=0;k<7;k++){const s=sphere((.34-k*.025)*size, k%2?fur:dark,-.8*size+k*.28*size,.55*size,Math.sin(k*.7)*.28*size,g,8);s.scale.set(1,.8,1)}sphere(.32*size,fur,1.02*size,.55*size,0,g,9);sphere(.06*size,mats.black,1.15*size,.68*size,.22*size,g,8);
  }else if(['aquático','peixe'].includes(family)){
    const s=sphere(.75*size,fur,0,.8*size,0,g,12);s.scale.set(1.35,.62,.68);const tail=new THREE.Mesh(new THREE.ConeGeometry(.38*size,.7*size,4),accent);tail.position.set(-1.05*size,.8*size,0);tail.rotation.z=Math.PI/2;g.add(tail);sphere(.07*size,mats.black,.72*size,.9*size,.24*size,g,8);
  }else{
    sphere(.75*size,fur,0,.91*size,0,g,11);sphere(.4*size,fur,.67*size,1.22*size,0,g,10);for(const dx of [-.48,.48])for(const dz of [-.32,.32])box(.2*size,.75*size,.2*size,dark,dx*size,.2*size,dz*size,g);sphere(.07*size,mats.black,.84*size,1.3*size,.24*size,g,8);
    if(family==='roedor'){box(.15*size,.1*size,.85*size,dark,-.95*size,.9*size,0,g);for(let k=0;k<2;k++)sphere(.22*size,accent,.72*size,1.55*size,(k?-.22:.22)*size,g,8)}
    if(family==='primata'){const tail=box(.14*size,.14*size,1.3*size,dark,-.85*size,.9*size,0,g);tail.rotation.z=-.3}
    if(family==='tamanduá'){const snout=box(.85*size,.3*size,.35*size,dark,1.1*size,.96*size,0,g);snout.rotation.z=-.15}
    if(family==='lontra')box(.13*size,.14*size,.8*size,dark,-.94*size,.8*size,0,g);
  }
  animals.push(g);return g;
}
for(let i=0;i<500;i++){
  const info=catalog[i],ang=rng()*Math.PI*2,rad=12+Math.sqrt(rng())*105;let x=Math.cos(ang)*rad,z=Math.sin(ang)*rad;
  if(Math.abs(x-21)<10)x+=x<21?-13:13;
  const scale=info.family.includes('dino')?(.75+rng()*.8):(.65+rng()*.65);
  createCreature(info,x,z,scale);
}

// Blocks that can be placed/removed in the player's field of view.
const blocks=[],blockGeo=new THREE.BoxGeometry(1.5,1.5,1.5),blockMats=[mats.soil,mats.plank,mats.stone,mat(0xd4a942),mats.leaf,mats.gold];
const raycaster=new THREE.Raycaster();raycaster.far=8;
const cross=new THREE.Vector2(0,0);
const aimLine=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.53,1.53,1.53)),new THREE.LineBasicMaterial({color:0xdfff69,transparent:true,opacity:.85}));aimLine.visible=false;scene.add(aimLine);
const hand=new THREE.Group();camera.add(hand);scene.add(camera);
box(.22,.22,.68,mats.wood,.32,-.32,-.6,hand);box(.17,.45,.25,mats.gold,.32,-.12,-.48,hand);

camera.position.set(0,groundAt(0,0)+3.1,13);let yaw=0,pitch=-.12,started=false,keys={},selected=0,targetCreature=null,targetBlock=null;
const items=[['🏷️','Plaquinha de nome'],['🟫','Terra'],['🪵','Madeira'],['⛏️','Picareta'],['🌽','Milho'],['🏮','Lanterna'],['🌱','Muda'],['📦','Baú']];
const hotbar=document.querySelector('#hotbar');items.forEach((it,i)=>{const s=document.createElement('div');s.className='slot'+(!i?' selected':'');s.innerHTML=`<div class="icon">${it[0]}</div><small>${i+1}</small>${i===0?'<em>∞</em>':''}`;s.onclick=()=>selectSlot(i);hotbar.appendChild(s)});
function showToast(t){const el=document.querySelector('#toast');el.textContent=t;el.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>el.classList.remove('show'),1800)}
function selectSlot(i){selected=i;[...hotbar.children].forEach((s,n)=>s.classList.toggle('selected',n===i));showToast(items[i][1])}
function modalOpen(){if(!targetCreature)return showToast('Aponte para uma criatura e chegue mais perto');document.querySelector('#nameModal').style.display='block';const input=document.querySelector('#nameInput');input.value=targetCreature.userData.customName||'';input.placeholder=targetCreature.userData.name;input.focus()}
function modalClose(){document.querySelector('#nameModal').style.display='none'}
document.querySelector('#cancelName').onclick=modalClose;
document.querySelector('#saveName').onclick=()=>{const n=document.querySelector('#nameInput').value.trim();if(n&&targetCreature){targetCreature.userData.customName=n;localStorage.setItem(`bioma-name-${targetCreature.userData.id}`,n);showToast(`${targetCreature.userData.name} agora se chama ${n}!`)}modalClose()};
document.querySelector('#playBtn').onclick=()=>{started=true;document.querySelector('#menu').classList.add('hidden');showToast('Bem-vindo! Explore o Brasil selvagem. Clique no mundo para olhar.')};
document.querySelector('#creaturesBtn').onclick=()=>showToast('Guia de campo: 500 criaturas para descobrir!');
document.querySelector('#cameraBtn').onclick=()=>{camera.position.y+=pitch===-.12?1.5:-1.5;pitch=pitch===-.12?-.27:-.12};
document.querySelector('#soundBtn').onclick=()=>showToast('Floresta viva: explore e descubra os sons');

addEventListener('keydown',e=>{keys[e.code]=true;if(/^Digit[1-8]$/.test(e.code))selectSlot(+e.code.slice(5)-1);if(e.code==='KeyE'){e.preventDefault();if(selected===0)modalOpen();else useSelected()}if(e.code==='Escape')modalClose()});addEventListener('keyup',e=>keys[e.code]=false);
function aim(){raycaster.setFromCamera(cross,camera);const hits=raycaster.intersectObjects(animals,true);targetCreature=null;if(hits.length){let o=hits[0].object;while(o&&!o.userData.name)o=o.parent;if(o&&o.userData.name&&camera.position.distanceTo(o.position)<8)targetCreature=o}
  const blockHits=raycaster.intersectObjects(blocks,false);targetBlock=blockHits.length?blockHits[0].object:null;
  if(targetCreature){aimLine.visible=false;document.querySelector('#locationName').textContent=targetCreature.userData.customName||targetCreature.userData.name}else{aimLine.visible=!!targetBlock;if(targetBlock){aimLine.position.copy(targetBlock.position);document.querySelector('#locationName').textContent='BLOCO DE '+(targetBlock.userData.label||'TERRA')}else document.querySelector('#locationName').textContent=biomeAt(camera.position.x,camera.position.z)}
}
function useSelected(){aim();if(selected===0)return modalOpen();if(selected===3){if(targetBlock){scene.remove(targetBlock);blocks.splice(blocks.indexOf(targetBlock),1);showToast('Bloco minerado!')}else showToast('Aponte para um bloco para minerar');return}if(selected===4&&targetCreature){showToast(`${targetCreature.userData.customName||targetCreature.userData.name} adorou o milho!`);return}
  const placeMat=blockMats[[0,1,2,3,4,5,6,7][selected]-1]||mats.plank;const pos=targetBlock?targetBlock.position.clone().add(new THREE.Vector3(0,1.5,0)):camera.position.clone().add(new THREE.Vector3(-Math.sin(yaw)*3,-1,-Math.cos(yaw)*3));const b=new THREE.Mesh(blockGeo,placeMat);b.position.set(Math.round(pos.x/1.5)*1.5,Math.max(groundAt(pos.x,pos.z)+.8,Math.round(pos.y/1.5)*1.5),Math.round(pos.z/1.5)*1.5);b.castShadow=true;b.receiveShadow=true;b.userData.label=items[selected][1];scene.add(b);blocks.push(b);showToast(items[selected][1]+' colocado!')}
renderer.domElement.addEventListener('mousedown',e=>{if(!started)return;if(e.button===0){if(selected===3)useSelected();else if(selected===0)modalOpen();else{renderer.domElement.requestPointerLock?.()}}else if(e.button===2)useSelected()});renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());
renderer.domElement.addEventListener('click',()=>{if(started&&document.pointerLockElement!==renderer.domElement)renderer.domElement.requestPointerLock?.()});
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===renderer.domElement){yaw-=e.movementX*.002;pitch=Math.max(-1.05,Math.min(.35,pitch-e.movementY*.002))}});

const joy=document.querySelector('#joystick'),stick=joy.querySelector('.stick');let joyX=0,joyY=0,joyActive=false;
joy.addEventListener('pointerdown',e=>{joyActive=true;joy.setPointerCapture(e.pointerId)});joy.addEventListener('pointermove',e=>{if(!joyActive)return;const r=joy.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;joyX=Math.max(-1,Math.min(1,x/45));joyY=Math.max(-1,Math.min(1,y/45));stick.style.transform=`translate(${joyX*27}px,${joyY*27}px)`});joy.addEventListener('pointerup',()=>{joyActive=false;joyX=joyY=0;stick.style.transform=''});
let touchX=0,touchY=0,touching=false;renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){touching=true;touchX=e.clientX;touchY=e.clientY}});renderer.domElement.addEventListener('pointermove',e=>{if(touching&&e.pointerType==='touch'){yaw-=(e.clientX-touchX)*.006;pitch=Math.max(-1,Math.min(.3,pitch-(e.clientY-touchY)*.006));touchX=e.clientX;touchY=e.clientY}});renderer.domElement.addEventListener('pointerup',()=>touching=false);
function biomeAt(x,z){if(Math.abs(x-21)<9)return'RIO AMAZONAS';if(x>48)return'PANTANAL';if(z>45)return'MATA ATLÂNTICA';if(z<-45)return'AMAZÔNIA';return'CERRADO VIVO'}
let time=0;
function animate(){requestAnimationFrame(animate);const dt=Math.min(.04,renderer.clock?.getDelta?.()||.016);time+=dt;
  if(started){let f=(keys.KeyW?1:0)-(keys.KeyS?1:0)-joyY,s=(keys.KeyD?1:0)-(keys.KeyA?1:0)+joyX;if(f||s){const l=Math.hypot(f,s);f/=l;s/=l;const speed=(keys.ShiftLeft?12:8)*dt;camera.position.x+=(Math.sin(yaw)*f+Math.cos(yaw)*s)*speed;camera.position.z+=(Math.cos(yaw)*f-Math.sin(yaw)*s)*speed;camera.position.x=Math.max(-worldRadius+4,Math.min(worldRadius-4,camera.position.x));camera.position.z=Math.max(-worldRadius+4,Math.min(worldRadius-4,camera.position.z));if(Math.abs(camera.position.x-21)<6)camera.position.x+=camera.position.x<21?-4:4}
    const targetY=groundAt(camera.position.x,camera.position.z)+3.15;camera.position.y+=(targetY-camera.position.y)*Math.min(1,dt*7);camera.rotation.set(pitch,yaw,0,'YXZ');aim();hand.rotation.x=Math.sin(time*10)*(f||s?.025:0);}
  animals.forEach((a,i)=>{const u=a.userData,d=Math.hypot(u.x-camera.position.x,u.z-camera.position.z);a.visible=d<135;if(!a.visible)return;const p=time*.42+u.phase;a.position.x=u.x+Math.sin(p)*.45;a.position.z=u.z+Math.cos(p*.7)*.35;a.position.y=groundAt(a.position.x,a.position.z)+Math.abs(Math.sin(p*2))*.05;a.rotation.y=Math.sin(p)*.3;});
  river.position.y=.02+Math.sin(time*1.3)*.025;river.material.opacity=.81+Math.sin(time*1.7)*.025;renderer.render(scene,camera)}
const clock=new THREE.Clock();renderer.clock=clock;animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
