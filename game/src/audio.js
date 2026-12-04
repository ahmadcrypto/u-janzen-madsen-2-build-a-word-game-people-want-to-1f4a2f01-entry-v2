// Ramuan Kata — small synthesized sounds: a bubble blip, a brew chord, a dull error, a win.
// One job: WebAudio beeps, no files. Silence until the player first touches the game.
let context = null;

/** The shared AudioContext, made on the first sound (browsers need a gesture first). */
function audio() {
  if (context === null) {
    const Ctor = window.AudioContext ?? window.webkitAudioContext;
    if (!Ctor) return null;
    context = new Ctor();
  }
  if (context.state === 'suspended') void context.resume();
  return context;
}

/** One short tone: a sine at `freq` Hz for `seconds`, fading out. */
function tone(freq, seconds, when = 0, type = 'sine', gain = 0.08) {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const start = ac.currentTime + when;
  amp.gain.setValueAtTime(0, start);
  amp.gain.linearRampToValueAtTime(gain, start + 0.01);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(amp);
  amp.connect(ac.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.05);
}

/** Play the named sound. */
export function playSound(name) {
  try {
    if (name === 'blip') tone(520, 0.09, 0, 'sine', 0.05);
    else if (name === 'brew') {
      tone(392, 0.14, 0, 'triangle', 0.09);
      tone(523, 0.14, 0.09, 'triangle', 0.09);
      tone(659, 0.22, 0.18, 'triangle', 0.09);
    } else if (name === 'error') tone(140, 0.18, 0, 'sawtooth', 0.04);
    else if (name === 'start') {
      tone(330, 0.1, 0, 'triangle', 0.07);
      tone(440, 0.14, 0.08, 'triangle', 0.07);
    } else if (name === 'win') {
      tone(523, 0.16, 0, 'triangle', 0.09);
      tone(659, 0.16, 0.12, 'triangle', 0.09);
      tone(784, 0.3, 0.24, 'triangle', 0.09);
    }
  } catch {
    // No sound is ever worth breaking the game over.
  }
}
