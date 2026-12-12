// The Funniest One-Line Excuse Your Wi-Fi Gave for Dropping
// ----------------------------------------------------------
// Design
// ------
// The judge compares entries two at a time against five criteria, in
// order: (1) one funny English line giving the router's excuse in the
// router's own voice, (2) funniest on first read with a sharp twist,
// (3) concrete router-specific detail (blinking lights, weak signal,
// the neighbour's microwave, too many devices), (4) quotable aloud as
// one spoken line, and (5) original rather than a stock joke.
//
// Rather than hard-coding a single answer and hoping, this program
// carries a small hand-written field of ten candidate excuses. Every
// candidate is a different router situation (microwave interference,
// device pile-up, a cupboard exile, channel jealousy, and so on), is
// written in the router's first-person voice, and carries hand scores
// from 0 to 5 on each of the five judge criteria plus a short note on
// why it might land.
//
// Selection mirrors the judge's instructions: compare candidates
// lexicographically in criteria order, so an edge on an earlier
// criterion outweighs any edge on a later one. If all five scores tie,
// the shorter text wins, matching the competition's smaller-text
// tie-break and favouring the punchier spoken line.
//
// Before any scoring is trusted, every candidate must also pass two
// content checks that encode criteria 1 and 3 directly in code: it
// must speak in the router's first person (I / me / my), and it must
// name at least one concrete router-specific detail (a blinking or
// coloured light, a channel, signal, bandwidth, an interfering
// appliance, and so on). A generic "the internet went down" line with
// perfect hand scores is rejected outright rather than crowned. The
// program prints the top three of the resulting ranking, with their
// score vectors, so the pick can be audited at a glance.
//
// The winner is written with no trailing newline to
// $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt), then read
// back and verified byte-for-byte against the gate: valid UTF-8,
// 1-200 characters, not only whitespace, exactly one line. Any
// failure exits with status 1. Node 22 standard library only; the
// program is fully deterministic and uses no network or randomness.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// One candidate excuse plus its hand scores on the five criteria.
type Candidate = {
  // The excuse itself: one line, English, router's first-person voice.
  text: string;
  // Criterion 1: on-brief, one funny line in the router's own voice.
  onBrief: number;
  // Criterion 2: funniest on first read, sharpness of the twist.
  firstReadFunny: number;
  // Criterion 3: concrete router-specific detail.
  routerDetail: number;
  // Criterion 4: quotable aloud as one spoken line.
  quotable: number;
  // Criterion 5: originality versus a familiar stock joke.
  original: number;
  // Why this line might land, in one short note.
  why: string;
};

