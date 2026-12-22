import { useEffect, useMemo, useRef, useState } from 'react';
import recording from '../audio/bar.mp3?url';
import cues from '../audio/cues.json';

// The site loads the small recording only when entering the bar. The exporter
// substitutes a data URL, so a downloaded HTML never needs a file request.
let cachedAudio;
function recordingBytes() {
  if (!cachedAudio) {
    cachedAudio = fetch(recording)
      .then((response) => {
        if (!response.ok) throw new Error('Audio unavailable');
        return response.arrayBuffer();
      })
      .catch((error) => {
        cachedAudio = null;
        throw error;
      });
  }
  return cachedAudio;
}

// All samples are local, including in the single-file build. Create the context
// inside a user gesture so the first sound can play on touch devices.
class BarAudio {
  constructor(onError) {
    const Context = window.AudioContext || window.webkitAudioContext;
    const ctx = (this.ctx = new Context({ latencyHint: 'interactive' }));
    this.master = ctx.createGain();
    this.master.gain.value = 0.8;
    // Several clinks can overlap. Keep quiet sounds linear and soften just
    // the loudest peaks so fast strokes don't clip or add latency.
    const limiter = ctx.createWaveShaper();
    limiter.curve = Float32Array.from({ length: 2049 }, (_, i) => {
      const x = i / 1024 - 1;
      if (Math.abs(x) < 0.59) return x;
      return Math.sign(x) * (0.59 + 0.36 * Math.tanh((Math.abs(x) - 0.59) / 0.36));
    });
    this.master.connect(limiter).connect(ctx.destination);
    this.voices = new Set();
    this.session = 0;
    this.flowId = 0;
    this.hit = 0;
    this.lastClink = -Infinity;
    // decodeAudioData consumes its ArrayBuffer. Keep the cached bytes intact.
    this.ready = recordingBytes()
      .then((bytes) => ctx.decodeAudioData(bytes.slice(0)))
      .then((buffer) => {
        this.buffer = buffer;
        return true;
      })
      .catch(() => {
        if (ctx.state !== 'closed') onError();
        return false;
      });
  }

