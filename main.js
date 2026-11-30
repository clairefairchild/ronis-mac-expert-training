import * as THREE from './three.module.js';

// Training facts are mapped to the Mac Expert "Making a Mac Bowl" subtitles.
// The five-topping ticket is a practice scenario to exercise the video's >4 rule.
const chapters = [
  ['One of Us','Team introduction and expectations'],
  ["Don't Be Dirty",'Cleaning and food safety'],
  ['The Product','Ingredients and preparation'],
  ['The Menu','Making a Mac Bowl is playable'],
  ['Order Taking','Guest journey and POS'],
  ['MacCares','Team and community care']
];
const steps = [
  {title:'Read the ticket',prompt:'Look at the training order before you start. Click the order screen.',station:'ticket',tip:'Confirm cheddar, brisket, and five toppings.'},
  {title:'Scoop noodles',prompt:'Click the noodle bin for a heaping scoop.',station:'noodles',tip:'The lesson begins with a heaping noodle scoop.'},
  {title:'Level the noodles',prompt:'What do you do before pouring the noodles?',choices:['Shake until flat','Leave the scoop heaped'],answer:0,why:'A little shake levels the heaping scoop before it goes in the bowl.'},
  {title:'Fill the bowl',prompt:'Click the bowl to pour in the noodles.',station:'bowl',tip:'Noodles go into the bowl first.',effect:'noodles'},
  {title:'Scoop cheddar',prompt:'The ticket says cheddar. Click the cheddar pot.',station:'cheese',tip:'Use the cheese selected on the ticket.'},
  {title:'Level the ladle',prompt:'How should the cheese ladle be readied?',choices:['Let it drip, then shake until flat','Pour immediately while overflowing'],answer:0,why:'The lesson says to let it drip and shake it a little until flat.'},
  {title:'Empty the ladle',prompt:'How do you finish pouring the cheese?',choices:['Tip the ladle back for every bit','Stop when the first pour slows'],answer:0,why:'Tip the ladle back. Getting every bit out can take a couple extra seconds.',effect:'cheese'},
  {title:'Get a clean spatula',prompt:'Click the spatula in the cleaning well.',station:'well',tip:'The spatula comes from the cleaning well.'},
  {title:'Mix the cheese',prompt:'Which motion helps you learn the fold?',choices:['Three pushes, one pullback, rotate bowl','One fast circle around the rim'],answer:0,why:'Three pushes and one pullback while slowly rotating the bowl is the lesson’s suggested learning motion.'},
  {title:'Coat every noodle',prompt:'Click the bowl to complete the fold and coat the noodles.',station:'bowl',tip:'Fold back and forth until every noodle is coated.',effect:'mixed'},
  {title:'Check the order screen',prompt:'Click the screen again for the selected meat.',station:'ticket',tip:'The demonstration checks the screen before adding meat.'},
  {title:'Add brisket',prompt:'Click the brisket tray for a full leveled scoop.',station:'meat',tip:'Meat always gets a full scoop, even with many toppings.',effect:'meat'},
  {title:'Place the meat',prompt:'Where should the brisket go?',choices:['Spread across the top','One pile in the center'],answer:0,why:'Spread the meat throughout the top rather than plopping it in one pile.'},
  {title:'Portion five toppings',prompt:'The ticket has more than four toppings. Choose the portion for each topping.',choices:['Half portion each','Full portion each'],answer:0,why:'For more than four toppings, use half portions of each topping. This does not reduce the paid meat portion.',effect:'toppings'},
  {title:'Cover the bowl',prompt:'How should you place those toppings?',choices:['Edges first, then center','Center only'],answer:0,why:'The lesson starts at the edges, then fills the center for edge-to-edge coverage.'},
  {title:'Finish with cheese',prompt:'Which cheese belongs on top?',choices:['Cheddar, matching the base','A different cheese'],answer:0,why:'Every bowl gets a top cheese layer corresponding to the customer’s original choice.',effect:'top-cheese'},
  {title:'Use the shaker',prompt:'When do shaker toppings go on?',choices:['After the cheese layer','Before the cheese layer'],answer:0,why:'The lesson applies shaker toppings after the cheese layer to help with baking.',effect:'shaker'},
  {title:'Place at the oven',prompt:'How far should the bowl enter the oven?',choices:['No more than halfway','All the way inside'],answer:0,why:'The video says no more than halfway into the oven entrance.'},
  {title:'Send the bowl',prompt:'Click the oven to place this bowl.',station:'oven',tip:'Place the bowl no more than halfway into the entrance.',effect:'oven'}
];
const positions = {ticket:-4.1,noodles:-3.08,cheese:-2.05,well:-1.02,bowl:0,meat:1.15,toppings:2.28,shaker:3.35,oven:4.45};
const labels = {ticket:'Order screen',noodles:'Noodles',cheese:'Cheddar',well:'Cleaning well',bowl:'Bowl',meat:'Brisket',toppings:'Toppings',shaker:'Shaker',oven:'Oven'};
const $ = id => document.getElementById(id);
let mode='ready', step=0, mistakes=0, demoTimer=null, hovered=null, mouseDown=null, yaw=0, pitch=-.17, last=performance.now(), moving=new Set(), transitioning=false;
const renderer = new THREE.WebGLRenderer({canvas:$('world'),antialias:true,powerPreference:'low-power'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x263440);scene.fog=new THREE.Fog(0x263440,12,24);
const camera=new THREE.PerspectiveCamera(66,1,.08,50);camera.position.set(0,1.82,3.65);
scene.add(new THREE.HemisphereLight(0xcce7ff,0x334054,2.2));
const light=new THREE.DirectionalLight(0xffdfb3,2.5);light.position.set(-3,8,5);light.castShadow=true;light.shadow.mapSize.set(1024,1024);light.shadow.camera.left=-8;light.shadow.camera.right=8;light.shadow.camera.top=8;light.shadow.camera.bottom=-8;scene.add(light);
const mat=(c,metalness=0,roughness=.76)=>new THREE.MeshStandardMaterial({color:c,metalness,roughness});
const steel=mat(0xa6b2b9,.65,.28),dark=mat(0x23303b,.2,.55),wood=mat(0x8e5b36),cream=mat(0xf4e2bc),noodle=mat(0xe9b960),cheese=mat(0xf5a83c),brisket=mat(0x81432f),green=mat(0x6f9a56),orange=mat(0xe46f3f);
const clickables=[], stations={}, anchors={};
function mesh(geo,material,x,y,z,parent=scene){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function box(w,h,d,material,x,y,z,parent){return mesh(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent)}
function cylinder(rt,rb,h,material,x,y,z,parent){return mesh(new THREE.CylinderGeometry(rt,rb,h,32),material,x,y,z,parent)}
function register(name,group){stations[name]=group;group.traverse(o=>{if(o.isMesh){o.userData.station=name;clickables.push(o)}});anchors[name]=new THREE.Vector3(positions[name],1.5,-.78)}
box(20,.12,12,mat(0x3e4950),0,-.1,0);box(11,.16,1.7,steel,.15,.89,-1.05);box(11,.8,.17,dark,.15,.46,-1.88);box(11,.08,.23,wood,.15,1.03,-.15);box(11,2.6,.12,mat(0x334454),.15,2.2,-2.1);for(let i=-5;i<=5;i+=2){box(.06,2.4,.08,steel,i,2.1,-2.01)}
// Each station is made from original primitives, with no model-viewer assets.
for(const [name,x] of Object.entries(positions)){
 const g=new THREE.Group();g.position.set(x,0,0);scene.add(g);
 box(.88,.04,.66,mat(0x17232e),0,.99,-1.03,g);
 if(name==='ticket'){
  box(.72,.55,.06,dark,0,1.39,-1.15,g);box(.63,.44,.01,mat(0x94cad2),0,1.39,-1.11,g);
  for(let i=0;i<4;i++)box(.43,.025,.012,mat(i===0?0xffe8a6:0x42667b),0,1.5-i*.085,-1.09,g);
  box(.06,.29,.1,steel,0,1.09,-1.2,g);
 }else if(name==='noodles'||name==='meat'||name==='toppings'){
  box(.73,.15,.54,steel,0,1.12,-1.02,g);box(.63,.04,.44,name==='noodles'?noodle:name==='meat'?brisket:green,0,1.21,-1.02,g);
  for(let i=0;i<8;i++){const a=i*2.4;mesh(new THREE.SphereGeometry(.035,8,6),name==='noodles'?cream:name==='meat'?brisket:i%2?orange:green,Math.sin(a)*.23,1.26,-1.02+Math.cos(a)*.15,g)}
  box(.35,.025,.08,steel,.12,1.31,-.71,g);
 }else if(name==='cheese'){
  cylinder(.29,.29,.23,steel,0,1.12,-1.05,g);cylinder(.25,.25,.012,cheese,0,1.25,-1.05,g);box(.35,.035,.07,steel,.27,1.37,-1.0,g);
 }else if(name==='well'){
  box(.6,.13,.47,steel,0,1.11,-1.03,g);box(.48,.02,.35,mat(0x435960),0,1.19,-1.03,g);box(.07,.45,.05,mat(0x624639),.06,1.42,-1.04,g);box(.22,.07,.05,steel,.06,1.22,-1.04,g);
 }else if(name==='bowl'){
  const bowl=cylinder(.32,.22,.20,cream,0,1.12,-1.03,g);bowl.material=mat(0xf7e4bd);cylinder(.26,.26,.012,mat(0x775737),0,1.225,-1.03,g);
 }else if(name==='shaker'){
  cylinder(.11,.12,.4,mat(0xc5d2d1),0,1.27,-1.02,g);cylinder(.12,.12,.05,steel,0,1.5,-1.02,g);
 }else if(name==='oven'){
  box(.95,.64,.92,dark,0,1.2,-1.25,g);box(.78,.23,.04,mat(0x13191d),0,1.14,-.77,g);box(.7,.055,.38,steel,0,1.03,-.74,g);box(.73,.08,.05,orange,0,1.48,-.77,g);
 }
 register(name,g);
}
const bowlVisual=new THREE.Group();bowlVisual.position.set(0,1.23,-1.03);scene.add(bowlVisual);
function addFood(type){let material=type==='noodles'?noodle:type==='cheese'||type==='top-cheese'?cheese:type==='meat'?brisket:type==='toppings'?green:orange;let n=type==='noodles'?15:type==='toppings'?12:8;let y={noodles:.025,cheese:.055,mixed:.065,meat:.085,toppings:.11,'top-cheese':.14,shaker:.17}[type]||.06;if(type==='mixed')return;
 for(let i=0;i<n;i++){const a=i*2.399,r=Math.sqrt((i+.5)/n)*.24;const m=mesh(new THREE.SphereGeometry(type==='noodles'?.056:.038,8,6),material,Math.cos(a)*r,y,Math.sin(a)*r,bowlVisual);m.scale.set(type==='noodles'?1.7:1,.46,1)} }
function updateBowl(type){if(type==='oven'){bowlVisual.position.set(4.45,1.12,-.75);return}addFood(type)}
function resetBowl(){while(bowlVisual.children.length){const o=bowlVisual.children[0];bowlVisual.remove(o);o.geometry.dispose()}bowlVisual.position.set(0,1.23,-1.03)}
const raycaster=new THREE.Raycaster(),mouse=new THREE.Vector2(),project=new THREE.Vector3();
function stationFromPointer(e){const rect=renderer.domElement.getBoundingClientRect();mouse.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);raycaster.setFromCamera(mouse,camera);return raycaster.intersectObjects(clickables,false)[0]?.object.userData.station}
function lookAtStation(name){const x=positions[name];if(window.matchMedia('(max-width:580px)').matches){camera.position.x=x;camera.position.z=2.45}const dx=x-camera.position.x,dz=-1.05-camera.position.z,dy=1.15-camera.position.y;yaw=Math.atan2(-dx,-dz);pitch=Math.atan2(dy,Math.hypot(dx,dz));pitch=THREE.MathUtils.clamp(pitch,-.65,.35)}
function syncCamera(){camera.rotation.order='YXZ';camera.rotation.y=yaw;camera.rotation.x=pitch}
function setFeedback(message,kind=''){const el=$('feedback');el.textContent=message;el.className=kind}
function renderStep(){transitioning=false;const s=steps[step];$('progress').textContent=`${step+1} / ${steps.length}`;$('step-count').textContent=mode==='demo'?`Demonstration · ${step+1} of ${steps.length}`:`Practice · ${step+1} of ${steps.length}`;$('step-title').textContent=s.title;$('step-prompt').textContent=s.prompt;const c=$('choices');c.replaceChildren();if(s.choices&&mode==='practice')s.choices.forEach((choice,i)=>{const b=document.createElement('button');b.textContent=choice;b.addEventListener('click',()=>choose(i,b));c.append(b)});if(s.station)lookAtStation(s.station);setFeedback(mode==='demo'?(s.why||s.tip||'Watch the highlighted station.'):s.station?'Find and click the highlighted 3D station.':'Choose the action you would take.');$('mode-pill').textContent=mode==='demo'?'Guided demonstration':'Your turn'}
function advance(){const current=steps[step];if(current.effect)updateBowl(current.effect);step++;if(step>=steps.length){finish();return}renderStep()}
function choose(i,button){if(mode!=='practice'||transitioning)return;const s=steps[step];if(i===s.answer){transitioning=true;for(const b of $('choices').querySelectorAll('button'))b.disabled=true;button.classList.add('correct');setFeedback(s.why,'good');setTimeout(()=>{if(mode==='practice')advance()},1100)}else{button.classList.add('wrong');mistakes++;setFeedback(s.why,'bad');setTimeout(()=>button.classList.remove('wrong'),900)}}
function interact(name){if(mode!=='practice'||transitioning)return;const s=steps[step];if(!s.station){setFeedback('Make the choice in the lesson panel.','bad');return}if(name!==s.station){mistakes++;setFeedback(`That is ${labels[name]}. Find ${labels[s.station]} for this step.`,'bad');return}transitioning=true;setFeedback(s.tip||'Good.','good');setTimeout(()=>{if(mode==='practice')advance()},650)}
function start(which){clearInterval(demoTimer);mode=which;step=0;mistakes=0;resetBowl();$('intro').hidden=true;$('result').hidden=true;$('play').hidden=false;renderStep();if(which==='demo'){let captured=0;demoTimer=setInterval(()=>{if(mode!=='demo')return;const s=steps[step];if(s.effect)updateBowl(s.effect);step++;if(step>=steps.length){clearInterval(demoTimer);mode='ready';$('mode-pill').textContent='Demo complete';$('play').hidden=true;$('intro').hidden=false;$('intro').querySelector('h2').textContent='Now it’s your turn.';$('intro').querySelector('p').textContent='Build the training ticket and get feedback on each decision.';resetBowl();return}renderStep();captured++},1450)}}
function finish(){mode='complete';$('play').hidden=true;$('result').hidden=false;$('mode-pill').textContent='Bowl complete';const score=Math.max(0,Math.round((steps.length-mistakes)/steps.length*100));$('result-summary').textContent=`${score}% first-try accuracy across ${steps.length} actions.`;$('result-details').textContent=mistakes?`${mistakes} correction${mistakes===1?'':'s'} made. Review the lesson for the exact technique, then try again.`:'Every choice matched the lesson. Repeat the practice to reinforce the sequence.'}
$('demo-btn').onclick=()=>start('demo');$('practice-btn').onclick=()=>start('practice');$('replay-btn').onclick=()=>start('practice');$('restart-btn').onclick=()=>start('practice');$('hint-btn').onclick=()=>{if(mode==='practice'){const s=steps[step];setFeedback(s.tip||s.why||'Follow the order screen.','good');if(s.station)lookAtStation(s.station)}};
const list=$('chapter-list');chapters.forEach(([name,description],i)=>{const li=document.createElement('li');if(i===3)li.className='playable';const strong=document.createElement('strong');strong.textContent=`${String(i+1).padStart(2,'0')}  ${name}`;const sub=document.createElement('span');sub.textContent=i===3?'Making a Mac Bowl playable · other lessons planned':`${description} · planned`;li.append(strong,sub);list.append(li)});
$('chapters-toggle').onclick=()=>{const hidden=$('chapters').hidden;$('chapters').hidden=!hidden;$('chapters-toggle').setAttribute('aria-expanded',String(hidden));if(hidden)$('chapters').scrollIntoView({behavior:'smooth',block:'start'})};
renderer.domElement.addEventListener('pointerdown',e=>{mouseDown={x:e.clientX,y:e.clientY,time:performance.now(),name:stationFromPointer(e)};renderer.domElement.setPointerCapture(e.pointerId)});
renderer.domElement.addEventListener('pointermove',e=>{if(mouseDown&&e.buttons){const dx=e.movementX||0,dy=e.movementY||0;yaw-=dx*.004;pitch=THREE.MathUtils.clamp(pitch-dy*.004,-.7,.35)}else hovered=stationFromPointer(e);renderer.domElement.style.cursor=hovered?'pointer':'grab'});
renderer.domElement.addEventListener('pointerup',e=>{if(mouseDown&&Math.hypot(e.clientX-mouseDown.x,e.clientY-mouseDown.y)<7){const name=stationFromPointer(e)||mouseDown.name;if(name)interact(name)}mouseDown=null});
window.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();moving.add(e.key.toLowerCase());if(e.key.toLowerCase()==='f'&&mode==='practice'&&steps[step].station)lookAtStation(steps[step].station);if(e.key.toLowerCase()==='e'&&mode==='practice'&&steps[step].station)interact(steps[step].station)});window.addEventListener('keyup',e=>moving.delete(e.key.toLowerCase()));
for(const b of document.querySelectorAll('#move-pad button')){b.addEventListener('pointerdown',e=>{e.preventDefault();moving.add(b.dataset.move);b.setPointerCapture(e.pointerId)});b.addEventListener('pointerup',()=>moving.delete(b.dataset.move));b.addEventListener('pointercancel',()=>moving.delete(b.dataset.move))}
const labelNodes={};for(const name of Object.keys(labels)){const div=document.createElement('div');div.className='world-label';div.textContent=labels[name];$('labels').append(div);labelNodes[name]=div}
function resize(){const r=renderer.domElement.getBoundingClientRect();renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix()};new ResizeObserver(resize).observe(renderer.domElement);resize();lookAtStation('bowl');
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.05);last=now;const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw)),right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));let v=new THREE.Vector3();if(moving.has('w')||moving.has('arrowup')||moving.has('forward'))v.add(forward);if(moving.has('s')||moving.has('arrowdown')||moving.has('backward'))v.sub(forward);if(moving.has('d')||moving.has('arrowright')||moving.has('right'))v.add(right);if(moving.has('a')||moving.has('arrowleft')||moving.has('left'))v.sub(right);if(v.lengthSq()){v.normalize().multiplyScalar(dt*2.6);camera.position.add(v);camera.position.x=THREE.MathUtils.clamp(camera.position.x,-5.2,5.2);camera.position.z=THREE.MathUtils.clamp(camera.position.z,1.2,5.4)}syncCamera();renderer.render(scene,camera);const target=mode==='practice'||mode==='demo'?steps[step]?.station:null;for(const [name,node] of Object.entries(labelNodes)){project.copy(anchors[name]).project(camera);const visible=project.z<1&&project.z>0&&Math.abs(project.x)<1.1&&Math.abs(project.y)<1.1&&(!window.matchMedia('(max-width:580px)').matches||name===target);node.hidden=!visible;node.classList.toggle('active',name===target);if(visible){node.style.left=`${(project.x+1)*50}%`;node.style.top=`${(1-project.y)*50}%`}}}
requestAnimationFrame(animate);
