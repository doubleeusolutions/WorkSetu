export function registerServiceWorker() {
  if ('serviceWorker' in navigator && import.meta.env.PROD) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => undefined);
    });
  }
}

export function speakText(text: string, langCode: string) {
  if (!('speechSynthesis' in window)) return false;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  const langMap: Record<string, string> = {
    en: 'en-IN',
    ml: 'ml-IN',
    hi: 'hi-IN',
    bn: 'bn-IN',
    or: 'or-IN',
    ta: 'ta-IN',
  };
  utterance.lang = langMap[langCode] || 'en-IN';
  utterance.rate = 0.95;
  window.speechSynthesis.speak(utterance);
  return true;
}
