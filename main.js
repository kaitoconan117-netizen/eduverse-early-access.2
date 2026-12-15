import * as THREE from 'three';
import { connectMultiplayer } from './network.js';

const mount = document.querySelector('#game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9db9d4);
scene.fog = new THREE.Fog(0x9db9d4, 24, 95);
const camera = new THREE.PerspectiveCamera(58, innerWidth/innerHeight, .1, 180);
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdcecff,0x5a5268,2.0));
const sun = new THREE.DirectionalLight(0xffe3b6,3.0);
sun.position.set(-12,22,10); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); scene.add(sun);

const mat=(color,roughness=.8,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const groundMat=mat(0x6d987d), stone=mat(0x8795a6), gold=mat(0xe6c47d,.35,.55);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(220,220),groundMat); ground.rotation.x=-Math.PI/2; ground.position.y=-.12; ground.receiveShadow=true; scene.add(ground);

// Stylized fantasy academy in the distance
function box(w,h,d,m,x,y,z){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o;}
function cone(r,h,m,x,y,z,n=6){const o=new THREE.Mesh(new THREE.ConeGeometry(r,h,n),m);o.position.set(x,y,z);o.castShadow=true;scene.add(o);return o;}
const castleMat=mat(0xc8c8d6), roofMat=mat(0x596d9c), dark=mat(0x394766);
box(12,8,8,castleMat,0,4,-32); box(16,1,10,stone,0,8.3,-32);
for(const x of [-6,6]){box(3,12,3,castleMat,x,6,-32);cone(2.2,4,roofMat,x,14,-32,5);}
box(4,13,4,castleMat,0,10,-32);cone(3,5,gold,0,19,-32,6);
for(let i=-2;i<=2;i++){const win=box(.55,1.5,.12,dark,i*2.2,4.8,-27.9);win.rotation.z=0;}
for(let i=0;i<22;i++){const x=(Math.random()-.5)*75,z=-10-Math.random()*65;const trunk= new THREE.Mesh(new THREE.CylinderGeometry(.18,.28,2.4,6),mat(0x6a4e42));trunk.position.set(x,1.1,z);scene.add(trunk);const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.4+Math.random(),1),mat([0x4d826d,0x6b9b79,0x789d91][i%3]));crown.position.set(x,3,z);crown.castShadow=true;scene.add(crown);}

// Floating islands and crystals
for(let i=0;i<7;i++){const x=(i-3)*10,z=-18-(i%3)*12;const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(2.3,0),mat(0x687c9b));rock.position.set(x,9+(i%2)*2,z);rock.scale.set(1.2,.55,1);scene.add(rock);const crystal=new THREE.Mesh(new THREE.OctahedronGeometry(.8),new THREE.MeshStandardMaterial({color:0x8de8ff,emissive:0x267da5,emissiveIntensity:1.5,roughness:.2}));crystal.position.set(x,11+(i%2)*2,z);scene.add(crystal);}

// Path and stones
for(let i=0;i<14;i++){const p=new THREE.Mesh(new THREE.CylinderGeometry(.8,.9,.18,6),stone);p.position.set((Math.random()-.5)*4,.02,-i*3-2);p.rotation.y=Math.random();scene.add(p);}

// Player: original stylized low-poly fantasy adventurer, assembled from shapes
const player=new THREE.Group(); scene.add(player);
const skin=mat(0xf0c6a6), hair=mat(0x27334f), robe=mat(0x344f83), trim=mat(0xe6c47d), boots=mat(0x302c3c);
const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.8,4,8),robe);torso.position.y=1.45;torso.castShadow=true;player.add(torso);
const head=new THREE.Mesh(new THREE.SphereGeometry(.38,12,10),skin);head.position.y=2.35;head.castShadow=true;player.add(head);
const hairTop=new THREE.Mesh(new THREE.SphereGeometry(.4,10,8,0,Math.PI*2,0,Math.PI*.58),hair);hairTop.position.set(0,2.48,-.04);player.add(hairTop);
const fringe=new THREE.Mesh(new THREE.BoxGeometry(.55,.18,.22),hair);fringe.position.set(0,2.34,.28);player.add(fringe);
const cape=new THREE.Mesh(new THREE.ConeGeometry(.65,1.35,5),mat(0x6b4b91));cape.position.set(0,1.25,-.42);cape.rotation.x=-.18;player.add(cape);
const belt=new THREE.Mesh(new THREE.TorusGeometry(.39,.055,6,12),trim);belt.position.y=1.2;belt.rotation.x=Math.PI/2;player.add(belt);
for(const side of [-1,1]){const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.55,3,6),robe);arm.position.set(side*.58,1.48,0);arm.rotation.z=side*.18;player.add(arm);const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.16,.55,3,6),boots);leg.position.set(side*.22,.48,0);player.add(leg);}
const staff=new THREE.Group();const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.045,.07,1.8,7),mat(0x76513a));shaft.position.y=.85;staff.add(shaft);const orb=new THREE.Mesh(new THREE.IcosahedronGeometry(.25,1),new THREE.MeshStandardMaterial({color:0x8ceaff,emissive:0x329bc7,emissiveIntensity:2}));orb.position.y=1.85;staff.add(orb);staff.position.set(.85,.1,.05);player.add(staff);
player.position.set(0,0,4);

