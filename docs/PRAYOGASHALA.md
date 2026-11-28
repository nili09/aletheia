# Prayogashala

The lab. Jyotish ideas tested the way a scientist would test them, with honest statistics
and nothing carried back into Vedhashala.

## How a trial works

1. **Write the hypothesis.** What you expect, and why.
2. **Lock it.** A timestamp is recorded and a seed drawn. Neither can be edited afterwards,
   and no result is on screen until this has happened.
3. **Run.** Results appear with their intervals.

The seed is the point of the lock as much as the timestamp: chart *i* of a run depends only
on the seed and on *i*, never on how the run was cut into batches, so any run can be
repeated exactly — on another device, months later — and give the same numbers.

Trials are saved on the device, in the same IndexedDB database as the charts.

## The Chance Atlas

Thirteen definitions, measured over charts drawn at random: moments uniform in time between
1900 and 2025, places drawn uniformly from the 549,021 Indian places in the bundled GeoNames
index, so the lagna distribution is the one India's latitudes actually give.

Each chart needs only the nine sidereal longitudes and the ascendant — no dashas, no
strength, no vargas — which is what makes a hundred thousand of them affordable.

### What is measured

| | |
|---|---|
| Maṅgala doṣa | three readings: from the lagna; from the lagna, the Moon or Venus; from the lagna with cancellations |
| Gajakesarī | Jupiter in a kendra from the Moon |
| Kemadruma | the 2nd and 12th from the Moon both empty of the five |
| Pañca Mahāpuruṣa | five, one per planet: Rucaka, Bhadra, Haṃsa, Mālavya, Śaśa |
| Budhāditya | the Sun and Mercury in one sign |
| Nīcabhaṅga Rāja yoga | a debilitation cancelled by a rescuer in a kendra |
| Kāla Sarpa | all seven between the nodes |

Every row carries four things: the prevalence, its 95% Wilson interval, the definition used
in full, and the geometry — why the number lands roughly where it does. The fourth matters
most. A prevalence without its geometry invites the reader to find it mysterious; with it,
Gajakesarī at one chart in three is plainly four signs out of twelve.

### Sources, or their absence

None of these is defined by a verse in the four texts Aletheia consults that has been
transcribed into `verses.json`. Several are in chapters of BPHS not yet transcribed;
Maṅgala doṣa and Kāla Sarpa are in none of the four at all. So every definition is marked
**unsourced**, states the reading it uses, and says where it is and is not found. Quoting a
translation we have not made from a Sanskrit original we hold is forbidden (CLAUDE.md), and
a plausible-looking citation would be worse than none.

This is also why the three Maṅgala readings are measured separately. The spread between them
— about 36%, 51% and 89% in a run of ten thousand — is the finding: the reading decides the
answer far more than the chart does.

### Statistics

Prevalences are binomial proportions, so the interval is **Wilson**, not the textbook normal
one, which misbehaves near 0 and 1 and can run past the ends. Each row also carries the
interval widened by the **Šidák** correction for the family of thirteen, because across that
many definitions the occasional surprising figure is expected from chance alone. The
uncorrected interval is the one to read for a single definition chosen in advance — which is
what the locked hypothesis is for.

### Speed

Measured, not estimated. On a desktop Chromium, about 3,000 charts a second: ten thousand in
three seconds, a hundred thousand in half a minute. In Node on the same machine, about 6,500
a second. A mid-range phone will be slower; the screen reports the rate for every run, so the
cost of a bigger one is always visible before you ask for it.

The ceiling offered is a million. At phone speeds that is minutes, not seconds, and the
progress bar and Stop button exist for exactly that.

## What the lab may not do

- No lab result appears in Vedhashala, in any form.
- Every result is labelled provisional, on screen, in those words.
- Nothing here is about a person. The charts are drawn at random and belong to nobody.

## Tests

`packages/engine/test/yogas.test.ts` checks each definition on charts built by hand, where
the answer can be read off the signs, and checks that a run's counts are the same however it
is batched. `packages/engine/test/stats.test.ts` checks the Wilson interval against
independently computed values, against the properties that made us choose it, and by
simulation — an interval claiming 95% coverage must cover about 95% of the time.
`apps/web/e2e/lab.spec.ts` runs a real trial on a phone profile and checks the measured
prevalences against what counting signs predicts.
