/**
 * Keyboard layout mapping (English to Arabic)
 */
const enToArabic: Record<string, string> = {
  'q': "ض", 'w': "ص", 'e': "ث", 'r': "ق", 't': "ف", 'y': "غ", 'u': "ع", 'i': "ه", 'o': "خ", 'p': "ح", '[': "ج", ']': "د",
  'a': "ش", 's': "س", 'd': "ي", 'f': "ب", 'g': "ل", 'h': "ا", 'j': "ت", 'k': "ن", 'l': "م", ';': "ك", '\'': "ط",
  'z': "ئ", 'x': "ء", 'c': "ؤ", 'v': "ر", 'b': "لا", 'n': "ى", 'm': "ة", ',': "و", '.': "ز", '/': "ظ"
};

/**
 * Arabic to English mapping
 */
const arToEnglish: Record<string, string> = Object.entries(enToArabic).reduce((acc, [en, ar]) => {
  acc[ar] = en;
  return acc;
}, {} as Record<string, string>);

/**
 * Converts the input string based on keyboard layout mistakes.
 */
export function getAlternativeKeyboardLayoutString(input: string): string {
  if (!input || input.trim() === '') return input;

  const loweredInput = input.toLowerCase();
  
  // Heuristic: If it has mostly English characters, try mapping to Arabic.
  const englishChars = (loweredInput.match(/[a-z]/g) || []).length;
  const mostlyEnglish = englishChars > loweredInput.length / 2;

  if (mostlyEnglish) {
    return loweredInput.split('').map(c => enToArabic[c] || c).join('');
  } else {
    // Arabic to English is trickier because some mappings like "لا" are multiple chars
    let result = loweredInput.replace(/لا/g, 'b');
    return result.split('').map(c => arToEnglish[c] || c).join('');
  }
}

/**
 * Calculates the Levenshtein distance between two strings.
 */
export function calculateLevenshteinDistance(source: string, target: string): number {
  if (!source) return target ? target.length : 0;
  if (!target) return source.length;

  const m = source.length;
  const n = target.length;
  const distance: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  for (let i = 0; i <= m; i++) distance[i][0] = i;
  for (let j = 0; j <= n; j++) distance[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = target[j - 1] === source[i - 1] ? 0 : 1;
      distance[i][j] = Math.min(
        distance[i - 1][j] + 1,
        distance[i][j - 1] + 1,
        distance[i - 1][j - 1] + cost
      );
    }
  }

  return distance[m][n];
}

/**
 * Checks if the query is a fuzzy match for the target string.
 */
export function isFuzzyMatch(query: string, target: string, maxDistance = 2): boolean {
  if (!query || !target) return false;

  const q = query.toLowerCase();
  const t = target.toLowerCase();

  // Direct substring match
  if (t.includes(q)) return true;

  // Check alternative layout
  const altQuery = getAlternativeKeyboardLayoutString(q);
  if (t.includes(altQuery)) return true;

  // Levenshtein check
  if (t.length > q.length + 2) {
    for (let i = 0; i <= t.length - q.length; i++) {
      const subTarget = t.substring(i, i + q.length);
      if (calculateLevenshteinDistance(q, subTarget) <= maxDistance) return true;
      if (calculateLevenshteinDistance(altQuery, subTarget) <= maxDistance) return true;
    }
  } else {
    if (calculateLevenshteinDistance(q, t) <= maxDistance) return true;
    if (calculateLevenshteinDistance(altQuery, t) <= maxDistance) return true;
  }

  return false;
}
