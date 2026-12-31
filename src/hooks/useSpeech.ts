import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

type SpeechState = {
  speaking: boolean;
  paused: boolean;
  sentence: number;
  word: number;
};

type Options = {
  rate?: number;
  voiceURI?: string;
};

/**
 * قارئ صوتي عربي بيقرأ جملة جملة، وبيتابع الكلمة اللي بتتقرأ
 * عن طريق أحداث onboundary (ولو المتصفح مش بيدعمها، بيتابع الجملة بس).
 */
export function useSpeech(sentences: string[], options: Options = {}) {
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceURI, setVoiceURI] = useState<string>(options.voiceURI ?? '');
  const [rate, setRate] = useState<number>(options.rate ?? 0.95);
  const [state, setState] = useState<SpeechState>({
    speaking: false,
    paused: false,
    sentence: -1,
    word: -1,
  });

  const indexRef = useRef(0);
  const sentencesRef = useRef(sentences);
  const stoppedRef = useRef(true);

  useEffect(() => {
    sentencesRef.current = sentences;
  }, [sentences]);

  useEffect(() => {
    if (!supported) return;
    const load = () => setVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.addEventListener('voiceschanged', load);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', load);
  }, [supported]);

  const arabicVoices = useMemo(
    () => voices.filter((voice) => voice.lang?.toLowerCase().startsWith('ar')),
    [voices],
  );

  const selectedVoice = useMemo(() => {
    if (voiceURI) return voices.find((voice) => voice.voiceURI === voiceURI);
    return arabicVoices[0] ?? voices[0];
  }, [voices, voiceURI, arabicVoices]);

  const stop = useCallback(() => {
    if (!supported) return;
    stoppedRef.current = true;
    window.speechSynthesis.cancel();
    setState({ speaking: false, paused: false, sentence: -1, word: -1 });
  }, [supported]);

  const speakFrom = useCallback(
    (startIndex: number) => {
      if (!supported) return;
      const list = sentencesRef.current;
      if (!list.length) return;
      window.speechSynthesis.cancel();
      stoppedRef.current = false;
      indexRef.current = Math.max(0, Math.min(startIndex, list.length - 1));

      const speakNext = () => {
        if (stoppedRef.current) return;
        const index = indexRef.current;
        if (index >= list.length) {
          setState({ speaking: false, paused: false, sentence: -1, word: -1 });
          return;
        }
        const text = list[index];
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = selectedVoice?.lang ?? 'ar-EG';
        if (selectedVoice) utterance.voice = selectedVoice;
        utterance.rate = rate;
        utterance.pitch = 1;

        const wordStarts: number[] = [];
        const wordRegex = /[\u0621-\u0652\u0670\u0671]+/g;
        let match: RegExpExecArray | null;
        while ((match = wordRegex.exec(text))) wordStarts.push(match.index);

        utterance.onboundary = (event) => {
          if (event.name !== 'word' && event.name !== 'sentence') return;
          const charIndex = event.charIndex ?? 0;
          let wordIndex = 0;
          for (let i = 0; i < wordStarts.length; i += 1) {
            if (wordStarts[i] <= charIndex) wordIndex = i;
            else break;
          }
          setState((prev) => ({ ...prev, sentence: index, word: wordIndex }));
        };
        utterance.onend = () => {
          if (stoppedRef.current) return;
          indexRef.current = index + 1;
          setState((prev) => ({ ...prev, word: -1 }));
          speakNext();
        };
        utterance.onerror = () => {
          if (stoppedRef.current) return;
          indexRef.current = index + 1;
          speakNext();
        };

        setState({ speaking: true, paused: false, sentence: index, word: -1 });
        window.speechSynthesis.speak(utterance);
      };

      speakNext();
    },
    [supported, selectedVoice, rate],
  );

  const pause = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.pause();
    setState((prev) => ({ ...prev, paused: true }));
  }, [supported]);

  const resume = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.resume();
    setState((prev) => ({ ...prev, paused: false }));
  }, [supported]);

  useEffect(() => () => {
    if (supported) window.speechSynthesis.cancel();
  }, [supported]);

  return {
    supported,
    voices: arabicVoices.length ? arabicVoices : voices,
    arabicVoiceCount: arabicVoices.length,
    voiceURI,
    setVoiceURI,
    rate,
    setRate,
    state,
    speakFrom,
    pause,
    resume,
    stop,
  };
}
