let ctx: AudioContext | null = null;

/** A tiny two-note bell "ding" synthesized with WebAudio (no audio files needed). */
export function playJingle(kind: 'place' | 'remove' = 'place') {
  try {
    ctx ??= new AudioContext();
    const notes = kind === 'place' ? [1318.5, 1760] : [880, 659.3];
    notes.forEach((freq, i) => {
      const t = ctx!.currentTime + i * 0.07;
      const osc = ctx!.createOscillator();
      const gain = ctx!.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.12, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      osc.connect(gain).connect(ctx!.destination);
      osc.start(t);
      osc.stop(t + 0.4);
    });
  } catch {
    /* audio unavailable */
  }
}
