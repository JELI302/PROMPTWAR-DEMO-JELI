/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, type FormEvent } from "react";
import { AlertCircle, Loader2 } from "lucide-react";

export default function App() {
  const [inputText, setInputText] = useState("");
  const [outputText, setOutputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRewrite(event: FormEvent) {
    event.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed || isLoading) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/rewrite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: trimmed }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        rewritten?: string;
        error?: string;
      };

      if (!response.ok) {
        throw new Error(data.error || `Request failed with status ${response.status}.`);
      }

      if (!data.rewritten) {
        throw new Error("No rewritten text was returned.");
      }

      setOutputText(data.rewritten);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong while rewriting your text.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }

  const canSubmit = inputText.trim().length > 0 && !isLoading;

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-zinc-900 flex flex-col">
      <main className="w-full max-w-5xl mx-auto px-5 sm:px-8 py-10 sm:py-16 flex-1 flex flex-col justify-center">
        <header className="mb-8 sm:mb-10">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-950 [text-wrap:balance]">
            AI Text Rewriter
          </h1>
          <p className="mt-2 text-base text-zinc-600 max-w-xl">
            Paste complex or rough text below to rewrite it in clear, simple English.
          </p>
        </header>

        <form onSubmit={handleRewrite} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            <div className="flex flex-col">
              <label
                htmlFor="source-text"
                className="text-sm font-medium text-zinc-800 mb-2"
              >
                Original text
              </label>
              <textarea
                id="source-text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Enter or paste the text you want to make clearer..."
                rows={9}
                className="w-full flex-1 min-h-[240px] rounded-xl bg-white border border-zinc-200 px-4 py-3.5 text-[15px] leading-relaxed text-zinc-900 placeholder:text-zinc-400 resize-y focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors"
              />
            </div>

            <div className="flex flex-col">
              <span className="text-sm font-medium text-zinc-800 mb-2">
                Rewritten text
              </span>
              <div
                role="region"
                aria-label="Rewritten text"
                aria-live="polite"
                className="flex-1 min-h-[240px] rounded-xl bg-white border border-zinc-200 px-4 py-3.5 text-[15px] leading-relaxed text-zinc-900 flex flex-col"
              >
                {isLoading ? (
                  <div className="flex-1 flex items-center justify-center gap-2.5 text-zinc-500 py-8">
                    <Loader2 className="w-4 h-4 animate-spin text-blue-600" aria-hidden="true" />
                    <span className="text-sm font-medium">Rewriting your text...</span>
                  </div>
                ) : error ? (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-lg bg-red-50 border border-red-200 px-3.5 py-3 text-sm text-red-800"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" aria-hidden="true" />
                    <span>{error}</span>
                  </div>
                ) : outputText ? (
                  <p className="whitespace-pre-wrap text-zinc-900">{outputText}</p>
                ) : (
                  <p className="text-zinc-400">
                    Your clear, simple rewrite will appear here.
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center">
            <button
              type="submit"
              disabled={!canSubmit}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 min-h-[44px] text-sm font-medium text-white hover:bg-blue-700 active:bg-blue-800 disabled:bg-zinc-200 disabled:text-zinc-500 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isLoading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              <span>{isLoading ? "Improving..." : "Improve with AI"}</span>
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
