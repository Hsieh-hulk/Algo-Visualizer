class AudioEngine {
  private ctx: AudioContext | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private isMuted: boolean = false;
  
  // 頻率映射範圍 (200Hz - 1000Hz 是排序視覺化中最經典且舒適的範圍)
  private minFreq = 200; // 低頻 G3 附近，聽感沉穩
  private maxFreq = 1000; // 高頻 B5 附近，清脆而不刺耳
  
  public init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioContext();
      
      // 加入壓縮器 (Compressor)，防止聲音疊加時產生爆音 (Clipping)
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-20, this.ctx.currentTime);
      this.compressor.knee.setValueAtTime(10, this.ctx.currentTime);
      this.compressor.ratio.setValueAtTime(12, this.ctx.currentTime);
      this.compressor.attack.setValueAtTime(0, this.ctx.currentTime);
      this.compressor.release.setValueAtTime(0.1, this.ctx.currentTime);
      
      this.compressor.connect(this.ctx.destination);
    }
    // 瀏覽器安全機制，需要互動後才能發聲
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setMute(muted: boolean) {
    this.isMuted = muted;
  }

  public toggleMute() {
    this.isMuted = !this.isMuted;
    return this.isMuted;
  }

  public getMute() {
    return this.isMuted;
  }

  // 將數值 (10 - 100) 映射到頻率對數曲線上 (更符合人耳聽覺)
  private getFreq(value: number) {
    const minVal = 10;
    const maxVal = 100;
    // 使用指數映射會比線性映射聽起來更自然
    const ratio = (value - minVal) / (maxVal - minVal);
    // return this.minFreq + ratio * (this.maxFreq - this.minFreq); // 線性
    return this.minFreq * Math.pow(this.maxFreq / this.minFreq, ratio); // 指數
  }

  public playTone(value: number) {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx || !this.compressor) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    // 不同的波形有不同的音色 (sine, square, sawtooth, triangle)
    osc.type = 'triangle'; // 柔和的波形，適合多頻率疊加
    osc.frequency.value = this.getFreq(value);

    osc.connect(gain);
    gain.connect(this.compressor);

    // Attack (淡入)
    gain.gain.setValueAtTime(0, this.ctx.currentTime);
    // 音量調回 0.1，並依靠壓縮器防爆音
    gain.gain.linearRampToValueAtTime(0.1, this.ctx.currentTime + 0.005);
    
    // Decay/Release (淡出)，聲音縮短至 0.04 秒，避免在極速狀態下過度殘響疊加
    const duration = 0.04;
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

    osc.start(this.ctx.currentTime);
    osc.stop(this.ctx.currentTime + duration);
  }
}

export const audioEngine = new AudioEngine();
