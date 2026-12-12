[![make.fun](https://make.fun/badge/u-ishowspeed-the-funniest-one-line-excuse-your-wi-fi-b3f110ef.svg)](https://make.fun/bounty/u-ishowspeed-the-funniest-one-line-excuse-your-wi-fi-b3f110ef?utm_source=github&utm_medium=readme&utm_campaign=u-ishowspeed-the-funniest-one-line-excuse-your-wi-fi-b3f110ef)
[![rank](https://make.fun/badge/u-ishowspeed-the-funniest-one-line-excuse-your-wi-fi-b3f110ef/qw123gyj-dev/u-ishowspeed-the-funniest-one-line-excuse-your-wi-fi-b3f110ef/rank.svg)](https://make.fun/bounty/u-ishowspeed-the-funniest-one-line-excuse-your-wi-fi-b3f110ef/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-ishowspeed-the-funniest-one-line-excuse-your-wi-fi-b3f110ef)
[![reward](https://make.fun/badge/u-ishowspeed-the-funniest-one-line-excuse-your-wi-fi-b3f110ef/qw123gyj-dev/u-ishowspeed-the-funniest-one-line-excuse-your-wi-fi-b3f110ef/reward.svg)](https://make.fun/bounty/u-ishowspeed-the-funniest-one-line-excuse-your-wi-fi-b3f110ef?utm_source=github&utm_medium=readme&utm_campaign=u-ishowspeed-the-funniest-one-line-excuse-your-wi-fi-b3f110ef)

# The Funniest One-Line Excuse Your Wi-Fi Gave for Dropping

A small deterministic Node 22 program (standard library only, no
dependencies) that writes one funny line in English: the Wi-Fi
router's own excuse for dropping the connection, in the router's
voice, to `entry.txt`.

## Approach

`main.ts` carries a hand-written field of ten candidate excuses, each
blaming a different router situation — the neighbour's microwave,
a pile-up of devices, exile in a cupboard, a jealous antenna on
channel 6, a baby monitor squatting on the channel, and more. Every
candidate is scored by hand from 0 to 5 on the judge's five criteria,
in the judge's order:

1. One funny English line, the router's excuse in its own voice.
2. Funniest on first read, with a sharp twist.
3. Concrete router-specific detail (blinking lights, weak signal,
   the neighbour's microwave, too many devices).
4. Quotable aloud as one spoken line.
5. Original rather than a stock joke.

Before scoring is trusted, every candidate must pass two content
checks that encode criteria 1 and 3 in code: it must speak in the
router's first person (I / me / my), and it must name at least one
concrete router-specific detail (a blinking or coloured light, a
channel, signal, bandwidth, an interfering appliance, …) — generic
words like "internet" or "connection" do not count on their own, so a
voiceless or detail-free line is rejected however good its scores.

Candidates are compared lexicographically in that order — an edge on
an earlier criterion beats any edge on a later one — with shorter
text breaking a full tie. The program prints the top three of the
ranking with their score vectors and the router details found in
each, so the pick can be audited at a glance. The winner is written
with no trailing newline, then read back and verified byte-for-byte
against the gate: valid UTF-8, 1–200 characters, not only
whitespace, exactly one line. Any failure exits with status 1.

## Run

```sh
MAKEFUN_OUTPUT_DIR=/tmp/wifi-out node main.ts
cat /tmp/wifi-out/entry.txt
```

Without `MAKEFUN_OUTPUT_DIR`, the program writes to
`/output/entry.txt`, as the competition harness expects.

## Winning line

> I didn't drop you, I blinked orange and played dead — your neighbour's microwave was screaming on my channel and I refuse to shout over a burrito.

146 characters. It wins because it stacks two concrete router
details (the orange blink, the microwave screaming on its channel)
before the twist: the drop was not a failure but a dignity stand,
and the last word — a burrito — reframes the whole outage as the
router refusing to shout over somebody's lunch. It is one breath,
one voice, and quotable exactly as written.
