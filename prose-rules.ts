// Prose lint rules for project pages. `fix` findings are confident slop and
// must be rewritten; `warning` findings are heuristics for a human to judge.
// Used by audit-style.ts and the copy-review skill.

export type Severity = "error" | "fix" | "warning";
export type ProseFinding = { severity: Severity; rule: string; text: string };

export const proseRules: [string, RegExp, Severity][] = [
  ["inflated", /\b(?:production-ready|powerful|robust|seamless(?:ly)?|comprehensive|transformative|enterprise-grade|best-in-class|state-of-the-art|amazing|incredible|revolutionary|effortless(?:ly)?|blazing(?:ly)?[- ]fast|lightning[- ]fast|supercharge[sd]?|game[- ]chang(?:er|ing)|cutting[- ]edge|next[- ]generation|world[- ]class|hassle[- ]free)\b/gi, "fix"],
  ["ai-word", /\b(?:leverag(?:e|es|ed|ing)|utili[sz](?:e|es|ed|ing)|delv(?:e|es|ing)|streamlin(?:e|es|ed|ing)|quietly|deeply|fundamentally|remarkably|landscape|tapestry|paradigm|synergy|ecosystem|testament|realm|pivotal|vibrant|meticulous(?:ly)?|embark(?:s|ing)?|boasts?|unlock(?:s|ed|ing)?|elevat(?:e|es|ing)|empower(?:s|ed|ing)?)\b/gi, "fix"],
  ["ai-phrase", /\b(?:in today(?:’|')s|whether you(?:’|')re|look no further|at its core|the best of both worlds|peace of mind|a breeze|it(?:’|')s not just|more than just|harness(?:es|ing)? (?:the|its|their|your|this|these|our)|harnessing)\b/gi, "fix"],
  ["soft-hype", /\b(?:just works|out of the box|under the hood|crucial|showcas(?:e|es|ing)|navigat(?:e|es|ing) the)\b/gi, "warning"],
  ["signpost", /\b(?:That said|(?<=[.!?]\s)For context|(?<=[.!?]\s)For reference|It(?:’|')s worth noting|Importantly|Interestingly|Notably|In conclusion|In summary|To sum up|Here(?:’|')s the (?:thing|kicker)|Think of it as|Let(?:’|')s (?:dive|unpack|explore)|The real (?:test|question)|The main takeaway|The key point|The important distinction)\b/gi, "fix"],
  ["copula-dodge", /\b(?:serves as|stands as|represents)\b/gi, "fix"],
  ["empty-analysis", /,\s(?:highlighting|underscoring|reflecting|showcasing|emphasi[sz]ing|cementing|solidifying)\b[^.\n]{0,100}\./gi, "fix"],
  ["not-x-not-y", /(?:^|[.!?]\s+)Not [^.!?\n]{1,80}[.!?]\s+Not [^.!?\n]{1,80}[.!?]/gm, "fix"],
  ["rhetorical-question", /\bThe (?:result|answer|catch|upshot|twist|kicker|best part|problem|fix|trick|verdict)\?/gi, "fix"],
  ["self-answered-question", /\?\s+(?=[A-Z])/g, "warning"],
  ["no-x-no-y", /\b[Nn]o [\w.+-]+(?: [\w.+-]+)?, no [\w.+-]+/g, "warning"],
  ["manufactured-contrast", /\b(?:not|isn(?:’|')t|aren(?:’|')t)\b[^.\n]{0,100}\b(?:but|it(?:’|')s|rather than)\b/gi, "warning"],
  ["status-language", /\b(?:remains deferred|remains blocked|remains pending|continues to be|is currently planned|has been deferred)\b/gi, "fix"],
  ["meta-commentary", /\b(?:This document shows|This should not be read as|This does not imply|For the avoidance of doubt)\b/gi, "fix"],
  ["acceptance-register", /\b(?:acceptance evidence|production evidence|reviewed evidence|completion gate|quality-gated|bounded[^\n]{0,80}release surface|deterministic parity evidence|Verified OpenAI Responses|evidence bundle)\b/gi, "warning"],
  ["process-register", /\b(?:in progress|being brought up to date|first public release|is being migrated)\b/gi, "warning"],
  ["american-spelling", /\b(?:behavior|behaviors|customization|optimized|optimizing|optimization|favorite|catalog|enrollment|summarization|visualization|normalization)\b/gi, "warning"],
  ["unicode-punctuation", /[—→“”‘’]/g, "warning"],
];

const SKIP_OPENERS = new Set(["a", "an", "the"]);
const firstWord = (s: string) => (s.replace(/^[-*]\s+|^\W+/, "").match(/^[\p{L}\p{N}'’]+/u)?.[0] || "").toLowerCase();
const sentences = (para: string) => para.replace(/\s+/g, " ").split(/(?<=[.!?])\s+(?=[A-Z`*])/).filter(Boolean);

/** Lint one prose block (a section's text with diagrams already removed). */
export function lintProse(heading: string, text: string): ProseFinding[] {
  const out: ProseFinding[] = [];
  const add = (severity: Severity, rule: string, detail: string) => out.push({ severity, rule, text: `${heading}: ${detail}` });

  for (const [rule, rx, severity] of proseRules) for (const m of text.matchAll(rx)) add(severity, rule, m[0].trim());

  const lines = text.split("\n");
  // Runs of three or more bullets that all open in bold.
  let bold = 0;
  for (const line of [...lines, ""]) {
    if (/^\s*[-*] \*\*/.test(line)) bold++;
    else { if (bold >= 3) add("warning", "bold-bullets", `${bold} consecutive bullets open in bold`); bold = 0; }
  }
  // Three or more consecutive bullets with the same first word.
  let prev = "", run = 0;
  for (const line of [...lines, ""]) {
    const w = /^\s*[-*] /.test(line) ? firstWord(line) : "";
    if (w && w === prev && !SKIP_OPENERS.has(w)) run++;
    else { if (run >= 3) add("warning", "repeated-openings", `${run} bullets start with "${prev}"`); run = 1; }
    prev = w;
  }

  for (const para of text.split(/\n\s*\n/)) {
    const trimmed = para.trim();
    if (!trimmed || /^(?:#|[-*] |\d+\. |<|```|\|)/.test(trimmed)) continue;
    const words = trimmed.split(/\s+/).filter(Boolean).length;
    if (words > 110) add("warning", "long-paragraph", `${words} words`);
    if (heading !== "Tagline" && words <= 5 && /[.!]$/.test(trimmed) && !trimmed.includes("](")) add("warning", "dramatic-fragment", trimmed);
    // Three or more consecutive sentences with the same first word.
    let p = "", r = 0;
    for (const s of [...sentences(trimmed), ""]) {
      const w = firstWord(s);
      if (w && w === p && !SKIP_OPENERS.has(w)) r++;
      else { if (r >= 3) add("warning", "repeated-openings", `${r} sentences start with "${p}"`); r = 1; }
      p = w;
    }
  }
  return out;
}
