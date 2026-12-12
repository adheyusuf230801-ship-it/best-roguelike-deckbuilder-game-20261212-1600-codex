// Declarative effects are shared by combat, the hand, rewards and the upgrade inspector.
const card = (name, cost, type, rarity, motif, effects, upgrade, extra = {}) => ({ name, cost, type, rarity, motif, effects, upgrade, ...extra });
export const CARDS = {
  pole: card('Ferryman’s Pole',1,'Strike','starter','pole',{damage:7},{damage:10}),
  shelter: card('Barge Shelter',1,'Ward','starter','ward',{block:6},{block:9}),
  brand: card('Ember Brand',1,'Strike','starter','flame',{damage:4,soaked:2},{damage:7,soaked:3}),
  salvage: card('Salvage',0,'Skill','starter','ledger',{draw:1,energy:1},{draw:2,energy:1},{spent:true}),
  twin: card('Twin Sparks',1,'Strike','common','flame',{damage:4,hits:2},{damage:6,hits:2}),
  breakwater: card('Breakwater',1,'Ward','common','wave',{block:9},{block:13}),
  dredge: card('Dredge the Deep',1,'Skill','common','anchor',{draw:3},{draw:4}),
  glare: card('Lantern Glare',1,'Strike','common','lantern',{damage:5,glaring:2},{damage:8,glaring:3}),
  sweep: card('Oar Sweep',1,'Strike','common','pole',{damage:6},{damage:9},{all:true}),
  toll: card('Collect the Toll',2,'Strike','common','coin',{damage:16},{damage:22}),
  kindle: card('Kindling',0,'Skill','common','flame',{energy:2},{energy:3},{spent:true}),
  moor: card('Mooring Line',1,'Ward','common','anchor',{block:5,draw:1},{block:8,draw:1}),
  silt: card('Silt Seal',1,'Skill','common','wave',{soaked:3,glaring:1},{soaked:4,glaring:2},{target:true}),
  lash: card('Cinder Lash',0,'Strike','common','flame',{damage:4},{damage:7}),
  beacon: card('Living Beacon',1,'Power','rare','lantern',{beacon:3},{beacon:5}),
  furnace: card('Pocket Furnace',1,'Power','rare','flame',{strength:2},{strength:3}),
  tide: card('Borrowed Tide',2,'Ward','rare','wave',{block:16,draw:2},{block:21,draw:2}),
  harpoon: card('Debt Harpoon',2,'Strike','rare','pole',{damage:13,soaked:2},{damage:18,soaked:3}),
  storm: card('Spark Squall',2,'Strike','rare','flame',{damage:5,hits:3},{damage:7,hits:3},{all:true}),
  lantern: card('Oil Offering',0,'Skill','rare','lantern',{heal:5,energy:1},{heal:8,energy:1},{spent:true}),
  ballast: card('Iron Ballast',1,'Ward','rare','anchor',{block:8,strength:1},{block:11,strength:2}),
  contract: card('Burning Contract',1,'Strike','rare','ledger',{damage:10,draw:2},{damage:14,draw:2},{spent:true}),
  refuge: card('Floating Refuge',2,'Power','legendary','ward',{harbor:5},{harbor:8}),
  sunrise: card('Sun Beneath Water',2,'Strike','legendary','lantern',{damage:24},{damage:32},{all:true,spent:true}),
  inheritance: card('Last Inheritance',0,'Skill','legendary','ledger',{draw:3,energy:2},{draw:4,energy:3},{spent:true}),
  reckoning: card('Final Accounting',3,'Strike','legendary','coin',{damage:38},{damage:50}),
  vow: card('Ferryman’s Vow',1,'Power','rare','ledger',{strength:1,beacon:2},{strength:2,beacon:3}),
  hush: card('Hush the Bells',1,'Ward','common','ward',{block:4,glaring:2},{block:7,glaring:3},{all:true})
};
export function definition(instance) {
  const base = CARDS[instance.id];
  return { ...base, name: base.name + (instance.up ? ' +' : ''), effects: instance.up ? {...base.effects,...base.upgrade} : base.effects };
}
export function rules(instance) {
  const c = definition(instance), e = c.effects, parts = [];
  if (e.damage) parts.push(`Deal ${e.damage}${e.hits ? ' × '+e.hits : ''} damage${c.all ? ' to all foes' : ''}.`);
  if (e.block) parts.push(`Gain ${e.block} block.`);
  if (e.soaked) parts.push(`Apply ${e.soaked} Soaked.`);
  if (e.glaring) parts.push(`Apply ${e.glaring} Glaring${c.all ? ' to all' : ''}.`);
  if (e.draw) parts.push(`Draw ${e.draw}.`);
  if (e.energy) parts.push(`Gain ${e.energy} oil.`);
  if (e.heal) parts.push(`Heal ${e.heal} HP.`);
  if (e.strength) parts.push(`Gain ${e.strength} strength.`);
  if (e.beacon) parts.push(`Each turn: ${e.beacon} block.`);
  if (e.harbor) parts.push(`Each turn: ${e.harbor} block & 1 oil.`);
  if (c.spent) parts.push('Spent.');
  return parts.join(' ');
}
export const needsTarget = instance => { const c = definition(instance); return !c.all && (c.type === 'Strike' || c.target); };
