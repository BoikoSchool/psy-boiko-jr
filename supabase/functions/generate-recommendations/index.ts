import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req: Request) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    if (req.method !== "POST") {
      return new Response(JSON.stringify({ success: false, code: "method_not_allowed", message: "Method not allowed" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { assessment, language = "uk", context } = await req.json();

    if (!assessment) {
      return new Response(JSON.stringify({ success: false, code: "bad_request", message: "assessment is required" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY");
    if (!OPENAI_API_KEY) {
      return new Response(JSON.stringify({ success: false, code: "missing_key", message: "OPENAI_API_KEY is not configured" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const systemPrompt = language === "uk"
      ? "Ти — асистент-психолог. На основі ПОВНИХ даних з анкети дитини сформуй стислі, практичні рекомендації без діагнозів. Будь обережним у формулюваннях, використовуй нейтральний тон."
      : "You are a child-psychology assistant. Using the FULL assessment data, produce concise, practical recommendations without diagnoses. Keep a cautious, neutral tone.";

    const userPrompt = language === "uk"
      ? `Нижче надано всі дані анкети у форматі JSON. З урахуванням усіх розділів (основна інформація, сімейна сфера, особистість та поведінка, інтелектуальна сфера, висновки) сформуй короткі рекомендації для батьків/вчителів. Вимоги:\n- Українською мовою\n- 6–10 пунктів списком\n- Конкретні та дієві кроки\n- Без категоричних висновків і діагнозів\n- За можливості, привʼязуй рекомендації до виявлених особливостей\n\nКонтекст (необовʼязково): ${context ?? "(немає)"}\n\nДані анкети JSON:\n${JSON.stringify(assessment)}`
      : `Below is the full assessment JSON. Considering all sections, provide 6–10 concise, actionable recommendations for parents/teachers. Requirements:\n- In English\n- Bullet list\n- No diagnoses or categorical claims\n- Connect tips to observed traits when relevant\n\nContext (optional): ${context ?? "(none)"}\n\nAssessment JSON:\n${JSON.stringify(assessment)}`;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.2,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (!response.ok) {
      let details: any = null;
      try {
        details = await response.json();
      } catch (_) {
        try {
          details = { error: { message: await response.text() } };
        } catch (_) {
          details = { error: { message: "Unknown error" } };
        }
      }
      const code = details?.error?.code || String(response.status);
      const message = details?.error?.message || "OpenAI request failed";
      console.error("OpenAI error:", details);

      return new Response(
        JSON.stringify({ success: false, code, message }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();
    const text = data?.choices?.[0]?.message?.content ?? "";

    return new Response(
      JSON.stringify({ success: true, recommendations: text }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );
  } catch (error: any) {
    console.error("generate-recommendations error:", error);
    return new Response(
      JSON.stringify({ success: false, code: "internal_error", message: error?.message ?? "Unexpected error" }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});