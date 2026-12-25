'use strict';

const effects = (() => {
  let audio;
  let output;
  let noise;
  let enabled = true;
  const button = document.querySelector('#sound');
  const sounds = {
    start: [340, 790, .18, 'sine'], fire: [184, 39, .105, 'triangle'],
    strike: [640, 105, .11, 'triangle'], jump: [248, 680, .19, 'sine'],
    dodge: [300, 65, .12, 'triangle'], pickup: [580, 1320, .24, 'sine'],
    out: [235, 48, .27, 'triangle'], shield: [1250, 465, .19, 'sine'],
    revive: [320, 980, .32, 'sine'], finish: [610, 300, .35, 'sine']
  };

  function unlock() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!enabled || !Context) return;
    if (!audio) {
      try { audio = new Context(); } catch { return; }
      output = audio.createGain();
      output.gain.value = .38;
      output.connect(audio.destination);
      noise = audio.createBuffer(1, Math.floor(audio.sampleRate * .14), audio.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    }
    if (audio.state === 'suspended') audio.resume().catch(() => {});
  }

  function play(name, player = true) {
    if (!enabled || !audio || audio.state === 'closed') return;
    const [from, to, duration, type] = sounds[name];
    const start = audio.currentTime;
    if (name === 'fire' || name === 'strike' || name === 'dodge') {
      const source = audio.createBufferSource();
      source.buffer = noise;
      const filter = audio.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(name === 'fire' ? 6500 : 1750, start);
      filter.frequency.exponentialRampToValueAtTime(175, start + .115);
      const gain = audio.createGain();
      gain.gain.setValueAtTime(player ? .52 : .12, start);
      gain.gain.exponentialRampToValueAtTime(.001, start + .13);
      source.connect(filter).connect(gain).connect(output);
      source.start(start);
    }
    const tone = audio.createOscillator();
    const envelope = audio.createGain();
    tone.type = type;
    tone.frequency.setValueAtTime(from, start);
    tone.frequency.exponentialRampToValueAtTime(to, start + duration);
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(player ? .42 : .11, start + .006);
    envelope.gain.exponentialRampToValueAtTime(.001, start + duration);
    tone.connect(envelope).connect(output);
    tone.start(start);
    tone.stop(start + duration);
  }

  button.addEventListener('click', () => {
    enabled = !enabled;
    button.textContent = enabled ? 'Hang be' : 'Hang ki';
    button.setAttribute('aria-pressed', String(enabled));
    unlock();
    if (output) output.gain.value = enabled ? .38 : 0;
    play('pickup');
  });
  return { unlock, play };
})();
