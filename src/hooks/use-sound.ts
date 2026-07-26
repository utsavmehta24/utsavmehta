import { useState, useCallback, useRef, useEffect } from 'react';

type SoundName = 'click' | 'whoosh' | 'pop';

type AudioEngine = {
  ctx: AudioContext;
  masterGain: GainNode;
  ambientGain: GainNode;
  scrollGain: GainNode;
  ambientOsc1: OscillatorNode;
  ambientOsc2: OscillatorNode;
  scrollOsc1: OscillatorNode;
  scrollOsc2: OscillatorNode;
  noiseGain: GainNode;
};

export const useSound = () => {
  const [isMuted, setIsMuted] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return true;

    const stored = localStorage.getItem('sound-muted');
    return stored === 'true';
  });

  const audioCtxRef = useRef<AudioContext | null>(null);
  const audioEngineRef = useRef<AudioEngine | null>(null);
  const idleTimerRef = useRef<number | null>(null);
  const lastScrollYRef = useRef(0);

  const initAudioCtx = useCallback(() => {
    if (typeof window === 'undefined') return null;

    if (!audioCtxRef.current) {
      const AudioContextCtor = window.AudioContext || (window as Window & typeof globalThis & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextCtor) return null;
      audioCtxRef.current = new AudioContextCtor();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  }, []);

  const stopEngine = useCallback(() => {
    if (idleTimerRef.current) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }

    if (audioEngineRef.current) {
      const engine = audioEngineRef.current;
      const t = engine.ctx.currentTime;
      engine.ambientGain.gain.setTargetAtTime(0.0001, t, 0.08);
      engine.scrollGain.gain.setTargetAtTime(0.0001, t, 0.08);
      engine.noiseGain.gain.setTargetAtTime(0.0001, t, 0.08);

      setTimeout(() => {
        engine.ambientOsc1.stop();
        engine.ambientOsc2.stop();
        engine.scrollOsc1.stop();
        engine.scrollOsc2.stop();
      }, 120);

      audioEngineRef.current = null;
    }
  }, []);

  const ensureEngine = useCallback(() => {
    if (isMuted) return null;

    const ctx = initAudioCtx();
    if (!ctx) return null;

    if (audioEngineRef.current) return audioEngineRef.current;

    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.05;
    masterGain.connect(ctx.destination);

    const ambientGain = ctx.createGain();
    ambientGain.gain.value = 0.012;
    ambientGain.connect(masterGain);

    const scrollGain = ctx.createGain();
    scrollGain.gain.value = 0.0001;
    scrollGain.connect(masterGain);

    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.001;
    noiseGain.connect(masterGain);

    const ambientFilter = ctx.createBiquadFilter();
    ambientFilter.type = 'lowpass';
    ambientFilter.frequency.value = 780;
    ambientFilter.Q.value = 0.6;
    ambientFilter.connect(ambientGain);

    const scrollFilter = ctx.createBiquadFilter();
    scrollFilter.type = 'bandpass';
    scrollFilter.frequency.value = 420;
    scrollFilter.Q.value = 1.1;
    scrollFilter.connect(scrollGain);

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.value = 1200;
    noiseFilter.connect(noiseGain);

    const ambientOsc1 = ctx.createOscillator();
    ambientOsc1.type = 'sine';
    ambientOsc1.frequency.value = 174;
    ambientOsc1.connect(ambientFilter);

    const ambientOsc2 = ctx.createOscillator();
    ambientOsc2.type = 'triangle';
    ambientOsc2.frequency.value = 220;
    ambientOsc2.connect(ambientFilter);

    const scrollOsc1 = ctx.createOscillator();
    scrollOsc1.type = 'sine';
    scrollOsc1.frequency.value = 220;
    scrollOsc1.connect(scrollFilter);

    const scrollOsc2 = ctx.createOscillator();
    scrollOsc2.type = 'triangle';
    scrollOsc2.frequency.value = 320;
    scrollOsc2.connect(scrollFilter);

    const noiseBufferSize = ctx.sampleRate * 1.4;
    const noiseBuffer = ctx.createBuffer(1, noiseBufferSize, ctx.sampleRate);
    const channelData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < noiseBufferSize; i += 1) {
      channelData[i] = (Math.random() * 2 - 1) * 0.35;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;
    noiseSource.connect(noiseFilter);

    ambientOsc1.start();
    ambientOsc2.start();
    scrollOsc1.start();
    scrollOsc2.start();
    noiseSource.start();

    audioEngineRef.current = {
      ctx,
      masterGain,
      ambientGain,
      scrollGain,
      ambientOsc1,
      ambientOsc2,
      scrollOsc1,
      scrollOsc2,
      noiseGain,
    };

    return audioEngineRef.current;
  }, [initAudioCtx, isMuted]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      localStorage.setItem('sound-muted', next.toString());
      if (next) {
        stopEngine();
      }
      return next;
    });
  }, [stopEngine]);

  useEffect(() => {
    if (isMuted) return;

    const engine = ensureEngine();
    if (!engine) return;

    const t = engine.ctx.currentTime;
    engine.masterGain.gain.cancelScheduledValues(t);
    engine.masterGain.gain.setValueAtTime(0.0001, t);
    engine.masterGain.gain.exponentialRampToValueAtTime(0.05, t + 1.2);
  }, [ensureEngine, isMuted]);

  const updateScrollTone = useCallback((velocity: number) => {
    const engine = ensureEngine();
    if (!engine) return;

    const t = engine.ctx.currentTime;
    const baseFrequency = 180 + velocity * 180;
    const gainValue = Math.min(0.028, 0.008 + velocity * 0.02);

    engine.scrollOsc1.frequency.setTargetAtTime(baseFrequency, t, 0.04);
    engine.scrollOsc2.frequency.setTargetAtTime(baseFrequency * 1.35, t, 0.04);
    engine.scrollGain.gain.setTargetAtTime(gainValue, t, 0.05);
    engine.ambientGain.gain.setTargetAtTime(0.0015, t, 0.06);
    engine.noiseGain.gain.setTargetAtTime(0.0012 + velocity * 0.002, t, 0.05);
  }, [ensureEngine]);

  const resetScrollTone = useCallback(() => {
    const engine = audioEngineRef.current;
    if (!engine) return;

    const t = engine.ctx.currentTime;
    engine.scrollGain.gain.setTargetAtTime(0.0001, t, 0.16);
    engine.ambientGain.gain.setTargetAtTime(0.012, t, 0.2);
    engine.noiseGain.gain.setTargetAtTime(0.001, t, 0.18);
  }, []);

  useEffect(() => {
    if (isMuted) {
      stopEngine();
      return;
    }

    // Initialize engine on first scroll when unmuted
    let engineInitialized = false;

    const handleScroll = () => {
      if (!engineInitialized) {
        ensureEngine();
        engineInitialized = true;
      }

      const currentY = window.scrollY;
      const deltaY = currentY - lastScrollYRef.current;
      lastScrollYRef.current = currentY;

      const velocity = Math.min(1.2, Math.abs(deltaY) / 240);
      
      // Only update if velocity is significant enough
      if (velocity > 0.05) {
        updateScrollTone(velocity);
      }

      if (idleTimerRef.current) {
        window.clearTimeout(idleTimerRef.current);
      }

      idleTimerRef.current = window.setTimeout(() => {
        resetScrollTone();
      }, 180);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (idleTimerRef.current) {
        window.clearTimeout(idleTimerRef.current);
      }
    };
  }, [isMuted, resetScrollTone, updateScrollTone, stopEngine, ensureEngine]);

  const playSound = useCallback(
    (name: SoundName) => {
      if (isMuted) return;

      const ctx = initAudioCtx();
      if (!ctx) return;

      const t = ctx.currentTime;

      if (name === 'click') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, t);

        gain.gain.setValueAtTime(0.08, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(t);
        osc.stop(t + 0.05);
      } else if (name === 'whoosh') {
        const bufferSize = ctx.sampleRate * 0.2;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i += 1) {
          data[i] = Math.random() * 2 - 1;
        }

        const noiseSource = ctx.createBufferSource();
        noiseSource.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(400, t);
        filter.frequency.exponentialRampToValueAtTime(2000, t + 0.2);
        filter.Q.value = 1;

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.04, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);

        noiseSource.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        noiseSource.start(t);
      } else if (name === 'pop') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';

        osc.frequency.setValueAtTime(400, t);
        osc.frequency.exponentialRampToValueAtTime(40, t + 0.1);

        gain.gain.setValueAtTime(0.08, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(t);
        osc.stop(t + 0.1);
      }
    },
    [initAudioCtx, isMuted]
  );

  return { playSound, isMuted, toggleMute };
};
