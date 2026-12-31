/** Room tone, the drop landing and a glass clink, all made in code. */
export function createSound() {
  const ctx = new AudioContext();
  const out = ctx.createGain();
  out.gain.value = 0;
  out.connect(ctx.destination);
  out.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.2);

  const noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const air = ctx.createBufferSource();
  air.buffer = noise;
  air.loop = true;
  const low = ctx.createBiquadFilter();
  low.type = "lowpass";
  low.frequency.value = 170;
  const airGain = ctx.createGain();
  airGain.gain.value = 0.05;
  air.connect(low).connect(airGain).connect(out);
  air.start();
  const hum = ctx.createOscillator();
  hum.frequency.value = 50;
  const humGain = ctx.createGain();
  humGain.gain.value = 0.02;
  hum.connect(humGain).connect(out);
  hum.start();

  function tone({ from, to = from, length, volume, delay = 0 }) {
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + length * 0.6);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
    osc.connect(gain).connect(out);
    osc.start(t);
    osc.stop(t + length + 0.05);
  }

  return {
    drop() {
      tone({ from: 340, to: 90, length: 0.16, volume: 0.22 });
      tone({ from: 620, to: 1150, length: 0.09, volume: 0.05, delay: 0.05 });
    },
    clink() {
      [2350, 3870, 5640, 7310].forEach((from, i) =>
        tone({ from, length: 0.7 / (i + 1), volume: 0.035 / (i + 1) })
      );
    },
    stop() {
      out.gain.cancelScheduledValues(ctx.currentTime);
      out.gain.setValueAtTime(out.gain.value, ctx.currentTime);
      out.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.3);
      setTimeout(() => ctx.close(), 350);
    },
  };
}
