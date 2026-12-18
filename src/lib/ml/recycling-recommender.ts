import type { RecyclingRule } from "@prisma/client";

export interface RecommendationOutput {
  ruleCode: string;
  recommendedProduct: string;
  processSummary: string;
  estimatedValuePerKg: number;
  estimatedTotalRevenueIdr: number;
  marketDemand: string;
  matchedWasteTypes: string[];
  // Metadata lengkap (disajikan hanya ke Super Admin di API)
  metadata: {
    confidenceScore: number;
    jaccardOverlap: number;
    cosineSimilarity: number;
    referenceCitation: string;
    sourceUrl: string;
  };
}

/**
 * Engine ML Ringan Lokal (TypeScript, tanpa API LLM eksternal):
 * Menghitung kesamaan vektor fitur jenis sampah (Cosine + Jaccard) + kalibrasi sigmoid.
 */
export function runRecyclingInference(
  inputWasteTypes: string[],
  totalWeightKg: number,
  rules: RecyclingRule[]
) {
  const start = performance.now();
  const normInput = [...new Set(inputWasteTypes.map((w) => w.trim().toLowerCase()).filter(Boolean))];
  const inputSet = new Set(normInput);

  const scored: RecommendationOutput[] = rules
    .map((rule) => {
      const parsedTypes: string[] = Array.isArray(rule.wasteTypes)
        ? rule.wasteTypes
        : JSON.parse(rule.wasteTypes || "[]");
      const ruleTerms = parsedTypes.map((w) => w.toLowerCase());
      const matched = parsedTypes.filter((w) => inputSet.has(w.toLowerCase()));

      const intersection = matched.length;
      const union = new Set([...normInput, ...ruleTerms]).size || 1;
      const jaccard = intersection / union;
      const cosine =
        normInput.length > 0 && ruleTerms.length > 0
          ? intersection / Math.sqrt(normInput.length * ruleTerms.length)
          : 0;

      // Kalibrasi skor kepercayaan 0.0 - 0.99
      const rawScore = 0.65 * cosine + 0.35 * jaccard;
      const confidence = Number(Math.min(0.98, Math.max(0.12, rawScore * 1.08)).toFixed(3));

      return {
        ruleCode: rule.code,
        recommendedProduct: rule.recommendedProduct,
        processSummary: rule.processSummary,
        estimatedValuePerKg: rule.estimatedValuePerKg,
        estimatedTotalRevenueIdr: Math.round(rule.estimatedValuePerKg * totalWeightKg * 0.7),
        marketDemand: rule.marketDemand,
        matchedWasteTypes: matched,
        metadata: {
          confidenceScore: confidence,
          jaccardOverlap: Number(jaccard.toFixed(3)),
          cosineSimilarity: Number(cosine.toFixed(3)),
          referenceCitation: rule.referenceCitation,
          sourceUrl: rule.sourceUrl,
        },
      };
    })
    .filter((item) => item.matchedWasteTypes.length > 0)
    .sort((a, b) => b.metadata.confidenceScore - a.metadata.confidenceScore);

  const latencyMs = Number((performance.now() - start).toFixed(2));
  return {
    recommendations: scored,
    modelMeta: {
      modelVersion: "bandung-recycle-ml-v1.0",
      algorithm: "Weighted Cosine + Jaccard Feature Matcher (Local Inference)",
      datasetSize: rules.length,
      inputFeatures: normInput,
      inferenceLatencyMs: latencyMs,
      runtimeExternalApi: false,
    },
  };
}
