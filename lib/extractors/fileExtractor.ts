import mammoth from "mammoth";
import pdfParse from "pdf-parse";

export async function extractFromFile(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const fileType = file.type;

  try {
    if (fileType === "application/pdf") {
      return await extractFromPDF(buffer);
    } else if (
      fileType ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      return await extractFromDOCX(buffer);
    } else if (fileType === "text/plain") {
      return await extractFromTXT(buffer);
    } else {
      throw new Error("Unsupported file type");
    }
  } catch (error) {
    console.error("File extraction error:", error);
    throw new Error("Failed to extract content from file");
  }
}

async function extractFromPDF(buffer: ArrayBuffer): Promise<string> {
  const data = await pdfParse(Buffer.from(buffer));
  return data.text.slice(0, 5000);
}

async function extractFromDOCX(buffer: ArrayBuffer): Promise<string> {
  const result = await mammoth.extractRawText({ arrayBuffer: buffer });
  return result.value.slice(0, 5000);
}

async function extractFromTXT(buffer: ArrayBuffer): Promise<string> {
  const decoder = new TextDecoder("utf-8");
  const text = decoder.decode(buffer);
  return text.slice(0, 5000);
}