  resume() {
    const ctx = this.ctx;
    if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
      ctx.resume().catch(() => {}); // A new gesture can retry after an OS interruption.
    }
  }

  // Invalidate pending decodes as well as sounds already playing.
  whenReady(play) {
    this.resume();
    if (this.buffer) {
      play();
      return;
    }
    const session = this.session;
    this.ready.then((ok) => {
      if (ok && session === this.session) play();
    });
  }

  sample(name, { level = 0.8, rate = 1, pan = 0, delay = 0, loop = false, length } = {}) {
    const { ctx } = this;
    const [start, duration] = cues[name];
    const at = ctx.currentTime + delay;
    const source = ctx.createBufferSource();
    source.buffer = this.buffer;
    source.playbackRate.value = rate;
    const gain = ctx.createGain();
    const stereo = pan && ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (stereo) {
      stereo.pan.value = pan;
      gain.connect(stereo).connect(this.master);
    } else gain.connect(this.master);
    source.connect(gain);
    const voice = { source, gain };
    this.voices.add(voice);
    source.onended = () => {
      this.voices.delete(voice);
      source.disconnect();
      gain.disconnect();
      stereo?.disconnect();
    };
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(level, at + (loop ? 0.045 : 0.004));
    if (loop) {
      source.loop = true;
      source.loopStart = start;
      source.loopEnd = start + duration;
      source.start(at, start);
    } else {
      const end = at + Math.min(length ?? Infinity, duration / rate);
      gain.gain.setValueAtTime(level, end - 0.035);
      gain.gain.linearRampToValueAtTime(0, end);
      source.start(at, start);
      source.stop(end);
    }
    return voice;
  }

  fade(voice, duration = 0.036) {
    const { currentTime } = this.ctx;
    const gain = voice.gain.gain;
    gain.cancelScheduledValues(currentTime);
    gain.setValueAtTime(gain.value, currentTime);
    gain.linearRampToValueAtTime(0, currentTime + duration);
    voice.source.stop(currentTime + duration + 0.005);
  }

  // Short filtered transients for paper-thin leaves, citrus oil and coarse salt.
  rustle(kind) {
    const { ctx } = this;
    const time = ctx.currentTime;
    const length = kind === 'grain' ? 0.09 : 0.19;
    const source = ctx.createBufferSource();
    source.buffer = ctx.createBuffer(1, Math.ceil(length * ctx.sampleRate), ctx.sampleRate);
    const channel = source.buffer.getChannelData(0);
    for (let i = 0; i < channel.length; i++) {
      const sparse = kind === 'grain' && Math.random() < 0.87;
      channel[i] = sparse ? 0 : (Math.random() * 2 - 1) * (1 - i / channel.length) ** 2;
    }
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = kind === 'mint' ? 1950 : 5600;
    filter.Q.value = 0.5;
    const gain = ctx.createGain();
    gain.gain.value = kind === 'grain' ? 0.22 : 0.13;
    source.connect(filter).connect(gain).connect(this.master);
    const voice = { source, gain };
    this.voices.add(voice);
    source.onended = () => {
      this.voices.delete(voice);
      source.disconnect();
      filter.disconnect();
      gain.disconnect();
    };
    source.start(time);
  }

  play(kind, { tin, crushed, dry, pan = 0, force = 1, index = 0 } = {}) {
    this.whenReady(() => {
      const rate = 0.94 + Math.random() * 0.12;
      const s = (name, level, pitch = 1, delay = 0) =>
        this.sample(name, { level, rate: pitch * rate, pan, delay });
      switch (kind) {
        case 'measure':
        case 'fizz':
          this.sample(kind === 'fizz' ? 'fizz' : 'rocks', { level: 0.72, rate, length: 0.56 });
          break;
        case 'cup':
          this.rustle('express');
          s('clatter', 0.48, 1.12, 0.1);
          break;
        case 'ice':
          // Shorten the fall as the stack rises. Scheduled voices can
          // still be cancelled by mute, reset, or leaving the page.
          {
            const impact = window.matchMedia('(prefers-reduced-motion:reduce)').matches
              ? 0
              : Math.max(0.038, 0.155 - index * 0.019);
            if (tin) s(index % 2 ? 'tin' : 'tin2', 0.94, 1, impact);
            else if (crushed) s('clatter', 0.83, 1.14, impact);
            else s(index < 2 ? 'ice' : index % 2 ? 'cube' : 'clatter', 0.93, index < 2 ? 0.94 : 1.06, impact);
          }
          break;
        case 'clink':
          if (this.ctx.currentTime - this.lastClink < 0.085) return;
          this.lastClink = this.ctx.currentTime;
          s(this.hit++ % 2 ? 'cube' : 'clink', 0.58, 1.05);
          break;
        case 'shake':
          if (dry) s('swish', 0.85 * force, 0.9);
          else s(['shake', 'shake2', 'shake3', 'shake4'][this.hit++ % 4], 0.85 * force, 1.05);
          break;
        case 'discard':
          s('clatter', 0.84, 0.88);
          s('tin', 0.45, 1.2, 0.09);
          break;
        case 'muddle':
          this.sample('tin', { level: 0.55, rate: 0.44 * rate, length: 0.17 });
          break;
        case 'drops':
          s('drips', 0.76, 1.5);
          break;
        case 'finish':
          s('clink', 0.72);
          s('cube', 0.5, 1.3, 0.13);
          break;
        case 'grain':
        case 'mint':
        case 'express':
          this.rustle(kind);
          break;
        case 'garnish':
          this.rustle('mint');
          s('clink', 0.39, 0.98, 0.06);
          break;
      }
    });
  }

  startPour(kind, overIce, force = 1) {
    this.stopPour();
    const flowId = this.flowId;
    this.whenReady(() => {
      if (flowId !== this.flowId) return;
      const name = kind === 'fizz' ? 'fizz' : overIce ? 'rocks' : 'pour';
      this.flow = this.sample(name, { loop: true, level: force * 0.83, rate: kind === 'strain' ? 1.12 : 0.97 });
      this.flow.kind = kind;
    });
  }

  intensity(force) {
    if (!this.flow) return;
    const time = this.ctx.currentTime;
    this.flow.gain.gain.setTargetAtTime(0.83 * force, time, 0.025);
    this.flow.source.playbackRate.setTargetAtTime(0.81 + 0.19 * force, time, 0.06);
  }

  stopPour(tail = false) {
    this.flowId++;
    if (!this.flow) return;
    this.fade(this.flow);
    if (tail) this.sample(this.flow.kind === 'fizz' ? 'foam' : 'drips', { level: 0.38, rate: 1.08 });
    this.flow = null;
  }

  silence() {
    this.session++;
    this.flowId++;
    this.flow = null;
    this.voices.forEach((voice) => this.fade(voice, 0.015));
  }

  destroy() {
    this.silence();
    this.ctx.close().catch(() => {});
  }
}

export function useBarAudio() {
  const [supported, setSupported] = useState(() => Boolean(window.AudioContext || window.webkitAudioContext));
  const [preference, setPreference] = useState(() => {
    try {
      return localStorage.getItem('tipsy-bar-sound') !== 'off';
    } catch {
      return true;
    }
  });
  const engine = useRef(null);
  const enabled = preference && supported;
  const allowed = useRef(enabled);
  useEffect(() => {
    // Retry on the first gesture if a speculative preload fails.
    if (enabled) recordingBytes().catch(() => {});
  }, [enabled]);
  useEffect(() => {
    const quiet = () => engine.current?.silence();
    const onVisibility = () => {
      if (document.hidden) quiet();
    };
    window.addEventListener('blur', quiet);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('blur', quiet);
      document.removeEventListener('visibilitychange', onVisibility);
      engine.current?.destroy();
      engine.current = null;
    };
  }, []);
  return useMemo(() => {
    const get = () => {
      if (!allowed.current || !supported || document.hidden) return null;
      if (!engine.current) {
        try {
          engine.current = new BarAudio(() => setSupported(false));
        } catch {
          setSupported(false);
        }
      }
      return engine.current;
    };
    return {
      enabled,
      supported,
      toggle() {
        if (!supported) return;
        allowed.current = !allowed.current;
        setPreference(allowed.current);
        try {
          localStorage.setItem('tipsy-bar-sound', allowed.current ? 'on' : 'off');
        } catch {
          /* session only */
        }
        if (allowed.current) get()?.play('clink');
        else engine.current?.silence();
      },
      unlock: () => get()?.resume(),
      play: (...args) => get()?.play(...args),
      startPour: (...args) => get()?.startPour(...args),
      intensity: (force) => engine.current?.intensity(force),
      stopPour: (tail) => engine.current?.stopPour(tail),
      silence: () => engine.current?.silence(),
    };
  }, [enabled, supported]);
}
