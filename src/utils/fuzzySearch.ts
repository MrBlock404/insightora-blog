export interface SearchableArticle {
  slug: string;
  title: string;
  description: string;
  category: 'Finanzas' | 'IA y Productividad' | 'Hogar' | 'Herramientas';
  publishedAt: string;
  readingTime: string;
  image?: string;
  featured: boolean;
  bodyText?: string;
}

export interface SearchMatch<T extends SearchableArticle> {
  article: T;
  score: number;
  isFuzzy: boolean;
  matchedTokens: string[];
}

export interface FuzzySearchResult<T extends SearchableArticle> {
  matches: SearchMatch<T>[];
  usedFuzzy: boolean;
  didYouMean: string | null;
}

/** Normalize Spanish text: lowercase, strip diacritics, keep alphanumeric tokens. */
export function normalizeText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Spanish phonetic normalization to tolerate b/v, c/s/z, g/j, h, ll/y, qu/k errors. */
export function spanishPhonetic(word: string): string {
  return word
    .replace(/qu/g, 'k')
    .replace(/ce/g, 'se')
    .replace(/ci/g, 'si')
    .replace(/ge/g, 'je')
    .replace(/gi/g, 'ji')
    .replace(/ll/g, 'y')
    .replace(/rr/g, 'r')
    .replace(/cc/g, 'ks')
    .replace(/v/g, 'b')
    .replace(/z/g, 's')
    .replace(/k/g, 'c')
    .replace(/h/g, '');
}

/** Optimal String Alignment (Damerau-Levenshtein) distance with adjacent transpositions. */
export function damerauLevenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        val = Math.min(val, dp[i - 2][j - 2] + cost);
      }
      dp[i][j] = val;
    }
  }
  return dp[m][n];
}

function bigramDice(a: string, b: string): number {
  if (a.length < 2 || b.length < 2) return a === b ? 1 : 0;
  const mapA = new Map<string, number>();
  for (let i = 0; i < a.length - 1; i++) {
    const bg = a.slice(i, i + 2);
    mapA.set(bg, (mapA.get(bg) ?? 0) + 1);
  }
  let hits = 0;
  for (let j = 0; j < b.length - 1; j++) {
    const bg = b.slice(j, j + 2);
    const count = mapA.get(bg) ?? 0;
    if (count > 0) {
      hits += 1;
      mapA.set(bg, count - 1);
    }
  }
  return (2 * hits) / (a.length - 1 + (b.length - 1));
}

/**
 * Similarity score in [0, 1] between a query token and a candidate word.
 * Tolerates >= 25% spelling errors (i.e. >= 0.70-0.75 similarity threshold).
 */
export function tokenSimilarity(queryToken: string, targetWord: string): {
  similarity: number;
  exact: boolean;
} {
  if (!queryToken || !targetWord) return { similarity: 0, exact: false };
  if (queryToken === targetWord) return { similarity: 1, exact: true };

  if (queryToken.length >= 3 && targetWord.includes(queryToken)) {
    return { similarity: 0.96, exact: true };
  }

  const maxLen = Math.max(queryToken.length, targetWord.length);
  const dist = damerauLevenshtein(queryToken, targetWord);
  const dlSim = 1 - dist / maxLen;

  const pQuery = spanishPhonetic(queryToken);
  const pTarget = spanishPhonetic(targetWord);
  const pMax = Math.max(pQuery.length, pTarget.length) || 1;
  const phoneticSim =
    pQuery === pTarget
      ? 0.94
      : (1 - damerauLevenshtein(pQuery, pTarget) / pMax) * 0.93;

  const dice = bigramDice(queryToken, targetWord) * 0.9;

  // Prefix boost for live partial typing (e.g. "presu" vs "presupuesto")
  let prefixBoost = 0;
  if (queryToken.length >= 3 && targetWord.startsWith(queryToken.slice(0, 3))) {
    const minLen = Math.min(queryToken.length, targetWord.length);
    let shared = 0;
    while (shared < minLen && queryToken[shared] === targetWord[shared]) shared++;
    if (shared >= 3 && queryToken.length <= targetWord.length + 2) {
      prefixBoost = Math.max(dlSim, 0.72 + (shared / maxLen) * 0.22);
    }
  }

  return {
    similarity: Math.max(dlSim, phoneticSim, dice, prefixBoost),
    exact: false,
  };
}

const STOP_WORDS = new Set([
  'de', 'la', 'el', 'en', 'y', 'o', 'a', 'para', 'con', 'sin', 'por', 'tu', 'su', 'un', 'una', 'los', 'las', 'del', 'al', 'como', 'que',
]);

const SYNONYMS: Record<string, string[]> = {
  ia: ['inteligencia', 'artificial', 'automatizacion', 'prompts'],
  inteligencia: ['ia', 'productividad'],
  dinero: ['finanzas', 'ahorro', 'presupuesto', 'gastos', 'pagos'],
  casa: ['hogar', 'cocina', 'alacena'],
  app: ['herramientas', 'calculadora', 'software'],
};

