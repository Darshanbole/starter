import { useCallback, useEffect, useMemo, useRef, useState } from "react";

interface UseSpeechReturn {
  // Text-to-Speech
  ttsSupported: boolean;
  speaking: boolean;
  availableVoices: SpeechSynthesisVoice[];
  selectedVoice: SpeechSynthesisVoice | null;
  setSelectedVoice: (v: SpeechSynthesisVoice | null) => void;
  speak: (text: string, opts?: { rate?: number; pitch?: number; volume?: number }) => void;
  cancelSpeak: () => void;

  // Speech-to-Text
  sttSupported: boolean;
  listening: boolean;
  transcript: string;
  interimTranscript: string;
  error: string | null;
  startListening: (opts?: { lang?: string; continuous?: boolean }) => void;
  stopListening: () => void;
}

export function useSpeech(): UseSpeechReturn {
  // TTS
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const synthRef = useRef<typeof window.speechSynthesis | null>(typeof window !== "undefined" ? window.speechSynthesis : null);

  const ttsSupported = typeof window !== "undefined" && !!window.speechSynthesis;

  useEffect(() => {
    if (!ttsSupported) return;

    const synth = window.speechSynthesis;
    const populate = () => {
      const list = synth.getVoices();
      setVoices(list);
      if (!selectedVoice && list.length) {
        const en = list.find(v => v.lang.toLowerCase().startsWith("en"));
        setSelectedVoice(en || list[0]);
      }
    };
    populate();
    synth.addEventListener("voiceschanged", populate);
    return () => synth.removeEventListener("voiceschanged", populate);
  }, [ttsSupported, selectedVoice]);

  const speak = useCallback(
    (text: string, opts?: { rate?: number; pitch?: number; volume?: number }) => {
      if (!ttsSupported || !text?.trim()) return;
      const synth = window.speechSynthesis;
      // Cancel any ongoing speech
      if (synth.speaking) synth.cancel();

      const utter = new SpeechSynthesisUtterance(text);
      if (selectedVoice) utter.voice = selectedVoice;
      if (opts?.rate) utter.rate = opts.rate;
      if (opts?.pitch) utter.pitch = opts.pitch;
      if (opts?.volume !== undefined) utter.volume = opts.volume;

      utter.onstart = () => setSpeaking(true);
      utter.onend = () => setSpeaking(false);
      utter.onerror = () => setSpeaking(false);

      synth.speak(utter);
    },
    [ttsSupported, selectedVoice]
  );

  const cancelSpeak = useCallback(() => {
    if (!ttsSupported) return;
    const synth = window.speechSynthesis;
    if (synth.speaking) synth.cancel();
    setSpeaking(false);
  }, [ttsSupported]);

  // STT
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  const sttSupported = useMemo(() => {
    if (typeof window === "undefined") return false;
    const w: any = window as any;
    return !!(w.SpeechRecognition || w.webkitSpeechRecognition);
  }, []);

  useEffect(() => {
    if (!sttSupported) return;
    const w: any = window as any;
    const Recognition = w.SpeechRecognition || w.webkitSpeechRecognition;
    const rec = new Recognition();
    rec.continuous = false;
    rec.interimResults = true;
    rec.lang = "en-US";

    rec.onresult = (event: any) => {
      let final = "";
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        if (res.isFinal) final += res[0].transcript;
        else interim += res[0].transcript;
      }
      if (final) setTranscript(prev => (prev ? prev + " " : "") + final.trim());
      setInterimTranscript(interim.trim());
    };

    rec.onerror = (e: any) => {
      setError(e?.error || "Speech recognition error");
      setListening(false);
    };
    rec.onend = () => setListening(false);

    recognitionRef.current = rec;
    return () => {
      try { rec.abort(); } catch {}
      recognitionRef.current = null;
    };
  }, [sttSupported]);

  const startListening = useCallback((opts?: { lang?: string; continuous?: boolean }) => {
    if (!sttSupported || !recognitionRef.current) return;
    setError(null);
    setInterimTranscript("");
    if (opts?.lang) recognitionRef.current.lang = opts.lang;
    if (typeof opts?.continuous === "boolean") recognitionRef.current.continuous = opts.continuous;
    try {
      recognitionRef.current.start();
      setListening(true);
    } catch (e) {
      // ignore start errors if already started
    }
  }, [sttSupported]);

  const stopListening = useCallback(() => {
    if (!sttSupported || !recognitionRef.current) return;
    try {
      recognitionRef.current.stop();
    } catch {}
    setListening(false);
  }, [sttSupported]);

  return {
    // TTS
    ttsSupported,
    speaking,
    availableVoices: voices,
    selectedVoice,
    setSelectedVoice,
    speak,
    cancelSpeak,
    // STT
    sttSupported,
    listening,
    transcript,
    interimTranscript,
    error,
    startListening,
    stopListening,
  };
}

export default useSpeech;
