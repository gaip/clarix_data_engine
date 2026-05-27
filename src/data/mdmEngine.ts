/**
 * mdmEngine.ts — ClarixDataEngine MDM Core
 *
 * Implements:
 *  1. Levenshtein / trigram-based probabilistic matching
 *  2. Configurable survivorship rules (which source wins per field)
 *  3. Golden Record assembly with confidence scoring
 *  4. Real-time re-computation when thresholds change
 *
 * All processing is client-side for zero-latency demo interaction.
 */

import {
  type FieldName,
  type MatchCluster,
  ALL_RECORDS,
  MATCH_CLUSTERS,
  type SourceRecord,
} from './mockDACHData';

// ─── Types ──────────────────────────────────────────────────────────────────

export interface SurvivorshipRule {
  field: FieldName;
  /** Source system ID that wins for this field, or 'most_complete' / 'most_recent' */
  strategy: string;
}

export interface MatchConfig {
  /** 0.0 – 1.0: similarity threshold to consider two records a match */
  threshold: number;
  /** Survivorship rules per field */
  survivorship: SurvivorshipRule[];
}

export interface GoldenRecord {
  entity_id: string;
  cluster_id: string;
  cluster_label: string;
  type: string;
  fields: Record<FieldName, { value: string | number | null; source: string; confidence: number }>;
  overall_confidence: number;
  source_count: number;
  source_systems: string[];
  total_revenue_chf: number;
  quality_issues: string[];
  match_scores: { pair: string; score: number }[];
}

export interface EngineResult {
  golden_records: GoldenRecord[];
  total_source_records: number;
  total_clusters: number;
  merge_ratio: number;
  avg_confidence: number;
  clusters: MatchCluster[];
}

// ─── String similarity (Levenshtein-based) ──────────────────────────────────

