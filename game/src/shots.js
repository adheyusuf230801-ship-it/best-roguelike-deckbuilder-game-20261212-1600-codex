import {definition,needsTarget} from './cards.js';
// This pilot is also useful to exercise the complete rules without a browser.
export function greedyStep(run) {
 const s=run.state;
 if(s.screen==='title'){run.start();return;}
 if(s.screen==='map'){
  const choices=run.available();
  const priority=n=>n.type==='rest'?(s.hp<s.maxHp-12?0:3):n.type==='treasure'?1:n.type==='battle'?2:n.type==='boss'?0:4;
  choices.sort((a,b)=>priority(a)-priority(b)||a.lane-b.lane);run.chooseRoom(choices[0].id);return;
 }
 if(s.screen==='reward'){
  const score=item=>{const c=definition(item),e=c.effects;return (e.damage||0)*(e.hits||1)*(c.all?1.4:1)+(e.block||0)*.8+(e.strength||0)*8+(e.beacon||0)*6+(e.harbor||0)*8+(e.energy||0)*5+(e.draw||0)*2-(c.cost*3);};
  const best=s.rewards.map((c,i)=>({i,score:score(c)})).sort((a,b)=>b.score-a.score)[0];run.takeReward(best.i);return;
 }
 if(s.screen==='rest'){if(s.hp<s.maxHp-12)run.rest('heal');else{const c=s.deck.find(c=>!c.up);c?run.rest('upgrade',c.uid):run.rest('heal');}return;}
 if(s.screen==='treasure'){run.treasure('relic');return;}
 if(s.screen==='battle'){
  const options=s.hand.map((c,i)=>({c,i,d:definition(c)})).filter(o=>o.d.cost<=s.energy);
  // Set up scaling and oil before spending the rest of the hand.
  options.sort((a,b)=>((b.d.effects.energy||0)*10+(b.d.effects.strength||0)*8+(b.d.effects.beacon||0)*5+(b.d.effects.soaked||0)*2)-((a.d.effects.energy||0)*10+(a.d.effects.strength||0)*8+(a.d.effects.beacon||0)*5+(a.d.effects.soaked||0)*2));
  if(options.length){const o=options[0],target=s.enemies.filter(e=>e.hp>0).sort((a,b)=>a.hp-b.hp)[0];run.playCard(o.i,needsTarget(o.c)?target.uid:undefined);}
  else run.endTurn();
 }
}
export function stageShot(name,run) {
 if(name==='title')return;
 run.start();
 if(name==='battle') {
  // Earn two rewards and upgrade the first at Cinder Anchorage. Every move
  // uses the same public rules as player input; no cards or stats are injected.
  let rewards=0,upgraded=false;
  for(let step=0;step<8000;step++) {
   const s=run.state;
   if(s.screen==='end')break;
   if(s.screen==='reward') {
    const wanted=rewards++===0?'furnace':'storm';
    const index=s.rewards.findIndex(c=>c.id===wanted);
    run.takeReward(index>=0?index:0);continue;
   }
   if(s.screen==='map'&&s.floor<2) {
    const room=run.available().find(n=>n.type===(s.floor===1?'rest':'battle'));
    if(room){run.chooseRoom(room.id);continue;}
   }
   if(s.screen==='rest') {
    const card=s.deck.find(c=>definition(c).rarity!=='starter'&&!c.up);
    if(card){run.rest('upgrade',card.uid);upgraded=true;continue;}
   }
   if(s.screen==='battle'&&upgraded) {
    const builtHand=s.hand.some(c=>c.up)&&new Set(s.hand.map(c=>c.id)).size>=3&&s.hand.some(c=>definition(c).rarity!=='starter'&&['Skill','Power'].includes(definition(c).type));
    if(builtHand&&s.energy>0&&s.energy<3&&s.block>0&&s.draw.length>0&&s.discard.length>=2&&s.enemies.filter(e=>e.hp>0).length===2)break;
    // Keep the upgrade readable while demonstrating status and defense plays.
    const options=s.hand.map((c,i)=>({c,i,d:definition(c)})).filter(o=>!o.c.up&&o.d.cost<=s.energy);
    const score=o=>(o.d.effects.block||0)+(o.d.effects.soaked||0)*10;
    options.sort((a,b)=>score(b)-score(a));
    if(options.length){const o=options[0];run.playCard(o.i,needsTarget(o.c)?s.enemies.find(e=>e.hp>0).uid:undefined);}
    else run.endTurn();
    continue;
   }
   greedyStep(run);
  }
  run.state.events=[];
  return;
 }
 const goal=name==='reward'?'reward':name==='map'?'map':'end';
 for(let i=0;i<8000;i++) {
  const s=run.state;
  if(goal==='reward'&&s.screen==='reward')break;
  if(goal==='map'&&s.screen==='map'&&s.rooms>=3)break;
  if(s.screen==='end')break;
  greedyStep(run);
 }
 run.state.events=[];
}
