using System;
using System.Collections.Generic;
using System.Linq;

namespace PharmacyERP.Helpers
{
    public static class FuzzySearchHelper
    {
        // Keyboard layout mapping (English to Arabic)
        private static readonly Dictionary<char, char> _enToArabic = new()
        {
            {'q', 'ض'}, {'w', 'ص'}, {'e', 'ث'}, {'r', 'ق'}, {'t', 'ف'}, {'y', 'غ'}, {'u', 'ع'}, {'i', 'ه'}, {'o', 'خ'}, {'p', 'ح'}, {'[', 'ج'}, {']', 'د'},
            {'a', 'ش'}, {'s', 'س'}, {'d', 'ي'}, {'f', 'ب'}, {'g', 'ل'}, {'h', 'ا'}, {'j', 'ت'}, {'k', 'ن'}, {'l', 'م'}, {';', 'ك'}, {'\'', 'ط'},
            {'z', 'ئ'}, {'x', 'ء'}, {'c', 'ؤ'}, {'v', 'ر'}, {'b', 'لا'}, {'n', 'ى'}, {'m', 'ة'}, {',', 'و'}, {'.', 'ز'}, {'/', 'ظ'}
        };

        // Arabic to English mapping
        private static readonly Dictionary<char, char> _arToEnglish = _enToArabic.ToDictionary(x => x.Value, x => x.Key);

        /// <summary>
        /// Converts the input string based on keyboard layout mistakes.
        /// If the input looks like English but might be Arabic, it returns the Arabic mapping, and vice versa.
        /// </summary>
        public static string GetAlternativeKeyboardLayoutString(string input)
        {
            if (string.IsNullOrWhiteSpace(input)) return input;

            input = input.ToLowerInvariant();
            
            // Heuristic: If it has mostly English characters, try mapping to Arabic.
            bool mostlyEnglish = input.Count(c => c >= 'a' && c <= 'z') > input.Length / 2;

            var mappedChars = input.Select(c =>
            {
                if (mostlyEnglish && _enToArabic.TryGetValue(c, out char arChar))
                    return arChar;
                if (!mostlyEnglish && _arToEnglish.TryGetValue(c, out char enChar))
                    return enChar;
                return c;
            }).ToArray();

            return new string(mappedChars);
        }

        /// <summary>
        /// Calculates the Levenshtein distance between two strings.
        /// </summary>
        public static int CalculateLevenshteinDistance(string source, string target)
        {
            if (string.IsNullOrEmpty(source)) return string.IsNullOrEmpty(target) ? 0 : target.Length;
            if (string.IsNullOrEmpty(target)) return source.Length;

            int[,] distance = new int[source.Length + 1, target.Length + 1];

            for (int i = 0; i <= source.Length; distance[i, 0] = i++) { }
            for (int j = 0; j <= target.Length; distance[0, j] = j++) { }

            for (int i = 1; i <= source.Length; i++)
            {
                for (int j = 1; j <= target.Length; j++)
                {
                    int cost = (target[j - 1] == source[i - 1]) ? 0 : 1;
                    distance[i, j] = Math.Min(
                        Math.Min(distance[i - 1, j] + 1, distance[i, j - 1] + 1),
                        distance[i - 1, j - 1] + cost);
                }
            }

            return distance[source.Length, target.Length];
        }

        /// <summary>
        /// Checks if the query is a fuzzy match for the target string.
        /// </summary>
        public static bool IsFuzzyMatch(string query, string target, int maxDistance = 2)
        {
            if (string.IsNullOrWhiteSpace(query) || string.IsNullOrWhiteSpace(target)) return false;

            query = query.ToLowerInvariant();
            target = target.ToLowerInvariant();

            // Direct substring match is always true (e.g. "panado" matches "panadol")
            if (target.Contains(query)) return true;

            // If the target is long, check distance against substrings of target
            if (target.Length > query.Length + 2)
            {
                for (int i = 0; i <= target.Length - query.Length; i++)
                {
                    string subTarget = target.Substring(i, query.Length);
                    if (CalculateLevenshteinDistance(query, subTarget) <= maxDistance)
                        return true;
                }
            }
            else
            {
                if (CalculateLevenshteinDistance(query, target) <= maxDistance)
                    return true;
            }

            return false;
        }
    }
}
