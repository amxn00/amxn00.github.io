import * as THREE from 'three';
const canvas=document.querySelector('#focusScene');
if(canvas){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 try{
  const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;
  const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(34,canvas.clientWidth/Math.max(1,canvas.clientHeight),.1,80);camera.position.set(0,0,7.7);
  const sculpture=new THREE.Group();scene.add(sculpture);
  const core=new THREE.Mesh(new THREE.IcosahedronGeometry(1.02,5),new THREE.MeshPhysicalMaterial({color:0x9d8cff,metalness:.62,roughness:.17,transmission:.16,thickness:1.7,ior:1.35,clearcoat:1,clearcoatRoughness:.08,emissive:0x30245f,emissiveIntensity:.38}));sculpture.add(core);
  const inner=new THREE.Mesh(new THREE.IcosahedronGeometry(.77,4),new THREE.MeshPhysicalMaterial({color:0x342d67,metalness:.85,roughness:.24,clearcoat:1,emissive:0x5646a4,emissiveIntensity:.28,wireframe:true,transparent:true,opacity:.48}));sculpture.add(inner);
  const shell=new THREE.Mesh(new THREE.IcosahedronGeometry(1.12,2),new THREE.MeshBasicMaterial({color:0xd8d0ff,wireframe:true,transparent:true,opacity:.13}));sculpture.add(shell);
  const haloMat=new THREE.MeshBasicMaterial({color:0xb5a4ff,transparent:true,opacity:.11,side:THREE.DoubleSide});
  const halos=[];for(let i=0;i<4;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(1.48+i*.16,.009+(i%2)*.005,8,180),new THREE.MeshStandardMaterial({color:i===1?0xc8f36b:0xa99aff,metalness:.85,roughness:.2,emissive:i===1?0x627b24:0x392b77,emissiveIntensity:.7}));ring.rotation.set(.55+i*.51,.2+i*.63,.35+i*.48);sculpture.add(ring);halos.push(ring)}
  const orbit=new THREE.Group();sculpture.add(orbit);for(let i=0;i<42;i++){const a=i/42*Math.PI*2;const dot=new THREE.Mesh(new THREE.SphereGeometry(i%7===0?.035:.018,10,10),new THREE.MeshBasicMaterial({color:i%7===0?0xc8f36b:0xc6bbff,transparent:true,opacity:.88}));dot.position.set(Math.cos(a)*2.04,Math.sin(a)*2.04,Math.sin(a*3)*.22);orbit.add(dot)}
  const satelliteGroup=new THREE.Group();sculpture.add(satelliteGroup);for(let i=0;i<3;i++){const sat=new THREE.Mesh(new THREE.SphereGeometry(.09,24,24),new THREE.MeshPhysicalMaterial({color:i===0?0xc8f36b:0xb8a8ff,metalness:.5,roughness:.16,emissive:i===0?0x506b20:0x392c78,emissiveIntensity:.7}));const a=i*2.1;sat.position.set(Math.cos(a)*2.3,Math.sin(a)*1.4,Math.sin(a)*.5);satelliteGroup.add(sat)}
  const shardGroup=new THREE.Group();sculpture.add(shardGroup);
  const shardMaterials=[new THREE.MeshPhysicalMaterial({color:0xaaa0ff,metalness:.72,roughness:.16,clearcoat:1,emissive:0x33266f,emissiveIntensity:.22}),new THREE.MeshPhysicalMaterial({color:0xc8f36b,metalness:.55,roughness:.2,clearcoat:1,emissive:0x354b12,emissiveIntensity:.3}),new THREE.MeshPhysicalMaterial({color:0x72d8e9,metalness:.62,roughness:.18,clearcoat:1,emissive:0x123d52,emissiveIntensity:.25})];
  const shards=[];
  for(let i=0;i<11;i++){const a=i/11*Math.PI*2,rad=1.75+(i%3)*.18;const mesh=new THREE.Mesh(new THREE.OctahedronGeometry(.11+(i%4)*.035,i%2),shardMaterials[i%3]);mesh.position.set(Math.cos(a)*rad,Math.sin(a*1.7)*1.35,Math.sin(a)*.85);mesh.rotation.set(a*.7,a, a*.4);mesh.userData={phase:a,scale:mesh.scale.x};shardGroup.add(mesh);shards.push(mesh)}
  const crown=new THREE.Mesh(new THREE.TorusKnotGeometry(.37,.012,180,8,2,5),new THREE.MeshStandardMaterial({color:0xc8f36b,metalness:.8,roughness:.18,emissive:0x506b20,emissiveIntensity:.45}));crown.position.z=.08;crown.rotation.set(.8,.35,.2);sculpture.add(crown);
  const aura=new THREE.Mesh(new THREE.SphereGeometry(1.55,48,48),new THREE.MeshBasicMaterial({color:0x8e7bff,transparent:true,opacity:.035,side:THREE.BackSide}));sculpture.add(aura);
  const mechanism=new THREE.Group();sculpture.add(mechanism);
  const brass=new THREE.MeshPhysicalMaterial({color:0xd8ff72,metalness:.82,roughness:.2,clearcoat:1,emissive:0x344d0b,emissiveIntensity:.24});
  const violetMetal=new THREE.MeshPhysicalMaterial({color:0x8d80d8,metalness:.88,roughness:.16,clearcoat:1,emissive:0x211a54,emissiveIntensity:.25});
  const orbitRings=[];
  for(let i=0;i<3;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(1.35+i*.22,.012,8,220),i===1?brass:violetMetal);ring.rotation.set(.8+i*.45,.3+i*.7,.2+i*.5);mechanism.add(ring);orbitRings.push(ring)}
  const needle=new THREE.Group();mechanism.add(needle);
  const hand=new THREE.Mesh(new THREE.CylinderGeometry(.012,.025,1.25,12),brass);hand.position.y=.62;needle.add(hand);
  const hub=new THREE.Mesh(new THREE.SphereGeometry(.07,20,20),brass);needle.add(hub);
  const haloPoints=new THREE.Group();mechanism.add(haloPoints);
  for(let i=0;i<18;i++){const a=i/18*Math.PI*2;const p=new THREE.Mesh(new THREE.SphereGeometry(.025,10,10),i%3===0?brass:violetMetal);p.position.set(Math.cos(a)*1.62,Math.sin(a)*1.62,0);haloPoints.add(p)}
  const dustGeo=new THREE.BufferGeometry(),count=330,positions=new Float32Array(count*3);for(let i=0;i<count;i++){positions[i*3]=(Math.random()-.5)*6.5;positions[i*3+1]=(Math.random()-.5)*4.5;positions[i*3+2]=(Math.random()-.5)*3}dustGeo.setAttribute('position',new THREE.BufferAttribute(positions,3));const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0xc4b9ff,size:.018,transparent:true,opacity:.55}));scene.add(dust);
  const lightA=new THREE.PointLight(0xb9a8ff,85,13);lightA.position.set(3,2,4);scene.add(lightA);const lightB=new THREE.PointLight(0xc8f36b,55,10);lightB.position.set(-3,-1,3);scene.add(lightB);const rim=new THREE.PointLight(0x54d9ed,32,9);rim.position.set(0,-3,-2);scene.add(rim);scene.add(new THREE.AmbientLight(0x8b91d8,1.1));
  let px=0,py=0,targetX=0,targetY=0,scroll=0,frame=0,raf=0,visible=true;
  const onPointer=e=>{const r=canvas.getBoundingClientRect();targetX=(e.clientX-r.left)/Math.max(1,r.width)-.5;targetY=(e.clientY-r.top)/Math.max(1,r.height)-.5};canvas.addEventListener('pointermove',onPointer,{passive:true});
  const onScroll=()=>{scroll=Math.min(1,Math.max(0,window.scrollY/Math.max(1,document.documentElement.scrollHeight-window.innerHeight)))};window.addEventListener('scroll',onScroll,{passive:true});onScroll();
  const resize=new ResizeObserver(()=>{const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()});resize.observe(canvas);
  const visibility=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible&&!document.hidden&&!reduced)animate()});visibility.observe(canvas);
  function animate(){if(raf||document.hidden||!visible||reduced)return;const tick=()=>{raf=0;if(document.hidden||!visible)return;frame+=.007;px+=(targetX-px)*.035;py+=(targetY-py)*.035;sculpture.rotation.y=Math.sin(frame*.6)*.1+px*.3;sculpture.rotation.x=Math.cos(frame*.5)*.07+py*.22;sculpture.rotation.z=scroll*.32;mechanism.rotation.y=frame*.12+px*.12;mechanism.rotation.x=.2+py*.1;orbitRings.forEach((r,i)=>{r.rotation.z=frame*(i%2?.09:-.07)});needle.rotation.z=-frame*.34+scroll*1.8;haloPoints.rotation.z=frame*.08;core.rotation.y=frame*.19;core.rotation.x=frame*.1;shell.rotation.y=-frame*.13;shell.rotation.z=frame*.08;inner.rotation.y=frame*.27;halos.forEach((r,i)=>{r.rotation.z+=.0015*(i+1);r.rotation.x+=.0008*(i+1)});orbit.rotation.z=-frame*.15;satelliteGroup.rotation.y=frame*.25;satelliteGroup.rotation.z=-frame*.18;shardGroup.rotation.y=-frame*.12;shards.forEach((m,i)=>{m.rotation.x+=.003*(i%3+1);m.rotation.y+=.004;m.position.y+=Math.sin(frame*1.5+m.userData.phase)*.0009});crown.rotation.x=.8+Math.sin(frame*.4)*.18;crown.rotation.z=frame*.12;aura.scale.setScalar(1+Math.sin(frame*.8)*.035);dust.rotation.y=frame*.018;sculpture.position.y=Math.sin(frame)*.07-scroll*.18;camera.position.z=8.2-scroll*1.05;renderer.render(scene,camera);raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick)}
  document.addEventListener('visibilitychange',()=>{if(document.hidden){if(raf)cancelAnimationFrame(raf);raf=0}else animate()});if(!reduced)animate();else renderer.render(scene,camera);
 }catch(error){console.warn('FocusForge 3D scene unavailable; using static fallback.',error);canvas.style.display='none'}
}