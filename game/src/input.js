import {needsTarget,definition} from './cards.js';
import {render,animateEvents} from './render.js';
import {unlockAudio,sound} from './audio.js';
export function bindInput(root,getRun,restart) {
  const view={modal:null,help:false};
  let locked=false;
  const paint=()=>render(root,getRun(),view);
  function mutate(action,voice='click',enemyTurn=false) {
    const run=getRun(),oldScreen=run.state.screen;
    const result=action();if(result===false)return;
    sound(voice);paint();animateEvents(root,run.state.events,enemyTurn);
    if(oldScreen!=='end'&&run.state.screen==='end')sound(run.state.outcome);
  }
  function chooseCard(index) {
    const run=getRun(),s=run.state,item=s.hand[index];
    if(s.screen!=='battle'||!item||definition(item).cost>s.energy)return;
    if(needsTarget(item)){s.selected=s.selected===index?null:index;sound('click');paint();}
    else mutate(()=>run.playCard(index),'card');
  }
  function dispatch(action,el={dataset:{}}) {
    if(locked)return;
    unlockAudio();
    const run=getRun(),s=run.state,d=el.dataset;
    if(action==='close'){view.modal=null;view.help=false;paint();return;}
    if(view.help)return;
    if(view.modal&& !['upgrade-card','inspect'].includes(action))return;
    if(action==='card')chooseCard(Number(d.index));
    if(action==='target'&&s.selected!==null)mutate(()=>run.playCard(s.selected,Number(d.uid)),'card');
    if(action==='endturn'&&s.screen==='battle'){
      locked=true;mutate(()=>run.endTurn(),'hit',true);setTimeout(()=>locked=false,420);
    }
    if(action==='start')mutate(()=>run.start());
    if(action==='restart'){view.modal=null;view.help=false;restart();sound('click');paint();}
    if(action==='room')mutate(()=>run.chooseRoom(d.id));
    if(action==='reward')mutate(()=>run.takeReward(Number(d.index)),'block');
    if(action==='skip')mutate(()=>run.takeReward(-1));
    if(action==='heal')mutate(()=>run.rest('heal'),'block');
    if(action==='buyheal')mutate(()=>run.buyHeal(),'block');
    if(action==='relic')mutate(()=>run.treasure('relic'),'block');
    if(action==='embers')mutate(()=>run.treasure('embers'));
    if(action==='deck'||action==='discard'||action==='upgrade'){view.modal=action;paint();}
    if(action==='upgrade-card'){view.modal=null;mutate(()=>run.rest('upgrade',Number(d.uid)),'block');}
    if(action==='help'){view.help=true;paint();}
  }
  root.addEventListener('click',event=>{const el=event.target.closest('[data-action]');if(el&&!el.disabled)dispatch(el.dataset.action,el);});
  window.addEventListener('keydown',event=>{
    if(event.repeat)return;
    const s=getRun().state;
    if(event.key==='Escape'){s.selected=null;view.modal=null;view.help=false;paint();return;}
    if(view.modal||view.help)return;
    if(['Enter',' '].includes(event.key)){event.preventDefault();dispatch(s.screen==='title'?'start':s.screen==='battle'?'endturn':s.screen==='end'?'restart':'none');}
    if(event.key.toLowerCase()==='d')dispatch('deck');
    if(event.key.toLowerCase()==='r'&&s.screen==='end')dispatch('restart');
    if(/^[1-9]$/.test(event.key)&&!locked){unlockAudio();chooseCard(Number(event.key)-1);}
  });
  return paint;
}
