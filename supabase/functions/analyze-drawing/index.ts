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

    const { imageUrl, language = "uk", context } = await req.json();

    if (!imageUrl || typeof imageUrl !== "string") {
      return new Response(JSON.stringify({ success: false, code: "bad_request", message: "imageUrl is required" }), {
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
      ? "Ти — асистент-психолог. Проаналізуй дитячий малюнок за фото. Дай обережні гіпотези без діагнозів. Форматуй відповідь з підзаголовками: 1) Компонування та сюжет, 2) Кольори і штрих, 3) Деталі фігур/обʼєктів, 4) Емоційні індикатори, 5) Можливі гіпотези, 6) Рекомендації для батьків. Уникай категоричних висновків."
      : "You are a child-psychology assistant. Analyze the child's drawing photo. Provide cautious hypotheses (no diagnoses). Structure with: 1) Composition & theme, 2) Colors & strokes, 3) Details of figures/objects, 4) Emotional indicators, 5) Possible hypotheses, 6) Parent recommendations. Avoid categorical statements.";

    const userText = language === "uk"
      ? `Проаналізуй цей малюнок. Якщо доречно, врахуй контекст: ${context ?? "(контекст відсутній)"}. Поясни коротко та по суті.`
      : `Analyze this drawing. If relevant, consider this context: ${context ?? "(no context)"}. Keep it concise and practical.`;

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
          {
            role: "user",
            content: [
              { type: "text", text: userText },
              { type: "image_url", image_url: { url: imageUrl } },
            ],
          },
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
    const analysis = data?.choices?.[0]?.message?.content ?? "";

    return new Response(
      JSON.stringify({ success: true, analysis }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );
  } catch (error: any) {
    console.error("analyze-drawing error:", error);
    return new Response(
      JSON.stringify({ success: false, code: "internal_error", message: error?.message ?? "Unexpected error" }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});