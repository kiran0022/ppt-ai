import { Slide, SlideBlock } from "@/store/deckStore";

export async function generateSlides(
  prompt: string,
  context: string
): Promise<Slide[]> {
  try {
    // Try LM Studio first
    const lmStudioUrl = process.env.NEXT_PUBLIC_LM_STUDIO_URL || "http://192.168.1.34:1234";
    const lmStudioModel = process.env.NEXT_PUBLIC_LM_STUDIO_MODEL || "qwen2.5-coder-3b-instruct";
    
    try {
      const response = await fetch(`${lmStudioUrl}/v1/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: lmStudioModel,
          messages: [
            {
              role: "system",
              content: "You are an expert presentation designer. Create structured presentations."
            },
            {
              role: "user",
              content: buildPrompt(prompt, context)
            }
          ],
          temperature: 0.7,
          max_tokens: 2000,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const generatedText = data.choices?.[0]?.message?.content || "";
        console.log("LM Studio response:", generatedText);
        
        if (generatedText) {
          const slides = parseGeneratedContent(generatedText);
          return slides;
        }
      }
    } catch (lmError) {
      console.log("LM Studio failed, trying Grok...", lmError);
    }

    // Try Grok API if LM Studio fails
    const grokApiKey = process.env.NEXT_PUBLIC_GROK_API_KEY;
    if (grokApiKey) {
      try {
        const response = await fetch("https://api.x.ai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${grokApiKey}`,
          },
          body: JSON.stringify({
            model: "grok-beta",
            messages: [
              {
                role: "system",
                content: "You are an expert presentation designer. Create structured presentations."
              },
              {
                role: "user",
                content: buildPrompt(prompt, context)
              }
            ],
            temperature: 0.7,
            max_tokens: 2000,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          const generatedText = data.choices?.[0]?.message?.content || "";
          console.log("Grok response:", generatedText);
          
          if (generatedText) {
            const slides = parseGeneratedContent(generatedText);
            return slides;
          }
        }
      } catch (grokError) {
        console.log("Grok API failed:", grokError);
      }
    }

    // Fallback if both fail
    throw new Error("All LLM providers failed");
  } catch (error) {
    console.error("LLM generation error:", error);
    
    // Fallback: Generate basic slides from prompt
    return generateFallbackSlides(prompt);
  }
}

function buildPrompt(userPrompt: string, context: string): string {
  const systemPrompt = `You are an expert presentation designer. Create a structured presentation outline based on the user's request.

IMPORTANT: Respond ONLY with valid JSON in this exact format:
{
  "slides": [
    {
      "title": "Slide Title",
      "content": ["Bullet point 1", "Bullet point 2", "Bullet point 3"]
    }
  ]
}

Guidelines:
- Create 6-10 slides total
- First slide should be a title slide
- Each slide should have 3-5 concise bullet points (except title slide)
- Keep content clear and professional
- If context is provided, use it to inform the content
- Avoid offensive or inappropriate content
- Do not include personal information

${context ? `Context to use:\n${context}\n\n` : ""}

User request: ${userPrompt}

Respond with ONLY the JSON structure, no additional text:`;

  return systemPrompt;
}

function parseGeneratedContent(text: string): Slide[] {
  try {
    // Try to extract JSON from the response
    const jsonMatch = text.match(/\{[\s\S]*"slides"[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("No JSON found in response");
    }

    const parsed = JSON.parse(jsonMatch[0]);
    const slidesData = parsed.slides || [];

    return slidesData.map((slideData: any, index: number) => {
      const blocks: SlideBlock[] = [];
      let yPosition = 50;

      // Add title block
      if (slideData.title) {
        blocks.push({
          id: `block-title-${index}-${Date.now()}`,
          type: "text",
          content: `<h1>${slideData.title}</h1>`,
          x: 50,
          y: yPosition,
          width: 860,
          height: 80,
          zIndex: 0,
        });
        yPosition += 100;
      }

      // Add content blocks
      if (slideData.content && Array.isArray(slideData.content)) {
        const bulletPoints = slideData.content
          .map((point: string) => `<li>${point}</li>`)
          .join("");
        
        blocks.push({
          id: `block-content-${index}-${Date.now()}`,
          type: "text",
          content: `<ul>${bulletPoints}</ul>`,
          x: 50,
          y: yPosition,
          width: 860,
          height: 350,
          zIndex: 1,
        });
      }

      return {
        id: `slide-${index}-${Date.now()}`,
        blocks,
      };
    });
  } catch (error) {
    console.error("Parse error:", error);
    throw error;
  }
}

function generateFallbackSlides(prompt: string): Slide[] {
  // Simple fallback when LLM is unavailable
  const slides: Slide[] = [];

  // Title slide
  slides.push({
    id: `slide-0-${Date.now()}`,
    blocks: [
      {
        id: `block-0-${Date.now()}`,
        type: "text",
        content: `<h1>${prompt}</h1>`,
        x: 50,
        y: 200,
        width: 860,
        height: 100,
        zIndex: 0,
      },
    ],
  });

  // Content slides
  for (let i = 1; i <= 5; i++) {
    slides.push({
      id: `slide-${i}-${Date.now()}`,
      blocks: [
        {
          id: `block-title-${i}-${Date.now()}`,
          type: "text",
          content: `<h2>Section ${i}</h2>`,
          x: 50,
          y: 50,
          width: 860,
          height: 60,
          zIndex: 0,
        },
        {
          id: `block-content-${i}-${Date.now()}`,
          type: "text",
          content: `<ul><li>Key point about ${prompt}</li><li>Supporting detail</li><li>Additional information</li></ul>`,
          x: 50,
          y: 130,
          width: 860,
          height: 300,
          zIndex: 1,
        },
      ],
    });
  }

  return slides;
}
