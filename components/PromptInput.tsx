"use client";

import { useState, useRef } from "react";
import { Upload, Link as LinkIcon, Loader2 } from "lucide-react";
import { useDeckStore } from "@/store/deckStore";

interface PromptInputProps {
  onGenerated: () => void;
}

export default function PromptInput({ onGenerated }: PromptInputProps) {
  const [prompt, setPrompt] = useState("");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [inputType, setInputType] = useState<"url" | "file" | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { setSlides, setIsGenerating } = useDeckStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!prompt.trim()) {
      setError("Please enter a prompt");
      return;
    }

    setIsGenerating(true);

    try {
      const formData = new FormData();
      formData.append("prompt", prompt);
      
      if (inputType === "url" && url) {
        formData.append("url", url);
      } else if (inputType === "file" && file) {
        formData.append("file", file);
      }

      const response = await fetch("/api/generate", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to generate presentation");
      }

      const data = await response.json();
      setSlides(data.slides);
      onGenerated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      const validTypes = [
        "application/pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "text/plain",
      ];
      
      if (!validTypes.includes(selectedFile.type)) {
        setError("Unsupported file type. Please upload PDF, DOCX, or TXT");
        return;
      }

      if (selectedFile.size > 10 * 1024 * 1024) {
        setError("File too large. Maximum size is 10MB");
        return;
      }

      setFile(selectedFile);
      setError("");
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="prompt" className="block text-sm font-medium text-gray-700 mb-2">
            What would you like to present? *
          </label>
          <textarea
            id="prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., Create a presentation about sustainable energy solutions..."
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            rows={4}
            onKeyDown={(e) => {
              if (e.key === "Enter" && e.ctrlKey) {
                handleSubmit(e);
              }
            }}
          />
        </div>

        <div className="space-y-4">
          <p className="text-sm font-medium text-gray-700">
            Add context (optional)
          </p>
          
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => setInputType(inputType === "url" ? null : "url")}
              className={`flex-1 py-3 px-4 rounded-lg border-2 transition-all ${
                inputType === "url"
                  ? "border-blue-500 bg-blue-50 text-blue-700"
                  : "border-gray-300 hover:border-gray-400"
              }`}
            >
              <LinkIcon className="w-5 h-5 mx-auto mb-1" />
              <span className="text-sm font-medium">URL</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setInputType(inputType === "file" ? null : "file");
                if (inputType !== "file") {
                  fileInputRef.current?.click();
                }
              }}
              className={`flex-1 py-3 px-4 rounded-lg border-2 transition-all ${
                inputType === "file"
                  ? "border-blue-500 bg-blue-50 text-blue-700"
                  : "border-gray-300 hover:border-gray-400"
              }`}
            >
              <Upload className="w-5 h-5 mx-auto mb-1" />
              <span className="text-sm font-medium">File</span>
            </button>
          </div>

          {inputType === "url" && (
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/article"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          )}

          {inputType === "file" && (
            <div>
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileChange}
                accept=".pdf,.docx,.txt"
                className="hidden"
              />
              {file && (
                <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                  <Upload className="w-4 h-4 text-gray-600" />
                  <span className="text-sm text-gray-700">{file.name}</span>
                  <button
                    type="button"
                    onClick={() => setFile(null)}
                    className="ml-auto text-red-600 hover:text-red-700 text-sm"
                  >
                    Remove
                  </button>
                </div>
              )}
              <p className="text-xs text-gray-500 mt-2">
                Supported: PDF, DOCX, TXT (max 10MB)
              </p>
            </div>
          )}
        </div>

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={!prompt.trim()}
          className="w-full py-4 px-6 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
        >
          Generate Presentation
        </button>

        <p className="text-xs text-gray-500 text-center">
          Press Ctrl+Enter to submit
        </p>
      </form>
    </div>
  );
}
