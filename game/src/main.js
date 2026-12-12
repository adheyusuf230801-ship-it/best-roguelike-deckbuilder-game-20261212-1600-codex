import {createRun} from './world.js';
import {render} from './render.js';
import {bindInput} from './input.js';
import {stageShot} from './shots.js';
const query=new URLSearchParams(location.search);
const parsed=Number(query.get('seed')??1);
const initialSeed=Number.isFinite(parsed)?parsed:1;
let seed=initialSeed,run=createRun(seed);
const root=document.getElementById('game');
function fit(){root.style.setProperty('--scale',Math.min(innerWidth/1280,innerHeight/800));}
fit();window.addEventListener('resize',fit);
if(query.has('shot')){
 root.classList.add('shot');stageShot(query.get('shot'),run);render(root,run);
 requestAnimationFrame(()=>requestAnimationFrame(()=>{window.__shotReady=true;}));
}else{
 const paint=bindInput(root,()=>run,()=>{run=createRun(++seed);});paint();
}
