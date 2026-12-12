const attack = (value, hits = 1) => ({kind:'attack',value,hits});
const block = value => ({kind:'block',value});
const buff = value => ({kind:'buff',value});
const debuff = value => ({kind:'debuff',value});
export const ENEMIES = {
  keeper: {name:'Drowned Keeper',hp:30,art:'keeper',color:'#b49a67',pattern:[attack(7),block(8),attack(10)]},
  eel: {name:'Ink Eel',hp:23,art:'eel',color:'#74bab0',pattern:[attack(4,2),debuff(2),attack(9)]},
  moth: {name:'Lantern Moth',hp:22,art:'moth',color:'#ffbd64',pattern:[debuff(1),attack(5,2),buff(2)]},
  diver: {name:'Vault Diver',hp:38,art:'diver',color:'#8ab5ad',pattern:[block(12),attack(13),buff(2)]},
  scribe: {name:'Silt Scribe',hp:32,art:'scribe',color:'#bf8bba',pattern:[debuff(2),attack(11),attack(6,2)]},
  crab: {name:'Coin Carapace',hp:40,art:'crab',color:'#ca9751',pattern:[block(14),attack(7,2),buff(3)]},
  bailiff: {name:'Ashen Bailiff',hp:66,art:'bailiff',color:'#e08050',pattern:[attack(12),buff(3),attack(8,2),debuff(2)]},
  warden: {name:'The Bell Warden',hp:138,art:'warden',color:'#edb965',pattern:[attack(13),{kind:'summon',value:1},attack(7,3),buff(3),debuff(2)]}
};
export function makeEnemy(id, floor, random, uid) {
  const d = ENEMIES[id];
  const hp = d.hp + (id === 'warden' ? 0 : floor * 2);
  const enemy = { ...d,id,uid,hp,maxHp:hp,block:0,strength:0,soaked:0,glaring:0,step:Math.floor(random()*d.pattern.length),intent:null };
  setIntent(enemy);
  return enemy;
}
export function setIntent(enemy) {
  const base = enemy.pattern[enemy.step % enemy.pattern.length];
  enemy.intent = {...base, value:base.value + (base.kind === 'attack' ? enemy.strength : 0)};
}
export function intentDamage(enemy, player) {
  return Math.max(0,Math.floor(enemy.intent.value * (enemy.glaring ? .75 : 1) * (player.soaked ? 1.5 : 1)));
}
