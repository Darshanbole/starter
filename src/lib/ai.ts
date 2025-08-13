export interface AIRequest {
  question: string;
  currentStep?: number;
  context?: string;
}

export interface AIResponse {
  answer: string;
}

export async function askAI(req: AIRequest, apiUrl?: string): Promise<AIResponse> {
  if (!apiUrl) {
    return { answer: "" };
  }
  try {
    const res = await fetch(apiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req),
    });
    if (!res.ok) throw new Error(`AI API error: ${res.status}`);
    const data = await res.json();
    const answer = data.answer || data.choices?.[0]?.message?.content || "";
    return { answer };
  } catch (e) {
    console.warn("AI backend error", e);
    return { answer: "I'm having trouble contacting the assistant right now. Falling back to built-in guidance." };
  }
}
