import type { VoicePreference } from '../types/case';

let currentAudio: HTMLAudioElement | null = null;

export function stopSpeech(): void {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function isTtsSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

/**
 * Plays pre-generated AI MP3 if `audioUrl` is provided,
 * otherwise falls back gracefully to browser Web Speech API (vi-VN).
 */
export function speakText(
  text: string,
  voicePref: VoicePreference,
  onEnd?: () => void,
  audioUrl?: string,
): boolean {
  stopSpeech();

  if (voicePref === 'off') {
    return false;
  }

  if (audioUrl) {
    const audio = new Audio(audioUrl);
    currentAudio = audio;
    audio.onended = () => {
      currentAudio = null;
      onEnd?.();
    };
    audio.onerror = () => {
      currentAudio = null;
      onEnd?.();
    };
    void audio.play();
    return true;
  }

  if (!isTtsSupported()) {
    return false;
  }

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'vi-VN';
  utterance.rate = voicePref === 'female' ? 1.0 : 0.94;
  utterance.pitch = voicePref === 'female' ? 1.12 : 0.86;

  const voices = window.speechSynthesis.getVoices();
  const viVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('vi'));
  if (viVoices.length > 0) {
    const preferred =
      voicePref === 'female'
        ? viVoices.find((v) => /female|hoaimy|linh|an|nu|nữ/i.test(v.name))
        : viVoices.find((v) => /male|namminh|nam/i.test(v.name));
    utterance.voice = preferred ?? viVoices[0];
  }

  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();

  window.speechSynthesis.speak(utterance);
  return true;
}
