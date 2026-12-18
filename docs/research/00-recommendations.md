# CarePilot: research summary and recommendations

Input for the team brainstorm, 18 Dec 2026. Nothing here is decided. Six research files sit next to this one; each claim there links to its source.

| File | Question |
|---|---|
| [01](01-daily-routines-and-handover.md) | How a day and a shift change (Dienstübergabe) actually run |
| [02](02-resident-profile-and-documentation.md) | What a resident profile contains, 25-field schema |
| [03](03-medication-and-exercise-personalisation.md) | Evidence for personalised medication and exercise |
| [04](04-regulation-and-safety.md) | MDR, AI Act, GDPR, Austrian nursing law |
| [05](05-market-and-agent-patterns.md) | Who already sells what, ranked agent use cases |
| [06](06-voice-alerting-and-mazed.md) | Is an AI call a good way to notify staff; what Mazed can do |

## Short version

1. **Build the profile and the shift briefing. Drop medication and workout suggestions.** They are the weakest part of the idea on evidence, on law and on demo time (details below).
2. **A plain "AI handover summary" is not new.** voize, Vivendi and MEDIFOX DAN already ship one. What they do not show: a briefing that lists what changed against the resident's own normal, which doctor's orders are new or stopped, what is still open, and what was *not* documented, with a source on every line.
3. **Keep the Mazed call, but narrow it.** A call is defensible for a few severe events that nobody acknowledged (fall, missing resident). As a general "something happened" channel the evidence is against it.
4. **These two fit together.** The fall escalation from the handbook stays as the live moment of the demo. The profile gives the call and the dashboard their context, and the incident then appears in the next shift briefing with who took over and what is still due.
5. **Two things to ask on site before committing:** can Mazed start a call from our code and report the outcome back, and would a real nurse call the events we picked worth a phone call.

## Your assumptions, tested

