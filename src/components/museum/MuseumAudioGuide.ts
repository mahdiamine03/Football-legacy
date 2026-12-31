// Museum Web Audio API sound synthesizer & speech narrator (Disabled)

export class MuseumAudioEngine {
  public playChime(_pitch: number = 880): void {}
  public playCameraFlash(): void {}
  public toggleAmbientMusic(_enable: boolean): void {}
  public stopAmbientMusic(): void {}
  public speakAudioGuide(_text: string, onEnd?: () => void): void {
    if (onEnd) onEnd();
  }
  public stopSpeech(): void {}
}

export const museumAudio = new MuseumAudioEngine();

