export const BANNED_LIST = [
  "fuck",
  "shit",
  "asshole",
  "bitch",
  "bastard",
  "dick",
  "cock",
  "pussy",
  "slut",
  "whore",
  "motherfucker",
  "cunt",
  "twat",
  "wanker",
  "bollocks",
  "douche",
  "crap",
  "cum",
  "semen",
  "rape",
  "rapist",
  "kys",
  "kill yourself",
];

const L33T_MAP = {
  0: "o",
  1: "i",
  3: "e",
  4: "a",
  5: "s",
  7: "t",
  8: "b",
  9: "g",
  "@": "a",
  $: "s",
};

/** Normalize text (lowercase, strip accents, map leetspeak, collapse spacing) */
export function normalizeText(input = "") {
  const plain = input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, ""); // remove diacritics

  const mapped = plain
    .split("")
    .map((ch) => (L33T_MAP[ch] ? L33T_MAP[ch] : ch))
    .join("");

  return mapped.replace(/[^a-z0-9]+/g, " ").trim();
}

/** Build regex-based detector */
export function makeDetector(banned = BANNED_LIST) {
  const patterns = banned
    .map((term) => normalizeText(term))
    .filter(Boolean)
    .map((term) => {
      const safe = term
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
        .replace(/\s+/g, "\\s+");
      return new RegExp(`\\b${safe}\\b`, "i");
    });

  return (raw = "") => {
    const n = normalizeText(raw);
    return patterns.some((rx) => rx.test(n));
  };
}

/** Export a ready-to-use detector */
export const hasBadWords = makeDetector(BANNED_LIST);

/** Optional: censor instead of block */
export function censorText(raw = "") {
  let text = raw;
  for (const term of BANNED_LIST) {
    const safe = normalizeText(term).replace(/\s+/g, "\\s+");
    const rx = new RegExp(`\\b${safe}\\b`, "ig");
    text = text.replace(rx, (m) => "*".repeat(m.length));
  }
  return text;
}