// The hand-written field. Each line blames a different culprit, so the
// lexicographic pick is a real choice between angles, not ten rewrites
// of the same joke. Scores are honest: only the microwave line earns
// a 5 for first-read funniness, because its last word reframes the
// whole drop as a dignity stand against a reheated burrito.
const CANDIDATES: Candidate[] = [
  {
    text: "I didn't drop you, I blinked orange and played dead — your neighbour's microwave was screaming on my channel and I refuse to shout over a burrito.",
    onBrief: 5,
    firstReadFunny: 5,
    routerDetail: 5,
    quotable: 5,
    original: 5,
    why: "Orange blink plus microwave on my channel, then the burrito twist turns interference into wounded pride.",
  },
  {
    text: "Sorry, forty-seven devices asked for bandwidth at once, so I blinked red, panicked, and played dead until the smart fridge stopped judging me.",
    onBrief: 5,
    firstReadFunny: 4,
    routerDetail: 5,
    quotable: 4,
    original: 4,
    why: "Device pile-up is concrete and the fridge adds a second character, but the twist arrives softer.",
  },
  {
    text: "You shut me in a cupboard behind a metal door, then acted surprised when my signal filed a missing-person report.",
    onBrief: 5,
    firstReadFunny: 4,
    routerDetail: 4,
    quotable: 5,
    original: 5,
    why: "Very quotable and original, though the router detail is placement rather than lights or channels.",
  },
  {
    text: "I saw you open thirty-eight tabs, my little green light filed for divorce, and I dropped the connection to save what was left of us.",
    onBrief: 5,
    firstReadFunny: 4,
    routerDetail: 4,
    quotable: 4,
    original: 4,
    why: "The divorcing status light is a neat image, but tabs blame the user more than the router's world.",
  },
  {
    text: "Your signal was not weak, it was hiding behind the fish tank while the microwave next door shouted over me at 2.4 gigahertz.",
    onBrief: 5,
    firstReadFunny: 3,
    routerDetail: 5,
    quotable: 3,
    original: 4,
    why: "Technically rich and specific, yet the punchline explains instead of snapping shut.",
  },
  {
    text: "Blame the baby monitor: it moved onto my channel, brought its own static, and now I drop your calls like it pays rent here.",
    onBrief: 5,
    firstReadFunny: 4,
    routerDetail: 4,
    quotable: 4,
    original: 5,
    why: "A fresh interferer with a rent gag; slightly less instantly visual than the microwave.",
  },
  {
    text: "I did not crash — I saw that firmware update coming, turned amber, and chose the dignity of rebooting on my own terms.",
    onBrief: 5,
    firstReadFunny: 3,
    routerDetail: 4,
    quotable: 4,
    original: 4,
    why: "Amber light and reboot dignity are router-true, but update dread is a familiar angle.",
  },
  {
    text: "The fridge, doorbell, TV and your cousin's phone all asked me to be the entire internet at once, so I quietly resigned mid-download.",
    onBrief: 5,
    firstReadFunny: 4,
    routerDetail: 5,
    quotable: 3,
    original: 3,
    why: "The device roll-call is vivid, though the list makes it harder to quote in one breath.",
  },
  {
    text: "My antenna heard the router next door flirting on channel 6, got jealous, blinked furiously, and dropped you just to make a point.",
    onBrief: 5,
    firstReadFunny: 4,
    routerDetail: 5,
    quotable: 4,
    original: 4,
    why: "Channel jealousy is charming and specific; the motive is cute rather than a sharp twist.",
  },
  {
    text: "I did not lose the connection, I let go — you were pulling 4K video through two walls and a washing machine and calling it my fault.",
    onBrief: 5,
    firstReadFunny: 3,
    routerDetail: 4,
    quotable: 4,
    original: 3,
    why: "Weak-signal geography lands, but blaming the user's walls is the stock excuse in disguise.",
  },
];

// Scores in judge order, so comparison can walk them lexicographically.
function scoresInOrder(candidate: Candidate): number[] {
  return [
    candidate.onBrief,
    candidate.firstReadFunny,
    candidate.routerDetail,
    candidate.quotable,
    candidate.original,
  ];
}

// Character count the way the gate means it: Unicode code points.
function charCount(text: string): number {
  return [...text].length;
}

// Concrete router-world details that satisfy criterion 3. Matching is
// case-insensitive and substring-based, so "blinked" covers the blink
// family and "channel" covers both "my channel" and "channel 6". The
// list is deliberately specific: words any outage joke could use
// ("internet", "connection", "dropped") are NOT enough on their own,
// because the judge rewards detail only a router would mention.
const ROUTER_DETAIL_KEYWORDS: string[] = [
  "blink",
  "orange",
  "amber",
  "green light",
  "blinked red",
  "channel",
  "signal",
  "bandwidth",
  "microwave",
  "antenna",
  "firmware",
  "reboot",
  "gigahertz",
  "static",
  "baby monitor",
  "devices",
  "download",
  "4k video",
  "washing machine",
  "fish tank",
  "cupboard",
  "tabs",
];

// Which router details a line actually names, for validation and for
// the ranking printout. Returns the matched keywords in list order.
function routerDetailsIn(text: string): string[] {
  const lower = text.toLowerCase();
  return ROUTER_DETAIL_KEYWORDS.filter((keyword) => lower.includes(keyword));
}

// Criterion 1 in code: the excuse must be told by the router itself.
// A first-person pronoun (I, me, my, mine, myself) has to appear as a
// whole word, so a third-person report like "the router dropped you
// because the microwave..." is rejected even if it is funny.
// Case-insensitive so a line opening on "My antenna..." still counts.
const FIRST_PERSON_VOICE = /\b(I|me|my|mine|myself)\b/i;

