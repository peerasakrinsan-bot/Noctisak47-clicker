// Card-specific inspection VFX. This module is intentionally independent of combat CardVFX.
export const CARD_INSPECTION_VFX = Object.freeze({
  dg: { name:"DOPPELGANGER", theme:"mirror", color:"#a86bff", title:"Mirror Fracture", glyphs:["◇","▱","✧"] },
  hy: { name:"HYDRA", theme:"venom", color:"#7cf05a", title:"Venom Ascension", glyphs:["☣","⌁","✦"] },
  ph: { name:"FREEONI", theme:"frost", color:"#8deaff", title:"Frozen Time", glyphs:["❄","✧","◇"] },
  tg: { name:"TURTLE SHOGUN", theme:"shogun", color:"#ff4757", title:"Crimson Shogun", glyphs:["☀","✿","⌁"] },
  dk: { name:"DRAKE", theme:"treasure", color:"#f7bd42", title:"Dragon's Hoard", glyphs:["◈","✦","◉"] },
  ak: { name:"ABYSMELL KNIGHT", theme:"plague", color:"#8dbb57", title:"Execution Plague", glyphs:["☠","⌁","✦"] },
  tk: { name:"TAO FUNKA", theme:"funk", color:"#ff62bd", title:"Funk Dimension", glyphs:["♫","◉","✧"] },
  dc: { name:"DRUNKULA", theme:"blood", color:"#c71948", title:"Crimson Vintage", glyphs:["♜","◆","⌁"] },
  ic: { name:"INCANTATION SCAMURAI", theme:"occult", color:"#b78aff", title:"Forbidden Contract", glyphs:["呪","◇","⚔"] },
  sk: { name:"STORMYNITE", theme:"storm", color:"#60dfff", title:"Thunder Reactor", glyphs:["ϟ","⬡","✦"] },
  dl: { name:"DORK LORD", theme:"thorn", color:"#8a55d9", title:"Dark Crown", glyphs:["♛","✧","⌁"] },
  mf: { name:"MOONLIGHT FEVER", theme:"eclipse", color:"#b8c7ff", title:"Lunar Eclipse", glyphs:["☾","◉","✧"] },
  mi: { name:"MINORAGE", theme:"geode", color:"#ffad35", title:"Molten Geode", glyphs:["⬢","◆","✦"] },
  ex: { name:"EXECUSIONER", theme:"judgment", color:"#d71938", title:"Judgment Guillotine", glyphs:["⚔","✧","⌁"] },
  wh: { name:"WHIZPER", theme:"phantom", color:"#62edcf", title:"Phantom Afterimage", glyphs:["◌","⌁","✧"] },
  gl: { name:"GOBLIN WEEBER", theme:"manga", color:"#75e85a", title:"Manga Overload", glyphs:["▤","✦","！"] },
  ar: { name:"AMOG RA", theme:"roulette", color:"#eac14d", title:"Probability Roulette", glyphs:["◉","♦","✧"] },
  mp: { name:"MAYA PROBLEM", theme:"reality", color:"#ff77c8", title:"Reality Bug", glyphs:["▧","⌁","▦"] },
  ed: { name:"WEEBVIL DUDE", theme:"oni", color:"#a878ff", title:"Otaku Awakening", glyphs:["鬼","✦","⌁"] },
  ghp: { name:"GHOSTPING", theme:"latency", color:"#57e9e5", title:"Phantom Latency", glyphs:["◎","⌁","✧"] },
  dvl: { name:"DEVILINGO", theme:"infernal", color:"#ed4836", title:"Infernal Greed", glyphs:["♨","✦","⌁"] },
  ltn: { name:"LADY TRAINEE", theme:"idol", color:"#ff82d0", title:"Idol Stage", glyphs:["★","♡","♫"] },
  th: { name:"THANABROS", theme:"thanatos", color:"#a77bff", title:"Thanatos: Final Hour", glyphs:["◷","†","✧"] },
  bh: { name:"BAPHOBET", theme:"infernal-bank", color:"#e32e45", title:"Infernal Banking", glyphs:["⚖","⛓","◈"] },
  eg: { name:"EDGEGA", theme:"singularity", color:"#7af4ff", title:"Overdrive Singularity", glyphs:["◎","◇","✦"] },
  os: { name:"NOSIRIS", theme:"divine", color:"#ffd778", title:"Divine Judgment", glyphs:["⚖","☼","✧"] },
  mt: { name:"MISSSTRESS", theme:"jackpot", color:"#ff80d5", title:"Velvet Jackpot", glyphs:["♦","♡","◉"] },
  gb: { name:"GOLDEN BRUH", theme:"midas", color:"#e7b93e", title:"Midas Dimension", glyphs:["♛","◈","✦"] },
  oh: { name:"COKE ZERO", theme:"gravity", color:"#80e9ff", title:"Zero Gravity", glyphs:["◉","○","✧"] },
  ld: { name:"LORD OF DEBT", theme:"debt", color:"#b34b56", title:"Debt Dimension", glyphs:["⛓","▤","◌"] },
  kn: { name:"CATULLANUX", theme:"cataclysm", color:"#a7ecff", title:"Frozen Cataclysm", glyphs:["❄","◇","◆"] },
  bz: { name:"BEELZEBRUH", theme:"swarm", color:"#9cde55", title:"Corruption Swarm", glyphs:["✺","⬢","⌁"] },
  vr: { name:"VALKYRIZZ", theme:"valkyrie", color:"#f3d8a1", title:"Valkyrie Arsenal", glyphs:["⚔","◈","✧"] },
  at: { name:"ATROSUS", theme:"resonance", color:"#ff9b44", title:"Resonance Cathedral", glyphs:["◎","〰","✦"] },
  kl: { name:"KILL-D01", theme:"cybernetic", color:"#ff4053", title:"Cybernetic Overload", glyphs:["▦","⌁","ϟ"] },
  if: { name:"IFRIED", theme:"solar", color:"#ff722b", title:"Solar Inferno", glyphs:["☼","✦","✧"] },
  rx: { name:"RSICK-0806", theme:"execution-core", color:"#ff5668", title:"Execution Reactor", glyphs:["◉","ϟ","◆"] },
  fwc: { name:"FALLEN WECHAT", theme:"digital-collapse", color:"#ff4b55", title:"Digital Collapse", glyphs:["▧","▦","⌁"] },
  dtl: { name:"DETAILED", theme:"omniscient", color:"#5dffda", title:"Omniscient Scanner", glyphs:["⌖","⬡","◎"] },
  gus: { name:"GLOOM UNDER SIDE", theme:"abyssal-eye", color:"#53d88a", title:"Abyssal Obsession", glyphs:["◉","⌁","◌"] },
  dsk: { name:"DARK STAKE LORD", theme:"black-jackpot", color:"#dab64b", title:"Black Jackpot", glyphs:["♠","♦","◉"] }
});
const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.classList.contains('low-vfx') || document.body.classList.contains('flash-off'); } catch { return false; } };
let current = null;
let timers = [];
let generation = 0;
function clear() {
  generation++;
  timers.forEach(clearTimeout); timers = [];
  if (current) current.remove();
  current = null;
}
function play(id, rarity, host, stage) {
  clear();
  if (stage === 'detail') return null; // Detail now uses clean 2D artwork + CSS frame/sweep only.
  const spec = CARD_INSPECTION_VFX[id];
  if (!spec || !host || !host.isConnected || reduced()) return null;
  const token = generation;
  const doc = host.ownerDocument;
  const root = doc.createElement('div');
  root.className = 'card-inspection-vfx civx-' + spec.theme + ' civx-' + rarity + ' civx-stage-' + stage;
  root.dataset.cardId = id;
  root.setAttribute('aria-hidden','true');
  root.style.setProperty('--civx-color', spec.color);
  // Detail inspection keeps VFX on the perimeter so the card artwork stays unobstructed.
  // Reveal retains its original center burst for the opening moment.
  const ring=doc.createElement('div'); ring.className='civx-ring';
  const ring2=doc.createElement('div'); ring2.className='civx-ring civx-ring-2';
  const orbit=doc.createElement('div');orbit.className='civx-orbit-glyphs';
  spec.glyphs.forEach((glyph,i)=>{const node=doc.createElement('i');node.className='civx-glyph civx-glyph-'+i;node.textContent=glyph;node.style.setProperty('--angle',(i*120)+'deg');node.style.setProperty('--delay',i*70+'ms');orbit.appendChild(node);});
  if(stage==='reveal'){
    const core=doc.createElement('div'); core.className='civx-core';
    const sigil=doc.createElement('div'); sigil.className='civx-sigil'; sigil.textContent=spec.glyphs[0];
    const particles=doc.createElement('div'); particles.className='civx-particles';
    const n=rarity==='mythic'?10:6, frag=doc.createDocumentFragment();
    for(let i=0;i<n;i++){const p=doc.createElement('i');p.className='civx-particle civx-particle-'+(i%3);p.style.setProperty('--angle',(i*360/n)+'deg');p.style.setProperty('--distance',(rarity==='mythic'?68:48)+(i%3)*9+'px');p.style.setProperty('--delay',i*45+'ms');frag.appendChild(p);}
    particles.appendChild(frag);
    root.append(core,sigil,particles);
  }
  root.append(ring,ring2,orbit); host.appendChild(root); current=root;
  if(stage==='detail'){const t=setTimeout(()=>{if(current===root&&token===generation)root.classList.add('civx-idle');},780);timers.push(t);}
  return root;
}
export const playCardDetailVfx=(id,rarity,host)=>play(id,rarity,host,'detail');
export const playCardRevealVfx=(id,rarity,host)=>play(id,rarity,host,'reveal');
export const clearCardDetailVfx=clear;
export const clearCardRevealVfx=clear;
