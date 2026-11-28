# Canon

Every rule decision Aletheia makes, with its source. If texts conflict or a rule is unclear, Nilesh decides and the answer is recorded here.
A row marked **source to verify** is a working default only; it is not canon until the source column cites text, chapter and verse (or a named standard).
A row marked **Awaiting Nilesh** is a reading the texts leave open or contest; its default is used meanwhile, and every result that depends on it lists the rule id in its `provisional` field (`packages/engine/src/jyotish/sources.ts`). **Unsourced** marks a convention for which no verse was found in the texts consulted.

Texts consulted, cited by the chapter and verse numbers of these e-texts. The Sanskrit is fetched verbatim by `packages/engine/scripts/fetch-verses.mjs` into `src/jyotish/verses.json`; the translations are our own, in `src/jyotish/sources.ts`.
BPHS — Bṛhat Pārāśara Horā Śāstra, 97-chapter recension, sanskritdocuments.org e-text (transliterated by Ahto Jarve; proofread by Ahto Jarve, Ginda Lass, Abhisyanta Tejaswi). BJ — Bṛhajjātaka, sanskritdocuments.org. PD — Phaladīpikā, sanskritdocuments.org. SS — Sūrya Siddhānta, GRETIL (Michio Yano), IAST. Not available as primary e-texts, so not consulted: Sārāvalī, the Jaimini Upadeśa Sūtras, Siddhānta Śiromaṇi.

| Topic | Choice | Source (text, chapter, verse or standard) | Alternatives | Date |
|---|---|---|---|---|
| Ayanamsa | Lahiri (Swiss Ephemeris `SE_SIDM_LAHIRI`): 23°15′00.658″ true at 1956-03-21 0h TT (IAE 1989 p. 556), carried into the IAU 2006 frame by a constant +0.13″ | **source to verify** | Raman, Krishnamurti (KP), Fagan/Bradley, True Chitrapaksha, Yukteshwar | 2026-10-02 |
| Lunar nodes | True nodes (osculating) | **source to verify** | Mean nodes | 2026-10-02 |
| Vimshottari dasha year | 365.25 days | **source to verify** | 360-day savana year, 365.2422-day tropical year, 365.2564-day sidereal year | 2026-10-02 |
| Sunrise definition | Upper limb of the Sun on the horizon, with standard atmospheric refraction (Sinclair formula at 1013.25 hPa scaled to altitude, 10 °C: 34.6′ at the horizon) | **source to verify** | Centre of the disc; no refraction; Hindu sunrise (centre, no refraction) | 2026-10-02 |
| Lunar month | Amanta (month ends at new moon) | **source to verify** | Purnimanta (month ends at full moon) | 2026-10-02 |
| House system | Whole-sign houses | **source to verify** | Sripati (Porphyry-type) bhava, equal houses from the ascendant degree, Placidus (KP) | 2026-10-02 |
| Chart style | North Indian (diamond, houses fixed) | **source to verify** | South Indian (signs fixed), East Indian | 2026-10-02 |
| Chara karakas | 8 karakas, Rahu included and its longitude counted in reverse (30° minus degrees in sign) | BPHS 32.1–2 (seven, “or eight ending with Rahu”; “some say seven, some eight”), 32.5 (Rahu’s degrees from 30); eight is the CLAUDE.md default | 7 karakas (Rahu excluded): see *Seven-kāraka roles* below | 2026-10-02 |
| Retrograde (vakra) and stations | A graha is retrograde when its sidereal longitude speed is negative (moving back against the stars); stations are where that speed is zero. Astronomical only: the true nodes can briefly move direct and are shown so | **source to verify** | Tropical speed (differs from sidereal by precession, a few hours near a station); nodes always treated as retrograde | 2026-10-02 |
| Nakṣatra junction stars (yogatārās) | Provisional table of common modern identifications in `packages/engine/src/stars.ts`; not to be shown in Vedhashala as fact. Disputed: Bharaṇī (41 vs 35 Ari), Ārdrā (α Ori vs γ Gem), Punarvasu (β vs α Gem), Āśleṣā (ε Hya vs α Cnc), Hasta (δ vs γ Crv), Viśākhā (α² Lib; ι Lib is not in the catalogue), Dhaniṣṭhā (β vs α Del), Uttara Bhādrapadā (γ Peg vs α And) | **source to verify**: Sūrya Siddhānta ch. 8 gives the coordinates; Nilesh to decide which identification to follow | Other identifications; derive each star from the Sūrya Siddhānta coordinates | 2026-10-02 |

