import {PLAYER,MAP_ROWS,STARTER,REWARD_EMBERS} from './config.js';
import {seeded,shuffle,pick} from './random.js';
import {CARDS,definition,needsTarget} from './cards.js';
import {makeEnemy,setIntent,intentDamage} from './enemies.js';
import {RELICS} from './relics.js';

export function createRun(seed = 1) {
  const random = seeded(seed);
  let uid = 0;
  const instance = id => ({id,up:false,uid:++uid});
  const state = {seed,screen:'title',hp:PLAYER.hp,maxHp:PLAYER.hp,block:0,energy:3,strength:0,soaked:0,glaring:0,beacon:0,harbor:0,embers:0,floor:-1,lane:1,rooms:0,turns:0,turn:0,deck:STARTER.map(instance),draw:[],hand:[],discard:[],spent:[],powers:[],enemies:[],relics:['coal'],map:[],path:[],rewards:[],log:[],events:[],selected:null,outcome:null,battleCount:0};
  for (let row=0;row<MAP_ROWS;row++) {
    const types = row === 0 ? ['battle','battle','battle'] : row === MAP_ROWS-1 ? ['boss'] : row === 5 ? ['rest','rest','rest'] : row === 2 ? ['rest','treasure','elite'] : shuffle(['battle','battle',row===3?'elite':'treasure'],random);
    state.map.push(types.map((type,lane)=>({id:`${row}-${lane}`,row,lane:types.length===1?1:lane,type,visited:false})));
  }
  function note(message) { state.log.unshift(message); state.log=state.log.slice(0,5); }
  function emit(target,text,kind='hit') { state.events.push({target,text,kind}); }
  function start() { state.screen='map'; }
  function available() { return (state.map[state.floor+1] || []).filter(n=>state.floor<0 || Math.abs(n.lane-state.lane)<=1); }
  function drawCards(n) {
    for (let i=0;i<n && state.hand.length<10;i++) {
      if (!state.draw.length) { state.draw=shuffle(state.discard,random);state.discard=[]; }
      if (state.draw.length) state.hand.push(state.draw.pop());
    }
  }
  function addRelic() {
    const pool=Object.keys(RELICS).filter(id=>!state.relics.includes(id));
    if (!pool.length) {state.embers+=30;return;}
    const id=pick(pool,random);state.relics.push(id);state.lastRelic=id;
    if (id==='heart') {state.maxHp+=12;state.hp=Math.min(state.maxHp,state.hp+12);}
    note(`Recovered ${RELICS[id].name}.`);
  }
  function chooseRoom(id) {
    if (state.screen!=='map') return false;
    const node=available().find(n=>n.id===id);if(!node)return false;
    state.floor=node.row;state.lane=node.lane;state.node=node;node.visited=true;state.path.push(node.id);
    state.events=[];state.selected=null;
    if (['battle','elite','boss'].includes(node.type)) beginBattle(node.type);
    else {state.screen=node.type;state.lastRelic=null;}
    return true;
  }
  function beginBattle(type) {
    state.screen='battle';state.battleCount++;state.turn=0;state.strength=state.relics.includes('hook')?1:0;state.soaked=0;state.glaring=0;state.beacon=0;state.harbor=0;
    state.draw=shuffle(state.deck,random);state.hand=[];state.discard=[];state.spent=[];state.powers=[];
    let ids;
    if(type==='boss') ids=['warden'];
    else if(type==='elite') ids=['bailiff',pick(['moth','eel'],random)];
    else if(state.floor===0) ids=['keeper','eel'];
    else ids=shuffle(['keeper','eel','moth','diver','scribe','crab'],random).slice(0,2);
    state.enemies=ids.map(id=>makeEnemy(id,state.floor,random,++uid));
    state.log=[];note(type==='boss'?'The last debt rings beneath the water.':'The vault demands its toll.');
    newTurn();
  }
  function newTurn() {
    state.turn++;state.turns++;state.block=state.beacon+state.harbor+(state.turn===1?4:0);state.energy=PLAYER.energy+(state.harbor?1:0)+(state.turn===1&&state.relics.includes('wick')?1:0);
    drawCards(PLAYER.hand+(state.relics.includes('book')?1:0));
  }
  function hurt(target, amount, isPlayer=false) {
    const blocked=Math.min(target.block,amount);target.block-=blocked;
    const damage=Math.max(0,amount-blocked);target.hp=Math.max(0,target.hp-damage);
    emit(isPlayer?'player':target.uid,damage?`−${damage}`:'BLOCK',damage?'hit':'block');
    return damage;
  }
  function settle() {
    if(state.hp<=0) {state.screen='end';state.outcome='defeat';return true;}
    if(state.enemies.every(e=>e.hp<=0)) {
      state.rooms++;state.embers+=REWARD_EMBERS+(state.node.type==='elite'?18:0);
      if(state.relics.includes('coin')) state.hp=Math.min(state.maxHp,state.hp+5);
      if(state.node.type==='boss') {state.outcome='victory';state.screen='end';return true;}
      if(state.node.type==='elite')addRelic();
      const pool=Object.keys(CARDS).filter(id=>CARDS[id].rarity!=='starter');
      const weighted=pool.filter(id=>CARDS[id].rarity!=='legendary'||random()<.32);
      state.rewards=shuffle(weighted,random).slice(0,3).map(instance);state.screen='reward';return true;
    }
    return false;
  }
  function playCard(index,targetUid) {
    if(state.screen!=='battle')return false;
    const item=state.hand[index];if(!item)return false;
    const c=definition(item), e=c.effects;
    if(c.cost>state.energy)return false;
    let targets=[];
    if(needsTarget(item)) {const target=state.enemies.find(x=>x.uid===targetUid&&x.hp>0);if(!target)return false;targets=[target];}
    else if(c.all)targets=state.enemies.filter(x=>x.hp>0);
    state.events=[];state.energy-=c.cost;state.hand.splice(index,1);state.selected=null;
    (c.type==='Power'?state.powers:c.spent?state.spent:state.discard).push(item);
    if(e.block) {state.block+=e.block+(c.type==='Ward'&&state.relics.includes('shell')?2:0);emit('player',`+${e.block} block`,'block');}
    for(const enemy of targets) {
      for(let hit=0;hit<(e.hits||1)&&enemy.hp>0;hit++) if(e.damage) hurt(enemy,Math.floor((e.damage+state.strength)*(enemy.soaked?1.5:1)*(state.glaring?.75:1)));
      if(e.soaked)enemy.soaked+=e.soaked;
      if(e.glaring)enemy.glaring+=e.glaring;
    }
    if(e.strength)state.strength+=e.strength;
    if(e.beacon)state.beacon+=e.beacon;
    if(e.harbor)state.harbor+=e.harbor;
    if(e.energy)state.energy+=e.energy;
    if(e.heal)state.hp=Math.min(state.maxHp,state.hp+e.heal);
    if(e.draw)drawCards(e.draw);
    note(c.name);settle();return true;
  }
  function endTurn() {
    if(state.screen!=='battle')return false;
    state.events=[];state.selected=null;state.discard.push(...state.hand);state.hand=[];
    // Player afflictions count down after affecting the player's own actions.
    state.glaring=Math.max(0,state.glaring-1);
    const acting=state.enemies.filter(e=>e.hp>0);
    for(const enemy of acting) {
      enemy.block=0;
      const intent=enemy.intent;
      if(intent.kind==='attack') {
        for(let i=0;i<(intent.hits||1);i++) {hurt(state,intentDamage(enemy,state),true);if(state.hp<=0)break;}
        note(`${enemy.name} strikes for ${intentDamage(enemy,state)}${intent.hits>1?' × '+intent.hits:''}.`);
      }
      if(intent.kind==='block')enemy.block+=intent.value;
      if(intent.kind==='buff')enemy.strength+=intent.value;
      if(intent.kind==='debuff') {state.soaked+=intent.value;state.glaring+=1;note('Cold ink: you are Soaked and Glaring.');}
      if(intent.kind==='summon' && state.enemies.filter(e=>e.hp>0).length<3) {state.enemies.push(makeEnemy('moth',state.floor,random,++uid));note('The bell calls a lantern moth.');}
      enemy.soaked=Math.max(0,enemy.soaked-1);enemy.glaring=Math.max(0,enemy.glaring-1);enemy.step++;setIntent(enemy);
      if(state.hp<=0)break;
    }
    state.soaked=Math.max(0,state.soaked-1);
    if(!settle())newTurn();return true;
  }
  function takeReward(index) {
    if(state.screen!=='reward')return;
    if(state.rewards[index])state.deck.push(state.rewards[index]);
    state.rewards=[];state.screen='map';state.events=[];
  }
  function rest(action,cardUid) {
    if(state.screen!=='rest')return;
    if(action==='upgrade') {const c=state.deck.find(x=>x.uid===cardUid&&!x.up);if(!c)return;c.up=true;note(`${CARDS[c.id].name} upgraded.`);}
    else {state.hp=Math.min(state.maxHp,state.hp+23);note('The lantern warms your hands. Healed 23 HP.');}
    state.rooms++;state.screen='map';
  }
  function treasure(choice) {
    if(state.screen!=='treasure')return;
    if(choice==='relic')addRelic();
    else {state.embers+=45;state.hp=Math.min(state.maxHp,state.hp+9);note('A paid passage: 45 embers and 9 HP.');}
    state.rooms++;state.screen='map';
  }
  function buyHeal() {if(state.screen==='rest'&&state.embers>=30&&state.hp<state.maxHp){state.embers-=30;state.hp=Math.min(state.maxHp,state.hp+15);return true;}return false;}
  return {state,start,available,chooseRoom,playCard,endTurn,takeReward,rest,treasure,buyHeal};
}