// Quest crystal
const crystalGroup=new THREE.Group();crystalGroup.position.set(0,1.4,-13);scene.add(crystalGroup);
const questCrystal=new THREE.Mesh(new THREE.OctahedronGeometry(.9),new THREE.MeshStandardMaterial({color:0x9bf1ff,emissive:0x36b8e5,emissiveIntensity:2,metalness:.2,roughness:.15}));questCrystalGroupAdd();
function questCrystalGroupAdd(){crystalGroup.add(questCrystal);const ring=new THREE.Mesh(new THREE.TorusGeometry(1.3,.035,8,48),gold);ring.rotation.x=Math.PI/2;crystalGroup.add(ring);}
const ringLight=new THREE.PointLight(0x70dfff,5,9);ringLight.position.set(0,1,0);crystalGroup.add(ringLight);

// Training slimes
const slimes=[];
for(let i=0;i<3;i++){const g=new THREE.Group();const body=new THREE.Mesh(new THREE.SphereGeometry(.65,12,10),new THREE.MeshStandardMaterial({color:[0x7ad7c0,0x9c9cff,0xf1a6bb][i],roughness:.35}));body.scale.y=.8;body.position.y=.55;body.castShadow=true;g.add(body);const eyeMat=mat(0x20263c);for(let s of [-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.07,8,8),eyeMat);e.position.set(s*.2,.68,.52);g.add(e);}g.position.set((i-1)*3,0,-8-i*2);scene.add(g);slimes.push(g);}

// Decorative lanterns
for(const x of [-7,7]){for(let z=-4;z>-25;z-=7){box(.18,3,.18,dark,x,1.5,z);const l=new THREE.Mesh(new THREE.SphereGeometry(.18,8,8),new THREE.MeshStandardMaterial({color:0xffd68a,emissive:0xffa63a,emissiveIntensity:1.4}));l.position.set(x,3.2,z);scene.add(l);}}