## Jyotish rules (2026-10-03)

| Topic | Choice | Source (text, chapter, verse or standard) | Alternatives | Date |
|---|---|---|---|---|
| Tithi | Moon − Sun in 12° parts; 1–15 bright half, 16–30 dark half; times are the exact crossings | SS 2.66, 14.12 | — | 2026-10-03 |
| Nakṣatra and pada | Moon in 27 parts of 800′ (13°20′) from 0° sidereal; four padas of 3°20′ | SS 2.64; BJ 1.4 | — | 2026-10-03 |
| Yoga | Sun + Moon (sidereal) in 27 parts of 800′; the 27 names of the pañcāṅgas | SS 2.65 (computation); names: pañcāṅga convention | — | 2026-10-03 |
| Karaṇa | Half a tithi; seven movable karaṇas eight times from the second half of Śukla Pratipadā, four fixed ones on the last three halves and the first | SS 2.67–69 | — | 2026-10-03 |
| Fixed karaṇa order | **Decided by Nilesh.** Pañcāṅga order: Kṛṣṇa 14 (2nd half) Śakuni, Amāvāsyā Catuṣpada then Nāga, Śukla 1 (1st half) Kiṃstughna | P.V.R. Narasimha Rao, *Vedic Astrology: An Integrated Approach* §1.3 (Sanjay Rath’s school); Drik Panchang. SS 2.67 has Nāga before “Catuṣpada the third” | SS 2.67 order (switch `karanaOrder: surya-siddhanta`) | 2026-10-03 |
| Vāra | Sunrise to next sunrise at the place; weekday of the local civil date of sunrise | SS 1.51 (lords by weekday); BPHS 3.66 (day portions from sunrise) | SS counts days from midnight at Laṅkā | 2026-10-03 |
| Lunar month | **Awaiting Nilesh.** Amānta, new moon to new moon, named by the sidereal saṅkrānti within it (Meṣa → Caitra); none → adhika (next month’s name); two → kṣaya (both names). Pūrṇimānta: the dark half takes the next month’s name, except in an adhika month | Bhāskara II, Siddhānta Śiromaṇi (the saṅkrānti rule) — verse not yet transcribed from a primary source | SS 14.15–16: months named by the nakṣatra at full moon | 2026-10-03 |
| Saṃvatsara | **Awaiting Nilesh.** Luni-solar 60-year cycle of south India: (Śaka year + 11) mod 60 from Prabhava, changing at Caitra (2026–27 = Parābhava) | Convention | SS 14.2, 1.55: the cycle is Jupiter’s (bārhaspatya), from Vijaya — not implemented | 2026-10-03 |
| Ṛtu | **Awaiting Nilesh.** Two sidereal signs each from Makara: Śiśira, Vasanta, Grīṣma, Varṣā, Śarad, Hemanta | SS 14.10 | Tropical signs; seasons by lunar months (Drik’s “Vedic ṛtu”) | 2026-10-03 |
| Ayana | **Awaiting Nilesh.** Uttarāyaṇa from the sidereal Makara saṅkrānti | SS 14.9 | The true (tropical) solstices | 2026-10-03 |
| Gulika kāla, Yamagaṇḍa | Day (sunrise–sunset) and night each in eight parts, lords from the weekday lord (night: from the fifth), eighth lordless; Gulika = Saturn’s part, Yamaghaṇṭaka = Jupiter’s | BPHS 3.66–69 | — | 2026-10-03 |
| Rāhu kāla | **Unsourced.** An eighth of the day by weekday: Sun 8th, Mon 2nd, Tue 7th, Wed 5th, Thu 6th, Fri 4th, Sat 3rd | Modern pañcāṅga convention; no verse found in BPHS, BJ, PD, SS | — | 2026-10-03 |
| Horā lords | Saturn, Jupiter, Mars, Sun, Venus, Mercury, Moon, round and round; the first horā is the weekday lord’s | SS 12.78–79 | — | 2026-10-03 |
| Horā length | **Awaiting Nilesh.** 24 equal parts of sunrise to sunrise | SS 12.79 (24 to a day). P.V.R. Narasimha Rao (*Integrated Approach* §1.3.11): sunrise to sunrise “divided into 24 equal parts” | 12 of the day and 12 of the night (switch `hora`) | 2026-10-03 |
| Muhūrtas, abhijit | **Unsourced.** Fifteen equal parts of day and of night; abhijit = the 8th by day. Names not shown | Muhūrta works and Vedic literature, not consulted | — | 2026-10-03 |
| Sixteen vargas | D1 sign; D2 Sun/Moon horā; D3 1st, 5th, 9th; D4 kendras; D7 odd from itself, even from 7th; D9 movable/fixed/dual from itself/9th/5th; D10 odd from itself, even from 9th; D12 from itself; D16 and D45 from Meṣa/Siṃha/Dhanus; D20 from Meṣa/Dhanus/Siṃha; D24 odd Siṃha, even Karka; D27 from Meṣa, Karka, Tulā, Makara by element; D30 Mars 5° Saturn 5° Jupiter 8° Mercury 7° Venus 5° (even reversed); D40 odd Meṣa, even Tulā; D60 2 × degrees mod 12 from the sign | BPHS 6.5–33; BJ 1.6–7, 1.11 | — | 2026-10-03 |
| D2 and D3 schemes | **Awaiting Nilesh.** Parāśara’s Sun/Moon horā and 1st/5th/9th drekkāṇa | BPHS 6.5–8 | Parivṛtti horā and drekkāṇa (cyclic from Meṣa), also stated in BPHS 6.6–7; BJ 1.12 records lord/11th-lord horās and 1st/12th/11th drekkāṇas (switches `vargas.hora`, `vargas.drekkana`) | 2026-10-03 |
| D30 signs | **Awaiting Nilesh.** Odd sign → the lord’s odd sign (Meṣa, Kumbha, Dhanus, Mithuna, Tulā); even sign → its even sign (Vṛṣabha, Kanyā, Mīna, Makara, Vṛścika) | BPHS 6.27 and BJ 1.7 name only the lords | — | 2026-10-03 |
| Exaltation, debilitation, mūlatrikoṇa, own sign | Sun Meṣa 10°, Moon Vṛṣabha 3°, Mars Makara 28°, Mercury Kanyā 15°, Jupiter Karka 5°, Venus Mīna 27°, Saturn Tulā 20°; whole sign exalted, deepest at the degree; debilitation opposite. MT: Sun Siṃha 0–20°, Moon Vṛṣabha 3–30°, Mars Meṣa 0–12°, Mercury Kanyā 15–20°, Jupiter Dhanus 0–10°, Venus Tulā 0–15°, Saturn Kumbha 0–20° | BPHS 3.49–54; BJ 1.13–14 agree | — | 2026-10-03 |
| Rahu and Ketu dignities | Exalted Vṛṣabha / Vṛścika, MT Mithuna / Dhanus, own Kumbha / Vṛścika, whole signs; no friendships | BPHS 47.35–36 | Own Kanyā / Mīna (“some”, 47.36) | 2026-10-03 |
| Friendship | Natural: computed from the rule (lords of 2, 4, 5, 8, 9, 12 from MT and of exaltation are friends, of the rest enemies, both neutral) — reproduces BJ 2.16–17 exactly. Temporal: 2, 3, 4, 10, 11, 12 apart. Compound per 3.57–58 | BPHS 3.55–58; BJ 2.15–18 | — | 2026-10-03 |
| Cruel and gentle | **Decided by Nilesh.** Sun, Mars, Saturn, Rahu, Ketu cruel; the Moon cruel through the dark half (Moon − Sun ≥ 180°); Mercury cruel when the grahas sharing its sign include more cruel than gentle ones (a tie: see next row) | BPHS 3.11 (no threshold given); thresholds from P.V.R. Narasimha Rao, *Integrated Approach* §3.2.2 (Rath’s school): “Waning Moon of Krishna paksha is a natural malefic”; Mercury malefic “when he is joined by more natural malefics” | Moon cruel only while less than half lit (`waningMoon: under-half-lit`); Mercury cruel beside any cruel graha (`mercuryCruel: any`) | 2026-10-03 |
| Mercury between equal company | **Awaiting Nilesh.** As many cruel as gentle grahas with Mercury: gentle (the majority rule’s cruel condition is not met). Listed in `provisional` only in charts where it happens | Not covered by the source above | Cruel | 2026-10-03 |
| Combustion | **Decided by Nilesh.** Arcs Moon 12°, Mars 17°, Mercury 14° (12° retrograde), Jupiter 11°, Venus 10° (8° retrograde), Saturn 15°, measured as the difference in ecliptic longitude | SS 9.6–9, 10.1 (accepted as the source: BPHS, BJ, PD give no arcs); measured in longitude as Visti Larsen, *Astangata* §1.3–1.4 (Rath’s school), applies them | Kālāṃśa, the SS’s own measure (SS 9.5): sidereal-time degrees between risings or settings at the observer’s latitude (switch `combustion: kalamsha`). Example: Delhi 1990-05-17 10:00 IST, Mercury 18.1° from the Sun in longitude (not combust) but 12.6° in kālāṃśa (combust) | 2026-10-03 |
| Graha yuddha | **Awaiting Nilesh.** Only Mars, Mercury, Jupiter, Venus, Saturn; at war when < 1° apart on the sky; victor = greater ecliptic latitude (north) | SS 7.1, 7.12, 7.19–21; BJ 2.20; PD 4.2 | Longitude difference < 1°; SS 7.21 lets a brighter southern graha win and 7.23 says Venus mostly wins — reported, not applied (no magnitudes in the engine) | 2026-10-03 |
| Precise aspect | Piecewise in the arc from aspecting to aspected, with the special rules for Saturn, Mars, Jupiter | BPHS 26.6–12 | — | 2026-10-03 |
| Ṣaḍbala | Six components in virūpas: sthāna (uccha, saptavargaja 45/30/20/15/10/4/2, ojayugma, kendrādi 60/30/15, drekkāṇa), dik, kāla (natonnata, pakṣa, tribhāga, abda 15, māsa 30, vāra 45, horā 60, ayana, yuddha), ceṣṭā, naisargika 60/7 × 7…1, dṛk; minimums 390, 360, 300, 420, 390, 330, 300. The Moon’s pakṣa bala and the Sun’s ayana bala are not doubled (this text does not say so) | BPHS 27.1–25, 27.32–33; genders BPHS 3.19 | Books that double them | 2026-10-03 |
| Saptavargaja: mūlatrikoṇa | **Awaiting Nilesh.** MT (45) only in D1; in other vargas the MT sign counts as own (30) | BPHS 27.2–4 lists MT for all seven vargas | MT in every varga | 2026-10-03 |
| Dik bala points | **Awaiting Nilesh.** 1st = ascendant, 4th = MC + 180°, 7th = ascendant + 180°, 10th = MC (sidereal) | BPHS 27.7–8 | Middles of whole-sign houses | 2026-10-03 |
| Natonnata | **Awaiting Nilesh.** Distance from midnight by the Sun’s hour angle (apparent solar time), 6° = 1 ghaṭī; Moon/Mars/Saturn 2 × (30 − ghaṭīs from midnight), Sun/Jupiter/Venus 60 − that, Mercury 60 | BPHS 27.8–9 (terse in this e-text) | Midnight as the middle of the night; mean time | 2026-10-03 |
| Abda and māsa lords | **Decided by Nilesh.** Year lord = weekday lord of the vāra (at the birthplace) in which the Sun last entered sidereal Meṣa; month lord = weekday lord of the vāra of its latest saṅkrānti | Shri Jyoti Star 9 (Jaimini edition, built on Sanjay Rath’s teaching): “Samkranti lords (Mesha and the last one)”. BPHS 27.13 does not say how | SS 1.51–52 day-count from creation (714 402 296 627 days at the Kali epoch, Friday) (switch `yearMonthLords: surya-siddhanta`) | 2026-10-03 |
| Ayana bala | **Awaiting Nilesh.** (90 ± khaṇḍa sum) ÷ 3, khaṇḍas 45, 33, 12 over the bhuja of the tropical longitude, linear between; + north for Sun, Mars, Jupiter, Venus, + south for Moon, Saturn, Mercury always + | BPHS 27.15–17 (the 90 is implied) | Exact 90 sin λ; true declination (24° ± δ)/48 × 60; PD 4.2 puts Mercury with the southern group | 2026-10-03 |
| Ceṣṭā bala | **Awaiting Nilesh.** Sun = its ayana bala, Moon = its pakṣa bala; Mars–Saturn by the ceṣṭā kendra: śīghrocca − (mean + true)/2, ÷ 3; mean longitudes from Meeus, Astronomical Algorithms, Table 31.A | BPHS 27.18, 27.24–25 | The eight-motion table of 27.21–23 (no speed thresholds given); Sūrya Siddhānta mean motions | 2026-10-03 |
| Dṛk bala | **Awaiting Nilesh.** + ¼ of gentle grahas’ aspects, − ¼ of cruel grahas’, Mercury’s and Jupiter’s in full | BPHS 27.19 | Mercury and Jupiter at ¼ like the others, or added in addition | 2026-10-03 |
| Yuddha bala | **Awaiting Nilesh.** The difference of the two totals (all other components) moves from vanquished to victor | BPHS 27.20 | — | 2026-10-03 |
| Aṣṭakavarga tables | **Awaiting Nilesh.** BPHS 66 as transcribed. It differs from BJ 9 in four marks (equal totals): Moon’s table — the Moon gives the 9th, Mars not the 9th, Jupiter the 2nd not the 12th; Venus’s table — Mars the 4th not the 5th. BPHS lists each table twice (karaṇa and sthāna) and both agree; its Venus 4th-house karaṇa count (66.35–36) contradicts its own list (66.37) | BPHS 66.16–60; BJ 9.1–7. P.V.R. Narasimha Rao (*Integrated Approach* ch. 12, Rath’s school) lists the same disagreements and follows Parāśara, because BPHS states each table three ways | BJ tables (the standard modern ones; switch `ashtakavarga`) | 2026-10-03 |
| Trikoṇa śodhana | Subtract the least of each triangle from all three | BPHS 67.1–5 | — | 2026-10-03 |
| Ekādhipatya śodhana | **Awaiting Nilesh** (occupants only). Pairs of one lord except Karka/Siṃha; cases of 68.2–5; “occupied” = holds one of the seven grahas | BPHS 68.1–6 | Rahu and Ketu counting as occupants | 2026-10-03 |
| Seven-kāraka roles | **Decided by Nilesh.** Ātma, amātya, bhrātṛ, mātṛ, putra, jñāti, dāra: the pitṛkāraka dropped (father from the Sun). Eight remains the default count | K.N. Rao’s school (seven kārakas, Rahu excluded, no pitṛkāraka), as reported by secondary sources | BPHS 32.16: mātṛ = putra, pitṛ kept (switch `sevenKarakas: matri-putra`). Ties to the arcsecond (32.16–17) are reported, not resolved | 2026-10-03 |
| Ārūḍha padas | As far beyond the lord as the lord is from the house; landing on the house → its 10th; on its 7th → its 4th (from the house, as the worked example of 29.5 requires) | BPHS 29.2–5 | — | 2026-10-03 |
| Signs with two lords | **Awaiting Nilesh.** Vṛścika: Mars, Ketu; Kumbha: Saturn, Rahu. Tests in order: both in the sign → 12 years; one in the sign → the other; one exalted → it; more grahas with it; dual > fixed > movable sign; more years (for padas: farther); tie → Mars / Saturn. Used for cara daśā and for padas | BPHS 46.157–164; 29.7 (“up to the stronger”) | The place of the exaltation test (46.164) in the order is not stated | 2026-10-03 |
| Upapada | **Awaiting Nilesh.** The pada of the 12th | BPHS 30.2–3 (“of the one that attends on the first house”). Sanjay Rath (and, reportedly, K.N. Rao and S.C. Mishra) read Jaimini’s “upapadaṃ padaṃ pitranucarāt” as the pada of the 12th | The 2nd (a literal reading of anucara) | 2026-10-03 |
| Kārakāṃśa | Navāṃśa sign of the ātmakāraka | BPHS 33.1 | — | 2026-10-03 |
| Argalā | **Awaiting Nilesh** (two cases). 2nd, 4th, 11th, 5th hold; 12th, 10th, 3rd, 9th obstruct; Rahu and Ketu counted backwards; fewer obstructors → argalā prevails; more → obstructed; equal → left undecided; cruel grahas in the 3rd reported for viparīta argalā, not judged | BPHS 31.3–8 | A strength test for equal counts; a count for “in excess” | 2026-10-03 |
| Viṃśottarī | From Kṛttikā thrice: Sun 6, Moon 10, Mars 7, Rahu 18, Jupiter 16, Saturn 19, Mercury 17, Ketu 7, Venus 20; balance = years × fraction of the nakṣatra’s **arc** remaining; sub-periods from the period’s own lord in proportion, to five levels; instants in TT | BPHS 46.12–16, 51.1–2; SS 2.64 (bhabhoga = 800′ of arc) | Fraction of the nakṣatra’s duration in time | 2026-10-03 |
| Yoginī | Maṅgalā (Moon) 1, Piṅgalā (Sun) 2, Dhanyā (Jupiter) 3, Bhrāmarī (Mars) 4, Bhadrikā (Mercury) 5, Ulkā (Saturn) 6, Siddhā (Venus) 7, Saṅkaṭā (Rahu) 8; first = (nakṣatra number + 3) mod 8; sub-periods as Viṃśottarī | BPHS 46.195–200, 51.1–2 | — | 2026-10-03 |
| Cara daśā | **Awaiting Nilesh** (parts). Twelve signs from the lagna, forward if the 9th is in an odd pada (Meṣa–Mithuna, Tulā–Dhanus), else backward; years = signs from the sign to its lord (forward in odd padas, backward in even), 12 if in the sign, +1 if the lord is exalted, −1 if debilitated; from birth, no balance. Sub-periods and the second cycle not computed | BPHS 46.155–167 | 46.165 read as “any exalted graha in the sign”; antardaśās of 51.5 vs 51.6–11 | 2026-10-03 |

