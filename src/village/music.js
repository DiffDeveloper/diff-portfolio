// A quiet, original pentatonic loop. No audio or downloads until the user opts in.
export function makeMusic() {
  let context,
    timer,
    note = 0,
    enabled = false;
  function tone(frequency, length, gain, type = "sine") {
    if (!enabled || document.hidden || !context) return;
    const source = context.createOscillator(),
      volume = context.createGain(),
      now = context.currentTime;
    source.type = type;
    source.frequency.value = frequency;
    volume.gain.setValueAtTime(0.0001, now);
    volume.gain.exponentialRampToValueAtTime(gain, now + 0.014);
    volume.gain.exponentialRampToValueAtTime(0.0001, now + length);
    source.connect(volume).connect(context.destination);
    source.start();
    source.stop(now + length);
  }
  function bar() {
    const melody = [
      62, 69, 74, 76, 78, 0, 76, 69, 66, 69, 71, 0, 69, 64, 62, 0, 59, 66, 69, 71, 74, 0, 78, 76,
      69, 66, 64, 0, 62, 0, 0, 0,
    ];
    const m = melody[note];
    if (m) tone(440 * 2 ** ((m - 69) / 12), 1.3, 0.045, "triangle");
    if (note % 4 === 0) tone([147, 123, 110, 110, 123, 147, 110, 147][note / 4], 2, 0.025);
    note = (note + 1) % melody.length;
  }
  function sync() {
    clearInterval(timer);
    if (!context) return;
    if (document.hidden || !enabled) {
      context.suspend();
      return;
    }
    context.resume();
    bar();
    timer = setInterval(bar, 385);
  }
  document.addEventListener("visibilitychange", sync);
  return {
    toggle() {
      try {
        context ??= new AudioContext();
        enabled = !enabled;
        sync();
        return enabled;
      } catch {
        return false;
      }
    },
    play(action) {
      if (action === "step") tone(105, 0.07, 0.024, "triangle");
      else tone(740, 0.37, 0.05);
    },
    dispose() {
      document.removeEventListener("visibilitychange", sync);
      clearInterval(timer);
      context?.close();
    },
  };
}