const keys={};let started=false,quizOpen=false,attackPulse=0,velocityY=0,grounded=true,playerName='Pengembara',questDone=false;
const toast=document.querySelector('#toast');
function notify(msg){toast.textContent=msg;toast.classList.remove('hidden');clearTimeout(notify.t);notify.t=setTimeout(()=>toast.classList.add('hidden'),2600);}
function openQuiz(){if(quizOpen||questDone)return;quizOpen=true;document.querySelector('#quizModal').classList.remove('hidden');}
function closeQuiz(){quizOpen=false;document.querySelector('#quizModal').classList.add('hidden');}
function answer(value){const fb=document.querySelector('#quizFeedback');if(value===56){fb.textContent='Betul! Anda memperoleh 100 EXP dan Kristal Ilmu telah diaktifkan.';questDone=true;document.querySelector('.xp i').style.width='100%';setTimeout(()=>{closeQuiz();notify('QUEST SELESAI · +100 EXP · Kristal Ilmu diperoleh!');},1500);}else{fb.textContent='Belum tepat. Cuba lagi — 7 × 8 = ?';}}
document.querySelectorAll('#answers button').forEach(b=>b.remove());
[48,54,56,64].forEach(n=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>answer(n);document.querySelector('#answers').appendChild(b);});
document.querySelector('#startBtn').onclick=()=>{playerName=document.querySelector('#playerName').value.trim()||'Pengembara';document.querySelector('#welcome').classList.add('hidden');document.querySelector('#hud').classList.remove('hidden');document.querySelector('#mobileControls').classList.remove('hidden');document.querySelector('#hudName').textContent=playerName;started=true;notify('Selamat datang, '+playerName+'! Terokai dunia dan dekati Kristal Ilmu.');};
document.querySelector('#closeQuiz').onclick=closeQuiz;
document.querySelector('#questBtn').onclick=()=>notify(questDone?'Ujian Pengetahuan Pertama: Selesai':'Objektif: Dekati Kristal Ilmu yang bercahaya.');
document.querySelector('#menuBtn').onclick=()=>document.querySelector('#menuModal').classList.remove('hidden');
document.querySelector('#closeMenu').onclick=()=>document.querySelector('#menuModal').classList.add('hidden');
document.querySelector('#mapBtn').onclick=()=>notify('Peta dunia: Akademi Eldoria · kawasan latihan.');
document.querySelector('#inventoryBtn').onclick=()=>notify(questDone?'Inventori: Kristal Ilmu ×1':'Inventori anda masih kosong.');
document.querySelector('#learnBtn').onclick=()=>{document.querySelector('#menuModal').classList.add('hidden');openQuiz();};
document.querySelector('#feedbackBtn').onclick=()=>{const v=prompt('Kongsi maklum balas atau laporan pepijat:');if(v)notify('Terima kasih! Maklum balas dicatat dalam sesi ini.');};
document.querySelector('#jumpBtn').onclick=()=>{if(grounded){velocityY=7;grounded=false;}};
document.querySelector('#attackBtn').onclick=()=>{attackPulse=.35;notify('Sihir asas dilepaskan!');};
document.querySelectorAll('[data-move]').forEach(b=>{const k=b.dataset.move;b.addEventListener('pointerdown',e=>{e.preventDefault();keys['mobile_'+k]=true;});['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>keys['mobile_'+k]=false));});
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Space'&&started&&!quizOpen&&grounded){velocityY=7;grounded=false;}if(e.code==='Escape'){closeQuiz();document.querySelector('#menuModal').classList.add('hidden');}});
addEventListener('keyup',e=>keys[e.code]=false);
renderer.domElement.addEventListener('pointerdown',()=>{if(started&&!quizOpen){attackPulse=.35;}});

// Optional WebSocket multiplayer. Server URL is configured in src/config.js.
let network=null;
connectMultiplayer(playerName, (state)=>{if(state?.players)document.querySelector('#onlineCount').textContent=state.players.length;}).then(c=>network=c).catch(()=>{});

const clock=new THREE.Clock();
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04),t=clock.elapsedTime;
 crystalGroup.rotation.y+=dt*.65;questCrystal.position.y=Math.sin(t*2)*.15;ringLight.intensity=4.5+Math.sin(t*3)*1.2;
 slimes.forEach((s,i)=>{s.position.y=Math.abs(Math.sin(t*2+i))*.18;s.rotation.y=Math.sin(t+i)*.25;});
 if(started&&!quizOpen){let x=0,z=0;if(keys.KeyW||keys.ArrowUp||keys.mobile_forward)z-=1;if(keys.KeyS||keys.ArrowDown||keys.mobile_back)z+=1;if(keys.KeyA||keys.ArrowLeft||keys.mobile_left)x-=1;if(keys.KeyD||keys.ArrowRight||keys.mobile_right)x+=1;const moving=x!==0||z!==0;if(moving){const len=Math.hypot(x,z);x/=len;z/=len;player.position.x+=x*5*dt;player.position.z+=z*5*dt;player.rotation.y=Math.atan2(x,z);torso.position.y=1.45+Math.sin(t*12)*.035;}else torso.position.y=1.45;
 velocityY-=18*dt;player.position.y+=velocityY*dt;if(player.position.y<=0){player.position.y=0;velocityY=0;grounded=true;}
 player.position.x=THREE.MathUtils.clamp(player.position.x,-22,22);player.position.z=THREE.MathUtils.clamp(player.position.z,-45,10);
 const target=new THREE.Vector3(player.position.x,player.position.y+2.2,player.position.z+6.5);camera.position.lerp(target,1-Math.pow(.001,dt));camera.lookAt(player.position.x,player.position.y+1.2,player.position.z-2);
 if(player.position.distanceTo(crystalGroup.position)<2.4&&!questDone){openQuiz();}
 if(network?.sendPosition)network.sendPosition({x:player.position.x,y:player.position.y,z:player.position.z,rotation:player.rotation.y});
 }
 if(attackPulse>0){attackPulse-=dt;staff.rotation.z=Math.sin(attackPulse*18)*.25;}else staff.rotation.z=0;
 renderer.render(scene,camera);
}
camera.position.set(0,5,12);camera.lookAt(0,1,-4);animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));});