## Decided by Nilesh, 2026-10-03

After reading what K.N. Rao and Sanjay Rath’s school teach (sources in the rows above):

1. Fixed karaṇa order: the pañcāṅgas’ (Catuṣpada before Nāga).
2. Combustion: the Sūrya Siddhānta arcs, accepted as a source, measured in ecliptic longitude.
3. The waning Moon is cruel through the whole dark half; Mercury is cruel when joined by more cruel than gentle grahas.
4. Seven kārakas (when chosen): drop the pitṛkāraka.
5. Ṣaḍbala lords of the year and month: by the Meṣa and the latest saṅkrānti.

Each previous default remains available as a switch.

## Open decisions for Nilesh

Each is used with its default meanwhile and listed in `provisional` on every result that depends on it.

1. Lunar month naming and adhika/kṣaya: accept Bhāskara’s saṅkrānti rule (needs a primary text of Siddhānta Śiromaṇi to quote), or SS 14.15–16’s full-moon nakṣatra?
2. Saṃvatsara: luni-solar (south) or Jupiter’s cycle (SS 14.2, 1.55; north)? Nothing found from K.N. Rao or Sanjay Rath.
3. Ṛtu and ayana: sidereal saṅkrāntis (literal SS) or the true solstices?
4. Rāhu kāla and muhūrtas: accept as unsourced conventions, or name a text to fetch and cite? (Sanjay Rath reckons muhūrtas by prahara — sunrise to noon is 7½ — and, as quoted on his Achyuta Gurukul list, the yāmas of Rāhu kāla from 6 a.m.)
5. Horā: equal (default; also P.V.R. Narasimha Rao’s) or unequal — confirm?
6. D2/D3: Parāśara’s or parivṛtti as default? D30: confirm the sign mapping.
7. Mercury between equal company: gentle (default) or cruel?
8. Graha yuddha: sky distance or longitude; how to treat SS 7.21’s brightness clause and 7.23’s Venus clause?
9. Ṣaḍbala: MT in vargas; dik points; midnight; the implied 90 and the khaṇḍa interpolation in ayana bala; mean longitudes for ceṣṭā; dṛk bala reading (Shri Jyoti Star offers “an additional option … as taught by Sanjay Rath”, not described).
10. Aṣṭakavarga: confirm BPHS (default; also P.V.R. Narasimha Rao’s) over BJ? Do Rahu and Ketu occupy signs for ekādhipatya?
11. Two-lord tests: where exaltation sits in the order; same tests for padas?
12. Upapada: confirm the 12th (default; Sanjay Rath, reportedly K.N. Rao)?
13. Argalā: a strength test for equal counts; how many cruel grahas in the 3rd make viparīta argalā?
14. Cara daśā: which antardaśā order (51.5 or 51.6–11), whether to compute a second cycle, and the reading of 46.165. (K.N. Rao, *Predicting through Jaimini’s Chara Dasha*, reportedly adds no year for exaltation, caps periods at 12 years, and runs sub-periods in the main sequence.)
15. Drik Panchang’s Lahiri differs from ours by about 15–20″ (yoga ends up to 135 s apart): keep SE_SIDM_LAHIRI (matches IAE 1989 to 0.008″; K.N. Rao and Sanjay Rath both use Lahiri)? Rath’s Spica-at-180° variant (True Citra) fits Drik worse (yoga up to 359 s). The yoga test stays failing until decided.
16. The BPHS e-text (97-chapter recension): is this the edition to cite? It has typing errors (e.g. 27.13 “वष” for “वर्ष”, 32.4 first line corrupt, 66.52 “शक्र”). K.N. Rao reportedly rates no translation as accurate, G.C. Sharma’s and Sitaram Jha’s as passable, Ganesh Datta Pathak’s Hindi as better.

