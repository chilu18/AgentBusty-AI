export function hasRealtimeSupport(): boolean {
  return Boolean(import.meta.env.VITE_OPENAI_REALTIME_URL);
}

export function hasTtsSupport(): boolean {
  return 'speechSynthesis' in window;
}

export async function startRealtimeSession(): Promise<void> {
  if (!hasRealtimeSupport()) {
    return;
  }

  await Promise.resolve();
}

export function speakText(text: string): void {
  if (!hasTtsSupport()) {
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 0.96;
  utterance.pitch = 0.82;
  utterance.volume = 0.95;
  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking(): void {
  if (!hasTtsSupport()) {
    return;
  }

  window.speechSynthesis.cancel();
}