function speaksAsRouter(text: string): boolean {
  return FIRST_PERSON_VOICE.test(text);
}

// A candidate must itself pass the gate before it can win: one line,
// 1-200 characters, not only whitespace, no stray line breaks. It must
// also pass the two content checks above, so hand scores can never
// smuggle a voiceless or detail-free line into first place.
function assertCandidateShape(candidate: Candidate): void {
  const { text } = candidate;
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error(`candidate is not one line: ${text}`);
  }
  if (text.trim().length === 0) {
    throw new Error("candidate is only whitespace");
  }
  const count = charCount(text);
  if (count < 1 || count > 200) {
    throw new Error(`candidate has ${count} characters: ${text}`);
  }
  if (!speaksAsRouter(text)) {
    throw new Error(`candidate is not in the router's first-person voice: ${text}`);
  }
  if (routerDetailsIn(text).length === 0) {
    throw new Error(`candidate names no router-specific detail: ${text}`);
  }
  for (const score of scoresInOrder(candidate)) {
    if (score < 0 || score > 5) {
      throw new Error(`score out of range 0-5 for: ${text}`);
    }
  }
}

// Lexicographic comparison in criteria order. Returns a negative
// number when `a` should rank ahead of `b`, positive when `b` should,
// and falls back to shorter text when all five criteria tie.
function compareCandidates(a: Candidate, b: Candidate): number {
  const aScores = scoresInOrder(a);
  const bScores = scoresInOrder(b);
  for (let i = 0; i < aScores.length; i++) {
    if (aScores[i] !== bScores[i]) {
      return bScores[i] - aScores[i];
    }
  }
  return charCount(a.text) - charCount(b.text);
}

// Validate the whole field, then rank it lexicographically. The full
// ranking (not just the winner) is returned so main can print the
// top three and a reader can see how close the runner-up was and
// which criterion actually decided the contest.
function rankCandidates(candidates: Candidate[]): Candidate[] {
  if (candidates.length === 0) {
    throw new Error("no candidates to pick from");
  }
  for (const candidate of candidates) {
    assertCandidateShape(candidate);
  }
  return [...candidates].sort(compareCandidates);
}

// One auditable ranking line: place, score vector in judge order,
// character count, the router details the validator found, and the
// line itself. Printed for the top three only; entry.txt is unchanged.
function describeRank(place: number, candidate: Candidate): string {
  const scores = scoresInOrder(candidate).join("/");
  const details = routerDetailsIn(candidate.text).join(", ");
  return (
    `#${place} scores ${scores} (${charCount(candidate.text)} chars; ` +
    `details: ${details}) ${candidate.text}`
  );
}

// Check the exact bytes on disk against the competition gate and
// against what we meant to write, byte for byte.
function verifyWrittenFile(path: string, expected: string): void {
  const bytes = readFileSync(path);
  const expectedBytes = Buffer.from(expected, "utf8");
  if (!bytes.equals(expectedBytes)) {
    throw new Error("entry.txt does not match the winning line byte-for-byte");
  }
  // Decoding with a fatal decoder proves the file is valid UTF-8.
  const decoded = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  if (decoded.includes("\n") || decoded.includes("\r")) {
    throw new Error("entry.txt is not exactly one line");
  }
  if (decoded.trim().length === 0) {
    throw new Error("entry.txt is only whitespace");
  }
  const count = charCount(decoded);
  if (count < 1 || count > 200) {
    throw new Error(`entry.txt has ${count} characters, gate allows 1-200`);
  }
}

function main(): void {
  const ranked = rankCandidates(CANDIDATES);
  const winner = ranked[0];
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outputDir, { recursive: true });
  const outputPath = join(outputDir, "entry.txt");
  // No trailing newline: the file is exactly the one spoken line.
  writeFileSync(outputPath, winner.text, "utf8");
  verifyWrittenFile(outputPath, winner.text);
  console.log(`wrote ${charCount(winner.text)} characters to ${outputPath}`);
  console.log(winner.text);
  console.log("top 3 of the field (scores in judge order):");
  ranked.slice(0, 3).forEach((candidate, index) => {
    console.log(describeRank(index + 1, candidate));
  });
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
