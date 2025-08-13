import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Wand2, Mic, Volume2 } from "lucide-react";
import useSpeech from "@/hooks/useSpeech";
import branding from "@/config/branding";
import { askAI } from "@/lib/ai";

interface AIRecommendationProps {
  currentStep: number;
}

const stepHints: Record<number, string> = {
  1: "Position the newborn on a warm surface or on the parent's chest. Dry immediately to prevent heat loss.",
  2: "Maintain warmth with a pre-warmed towel or blanket. Avoid exposing wet skin to air.",
  3: "Assess tone and cry. Good tone and spontaneous cry suggest effective breathing.",
  4: "Decision: Is the baby breathing or crying with good tone? If yes, proceed to routine care; otherwise, begin initial steps.",
  5: "Open the airway by placing the head in a neutral 'sniffing' position.",
  6: "Suction the mouth first, then the nose, if secretions are visible.",
  7: "Suction the nose gently if needed. Avoid deep suctioning.",
  8: "Dry and stimulate by rubbing the back or flicking the soles for about 10 seconds.",
  9: "Decision: Check for spontaneous breathing now.",
  10: "Prepare PPV equipment: select correct mask size and ensure oxygen source as per protocol.",
  11: "Ensure a two-hand mask seal and optimal airway position.",
  12: "Begin positive-pressure ventilation at 40–60 breaths per minute. Watch for chest rise.",
  13: "Start a 30-second timer and monitor chest rise and heart rate.",
  14: "Ensure visible chest inflation. Troubleshoot with MR-SOPA if needed.",
  15: "Decision: Is the heart rate greater than 100? If yes, transition to post-resuscitation care.",
  16: "If HR 60–100: optimize PPV—check seal, reposition airway, increase pressure as needed.",
  17: "Decision: Is chest rise visible and HR improving? If yes, continue PPV until stable.",
  18: "If HR <60 despite effective PPV, prepare to start chest compressions.",
  19: "Begin chest compressions with ventilation in a 3:1 ratio (90 compressions + 30 breaths/min).",
  20: "Increase oxygen concentration up to 100% as per protocol.",
  21: "Start a 60-second compression timer and reassess.",
  22: "Decision: Is HR greater than 60? Choose next actions accordingly.",
  23: "If HR still <60, obtain vascular access (e.g., umbilical vein) and prepare epinephrine.",
  24: "Administer epinephrine and consider volume expansion per local dosage guidelines.",
  25: "Log actions and reassess. Monitor HR and breathing; proceed to stabilization and documentation.",
};

// Use local images (place files in /public/images). Override via branding.stepImages.
const stepImages: Record<number, string> = {
  1: "/images/step-1-positioning.jpg",
  5: "/images/step-5-airway.jpg",
  12: "/images/step-12-ppv.jpg",
  19: "/images/step-19-compressions.jpg",
};

const knowledgeBase = [
  {
    q: /mr\s*-?sopa|m r sopa|sopa/i,
    a: "MR-SOPA is a troubleshooting sequence for ventilation: Mask adjustment, Reposition airway, Suction, Open mouth, Pressure increase, Alternative airway.",
  },
  {
    q: /ppv|positive\s*-?pressure/i,
    a: "PPV stands for positive-pressure ventilation. Deliver 40–60 breaths/min with visible chest rise and reassess heart rate.",
  },
  {
    q: /sniffing|airway position|head position/i,
    a: "Use a neutral 'sniffing' position: slight neck extension to align oral, pharyngeal, and laryngeal axes.",
  },
  {
    q: /compression|3:?1|ratio/i,
    a: "During newborn resuscitation, use a 3:1 ratio: 3 compressions followed by 1 ventilation, aiming for 120 events/min (90 compressions + 30 breaths).",
  },
  {
    q: /epinephrine|adrenaline/i,
    a: "If HR remains <60 after effective ventilation and compressions, prepare epinephrine per local dosage guidelines and obtain vascular access.",
  },
];

function answerQuestion(question: string, currentStep: number): string {
  for (const item of knowledgeBase) {
    if (item.q.test(question)) return item.a;
  }
  const hint = stepHints[currentStep];
  if (hint) return `For this step: ${hint}`;
  return "I recommend following the on-screen protocol. Try asking about MR-SOPA, PPV, compressions, or airway position.";
}

const AIRecommendation: React.FC<AIRecommendationProps> = ({ currentStep }) => {
  const {
    ttsSupported,
    sttSupported,
    speaking,
    selectedVoice,
    setSelectedVoice,
    availableVoices,
    transcript,
    interimTranscript,
    listening,
    speak,
    startListening,
    stopListening,
  } = useSpeech();

  const [answer, setAnswer] = useState<string>("");

  const hint = stepHints[currentStep] || "Follow the on-screen guidance.";
  const fallback = stepImages[currentStep] || stepImages[1];
  const image = (branding.stepImages && branding.stepImages[currentStep]) || fallback;

  useEffect(() => {
    if (!listening && transcript) {
      (async () => {
        let resp = answerQuestion(transcript, currentStep);
        if (branding.aiApiUrl) {
          const api = await askAI({ question: transcript, currentStep, context: hint }, branding.aiApiUrl);
          if (api.answer) resp = api.answer;
        }
        setAnswer(resp);
        speak(resp);
      })();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listening]);

  return (
    <Card className="bg-white border-2 border-purple-100">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Wand2 className="h-5 w-5 text-purple-600" />
          AI Assistant
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-start gap-4">
          <img src={image} alt="Step illustration" className="w-32 h-24 object-cover rounded-md border" />
          <p className="text-sm text-slate-700">{hint}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" onClick={() => speak(hint)} disabled={!ttsSupported}>
            <Volume2 className="h-4 w-4 mr-1" /> Speak step
          </Button>
          {!listening ? (
            <Button size="sm" variant="outline" onClick={() => { setAnswer(""); startListening(); }} disabled={!sttSupported}>
              <Mic className="h-4 w-4 mr-1" /> Ask a question
            </Button>
          ) : (
            <Button size="sm" variant="outline" onClick={stopListening}>
              Stop listening
            </Button>
          )}
          {availableVoices.length > 0 && (
            <select
              className="border rounded px-2 py-1 text-sm"
              value={selectedVoice?.name || ""}
              onChange={(e) => {
                const v = availableVoices.find(v => v.name === e.target.value) || null;
                setSelectedVoice(v);
              }}
            >
              {availableVoices.map(v => (
                <option key={v.name} value={v.name}>{v.name} ({v.lang})</option>
              ))}
            </select>
          )}
          <Button size="sm" variant="ghost" onClick={() => speak(answer || hint)} disabled={!ttsSupported}>
            <Volume2 className="h-4 w-4 mr-1" /> Speak answer
          </Button>
        </div>

        {(transcript || interimTranscript) && (
          <div className="text-xs p-2 bg-slate-50 rounded border">
            <div className="font-medium">You said:</div>
            <div>{transcript} <span className="opacity-60">{interimTranscript}</span></div>
          </div>
        )}

        {answer && (
          <div className="text-xs p-2 bg-purple-50 rounded border border-purple-200">
            <div className="font-medium">Assistant:</div>
            <div className="text-slate-800">{answer}</div>
          </div>
        )}

        <p className="text-xs text-slate-500">
          Educational use only. Follow your local clinical guidelines.
        </p>
      </CardContent>
    </Card>
  );
};

export default AIRecommendation;
