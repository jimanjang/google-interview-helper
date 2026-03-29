// Web Speech API utility for text-to-speech
export function speak(text, lang = 'en-US') {
  if (!('speechSynthesis' in window)) return;
  
  window.speechSynthesis.cancel();
  
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = lang;
  utterance.rate = 0.9;
  utterance.pitch = 1;
  
  // Try to find a native English voice
  const voices = window.speechSynthesis.getVoices();
  const englishVoice = voices.find(v => 
    v.lang.startsWith('en') && v.name.includes('Google')
  ) || voices.find(v => 
    v.lang.startsWith('en') && v.localService === false
  ) || voices.find(v => v.lang.startsWith('en'));
  
  if (englishVoice) utterance.voice = englishVoice;
  
  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking() {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
