// One Line Only: The Late-for-Work Excuse Contest
// u-kreutzx-one-line-only-the-late-for-work-excuse-83242b40
//
// The program drafts candidate one-line excuses, scores each against the
// judge brief's five criteria (in the brief's own order), and writes the
// best-scoring line to /output/entry.txt. The sealed gate allows 1-120
// characters, so any candidate over 120 is disqualified in code.
//
// Judge criteria (verbatim from RULES.txt), most important first:
//   1. On subject: an excuse for being late to work, naming the lateness,
//      the workplace or the morning scramble.
//   2. A real laugh: twist, absurd escalation or unexpected comparison,
//      not a pun on the word "late".
//   3. Sounds like something a person would actually say at the office
//      door, straight-faced, with one concrete detail that sells it.
//   4. A tight single line with no setup it cannot pay off in a breath.
//   5. A fresh angle: not the dead battery, the traffic jam or the
//      oversleeping routine.
//
// Each criterion is scored 0-5. Ties break toward the shorter text, since
// the ranking tie-break also favours fewer bytes.

import * as fs from "node:fs";
import * as path from "node:path";

type Scores = {
  onSubject: number;
  laugh: number;
  believable: number;
  tight: number;
  fresh: number;
};

type Candidate = {
  text: string;
  scores: Scores;
  note: string;
};

// Fresh angles only — no traffic jam, no dead battery, no oversleeping.
// (a) badge reader at the side door; (b) film crew / roadworks on the
// last stretch of pavement; (c) neighbour standoff over a bin, resolved
// over tea; (d) already in the building, locked in the stairwell.
const candidates: Candidate[] = [
  {
    text: "Sorry I'm late — the side-door badge reader rejected me, so security escorted me in like a visiting dignitary.",
    scores: { onSubject: 5, laugh: 4, believable: 5, tight: 5, fresh: 4 },
    note: "Badge-reader angle: the delay happened inside the building, and the escalation (escorted like a dignitary) is the punch.",
  },
  {
    text: "Sorry I'm late — a film crew closed my street, and a man in hi-vis made me audition to cross my own pavement.",
    scores: { onSubject: 5, laugh: 5, believable: 5, tight: 4, fresh: 4 },
    note: "Film-crew angle: concrete hi-vis detail, and the twist is the audition — the commute became a casting call.",
  },
  {
    text: "Sorry I'm late — my neighbour blocked my bin, we argued, then she invited me in for tea, and the tea was excellent.",
    scores: { onSubject: 5, laugh: 4, believable: 5, tight: 4, fresh: 4 },
    note: "Neighbour-standoff angle: a petty bin dispute escalates sideways into tea, and the punch is that the tea was worth it.",
  },
  {
    text: "Sorry I'm late — I was already here, locked in the stairwell with a phone on one percent and no signal.",
    scores: { onSubject: 4, laugh: 5, believable: 4, tight: 4, fresh: 5 },
    note: "Already-here twist: the lateness was never the commute at all; the phone-on-one-percent detail sells the trap.",
  },
  {
    text: "Sorry I'm late — my badge worked everywhere except the side door, so facilities had to verify I exist first.",
    scores: { onSubject: 5, laugh: 4, believable: 4, tight: 4, fresh: 4 },
    note: "Badge-reader variant: the punch is existential — the building needed proof the employee exists.",
  },
  {
    text: "Sorry I'm late — roadworks closed my pavement, and the foreman moved the barrier only after I praised his cones.",
    scores: { onSubject: 5, laugh: 4, believable: 4, tight: 4, fresh: 4 },
    note: "Roadworks angle: the negotiation is the joke — flattery as the price of crossing your own street.",
  },
];

function total(s: Scores): number {
  return s.onSubject + s.laugh + s.believable + s.tight + s.fresh;
}

function pickBest(list: Candidate[]): Candidate {
  // Disqualify anything the sealed gate would refuse (over 120 chars).
  const valid = list.filter((c) => {
    const len = [...c.text].length;
    return len >= 1 && len <= 120 && c.text.trim().length > 0;
  });
  if (valid.length === 0) {
    throw new Error("No candidate fits the 1-120 character gate.");
  }
  const ranked = [...valid].sort((a, b) => {
    const byScore = total(b.scores) - total(a.scores);
    if (byScore !== 0) return byScore;
    return [...a.text].length - [...b.text].length; // tie-break: shorter wins
  });
  return ranked[0];
}

function main(): void {
  for (const c of candidates) {
    const len = [...c.text].length;
    console.log(
      `[${len} chars, score ${total(c.scores)}/25] ${c.text} — ${c.note}`,
    );
  }
  const winner = pickBest(candidates);
  const len = [...winner.text].length;
  const bytes = Buffer.byteLength(winner.text, "utf8");
  console.log(
    `\nWinner (${len} chars, ${bytes} bytes, score ${total(winner.scores)}/25):`,
  );
  console.log(winner.text);
  if (len < 1 || len > 120) {
    throw new Error(`Winner is ${len} characters; the gate allows 1-120.`);
  }
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, "entry.txt");
  fs.writeFileSync(outPath, winner.text, "utf8");
  console.log(`Wrote ${outPath}`);
}

main();