function tokenize(input: string, dropStop = false): string[] {
  const norm = normalizeText(input);
  if (!norm) return [];
  const tokens = norm.split(' ').filter(Boolean);
  return dropStop ? tokens.filter((t) => !STOP_WORDS.has(t) || tokens.length === 1) : tokens;
}

/**
 * Searches articles with a 0.68 similarity threshold (>70-75% typo tolerance,
 * catching >=25% character omissions, transpositions, accents, and Spanish homophones).
 */
export function searchArticlesFuzzy<T extends SearchableArticle>(
  articles: T[],
  rawQuery: string,
  threshold = 0.68
): FuzzySearchResult<T> {
  const queryTokens = tokenize(rawQuery, true);
  if (queryTokens.length === 0) {
    return {
      matches: articles.map((article) => ({
        article,
        score: 1,
        isFuzzy: false,
        matchedTokens: [],
      })),
      usedFuzzy: false,
      didYouMean: null,
    };
  }

  const normalizedQuery = normalizeText(rawQuery);
  const scored: SearchMatch<T>[] = [];
  const tokenCorrections = new Map<string, { word: string; sim: number }>();

  for (const article of articles) {
    const titleWords = tokenize(article.title);
    const catWords = tokenize(article.category);
    const descWords = tokenize(article.description);
    const bodyWords = article.bodyText ? tokenize(article.bodyText) : [];

    // Expand synonyms lightly for known abbreviations like "ia"
    const extraAliases: string[] = [];
    for (const w of [...titleWords, ...catWords]) {
      if (SYNONYMS[w]) extraAliases.push(...SYNONYMS[w]);
    }

    const fullHaystack = normalizeText(
      `${article.title} ${article.category} ${article.description} ${article.bodyText ?? ''}`
    );

    let totalScore = 0;
    let matchedCount = 0;
    let anyFuzzy = false;
    const matchedTokens: string[] = [];

    // Direct full-phrase substring bonus
    if (fullHaystack.includes(normalizedQuery)) {
      totalScore += 3.5;
    }

    for (const qTok of queryTokens) {
      let bestSim = 0;
      let bestWeighted = 0;
      let bestWord = '';
      let bestIsExact = false;

      const evalPool = (words: string[], weight: number) => {
        for (const w of words) {
          if (qTok.length > 2 && w.length <= 1) continue;
          const { similarity, exact } = tokenSimilarity(qTok, w);
          if (similarity > bestSim) {
            bestSim = similarity;
            bestWord = w;
            bestIsExact = exact;
          }
          const weighted = similarity * weight;
          if (weighted > bestWeighted) {
            bestWeighted = weighted;
          }
        }
      };

      evalPool(titleWords, 3.0);
      evalPool(catWords, 2.3);
      evalPool(extraAliases, 1.9);
      evalPool(descWords, 1.7);
      evalPool(bodyWords, 1.15);

      const minRequired = qTok.length <= 3 ? 0.78 : threshold;
      if (bestSim >= minRequired) {
        matchedCount += 1;
        totalScore += bestWeighted;
        matchedTokens.push(bestWord);
        if (!bestIsExact) {
          anyFuzzy = true;
          const prev = tokenCorrections.get(qTok);
          if (!prev || bestSim > prev.sim) {
            tokenCorrections.set(qTok, { word: bestWord, sim: bestSim });
          }
        }
      }
    }

    // Require at least half of non-stop tokens (min 1) so partial multi-word queries match
    const minTokensNeeded = Math.max(1, Math.floor(queryTokens.length * 0.5) || 1);
    if (matchedCount >= minTokensNeeded) {
      scored.push({
        article,
        score: (totalScore + matchedCount * 1.2) / queryTokens.length,
        isFuzzy: anyFuzzy,
        matchedTokens,
      });
    }
  }

  // Prefer results matching all query tokens; only fall back to partial matches if none match all
  const allTokenMatches = scored.filter((m) => m.matchedTokens.length === queryTokens.length);
  const finalMatches = allTokenMatches.length > 0 ? allTokenMatches : scored;

  finalMatches.sort((a, b) => {
    if (a.isFuzzy !== b.isFuzzy) return a.isFuzzy ? 1 : -1;
    return b.score - a.score;
  });

  const usedFuzzy = finalMatches.length > 0 && finalMatches.every((m) => m.isFuzzy);
  let didYouMean: string | null = null;
  if (usedFuzzy && tokenCorrections.size > 0) {
    const corrected = queryTokens.map((t) => tokenCorrections.get(t)?.word ?? t).join(' ');
    if (corrected !== normalizedQuery) {
      didYouMean = corrected;
    }
  }

  return { matches: finalMatches, usedFuzzy, didYouMean };
}
