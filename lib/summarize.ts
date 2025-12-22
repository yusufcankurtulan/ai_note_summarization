/**
 * Free local text summarization using extractive summarization algorithm
 * No API calls needed, completely free and works offline
 */

interface Sentence {
  text: string;
  index: number;
  score: number;
}

/**
 * Simple extractive summarization algorithm
 * Extracts the most important sentences based on word frequency
 */
export function generateSummaryLocal(text: string, maxLength: number = 150): string {
  if (!text || text.trim().length === 0) {
    return "";
  }

  // Clean and normalize text
  const cleanText = text.trim().replace(/\s+/g, " ");

  // Split into sentences (simple sentence detection)
  const sentences = cleanText
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 10); // Filter out very short sentences

  if (sentences.length <= 2) {
    return cleanText.substring(0, maxLength);
  }

  // Tokenize sentences into words (simple approach)
  const tokenize = (text: string): string[] => {
    return text
      .toLowerCase()
      .replace(/[^\w\s]/g, " ")
      .split(/\s+/)
      .filter((word) => word.length > 2); // Filter out very short words
  };

  // Calculate word frequencies
  const allWords: string[] = [];
  sentences.forEach((sentence) => {
    allWords.push(...tokenize(sentence));
  });

  const wordFreq: Record<string, number> = {};
  allWords.forEach((word) => {
    wordFreq[word] = (wordFreq[word] || 0) + 1;
  });

  // Score sentences based on word frequency
  const scoredSentences: Sentence[] = sentences.map((sentence, index) => {
    const words = tokenize(sentence);
    const score = words.reduce((sum, word) => sum + (wordFreq[word] || 0), 0) / words.length;
    return {
      text: sentence,
      index,
      score,
    };
  });

  // Sort by score (highest first)
  scoredSentences.sort((a, b) => b.score - a.score);

  // Select top sentences (aim for approximately maxLength characters)
  const selectedSentences: Sentence[] = [];
  let currentLength = 0;

  // Try to maintain original order while selecting important sentences
  const sortedByIndex = [...scoredSentences].sort((a, b) => a.index - b.index);
  
  // First, take the highest scored sentences up to maxLength
  for (const sentence of scoredSentences) {
    if (currentLength + sentence.text.length <= maxLength) {
      // Check if we haven't already added it
      if (!selectedSentences.find((s) => s.index === sentence.index)) {
        selectedSentences.push(sentence);
        currentLength += sentence.text.length;
      }
    }
  }

  // Sort selected sentences by original order
  selectedSentences.sort((a, b) => a.index - b.index);

  // Combine into summary
  let summary = selectedSentences.map((s) => s.text).join(" ");

  // If summary is too short, add more sentences
  if (summary.length < 50 && sentences.length > selectedSentences.length) {
    for (const sentence of sortedByIndex) {
      if (!selectedSentences.find((s) => s.index === sentence.index)) {
        summary += " " + sentence.text;
        if (summary.length >= maxLength) break;
      }
    }
  }

  // Trim to maxLength if needed
  if (summary.length > maxLength) {
    summary = summary.substring(0, maxLength);
    // Try to cut at a sentence boundary
    const lastPeriod = summary.lastIndexOf(".");
    const lastExclamation = summary.lastIndexOf("!");
    const lastQuestion = summary.lastIndexOf("?");
    const lastSentenceEnd = Math.max(lastPeriod, lastExclamation, lastQuestion);
    if (lastSentenceEnd > maxLength * 0.7) {
      summary = summary.substring(0, lastSentenceEnd + 1);
    }
  }

  return summary.trim() || cleanText.substring(0, maxLength);
}

