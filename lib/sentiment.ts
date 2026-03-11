export type SentimentType = "positive" | "negative" | "neutral";

export interface SentimentResult {
  type: SentimentType;
  confidence: number;
}

export interface SentimentAnalysis {
  positive: number;
  negative: number;
  neutral: number;
  total: number;
  positivePercentage: number;
  negativePercentage: number;
  neutralPercentage: number;
}

const positiveWords = [
  "excellent",
  "amazing",
  "fantastic",
  "great",
  "love",
  "best",
  "perfect",
  "wonderful",
  "outstanding",
  "incredible",
  "awesome",
  "brilliant",
  "good",
  "nice",
  "beautiful",
  "satisfied",
  "happy",
  "recommend",
  "worth",
  "quality",
  "reliable",
  "smooth",
  "fast",
  "comfortable",
  "stylish",
  "durable",
  "impressive",
  "professional",
  "useful",
  "efficient",
];

const negativeWords = [
  "terrible",
  "horrible",
  "bad",
  "awful",
  "hate",
  "worst",
  "disappointing",
  "poor",
  "broken",
  "useless",
  "cheap",
  "defective",
  "uncomfortable",
  "slow",
  "fragile",
  "waste",
  "unreliable",
  "faulty",
  "failed",
  "issue",
  "problem",
  "bug",
  "crash",
  "fail",
  "sucks",
  "garbage",
  "rubbish",
  "overpriced",
  "scam",
  "regret",
];

const negationWords = [
  "not",
  "no",
  "never",
  "barely",
  "hardly",
  "scarcely",
];

function hasNegation(text: string, index: number): boolean {
  const words = text.split(/\s+/);
  if (index === 0) return false;

  const previousWord = words[index - 1].toLowerCase();
  return negationWords.includes(previousWord);
}

export function classifySentiment(text: string): SentimentResult {
  const lowerText = text.toLowerCase();
  const words = lowerText.split(/\s+/);

  let positiveScore = 0;
  let negativeScore = 0;

  words.forEach((word, index) => {
    const cleanWord = word.replace(/[^a-z]/g, "");

    if (positiveWords.includes(cleanWord)) {
      if (hasNegation(lowerText, index)) {
        negativeScore += 0.5;
      } else {
        positiveScore += 1;
      }
    }

    if (negativeWords.includes(cleanWord)) {
      if (hasNegation(lowerText, index)) {
        positiveScore += 0.5;
      } else {
        negativeScore += 1;
      }
    }
  });

  if (positiveScore > negativeScore) {
    return {
      type: "positive",
      confidence: Math.min(1, positiveScore / (positiveScore + negativeScore || 1)),
    };
  } else if (negativeScore > positiveScore) {
    return {
      type: "negative",
      confidence: Math.min(1, negativeScore / (positiveScore + negativeScore || 1)),
    };
  } else {
    return {
      type: "neutral",
      confidence: 0.5,
    };
  }
}

export function analyzeSentiments(texts: string[]): SentimentAnalysis {
  const results = texts.map(classifySentiment);

  const counts = {
    positive: results.filter((r) => r.type === "positive").length,
    negative: results.filter((r) => r.type === "negative").length,
    neutral: results.filter((r) => r.type === "neutral").length,
  };

  const total = texts.length;

  return {
    positive: counts.positive,
    negative: counts.negative,
    neutral: counts.neutral,
    total,
    positivePercentage: (counts.positive / total) * 100,
    negativePercentage: (counts.negative / total) * 100,
    neutralPercentage: (counts.neutral / total) * 100,
  };
}