## Birth time and place (2026-10-03)

Civil time, not jyotish: the sources are historical records, cited by page. Where they disagree, every reading is offered and the person entering the birth chooses; the first offered is the commonest clock of the place and time by these sources, never pre-selected when there is a choice. Code: `packages/birth/src/india.ts`, `civil.ts`, `zones.ts`; details in docs/BIRTH.md.

| Topic | Choice | Source | Alternatives | Date |
|---|---|---|---|---|
| Places | GeoNames: every populated place in India (549 021: cities, towns, villages; not abandoned, historical or destroyed), towns of 5 000+ elsewhere; coordinates and elevation exactly as GeoNames gives them | GeoNames dump (geonames.org, CC BY 4.0), retrieved 2026-10-03 | OpenStreetMap Nominatim (online, on request, after consent); coordinates typed by hand | 2026-10-03 |
| Time zones | IANA tzdb 2026e, compiled by zic (Python `tzdata` 2026.5); offsets to the second 1800–2099, daylight saving and war time included. A reading the clocks showed twice (fall back) or never (spring forward) has two instants: the person chooses | IANA tzdb | — | 2026-10-03 |
| Zone of typed coordinates | timezone-boundary-builder polygons (`@photostructure/tz-lookup` 11.7.0); state and district from the nearest indexed place | — | — | 2026-10-03 |
| India | The tzdb's Asia/Kolkata is replaced by India's own clock history (rows below). The tzdb itself says it follows railway time and calls its only source for 1941–45 (Shanks) dubious; it has no Bombay or Calcutta time | tzdb file `asia`, India notes | The tzdb's Asia/Kolkata (shown in every trace for comparison) | 2026-10-03 |
| Local mean time | Longitude × 4 min of time per degree, not rounded. The only clock before 1870; first choice until 1906 | Definition; tzdb notes (Prasad, *Tracks of Change*, CUP 2016, p. 145: “Calcutta, Bombay, and Karachi … continue with their local time for civil purposes”) | — | 2026-10-03 |
| Madras time | UTC+5:21:10, railways and telegraphs 1870 to 1 January 1906 | tzdb (from *The Indian Year Book* 1936–37, pp. 27–28; Prasad p. 145) | 5:20:57.3 (US Navy report 1876); 5:21:14 (80°18′30″ E, The Hindu 2014) | 2026-10-03 |
| Indian Standard Time | UTC+5:30 from 1 January 1906 (railways and telegraphs; general use left to each municipality) | *The Indian Year Book* vol. XXXIII (1947), “Standard Time”, pp. 24–25 | — | 2026-10-03 |
| Calcutta Time | UTC+5:53:20, offered in West Bengal from 1884; first choice there until 1 October 1941 and from 15 October 1945 until 1 September 1947 | Year Book 1942–43 (vol. XXIX): “Calcutta retains its former Calcutta time”, “twenty-four minutes in advance of Standard Time”; 5:53:20 from Shanks via the tzdb | +5:54 (Year Book 1936–37, via the tzdb) | 2026-10-03 |
| Bengal war time | UTC+6:30 from 1 October 1941: “The Bengal Government decided from October 1, 1941, to move forward their clocks by 36 minutes; Bengal time therefore became an hour ahead of Indian Standard Time” | Year Book 1947, p. 25 (read from the page scan; the OCR gives “30” and “80”) | IST (railways) | 2026-10-03 |
| War time | UTC+6:30, all India, 1 September 1942 to 2 a.m. 15 October 1945; IST (5:30) also offered, for times written in standard time | Year Book 1947, p. 25 (it prints “1915” for 1945) | — | 2026-10-03 |
| India outside Bengal, 1 Oct 1941 – 15 May 1942 | IST first; UTC+6:30 offered as the tzdb's reading | Year Book 1947 names only Bengal; the tzdb (Shanks) has all India at +6:30 | — | 2026-10-03 |
| End of Calcutta Time | 1 September 1947 (midnight 31 Aug/1 Sep, Calcutta and West Bengal on IST); still offered, second, until the end of 1948 | Debashish Das, “Introduction of the Indian Standard Time: a historical survey”, as reported in ThePrint (“The IST story”) | 1948 (Wikipedia, unsourced) | 2026-10-03 |
| Bombay Time | UTC+4:51 (39 minutes behind IST), offered in Mumbai from 1884; second choice after IST from 1906 (“retained only in the clocks maintained by the Municipality and in the establishments of some orthodox Hindus. Elsewhere Standard Time is universal”) | Year Book 1947, p. 25 | 4:50:30 (The Times of India 1950: clocks “advanced by 39 and a half minutes”); 4:51:10 (38 min 50 s); Mumbai's own mean time 4:51:31.8 | 2026-10-03 |
| End of Bombay Time | The municipal clocks moved to IST on the evening of Tuesday 14 March 1950; still offered, second, until the end of 1955 | Das, citing The Times of India (via ThePrint) | 1955 (Wikipedia, unsourced) | 2026-10-03 |
| Period boundaries | Compared with the written reading; within a day of a boundary the clocks of both sides are offered | — | — | 2026-10-03 |
| Birth-time sensitivity | How far the time can move before the lagna, the navāṃśa lagna (every 3°20′ of ascendant), the D60 lagna (every 30′) or the Moon's nakṣatra changes; each an exact crossing from the event finder | BPHS 6.12, 6.33; SS 2.64 | — | 2026-10-03 |

