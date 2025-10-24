import { JSDOM } from "jsdom";
import { Readability } from "@mozilla/readability";

export async function extractFromURL(url: string): Promise<string> {
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch URL: ${response.statusText}`);
    }

    const html = await response.text();
    const dom = new JSDOM(html, { url });
    const reader = new Readability(dom.window.document);
    const article = reader.parse();

    if (!article) {
      throw new Error("Failed to parse article content");
    }

    // Combine title and text content
    const content = `${article.title}\n\n${article.textContent}`;
    
    // Limit to first 5000 characters to avoid token limits
    return content.slice(0, 5000);
  } catch (error) {
    console.error("URL extraction error:", error);
    throw new Error("Failed to extract content from URL");
  }
}