function levenshtein(a: string, b: string): number {
  const la = a.length, lb = b.length;
  if (la === 0) return lb;
  if (lb === 0) return la;

  const matrix: number[][] = [];
  for (let i = 0; i <= la; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= lb; j++) {
    matrix[0][j] = j;
  }
  for (let i = 1; i <= la; i++) {
    for (let j = 1; j <= lb; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }
  return matrix[la][lb];
}

/** Trigram similarity (Jaccard on character 3-grams) */
function trigrams(s: string): Set<string> {
  const t = new Set<string>();
  const padded = `  ${s} `;
  for (let i = 0; i < padded.length - 2; i++) {
    t.add(padded.substring(i, i + 3));
  }
  return t;
}

function trigramSimilarity(a: string, b: string): number {
  const ta = trigrams(a);
  const tb = trigrams(b);
  let intersection = 0;
  ta.forEach(t => { if (tb.has(t)) intersection++; });
  const union = ta.size + tb.size - intersection;
  return union === 0 ? 1 : intersection / union;
}

/** Combined similarity: weighted blend of normalized Levenshtein + trigram */
export function stringSimilarity(a: string | null | undefined, b: string | null | undefined): number {
  if (!a && !b) return 1;
  if (!a || !b) return 0;

  const na = normalizeForMatch(a);
  const nb = normalizeForMatch(b);

  if (na === nb) return 1;

  const maxLen = Math.max(na.length, nb.length);
  const levDist = levenshtein(na, nb);
  const levSim = maxLen === 0 ? 1 : 1 - levDist / maxLen;

  const triSim = trigramSimilarity(na, nb);

  // Weighted: 40% Levenshtein, 60% trigram (trigrams handle abbreviations better)
  return 0.4 * levSim + 0.6 * triSim;
}

/** Normalise strings for matching: lowercase, strip legal suffixes, whitespace */
function normalizeForMatch(s: string): string {
  return s
    .toLowerCase()
    .replace(/\b(ag|gmbh|gmbh\s*&\s*co\.?\s*kg|inc\.?|ltd\.?|sa|sarl|se|plc|e\.k\.)\b/gi, '')
    .replace(/[.,\-\/\\()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// ─── Matching: compute pairwise similarity within a cluster ─────────────────

export function computeClusterSimilarity(records: SourceRecord[]): { pair: string; score: number }[] {
  const scores: { pair: string; score: number }[] = [];
  for (let i = 0; i < records.length; i++) {
    for (let j = i + 1; j < records.length; j++) {
      const a = records[i];
      const b = records[j];

      // Multi-field similarity: weighted by importance
      const nameSim = stringSimilarity(
        String(a.fields.company_name ?? ''),
        String(b.fields.company_name ?? '')
      );
      const citySim = stringSimilarity(
        String(a.fields.city ?? ''),
        String(b.fields.city ?? '')
      );
      const zipMatch = a.fields.postal_code && b.fields.postal_code
        ? (String(a.fields.postal_code) === String(b.fields.postal_code) ? 1 : 0.3)
        : 0.5;
      const vatMatch = a.fields.vat_id && b.fields.vat_id
        ? (normalizeForMatch(String(a.fields.vat_id)) === normalizeForMatch(String(b.fields.vat_id)) ? 1 : 0.2)
        : 0.5;

      // Weights: name 50%, VAT 25%, city 15%, zip 10%
      const score = 0.50 * nameSim + 0.25 * vatMatch + 0.15 * citySim + 0.10 * zipMatch;

      scores.push({
        pair: `${a.id} ↔ ${b.id}`,
        score: Math.round(score * 1000) / 1000,
      });
    }
  }
  return scores;
}

// ─── Survivorship: pick the winning value for each field ─────────────────────

const FX_RATES: Record<string, number> = { CHF: 1.0, EUR: 0.95, USD: 0.90, GBP: 1.15 };

function pickSurvivor(
  records: SourceRecord[],
  field: FieldName,
  strategy: string
): { value: string | number | null; source: string; confidence: number } {
  // Filter to records that have a non-null value for this field
  const candidates = records.filter(r => r.fields[field] != null && r.fields[field] !== '');

  if (candidates.length === 0) {
    return { value: null, source: 'none', confidence: 0 };
  }

  let winner: SourceRecord;

  if (strategy === 'most_complete') {
    // Source with fewest quality flags
    winner = candidates.reduce((best, r) =>
      r.quality_flags.length < best.quality_flags.length ? r : best
    );
  } else if (strategy === 'most_recent') {
    // Most recently updated
    winner = candidates.reduce((best, r) =>
      new Date(r.last_updated) > new Date(best.last_updated) ? r : best
    );
  } else {
    // Specific source system
    const match = candidates.find(r => r.source_system === strategy);
    winner = match ?? candidates[0];
  }

  // Confidence based on how many sources agree
  const winnerValue = normalizeForMatch(String(winner.fields[field] ?? ''));
  const agreeing = candidates.filter(r =>
    normalizeForMatch(String(r.fields[field] ?? '')) === winnerValue
  ).length;
  const confidence = Math.min(1, agreeing / candidates.length + 0.2);

  return {
    value: winner.fields[field],
    source: winner.source_system,
    confidence: Math.round(confidence * 100) / 100,
  };
}

// ─── Golden Record assembly ─────────────────────────────────────────────────

function assembleGoldenRecord(
  cluster: MatchCluster,
  config: MatchConfig,
  matchScores: { pair: string; score: number }[]
): GoldenRecord {
  const records = cluster.records;

  // Build survivorship map (field → strategy)
  const survMap = new Map<FieldName, string>();
  config.survivorship.forEach(r => survMap.set(r.field, r.strategy));

  // Apply survivorship to each field
  const fields: GoldenRecord['fields'] = {} as any;
  const fieldNames: FieldName[] = [
    'company_name', 'street', 'postal_code', 'city', 'country',
    'vat_id', 'revenue', 'currency', 'contact_email', 'phone'
  ];

  for (const f of fieldNames) {
    const strategy = survMap.get(f) ?? 'most_complete';
    fields[f] = pickSurvivor(records, f, strategy);
  }

  // Calculate total revenue (sum across all sources, FX-normalised)
  const totalRevenue = records.reduce((sum, r) => {
    const rev = Number(r.fields.revenue) || 0;
    const curr = String(r.fields.currency ?? 'CHF');
    return sum + rev * (FX_RATES[curr] ?? 1);
  }, 0);

  // Quality issues
  const allFlags = records.flatMap(r => r.quality_flags);
  const uniqueFlags = [...new Set(allFlags)];

  // Overall confidence
  const fieldConfidences = Object.values(fields).map(f => f.confidence);
  const avgConf = fieldConfidences.reduce((s, v) => s + v, 0) / fieldConfidences.length;

  return {
    entity_id: `GOLD-${cluster.cluster_id}`,
    cluster_id: cluster.cluster_id,
    cluster_label: cluster.label,
    type: 'B2B_Customer',
    fields,
    overall_confidence: Math.round(avgConf * 100) / 100,
    source_count: records.length,
    source_systems: records.map(r => r.source_system),
    total_revenue_chf: Math.round(totalRevenue),
    quality_issues: uniqueFlags,
    match_scores: matchScores,
  };
}

// ─── Main engine function ───────────────────────────────────────────────────

export const DEFAULT_CONFIG: MatchConfig = {
  threshold: 0.65,
  survivorship: [
    { field: 'company_name',  strategy: 'dynamics-bc' },
    { field: 'street',        strategy: 'dynamics-bc' },
    { field: 'postal_code',   strategy: 'most_complete' },
    { field: 'city',          strategy: 'dynamics-bc' },
    { field: 'country',       strategy: 'most_complete' },
    { field: 'vat_id',        strategy: 'most_complete' },
    { field: 'revenue',       strategy: 'most_recent' },
    { field: 'currency',      strategy: 'most_recent' },
    { field: 'contact_email', strategy: 'most_recent' },
    { field: 'phone',         strategy: 'most_complete' },
  ],
};

/**
 * Run the full MDM pipeline:
 *  1. Evaluate cluster match scores against threshold
 *  2. Split clusters where pairs fall below threshold
 *  3. Apply survivorship rules
 *  4. Assemble Golden Records
 */
export function runMDMPipeline(config: MatchConfig = DEFAULT_CONFIG): EngineResult {
  const finalClusters: MatchCluster[] = [];

  for (const cluster of MATCH_CLUSTERS) {
    if (cluster.records.length <= 1) {
      // Singleton — always kept as-is
      finalClusters.push(cluster);
      continue;
    }

    // Compute pairwise match scores
    const scores = computeClusterSimilarity(cluster.records);

    // Check if any pair is below threshold → potentially split
    const belowThreshold = scores.filter(s => s.score < config.threshold);

    if (belowThreshold.length === 0) {
      // All pairs match — keep cluster
      finalClusters.push(cluster);
    } else if (belowThreshold.length === scores.length) {
      // All pairs below threshold — split into singletons
      cluster.records.forEach((r, i) => {
        finalClusters.push({
          cluster_id: `${cluster.cluster_id}-S${i}`,
          label: String(r.fields.company_name ?? 'Unknown'),
          records: [r],
        });
      });
    } else {
      // Partial split: keep strongly connected records together
      // Simple approach: build connected components above threshold
      const n = cluster.records.length;
      const adj: boolean[][] = Array.from({ length: n }, () => Array(n).fill(false));

      for (let i = 0; i < n; i++) adj[i][i] = true;

      let pairIdx = 0;
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          if (scores[pairIdx].score >= config.threshold) {
            adj[i][j] = true;
            adj[j][i] = true;
          }
          pairIdx++;
        }
      }

      // BFS to find connected components
      const visited = new Set<number>();
      let componentIdx = 0;
      for (let i = 0; i < n; i++) {
        if (visited.has(i)) continue;
        const component: number[] = [];
        const queue = [i];
        while (queue.length > 0) {
          const curr = queue.shift()!;
          if (visited.has(curr)) continue;
          visited.add(curr);
          component.push(curr);
          for (let j = 0; j < n; j++) {
            if (adj[curr][j] && !visited.has(j)) queue.push(j);
          }
        }
        const compRecords = component.map(idx => cluster.records[idx]);
        finalClusters.push({
          cluster_id: component.length === cluster.records.length
            ? cluster.cluster_id
            : `${cluster.cluster_id}-C${componentIdx}`,
          label: component.length === cluster.records.length
            ? cluster.label
            : String(compRecords[0].fields.company_name ?? 'Unknown'),
          records: compRecords,
        });
        componentIdx++;
      }
    }
  }

  // Assemble Golden Records for each final cluster
  const goldenRecords = finalClusters.map(cluster => {
    const matchScores = computeClusterSimilarity(cluster.records);
    return assembleGoldenRecord(cluster, config, matchScores);
  });

  const totalSourceRecords = ALL_RECORDS.length;

  return {
    golden_records: goldenRecords,
    total_source_records: totalSourceRecords,
    total_clusters: finalClusters.length,
    merge_ratio: Math.round((1 - finalClusters.length / totalSourceRecords) * 100),
    avg_confidence: Math.round(
      goldenRecords.reduce((s, g) => s + g.overall_confidence, 0) / goldenRecords.length * 100
    ) / 100,
    clusters: finalClusters,
  };
}

// Re-export for backward compatibility
export type { SourceRecord, MatchCluster, FieldName } from './mockDACHData';
export { SOURCE_SYSTEMS, FIELD_META } from './mockDACHData';
