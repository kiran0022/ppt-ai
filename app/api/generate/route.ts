import { NextRequest, NextResponse } from "next/server";
import { extractFromURL } from "@/lib/extractors/urlExtractor";
import { extractFromFile } from "@/lib/extractors/fileExtractor";
import { generateSlides } from "@/lib/llm/generateSlides";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const prompt = formData.get("prompt") as string;
    const url = formData.get("url") as string | null;
    const file = formData.get("file") as File | null;

    if (!prompt) {
      return NextResponse.json(
        { error: "Prompt is required" },
        { status: 400 }
      );
    }

    let context = "";

    // Extract context from URL if provided
    if (url) {
      try {
        context = await extractFromURL(url);
      } catch (error) {
        console.error("URL extraction error:", error);
        return NextResponse.json(
          { error: "Failed to extract content from URL" },
          { status: 400 }
        );
      }
    }

    // Extract context from file if provided
    if (file) {
      try {
        context = await extractFromFile(file);
      } catch (error) {
        console.error("File extraction error:", error);
        return NextResponse.json(
          { error: "Failed to extract content from file" },
          { status: 400 }
        );
      }
    }

    // Generate slides using LLM
    const slides = await generateSlides(prompt, context);

    return NextResponse.json({ slides });
  } catch (error) {
    console.error("Generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate presentation" },
      { status: 500 }
    );
  }
}
