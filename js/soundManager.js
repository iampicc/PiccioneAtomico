// Rollz Europe: Dynamic Web Audio Sound Synthesizer

class SoundManager {
    constructor() {
        this.ctx = null;
        this.isMuted = false;
        this.policeSirenInterval = null;
    }

    init() {
        try {
            if (!this.ctx) {
                const AudioContextClass = window.AudioContext || window.webkitAudioContext;
                if (AudioContextClass) {
                    this.ctx = new AudioContextClass();
                }
            }
            if (this.ctx && this.ctx.state === 'suspended') {
                this.ctx.resume();
            }
        } catch (e) {
            console.warn('Web Audio API not supported or blocked by browser:', e);
        }
    }

    playClick() {
        if (this.isMuted) return;
        this.init();
        const ctx = this.ctx;
        if (!ctx) return;
        
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.08);
        
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start();
        osc.stop(ctx.currentTime + 0.09);
    }

    playRewardChime() {
        if (this.isMuted) return;
        this.init();
        const ctx = this.ctx;
        if (!ctx) return;
        const now = ctx.currentTime;
        
        // Quick retro arpeggio: C5 -> E5 -> G5 -> C6
        const notes = [523.25, 659.25, 783.99, 1046.50];
        
        notes.forEach((freq, idx) => {
            const time = now + idx * 0.07;
            
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, time);
            
            gain.gain.setValueAtTime(0, time);
            gain.gain.linearRampToValueAtTime(0.12, time + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.01, time + 0.25);
            
            osc.connect(gain);
            gain.connect(ctx.destination);
            
            osc.start(time);
            osc.stop(time + 0.28);
        });
    }

    playTransitionSweep() {
        if (this.isMuted) return;
        this.init();
        const ctx = this.ctx;
        if (!ctx) return;
        
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(100, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.5);
        
        gain.gain.setValueAtTime(0.01, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.1, ctx.currentTime + 0.1);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start();
        osc.stop(ctx.currentTime + 0.55);
    }

    // Realistic synthesis of liquid sound using white noise and a modulated bandpass filter
    playPeeingSound() {
        if (this.isMuted) return;
        this.init();
        const ctx = this.ctx;
        if (!ctx) return;
        const now = ctx.currentTime;
        const duration = 3.5;
        
        // 1. Create a white noise buffer
        const bufferSize = ctx.sampleRate * duration;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        
        // 2. Setup a bandpass filter to capture the splashing tone
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.setValueAtTime(8, now);
        
        // Modulate frequency of pee stream (slowly descending as pressure decreases)
        filter.frequency.setValueAtTime(450, now);
        filter.frequency.exponentialRampToValueAtTime(320, now + duration);
        
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0, now);
        // Fade in splash
        gain.gain.linearRampToValueAtTime(0.2, now + 0.3);
        // Fluctuating flow
        for (let t = 0.5; t < duration - 0.5; t += 0.4) {
            gain.gain.linearRampToValueAtTime(0.15 + Math.random() * 0.08, now + t);
        }
        // Fade out
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        
        noise.start(now);
        noise.stop(now + duration);
    }

    startPoliceSirens() {
        if (this.isMuted) return;
        this.init();
        this.stopPoliceSirens();
        
        const ctx = this.ctx;
        if (!ctx) return;
        const now = ctx.currentTime;
        
        // Synthesize a continuous European police siren (Wail/Yelp style)
        this.sirenOsc = ctx.createOscillator();
        this.sirenOsc2 = ctx.createOscillator();
        this.sirenGain = ctx.createGain();
        this.sirenLFO = ctx.createOscillator();
        this.sirenLFOGain = ctx.createGain();
        
        this.sirenOsc.type = 'sawtooth';
        this.sirenOsc.frequency.setValueAtTime(600, now);
        
        // Lowpass filter to make it sound slightly distant
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(800, now);
        
        // Siren gain starts low (ambient distant warning)
        this.sirenGain.gain.setValueAtTime(0.08, now);
        
        // LFO sweeps the siren frequency up and down
        this.sirenLFO.type = 'triangle';
        this.sirenLFO.frequency.setValueAtTime(1, now); // Sweeps every second
        
        this.sirenLFOGain.gain.setValueAtTime(250, now); // Sweep amplitude: +/- 250Hz
        
        this.sirenLFO.connect(this.sirenLFOGain);
        this.sirenLFOGain.connect(this.sirenOsc.frequency);
        
        this.sirenOsc.connect(filter);
        filter.connect(this.sirenGain);
        this.sirenGain.connect(ctx.destination);
        
        this.sirenOsc.start(now);
        this.sirenLFO.start(now);
    }

    stopPoliceSirens() {
        if (this.sirenOsc) {
            try {
                this.sirenOsc.stop();
                this.sirenLFO.stop();
            } catch(e) {}
            this.sirenOsc = null;
            this.sirenLFO = null;
        }
    }
}

export const soundManager = new SoundManager();
