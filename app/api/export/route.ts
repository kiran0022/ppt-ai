import { NextRequest, NextResponse } from "next/server";
import PptxGenJS from "pptxgenjs";

export async function POST(request: NextRequest) {
  try {
    const { slides, theme } = await request.json();

    const pptx = new PptxGenJS();

    // Set presentation properties
    pptx.author = "AI PowerPoint Generator";
    pptx.title = "AI Generated Presentation";
    pptx.subject = "Generated with AI";

    // Process each slide
    for (const slide of slides) {
      const pptxSlide = pptx.addSlide();

      // Set background based on theme
      if (theme.background.startsWith("linear-gradient")) {
        // For gradients, use a solid color approximation
        pptxSlide.background = { color: "4472C4" };
      } else if (theme.background.startsWith("#")) {
        pptxSlide.background = { color: theme.background.replace("#", "") };
      } else {
        pptxSlide.background = { color: "FFFFFF" };
      }

      // Add blocks to slide
      for (const block of slide.blocks) {
        const xInches = (block.x / 960) * 10; // Convert px to inches (assuming 960px = 10in)
        const yInches = (block.y / 540) * 5.625; // Convert px to inches (assuming 540px = 5.625in)
        const wInches = (block.width / 960) * 10;
        const hInches = (block.height / 540) * 5.625;

        if (block.type === "text") {
          // Strip HTML and extract text
          const text = stripHtml(block.content);
          
          pptxSlide.addText(text, {
            x: xInches,
            y: yInches,
            w: wInches,
            h: hInches,
            fontSize: 14,
            color: theme.textColor.replace("#", ""),
            fontFace: theme.fontFamily.split(",")[0].trim(),
            valign: "top",
            wrap: true,
          });
        } else if (block.type === "image") {
          try {
            pptxSlide.addImage({
              path: block.content,
              x: xInches,
              y: yInches,
              w: wInches,
              h: hInches,
            });
          } catch (error) {
            console.error("Failed to add image:", error);
            // Add placeholder text if image fails
            pptxSlide.addText("[Image]", {
              x: xInches,
              y: yInches,
              w: wInches,
              h: hInches,
              fontSize: 12,
              color: "999999",
            });
          }
        }
      }
    }

    // Generate PPTX file
    const buffer = await pptx.write({ outputType: "arraybuffer" });

    return new NextResponse(buffer, {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        "Content-Disposition": "attachment; filename=presentation.pptx",
      },
    });
  } catch (error) {
    console.error("Export error:", error);
    return NextResponse.json(
      { error: "Failed to export presentation" },
      { status: 500 }
    );
  }
}

function stripHtml(html: string): string {
  // Simple HTML stripper - extract text content
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}
