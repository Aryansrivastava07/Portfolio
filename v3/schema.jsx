import React,{useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {motion,useReducedMotion} from 'motion/react';
import * as THREE from 'three';

const projects=[
 {name:'Quizz Craft',category:'Learning tools',color:'#e9a879',flow:'Source document · Quiz · Score',stack:'Next.js / NestJS / MongoDB / Chart.js',repo:'Quizzcraft-next-nest',detail:'Turn PDFs and videos into questions, then score attempts in real time. The layered study opens like a sheaf of pages, echoing the passage from source material to a playable quiz.'},
 {name:'NL to SQL',category:'Semantic retrieval',color:'#b8c7e8',flow:'Question · Retrieval · SQL',stack:'Python / FAISS / SentenceTransformers / GROQ',repo:'NL_to_SQL',detail:'A natural-language question enters a retrieval and correction workflow. The ridges align into parallel rows as examples are selected and the SQL statement takes shape. Built with Team Codyaan.'},
 {name:'NGRS',category:'Civic technology',color:'#acc69b',flow:'Complaint · Classification · Assignment',stack:'JavaScript / Python / Express / MongoDB / OpenAI',repo:'NGRS',detail:'Residents submit and track grievances while employees review assigned cases. The study folds into channels to suggest routing. The résumé reports 90% classification accuracy across more than 1,000 simulated complaints.'},
 {name:'Chat App',category:'Real-time messaging',color:'#a2c9ce',flow:'Compose · Send · Read',stack:'React / Express / Socket.IO / Firebase',repo:'chat_app',detail:'A conversation changes state one message at a time. The paired waves echo the alternating alignment of sent and received bubbles, with timestamps and read receipts inside the message.'}
];
function makeSurface(index){
 const vertices=[],indices=[],slices=64,bands=32;
 for(let n=0;n<=bands;n++){
  const v=n/bands;
  for(let k=0;k<=slices;k++){
   const u=k/slices,x=(u-.5)*3.65,z=(v-.5)*2.1;
   const profile=[.56*Math.sin(x*1.6+v*1.7),.34*Math.cos(x*2.6),.43*Math.sin(x*2.7+v*3),.44*Math.sin(x*1.95-v*3.5)][index];
   vertices.push(x,profile+.11*Math.cos(v*4+x),z);
   if(n<bands&&k<slices){const a=n*(slices+1)+k,b=a+slices+1;indices.push(a,b,a+1,b,b+1,a+1);}
  }
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setIndex(indices);geometry.computeVertexNormals();return geometry;
}
function Sculpture({index,still}){
 const host=useRef(null),engine=useRef(null);
 useEffect(()=>{
  const el=host.current;let renderer;
  try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});}catch{return;}
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));el.appendChild(renderer.domElement);
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(34,1,.1,50);
  camera.position.set(3.8,3.5,5.6);camera.lookAt(0,0,0);
  scene.add(new THREE.HemisphereLight(0xfff6e8,0x405449,2.1));
  const light=new THREE.DirectionalLight(0xffebd2,3.3);light.position.set(-2,5,3);scene.add(light);
  const group=new THREE.Group();scene.add(group);
  const geometries=projects.map((_,i)=>makeSurface(i));
  const sheets=Array.from({length:16},(_,i)=>{
   const mat=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.52,metalness:.22});
   const mesh=new THREE.Mesh(geometries[0],mat);group.add(mesh);return mesh;
  });
  let frame=0,active=0,frozen=false,last=1,drag=0,tilt=0;
  function render(t){
   const phase=Math.sin(Math.PI*t)*(1-t);
   sheets.forEach((mesh,i)=>{mesh.position.y=(i-7.5)*(.041+phase*.043);mesh.rotation.y=(i-7.5)*(.011+phase*.013);});
   group.rotation.set(.02,[-.38,.12,-.58,.3][active]+drag+phase*.20,tilt);renderer.render(scene,camera);
  }
  function show(i,reduced){
   cancelAnimationFrame(frame);active=i;frozen=reduced;last=1;drag=tilt=0;
   sheets.forEach((m,n)=>{m.geometry=geometries[i];m.material.color.set(projects[i].color).multiplyScalar(.54+.46*n/15);});
   if(reduced){render(1);return;}
   const start=performance.now();function step(now){last=Math.min(1,(now-start)/720);render(last);if(last<1)frame=requestAnimationFrame(step);}
   frame=requestAnimationFrame(step);
  }
  function resize(){const w=el.clientWidth,h=el.clientHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.position.setLength(camera.aspect<1.35?8.6:7.6);camera.updateProjectionMatrix();render(last);}
  function point(e){if(frozen||e.pointerType!=='mouse')return;const b=el.getBoundingClientRect();drag=((e.clientX-b.left)/b.width-.5)*.25;tilt=((e.clientY-b.top)/b.height-.5)*.06;render(last);}
  function reset(){drag=tilt=0;render(last);}
  const observer=new ResizeObserver(resize);observer.observe(el);resize();el.addEventListener('pointermove',point);el.addEventListener('pointerleave',reset);
  engine.current=show;el.querySelector('.poster').hidden=true;
  return ()=>{cancelAnimationFrame(frame);observer.disconnect();el.removeEventListener('pointermove',point);el.removeEventListener('pointerleave',reset);geometries.forEach(g=>g.dispose());sheets.forEach(m=>m.material.dispose());renderer.dispose();renderer.domElement.remove();engine.current=null;};
 },[]);
 useEffect(()=>{engine.current?.(index,still);},[index,still]);
 return <div ref={host} className="stage" aria-hidden="true"><div className="poster" style={{filter:'hue-rotate('+index*64+'deg)'}}/></div>;
}
function Viewer(){
 const [index,setIndex]=useState(0),[paused,setPaused]=useState(false);
 const prefersStill=useReducedMotion(),still=Boolean(prefersStill||paused),p=projects[index];
 const start=useRef(null);
 function shift(amount){setIndex(i=>(i+amount+projects.length)%projects.length);}
 return <section className="viewer" aria-label="Project motion studies" onKeyDown={e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();shift(e.key==='ArrowRight'?1:-1);}}}>
 <div style={{touchAction:'pan-y'}} onTouchStart={e=>{start.current=[e.touches[0].clientX,e.touches[0].clientY];}} onTouchEnd={e=>{if(!start.current)return;const t=e.changedTouches[0],dx=t.clientX-start.current[0],dy=t.clientY-start.current[1];if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy))shift(dx<0?1:-1);start.current=null;}}>
 <Sculpture index={index} still={still}/></div>
 <div className="caption" aria-live="polite" aria-atomic="true"><motion.div key={index} initial={still?false:{opacity:.4,x:12}} animate={{opacity:1,x:0}} transition={{duration:still?0:.24}}><strong>{p.name}</strong><small>{p.flow}</small></motion.div><span className="meta">0{index+1} / 04</span></div>
 <div className="controls"><div className="controlset">{projects.map((q,i)=><button className="project-select" key={q.name} aria-label={'View '+q.name} aria-pressed={index===i} onClick={()=>setIndex(i)}>0{i+1}</button>)}</div><button disabled={Boolean(prefersStill)} aria-pressed={still} aria-label="Reduce motion" onClick={()=>setPaused(v=>!v)}>{still?'Motion off':'Motion on'}</button></div></section>;
}
function Index(){return projects.map(p=><details key={p.name}><summary><span className="project-name">{p.name}</span><span className="category">{p.category}</span><span className="symbol" aria-hidden="true">+</span></summary><div className="detail"><p>{p.detail}</p><small>{p.stack}</small><a href={'https://github.com/Aryansrivastava07/'+p.repo}>Project source</a></div></details>);}
createRoot(document.getElementById('viewer')).render(<Viewer/>);
createRoot(document.getElementById('projects')).render(<Index/>);