## Open decisions for Nilesh: birth inputs

Each is used with the default shown meanwhile.

17. Where are Bombay Time and Calcutta Time offered? Default: Bombay Time in the Mumbai and Mumbai Suburban districts, or within 25 km of Mumbai where GeoNames records no district (it records none for Mumbai itself); Calcutta and Bengal time anywhere in West Bengal. Did Pune or the rest of the Bombay Presidency keep Bombay Time?
18. Did Bombay's municipal clocks go forward an hour in the war (Bombay Time + 1 h = UTC+5:51)? No source found; not offered.
19. After 15 October 1945, did Bengal return to Calcutta Time (assumed: Das reports a July 1947 request to end “Bengal time”) or to IST?
20. Between 15 May and 1 September 1942, Bengal: the Year Book implies Bengal time (+6:30) continued; the tzdb has IST. Both offered, Bengal time first.
21. Before 1906, local mean time is offered first and Madras railway time second. Right order for home births?
22. Karachi, Lahore, Dhaka, Rangoon and Colombo before 1947: their own tzdb zones are used; India's clock history is not applied (Prasad: Karachi kept its local time).

## The Chance Atlas definitions (2026-11-28)

The thirteen conditions Prayogashala measures (`packages/engine/src/jyotish/yogas.ts`).
These are **not** canon rows and none of the open decisions above is touched by them.

