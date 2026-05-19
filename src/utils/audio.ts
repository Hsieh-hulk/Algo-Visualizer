class AudioEngine {
  private ctx: AudioContext | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private masterGain: GainNode | null = null;
  private isMuted: boolean = false;
  
  // 參考 "15 Sorting Algorithms in 6 Minutes" 的經典設定
  // 頻率範圍約在 120Hz 到 1200Hz 之間
  private minFreq = 120;
  private maxFreq = 1200;
  
  public init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioContext();
      
      this.compressor = this.ctx.createDynamicsCompressor();
      // 將 Threshold 調高一點，避免極端壓縮造成的失真
      this.compressor.threshold.setValueAtTime(-15, this.ctx.currentTime);
      this.compressor.knee.setValueAtTime(20, this.ctx.currentTime);
      this.compressor.ratio.setValueAtTime(8, this.ctx.currentTime);
      this.compressor.attack.setValueAtTime(0.005, this.ctx.currentTime);
      this.compressor.release.setValueAtTime(0.1, this.ctx.currentTime);

      this.masterGain = this.ctx.createGain();
      // 降低主音量至安全範圍，避免總輸出超過 1.0 導致硬削峰
      this.masterGain.gain.setValueAtTime(0.4, this.ctx.currentTime);
      
      this.masterGain.connect(this.compressor);
      this.compressor.connect(this.ctx.destination);
    }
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

  private getFreq(value: number) {
    const minVal = 10;
    const maxVal = 100;
    const ratio = (value - minVal) / (maxVal - minVal);
    // 指數映射
    return this.minFreq * Math.pow(this.maxFreq / this.minFreq, ratio); 
  }

  // 加入 state 參數，依據不同操作發出不同聲音
  public playTone(value: number, state: 'comparing' | 'swapping' | 'pivot' | 'default' = 'comparing') {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx || !this.masterGain) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    // 依據操作狀態選擇不同的波形，應要求改為較圓潤的聲音
    if (state === 'swapping') {
      osc.type = 'triangle'; // 將 sawtooth 改為 triangle 讓聲音變圓潤
    } else if (state === 'pivot') {
      osc.type = 'sine'; // 將 square 改為 sine 讓聲音變圓潤
    } else {
      osc.type = 'sine'; // 將 triangle 改為 sine 讓聲音變更圓潤
    }

    osc.frequency.setValueAtTime(this.getFreq(value), this.ctx.currentTime);

    osc.connect(gain);
    gain.connect(this.masterGain);

    // 加一點微小的延遲，確保 Web Audio API 排程更穩定
    const now = this.ctx.currentTime + 0.005;

    // 將單一音量調降至安全值
    const maxGain = state === 'swapping' ? 0.15 : 0.08;

    // Attack (平滑淡入)
    gain.gain.setValueAtTime(0, now);
    gain.gain.setTargetAtTime(maxGain, now, 0.005);
    
    // Decay/Release (平滑淡出)
    const duration = state === 'swapping' ? 0.06 : 0.03;
    gain.gain.setTargetAtTime(0.0001, now + duration, 0.02);

    osc.start(now);
    // 放寬 stop 的時間，確保音量真的降到 0，避免爆音或卡頓
    const stopTime = now + duration + 0.1;
    osc.stop(stopTime);

    // 播放完畢後斷開連接，幫助瀏覽器進行垃圾回收，避免累積導致效能卡頓
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
  }
}

export const audioEngine = new AudioEngine();
