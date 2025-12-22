/**
 * Local AI-powered summarization using transformer models
 * Runs entirely on your server - no API calls, completely free and private!
 * 
 * Uses @xenova/transformers to run pre-trained models locally
 */

import { pipeline } from "@xenova/transformers";

// Cache the pipeline so we don't reload the model on every request
let summarizer: any = null;
let isLoading = false;
let loadingPromise: Promise<any> | null = null;

/**
 * Initialize the summarization pipeline
 * This loads the AI model (only once, then reuses it)
 */
async function getSummarizer(): Promise<any> {
  // If already loaded, return it
  if (summarizer) {
    return summarizer;
  }

  // If currently loading, wait for that to finish
  if (loadingPromise) {
    return loadingPromise;
  }

  // Start loading the model
  isLoading = true;
  loadingPromise = pipeline(
    "summarization",
    "Xenova/distilbart-cnn-12-6" // Lightweight, fast model perfect for summarization
    // Note: device and other options can be set via environment variables
    // or will use sensible defaults
  );

  try {
    summarizer = await loadingPromise;
    return summarizer;
  } catch (error) {
    // Reset on error so we can retry
    loadingPromise = null;
    isLoading = false;
    throw error;
  } finally {
    isLoading = false;
  }
}

/**
 * Generate a summary using a local AI transformer model
 * 
 * @param text - The text to summarize
 * @param maxLength - Maximum length of the summary (default: 150)
 * @param minLength - Minimum length of the summary (default: 30)
 * @returns The generated summary
 */
export async function generateAISummary(
  text: string,
  maxLength: number = 150,
  minLength: number = 30
): Promise<string> {
  if (!text || text.trim().length === 0) {
    return "";
  }

  try {
    // Get the summarizer (loads model on first call)
    const model = await getSummarizer();

    // Truncate text if too long (models have token limits)
    // Most models handle up to ~1024 tokens, so ~4000 characters is safe
    const maxInputLength = 4000;
    const truncatedText = text.length > maxInputLength 
      ? text.substring(0, maxInputLength) + "..."
      : text;

    // Generate summary using the AI model
    const result = await model(truncatedText, {
      max_length: maxLength,
      min_length: minLength,
      do_sample: false, // Deterministic output
      num_beams: 4, // Beam search for better quality
    });

    // Extract the summary text from the result
    // The result can be an object or array depending on the model
    let summary: string;
    if (Array.isArray(result)) {
      summary = result[0]?.summary_text || result[0]?.generated_text || "";
    } else if (typeof result === "object") {
      summary = result.summary_text || result.generated_text || "";
    } else {
      summary = String(result);
    }

    // Fallback if summary is empty
    if (!summary || summary.trim().length === 0) {
      throw new Error("Generated summary is empty");
    }

    return summary.trim();
  } catch (error) {
    console.error("Error generating AI summary:", error);
    
    // If model fails to load or run, throw a helpful error
    if (error instanceof Error) {
      if (error.message.includes("fetch") || error.message.includes("network")) {
        throw new Error(
          "Failed to download AI model. Please check your internet connection. " +
          "The model will be downloaded on first use (~500MB)."
        );
      }
      throw new Error(`AI summarization failed: ${error.message}`);
    }
    
    throw new Error("AI summarization failed with unknown error");
  }
}

/**
 * Preload the model (useful for faster first requests)
 * Call this during app initialization if you want
 */
export async function preloadModel(): Promise<void> {
  try {
    await getSummarizer();
    console.log("AI summarization model loaded and ready!");
  } catch (error) {
    console.error("Failed to preload AI model:", error);
  }
}