None of these is defined by a verse in the four texts Aletheia consults that has been
transcribed into `verses.json`. Gajakesarī, Kemadruma, the Pañca Mahāpuruṣa yogas,
Budhāditya and Nīcabhaṅga are given in BPHS's yoga chapters and in Bṛhajjātaka 11, neither
yet transcribed. Maṅgala doṣa and Kāla Sarpa are in none of the four at all — they belong to
later marriage and muhūrta literature and to modern formulation respectively.

So every definition is marked **unsourced** in the code and on screen, and each states in
full the reading it uses. A prevalence is only ever a prevalence under its definition.

| Condition | Reading used | Why it is read this way |
|---|---|---|
| Maṅgala doṣa, from the lagna | Mars in the 1st, 2nd, 4th, 7th, 8th or 12th from the lagna | The commonest single-reference reading |
| Maṅgala doṣa, three references | The same houses from the lagna, the Moon **or** Venus | The stricter reading in common use |
| Maṅgala doṣa, cancellations applied | As from the lagna, unless Mars is in its own sign, mūlatrikoṇa or exaltation, or shares a sign with Jupiter | Handbooks differ widely on the cancellations; these are stated in full rather than implied |
| Gajakesarī | Jupiter in a kendra from the Moon | — |
| Kemadruma | No graha other than the Sun, Rahu and Ketu in the 2nd or 12th from the Moon | Whether the Sun counts is itself disputed; it is excluded here |
| Pañca Mahāpuruṣa (×5) | The planet in its own or exaltation sign, and in a kendra from the lagna | Measured as five separate definitions, one per planet |
| Budhāditya | The Sun and Mercury in one sign | — |
| Nīcabhaṅga Rāja yoga | A planet debilitated, and the lord of its sign or the lord of its exaltation sign in a kendra from the lagna or the Moon | Two of the many cancellation conditions; the rest are not applied |
| Kāla Sarpa | All seven planets inside the half of the zodiac from Rahu to Ketu | — |

Three readings of Maṅgala doṣa are measured separately on purpose. The spread between them
is the finding: the reading decides the answer far more than the chart does.
