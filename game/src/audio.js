// Tiny gesture-gated instrument rack. All sound is generated locally.
let context;
export function unlockAudio() {
  try {context ||= new (window.AudioContext||window.webkitAudioContext)();if(context.state==='suspended')context.resume();}catch{ /* Silent play remains fully functional. */ }
}
export function sound(name) {
  if(!context||context.state!=='running')return;
  const notes={click:[420,.06,'sine'],card:[350,.13,'triangle'],hit:[80,.19,'triangle'],block:[760,.22,'sine'],victory:[523,.8,'sine'],defeat:[110,.8,'sine']};
  const [frequency,duration,type]=notes[name]||notes.click;
  const play=(freq,delay=0)=>{
    const oscillator=context.createOscillator(),gain=context.createGain(),t=context.currentTime+delay;
    oscillator.type=type;oscillator.frequency.setValueAtTime(freq,t);oscillator.frequency.exponentialRampToValueAtTime(name==='card'?freq*2:freq*.7,t+duration);
    gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.11,t+.012);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
    oscillator.connect(gain);gain.connect(context.destination);oscillator.start(t);oscillator.stop(t+duration+.02);
  };
  play(frequency);if(name==='victory'){play(659,.18);play(784,.36);play(1046,.54);}
}