| Assumption | Verdict | Why | What to do instead |
|---|---|---|---|
| Agents suggest the best medication per resident | **Drop** | Only a physician orders medication; a registered nurse (DGKP) may not change a prescription ([GuKG §15b](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10011026)). Decision-support alerts in long-term care did not reduce adverse drug events (rate ratio 1.06, [Gurwitz 2008](https://pubmed.ncbi.nlm.nih.gov/19093922)). EU guidance classes patient-specific dose or interaction suggestions as medical-device software ([MDCG 2019-11](https://health.ec.europa.eu/system/files/2025-06/mdcg_2019_11_en.pdf)). The handbook already rules out medication decisions. | Show the existing orders clearly: what is new, stopped, due, not signed off; as-needed doses given against the ordered maximum; a drafted question to the doctor that a nurse sends. |
| Agents suggest personalised workouts | **Drop as generation, keep as tracking** | The physiotherapist sets the programme ([MTDG §19](https://www.ris.bka.gv.at/eli/bgbl/i/2024/100/P19/NOR40264076)). Exercise lowers falls only while it continues (rate ratio 0.68 during, 1.02 after, [Dyer 2025](https://pubmed.ncbi.nlm.nih.gov/40832852)). | Show the physio plan as written, sessions done and missed, re-test dates. Adherence is where the evidence says value is. |
| Track daily behaviour per resident | **Keep, as deviations only** | German documentation practice records only deviations from the plan ([EinSTEP](https://www.ein-step.de/strukturen)). NICE asks staff to watch daily for changes in confusion, mobility, appetite, sleep ([CG103](https://www.nice.org.uk/guidance/cg103/chapter/Recommendations)). | "Drank less than her usual for two days", with the entries behind it. No diagnosis words, no risk score, no sensors in the demo. |
| Staff know faster what is going on at shift change | **Keep, this is the core** | Handovers are 5–30 min, spoken, rarely structured ([Orellana 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6924715)). Agency staff and assistants are the ones left uninformed ([Moriarty 2017](https://doi.org/10.1017/S0144686X17001301)). | Briefing per unit and per resident, readable in about 30 s per resident, different by role. |
| Mazed calls staff and says who, what, where | **Narrow** | For: two-way voice closed the loop in 100 % of alarms vs 19 % with pagers ([Bonzheim 2011](https://pmc.ncbi.nlm.nih.gov/articles/PMC3136730/)). Against: each interruption during a medication round raised clinical errors by 12.7 % ([Westbrook 2010](https://pubmed.ncbi.nlm.nih.gov/20421552/)); the nurse call system (Rufanlage) is the required primary channel and a phone call can only be an add-on ([OVE 2017](https://www.ove.at/fileadmin/userdaten/docs/fachinformationen/Fachinfo_Rufanlagen_2017_04.pdf)). | Call only for severe events not acknowledged in time, then escalate. Everything else goes to the dashboard and the briefing. |
| Documentation eats a third of nurses' time | **Do not say this** | Observed in German long-term care: 54 min per morning shift, about 11 %. The "one third" figure is from hospitals ([Schwabe 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC13061367)). | Use the observed number. |

## What the research says

**The day and the handover** ([01](01-daily-routines-and-handover.md))
- The day runs on meals and medication rounds. Falls peak 10–12 h and 14–20 h; 75 % happen in the resident's room or bathroom ([Rapp 2012](https://pubmed.ncbi.nlm.nih.gov/21816682)).
- Nights are thin. In Burgenland a home with up to 59 residents needs one assistant-level person on site, with the DGKP on call ([§ 25](https://ris.bka.gv.at/eli/lgbl/BU/2025/83/P25/LBG40028704)). This is the strongest setting for the escalation story.
- Who may do what is fixed by law in four layers: DGKP, Pflegefachassistenz, Pflegeassistenz, Heimhilfe. Output has to depend on the reader's role.
- Structured handover tools have mixed evidence. The nursing-home programme INTERACT showed no effect on hospitalisations in a randomised trial ([Kane 2017](https://pubmed.ncbi.nlm.nih.gov/28672291)). Do not promise outcome gains in the pitch.

**The profile** ([02](02-resident-profile-and-documentation.md))
- Austrian law sets the minimum content: nursing history, nursing diagnosis, care plan, measures ([GuKG § 5](https://www.ris.bka.gv.at/Dokumente/Bundesnormen/NOR40264584/NOR40264584.html)). Vienna's nursing-home law adds a concrete field list.
- File 02 has a 25-field schema with an example and a source per field. Usable as `lib/types.ts` input.
- As-needed medication (Bedarfsmedikation) is the highest-risk order type. The order needs reason, maximum single and daily dose and minimum interval; each dose needs reason and effect documented.
- Biography and preferences are expected by guidelines for dementia care, not decoration.
- From 1 Jan 2027 care facilities must store care situation reports (Pflegesituationsberichte) in ELGA ([GTelG § 13(3) Z 6](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=20008120&Paragraf=13)). Its section list is a ready-made structure for our profile, and a timely pitch hook.

**Medication and exercise** ([03](03-medication-and-exercise-personalisation.md))
- The problem is real: 70.3 % of residents in 48 Austrian homes had at least one potentially inappropriate prescription ([Mann 2013](https://pubmed.ncbi.nlm.nih.gov/23536016)); 69.5 % of residents in a UK study had at least one medication error ([Barber 2009](https://pubmed.ncbi.nlm.nih.gov/19812095)).
- The software fix is not proven: medication review improves prescribing quality but not reliably adverse events, deaths or admissions.
- Almost half of administration errors are omissions. An "open and unsigned doses" list at handover addresses this without making any therapeutic decision.

**Regulation** ([04](04-regulation-and-safety.md))
- For a hackathon demo on fictional data nothing here blocks us. It matters for the jury's "is this real" questions and for how we word the pitch.
- The intended purpose decides whether software is a medical device, and sales statements count. Say "documentation and communication assistant". Avoid "recommends", "detects", "predicts", "prevents falls".
- Every AI call must say it is an AI at the start (AI Act Art. 50, applies since 2 Aug 2026).
- LLM summaries make things up and leave things out: 42 % of GPT-4 emergency-department summaries had hallucinations, 47 % omitted relevant information ([Williams 2025](https://pubmed.ncbi.nlm.nih.gov/40526634)). This is the reason for a source on every line and a nurse sign-off.

**Market** ([05](05-market-and-agent-patterns.md))
- Taken: voice documentation (voize, −15 min per shift), handover overviews (voize, Vivendi, MEDIFOX DAN), fall detection (Nobi, cogvis from Vienna, SafelyYou), roster gap filling (Swuppi from Vienna).
- Open, as far as vendor pages show: fall systems stop at the alert, and no DACH vendor turns an incident or a new doctor's order into tracked tasks plus outbound calls with a human approving. This is an inference from product pages, not a confirmed absence.

**Voice and Mazed** ([06](06-voice-alerting-and-mazed.md))
- Mazed's site confirms inbound and outbound phone calls on all plans at €0.10/min. Its docs are "under construction": no API reference, no webhook, no call-outcome format, German not explicitly listed.
- Mazed's Terms forbid health data without a written agreement and state it does not support emergency calling. Fine for fictional data; say it openly if the jury asks.
- Fallbacks with documented outbound calls and result callbacks: Twilio with a German script and keypad answer (most deterministic), or ElevenLabs Agents over Twilio.
- Speak only room, first name and event type on a call. Diagnoses and medication stay in the app; phones get answered in corridors.

## Recommended concept

**CarePilot keeps the next shift informed and closes the loop on incidents.** Two agents over one resident profile store:

```mermaid
flowchart LR
  P[(Resident profiles<br/>orders, reports, roster)]
  E[Event: fall reported,<br/>not acknowledged] --> X[Escalation agent]
  P --> X
  X -->|Mazed call: room, name, event| N1[Nurse 1 declines]
  X -->|next on roster| N2[Nurse 2 accepts]
  N2 --> P
  P --> B[Briefing agent]
  B --> H[Shift briefing<br/>changes, orders, open items,<br/>not documented, sources]
  H --> S[Incoming nurse signs off]
```

| Agent | Does | Does not |
|---|---|---|
| Briefing agent | Builds the shift briefing from entries since the last shift: changes against the resident's own baseline, new or stopped doctor's orders, unsigned doses, as-needed doses missing their effect, open tasks, items not documented. Every line carries entry ID, time, author role. Adapts to the reader's role. | Diagnose, score risk, write a "plan" section, write to the record without sign-off |
| Escalation agent | Takes a severe unacknowledged event, reads the roster, asks one person at a time by call, handles decline and timeout, hands open cases to the shift lead, writes the outcome back so the briefing picks it up. Who gets called follows fixed rules; the model words the call. | Replace the nurse call system, grade severity, read health details aloud, rate staff |
| Optional: doctor query | Drafts an SBAR message to the GP from the same sources; a nurse sends it. | Suggest a drug, dose or diagnosis |

Deterministic checks (as-needed dose limits, unsigned doses, due reassessments) should be plain code that the agent calls as tools, not model recall.

**Demo in three beats, fictional data:**
1. Night shift, one assistant for the floor. Mrs K. falls; the event is not acknowledged. CarePilot calls nurse 1, who is in a handover and declines. It calls nurse 2, who accepts. Dashboard shows who took over.
2. 06:30 shift change. The incoming nurse opens the briefing: the fall and who handled it, post-fall observation still due, one as-needed painkiller given with no effect recorded, a doctor's order stopped yesterday, "drank less than usual for two days", fluid chart not filled in for the evening.
3. Click one line, see the source entry. Open the Langfuse trace: tool calls, the decline, the second call.

## Options for the brainstorm

| Option | What | For | Against |
|---|---|---|---|
| A | Handbook as written: fall, roster, call, cover | Lowest risk; strongest on agent capability (30 %) and the Mazed prize | Ignores the profile idea; thin on "usefulness" beyond one incident |
| **B (my pick)** | A plus profiles and the shift briefing, joined as above | Covers what you want; differentiated against incumbents; fourth person has a clean slice | More surface; briefing quality depends on good seed data |
| C | Profiles plus medication and workout personalisation | Sounds impressive | Weakest evidence, hardest to defend to a jury, hallucination risk highest exactly here, least demoable in 6 h |

If time runs short in B, cut the briefing down to one resident before cutting the escalation loop. The loop is what proves the agent acts on a human answer.

**Split for four people** (extends handbook section 10):

| Role | Owns |
|---|---|
| Agent and data | Store, escalation agent, status transitions, API routes |
| Profiles and briefing (new) | Seed profiles from the file 02 schema, briefing agent, deterministic checks |
| Frontend and demo | Station view, briefing view with source links, sign-off, README, video |
| Voice and tracing | Mazed call and callback, fallback provider, Langfuse |

## Decisions for the team

- [ ] Option A, B or C.
- [ ] Which events justify a call. Proposal: fall not acknowledged, resident missing, acute deterioration reported by staff. Needs a nurse's opinion.
- [ ] Behaviour flags: purely descriptive ("drank less than usual"), or with a next step ("delirium check by DGKP indicated")? Files 02 and 03 support the second from NICE; file 04 says the second moves toward medical-device territory. I would stay descriptive.
- [ ] Mazed or fallback: ask at the Mazed stand whether a call can be started by API with per-call variables and how the outcome comes back. Decide a cut-off time for switching to Twilio.
- [ ] Briefing language: German only, or the reader's language. Most care staff in a Vienna study were not native German speakers ([Kletter 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC13848141)).
- [ ] Pitch wording: agree on "documentation and communication assistant".

## Numbers that are safe to say in the pitch

- Austria 2025: 39,902 full-time equivalents cared for 97,340 residents; about 51,000 more care staff needed by 2030 ([Pflegevorsorgebericht 2025](https://www.sozialministerium.gv.at/dam/jcr:c9e127e9-aeb3-4723-802e-3eba15209c58/Pflegevorsorgebericht_2025.pdf)).
- 1.5 to 2.2 falls per resident per year (Bavarian homes, [Rapp 2012](https://pubmed.ncbi.nlm.nih.gov/21816682)).
- 69.5 % of residents had at least one medication error (UK, [Barber 2009](https://pubmed.ncbi.nlm.nih.gov/19812095)).
- 42 % of AI summaries hallucinated, 47 % left something out, which is why ours cites every line ([Williams 2025](https://pubmed.ncbi.nlm.nih.gov/40526634)).
- From 1 Jan 2027 homes must file care situation reports in ELGA.

A quote or number from a real nurse is still missing; the handbook checklist asks for one.

## How far to trust this

- The six files were written by research agents in about 10–15 minutes each. I read all six and checked ten claims at the source myself: Barber 69.5 %, Williams 42 %/47 %, Gurwitz 1.06, Rapp 1.49/2.18, Kane "no effect", Westbrook 12.7 %, Mann 70.3 %, Mazed outbound telephony, Mazed's Terms on health data and emergency calls, and the ELGA 2027 duty. All ten matched. The rest is unchecked by me.
- Items tagged `[UNVERIFIED]` or `[INFERENCE]` in the files are exactly that. The biggest ones: no vendor does incident-to-call orchestration (inference from product pages); typical Austrian shift and handover times (no Austrian data found); the event tiers for calls (our proposal, no nurse has seen it).
- Most handover and alerting evidence is from hospitals or from England and the US. No study of AI-generated calls to care staff exists, and no long-term-care study of AI handover summaries.
- Only Vienna's and Burgenland's home laws were read; the other states were not.
- Not legal advice.
