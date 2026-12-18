# 05 — Market & Agent Patterns in Long-Term Care

Scope: who already sells what to care homes (Alten- und Pflegeheime), what AI documentation/handover evidence exists, which agentic use cases are worth a 6-hour demo, and where incumbents leave room. Research date: 2026-12-18. Claims a vendor makes about itself are marked "vendor-reported".

## Key findings

- **Voice documentation is the best-evidenced AI use in German long-term care, and voize already owns it.** A pre-post time-motion study (52 registered nurses, 14 facilities, 770 observed hours) found documentation time per morning shift (Frühdienst) fell by 15 min, about 28%, and usability was rated acceptable. It was a single-group design, co-authored by voize ([Schwabe et al., JMIR 2026](https://www.jmir.org/2026/1/e86078)). voize says it has 150,000+ nurses in 1,800+ facilities (vendor-reported, [voize](https://www.voize.ai/de/blog/27-weniger-dokumentationszeit-charite-studie-belegt-wirkung-von-ki-sprachassistent-voize)).
- **Some of the saved time turns into checking work.** After rollout, nurses spent more time reviewing entries and retrieving information. Workplace satisfaction did not improve ([Ronquillo, JMIR 2026](https://www.jmir.org/2026/1/e101190)).
- **A plain "AI handover summary" no longer sets anyone apart in DACH.** voize builds a shift-handover overview with team notes ([voize Altenpflege](https://www.voize.ai/de/loesungen/altenpflege)). Vivendi's VIVA builds a resident status on one click that it can read aloud during handover (Übergabe) ([Connext](https://www.connext.de/themen/viva.aspx)). MEDIFOX DAN's VEA records handover entries by voice ([MEDIFOX DAN](https://www.medifoxdan.de/wissen-einblicke/blog/die-pflege-spricht-vea-versteht-medifox-dan-praesentiert-neue-ki-basierte-sprachassistenz)).
- **LLM handover drafts save time but score lower on safety, so a person has to check them.** In 3 Taiwanese hospitals, handover documentation time per patient fell from 3.45–4.32 min to 1.17–2.54 min, using constrained prompts and required nurse verification ([Chen et al., JMIR 2026](https://www.jmir.org/2026/1/e81604)). In an emergency-department study, LLM handoff notes scored 4.04 vs 4.36 for usefulness and 4.06 vs 4.50 for safety (out of 5) against physician-written notes; none was rated a critical risk ([Hartman et al., JAMA Netw Open 2024](https://pubmed.ncbi.nlm.nih.gov/39625719)).
- **A Vienna field prototype found useful content and errors in every summary.** It generated documentation from recorded care conversations in Caritas nursing homes. Every summary had useful content, and the summaries also contained inaccurate or irrelevant content. Most care staff there do not speak German as a first language ([Kletter et al., Front Digit Health 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC13848141)). A German nursing-home decision-support prototype had 72% of its recommendations rated correct, and its LLM extraction agreed with nurses 76% of the time ([Pilz et al., HCMS 2026](https://link.springer.com/article/10.1007/s10729-026-09794-2)).
- **Fall monitoring has the strongest outcome data in the sector:**
  - **SafelyYou:** time on the ground after a fall dropped by 29.6 min, and lies longer than 1 h fell from 31% to 0 ([Bayen et al., JMIR 2021](https://www.jmir.org/2021/6/e17551)).
  - **Nobi:** an independent evaluation of 800 lamps in 80 homes found 32% fewer falls, 23% fewer ambulance callouts, and response to bedroom falls under 3 min ([NHS LSC ICB](https://www.lancashireandsouthcumbria.icb.nhs.uk/news-and-media/latest-news/ai-ceiling-light-reduces-falls)).
- **Staff accept alerting systems based on false alarms and workflow fit, not on the sensor technology** ([Götz et al., Sensors 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC13765659)).
- **Agents that fill roster gaps already exist, including in Vienna.** When someone calls in sick, Swuppi handles all communication until a replacement confirms ([Swuppi](https://swuppi.com/dienstplanung/)). In US home care, Sensi's Ops Agent handles call-offs, shift confirmations and after-hours calls ([Sensi](https://www.sensi.ai/product/)).
- **Incumbent AI follows one pattern: the agent proposes, a qualified nurse approves, all inside one vendor's record.** Examples are voize's care-planning and care-level agents ([voize](https://www.voize.ai/de/agenten)), PointClickCare's Chart Advisor and hospital-return prediction ([PCC eBook](https://pointclickcare.com/wp-content/uploads/2026/09/PointClickCare-eBook-AI-Across-the-Resident-Journey.pdf)), and Nourish Confidence ([Nourish](https://nourishcare.com/ai/)).
- **The gap:** no DACH vendor reviewed shows an agent that turns a new doctor's order (ärztliche Anordnung) or an incident into tracked tasks plus outbound calls (on-call doctor, transport, family) with human approval [INFERENCE, from the first-party pages below]. Outbound healthcare voice agents (transport, refills, medication adherence) exist only in the US health-system market ([Hippocratic AI](https://hippocraticai.com/products/)).

## Details

### 1. Competitor table

| Vendor (HQ) | Segment | What it does (AI-relevant) | Impact evidence | Public pricing |
|---|---|---|---|---|
| **voize** (Berlin) | Voice documentation and agents | Spoken input becomes structured entries; shift-handover overview; agents for care planning (Pflegeplanung), care level (Pflegegrad) and resident Q&A ("Frag voize"); suggestions apply only after a nurse approves ([agents](https://www.voize.ai/de/agenten)) | −15 min/shift, about 28% (peer-reviewed, vendor co-authored) ([JMIR](https://www.jmir.org/2026/1/e86078)) | Licensed per resident cared for, price on request ([voize Preise](https://www.voize.ai/de/preise)) |
| **Connext Vivendi** (Paderborn) | Care software suite | VIVA: SIS (structured assessment) by voice, translation into 30+ languages, resident status on one click for handover, wound analysis, automatic roster drafts (PEP); runs on EU Azure ([Connext](https://www.connext.de/themen/viva.aspx)) | None found | Not published |
| **MEDIFOX DAN** (DE) | Care software suite | VEA voice assistant files entries into the right section, including handover entries, after nurse review; on MD CarePad ([blog](https://www.medifoxdan.de/wissen-einblicke/blog/die-pflege-spricht-vea-versteht-medifox-dan-praesentiert-neue-ki-basierte-sprachassistenz)) | Trade-fair feedback only | Not published |
| **myneva.carecenter** (Austria; myneva group) | Austrian care software | Care planning, medication, reports, ELGA (Austrian e-health record) link ([myneva](https://www.myneva.eu/de-at/produkt/myneva.carecenter)) | Vendor-reported: 52 min saved per shift (customer survey); 250+ facilities on ELGA ([myneva](https://www.myneva.eu/de-at/produkt/myneva.carecenter)) | Not published |
| **myneva.dm7** (DM EDV's domain now serves this product) | Care software | Rostering, documentation, billing in one platform ([dm-edv.de](http://www.dm-edv.de/)) | None found | Not published |
| **SENSO** (Develop Group) | Care software | Optional AI speech recognition for documentation ([SENSO](https://www.develop-group.de/branchenloesung-senso/produktinformationen/care/stationaer)) | None found | Not published |
| **Swuppi** (Vienna) | Austrian care software | AI roster under AZG/KA-AZG/collective-agreement (KV) rules; fills absences end to end; voice reports; ELGA and FSW links; translated team chat ([Swuppi](https://swuppi.com/dienstplanung/)) | None found | Per module and per user, annual; ELGA link free ([swuppi.com](https://swuppi.com/)) |
| **myo** (Berlin) | Family communication | Photos and news for relatives (Angehörige), meal and laundry orders, medication ordering ([myo](https://myo.de/fuer-einrichtungen/)) | Vendor-reported: 350+ facilities | Not published |
| **cogvis** (Vienna) | Fall detection | 3D sensor shown as silhouettes (no video); detects sitting up, standing and falls; fall analysis; logs challenging behaviour ([product](https://cogvis.ai/produkt/)) | About ⅓ fewer falls in one hospital's acute geriatrics, reported by the director of nursing ([cogvis](https://cogvis.ai/blog/cogvisai-im-herz-jesu-krankenhaus-wien/)); staff rated it below a radar competitor ([Götz](https://pmc.ncbi.nlm.nih.gov/articles/PMC13765659)) | Not published |
| **Nobi** | Fall detection and prevention lamp | AI ceiling lamp that detects falls, lights the room and alerts staff ([ICB](https://www.lancashireandsouthcumbria.icb.nhs.uk/news-and-media/latest-news/ai-ceiling-light-reduces-falls)) | −32% falls, −23% ambulance callouts; estimated saving £16k–34k per home per year (independent) ([ICB](https://www.lancashireandsouthcumbria.icb.nhs.uk/news-and-media/latest-news/ai-ceiling-light-reduces-falls)) | Quote-based [UNVERIFIED] |
| **SafelyYou** (US) | Fall video AI | Bedroom cameras detect falls in real time; staff review the video ([JMIR](https://www.jmir.org/2021/6/e17551)) | Time to staff help −28.3 min, time on ground −29.6 min (peer-reviewed, vendor co-authored) | Not published |
| **Vayyar Care** (Israel) | Radar fall detection | Camera-free radar, alerts to carers' phones, automatic documentation, weekly reports, reminders for night checks ([case](https://vayyar.com/blog/elderly-care/the-moment-between-checks-how-denham-manor-halved-its-falls-rate-with-vayyar)) | Vendor case study: one 42-bed home went from about 5 to about 2 falls per month | Not published |
| **Sensi.ai** (US) | Home-care audio AI and ops agents | Audio pods detect care anomalies; Ops Agent covers shifts, call-offs, night check-ins and call routing ([Sensi](https://www.sensi.ai/product/)) | Testimonials only | Not published |
| **PointClickCare** (Canada) | US/Canada nursing-home EHR | Vox Advantage (ambient voice notes); Chart Advisor (finds undocumented falls); prediction of residents likely to return to hospital ([eBook](https://pointclickcare.com/wp-content/uploads/2026/09/PointClickCare-eBook-AI-Across-the-Resident-Journey.pdf)) | Vendor-reported only | Not published |
| **Nourish** (UK) | Care-home records | Nourish Confidence: AI reviews 100% of care plans; explicitly no black-box automation ([Nourish](https://nourishcare.com/ai/)) | None found | Not published |
| **Person Centred Software** (UK) | Care-home records | Records at point of care, eMAR, Family app; "Insights" suggested actions coming soon ([PCS](https://personcentredsoftware.com/solutions/intelligence)) | Vendor-reported: 8,900+ UK homes; one customer cites 1.5–2 h saved per shift per staff member ([PCS](https://personcentredsoftware.com/)) | Not published |
| **Birdie** (UK) | Home-care platform | SmartPlans records the assessment conversation and drafts a care plan citing what the client said; Family app ([pricing](https://www.birdie.care/pricing)) | None found | From £200/month; AI tools pay-per-use, 3 h free ([Birdie](https://www.birdie.care/pricing)) |
| **Hippocratic AI** (US) | Patient-facing voice agents | Phone agents for transport, prescription renewal, medication adherence, post-discharge calls ([products](https://hippocraticai.com/products/)) | Vendor-reported only | 0.25–1.5 credits per hour by model tier; price per credit not shown [UNVERIFIED] |

### 2. Evidence on AI documentation and handover

| Study | Setting | Result | Caveat |
|---|---|---|---|
| [Schwabe et al. 2026](https://www.jmir.org/2026/1/e86078) ([DRKS00035512](https://drks.de/search/de/trial/DRKS00035512)) | 14 German long-term care facilities, voice assistant | −15 min per morning shift (about 28%); fewer interruptions; usability acceptable | Pre-post with no control group; voize co-author; registered after the fact |
| [Ronquillo 2026](https://www.jmir.org/2026/1/e101190) | Commentary on the study above | Work shifts from writing to verifying; job satisfaction unchanged | Commentary, not new data |
| [Chen et al. 2026](https://www.jmir.org/2026/1/e81604) | 3 hospitals in Taiwan, LLM inside the nursing system | Handover document per patient: 3.45–4.32 → 1.17–2.54 min; 474–981 h saved per month across sites | Hospital setting; log data only; editing and accuracy not yet measured |
| [Hartman et al. 2024](https://pubmed.ncbi.nlm.nih.gov/39625719) | 1,600 emergency-department records | LLM notes slightly worse than physician notes on usefulness and safety; none critical | Physicians, not nurses; first author holds vendor equity |
| [Conway et al. 2026](https://nursing.jmir.org/2026/1/e106133) | 203 synthetic nursing handover transcripts | F1 0.85 for "was item X said?"; 0.76 for SBAR tagging; 0.41 for uncertainty spans | Synthetic data; authors state it is not clinically validated |
| [Kletter et al. 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC13848141) | 3 Vienna nursing homes, 40 real recordings | Summaries useful but contained wrong inferences; raised privacy and autonomy tensions with residents | Prototype; qualitative |
| [Pilz et al. 2026](https://link.springer.com/article/10.1007/s10729-026-09794-2) | 2 German homes, rules + local Llama 3.1 8B | 72% of recommendations correct; extraction 76% agreement; much needed data missing from routine documentation | Descriptive evaluation |
| [Götz et al. 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC13765659) | Swiss acute-geriatric delirium ward | Acceptance 95% → 74% → 86% over 3 years; false alarms and burden were the weak points | Single ward; 52 questionnaires |

### 3. Ranked agent use cases (agentic = multi-step, uses tools, human approves)

Ranking weighs value to staff, how differentiated it is from the table above, and whether it can be demoed in 6 h on fictional data.

| # | Use case (German term) | Value for staff | Data needed | Risk | Demoability (6 h, fictional) | Already covered by |
|---|---|---|---|---|---|---|
| 1 | **Shift briefing that knows orders and baselines (Dienstübergabe-Briefing):** what changed vs. the resident's usual pattern, new/stopped orders, pending results (Befund ausständig), what was *not* documented | **High**: every shift; drafting time falls in hospital studies ([Chen](https://www.jmir.org/2026/1/e81604)) | Shift reports with time and author role; vitals; fluid/food logs; doctor's orders with start/stop; incidents; open tasks | **Medium**: missed items and wrong timings; mitigate with a source link per item and an explicit "not documented" list | **High**: read-only over JSON plus generation | Summaries exist (voize, VIVA, VEA); order and baseline delta not seen in their materials |
| 2 | **Incident escalation orchestrator (Sturz → Eskalation):** fall event → draft fall report (Sturzprotokoll), check anticoagulant order, call on-call doctor with an SBAR script, notify family per consent, schedule re-checks, add to briefing | **High** | Event; medication list; escalation plan (Eskalationsplan); contacts with consent flags; current roster | **High**: escalation rules must be fixed, not LLM judgment; a human confirms every outbound call | **High**: simulated sensor alert → voice call | Detection by cogvis, Nobi, Vayyar, SafelyYou; downstream workflow not shown in DACH |
| 3 | **Order follow-through and medication-round reminders (Anordnungs-Tracking, Medikationsrunde):** new order → tasks → reminder at the round → check at shift end that it was done | **High** | Orders, medication plan and administration record, round times | **High** if the agent writes data; keep it to reminders and flags only | **Medium–High** | eMAR exists (PCS, Birdie); LLM-driven follow-through not seen |
| 4 | **Appointment and transport coordination (Arzttermin, Krankentransport)** by outbound voice agent | **Medium** | Appointments, mobility and transport needs, escort availability, contacts | **Low–Medium** | **High**: live phone-call demo | Hippocratic AI (US, transport); no DACH care-home equivalent found |
| 5 | **Family update drafts (Angehörigeninformation):** weekly non-clinical update; clinical questions routed to a registered nurse (DGKP) | **Medium** | Consent and authorised representative; non-clinical notes | **Medium**: confidentiality | **High** | Channels exist (myo, Birdie, PCS Family); AI drafting not seen |
| 6 | **Personalised activity and mobilisation suggestions (Aktivierung/Mobilisation)** | **Medium** | Biography, mobility assessment, therapy orders, preferences | **Low–Medium** | **High** | voize care-planning agent; research prototype 72% correct ([Pilz](https://link.springer.com/article/10.1007/s10729-026-09794-2)) |
| 7 | **Roster gap filling (Ausfallmanagement)** | **High** for managers | Roster, qualifications, working-time rules (AZG/KV), availability | **Medium**: labour law | **Medium** | Swuppi (Vienna), Sensi, Vivendi PEP: **not differentiated** |
| 8 | **Care-plan / care-level drift review** | **Medium** | Full record history | **Medium** | **Low**: needs long history | voize agents: **taken** |

### 4. Gaps incumbents leave (what a small agent can show convincingly)

1. **The loop stops at the edge of the record.** DACH AI is voice input, summaries, translation and suggestions inside one vendor's software ([VIVA](https://www.connext.de/themen/viva.aspx), [VEA](https://www.medifoxdan.de/wissen-einblicke/blog/die-pflege-spricht-vea-versteht-medifox-dan-praesentiert-neue-ki-basierte-sprachassistenz), [voize](https://www.voize.ai/de/agenten)). No reviewed vendor places calls to doctors, transport or family [INFERENCE].
2. **Detection without orchestration.** Fall systems alert and report ([Vayyar](https://vayyar.com/blog/elderly-care/the-moment-between-checks-how-denham-manor-halved-its-falls-rate-with-vayyar), [cogvis](https://cogvis.ai/produkt/)). The follow-up chain (report, doctor, family, re-checks, handover flag) stays manual [INFERENCE].
3. **Summaries that hide what is missing.** Evidence shows summaries shift work to verification ([Ronquillo](https://www.jmir.org/2026/1/e101190)) and carry errors ([Kletter](https://pmc.ncbi.nlm.nih.gov/articles/PMC13848141)). None of the reviewed products advertises an explicit "not documented / needs check" section [INFERENCE].
4. **Multilingual staff.** In Vienna most care staff are not native German speakers ([Kletter](https://pmc.ncbi.nlm.nih.gov/articles/PMC13848141)). VIVA and Swuppi translate text ([VIVA](https://www.connext.de/themen/viva.aspx), [Swuppi](https://swuppi.com/dienstplanung/)). A spoken briefing in the listener's language is still a cheap differentiator in a demo.

## Implications for CarePilot

**Positioning.** Do not pitch "voice documentation" or "AI handover summary"; voize, Vivendi and MEDIFOX already ship both. Pitch an **orchestration layer**: a handover briefing that knows orders and baselines (use case 1), plus one closed-loop escalation (use case 2) using the voice-call agent. Use cases 4 and 5 are stretch goals that reuse the same tools.

**The briefing agent must:**
- Give every item a source (report ID, time, author role). Group items into *Changes since last shift*, *New/stopped orders*, *Pending*, *Not documented this shift*, *Needs verification*.
- Put changes first. Do not silently drop items: in the Taiwan and ED studies a person verified every draft ([Chen](https://www.jmir.org/2026/1/e81604), [Hartman](https://pubmed.ncbi.nlm.nih.gov/39625719)).
- Use an SBAR (Situation-Background-Assessment-Recommendation) structure for calls; LLMs tag SBAR well, but uncertainty poorly ([Conway](https://nursing.jmir.org/2026/1/e106133)).

**The escalation agent must:**
- Follow a fixed escalation plan for who gets called when; the LLM only drafts the message and the call script.
- Get human confirmation before any outbound call or message, and log the outcome back into the briefing.
- Batch low-priority notices, because false alarms erode acceptance ([Götz](https://pmc.ncbi.nlm.nih.gov/articles/PMC13765659)).

**The agents must not:**
- Diagnose, grade a fall's severity, or change medication or doses.
- Write to the record without approval; every incumbent requires nurse review ([voize](https://www.voize.ai/de/agenten), [VEA](https://www.medifoxdan.de/wissen-einblicke/blog/die-pflege-spricht-vea-versteht-medifox-dan-praesentiert-neue-ki-basierte-sprachassistenz)).
- Contact family without a consent flag. Legal limits: see RegulationSafety's file.

**Minimum fictional data model:**
- Residents: master data, diagnoses, medication plan, doctor's orders (start/stop/prescriber).
- Shift reports with author role (DGKP/PFA/PA, as in [Swuppi](https://swuppi.com/dienstplanung/)), vitals, fluid/food logs, incidents, appointments.
- Contacts with consent flags, escalation plan, current roster.

**Demo metrics (trace in Langfuse):**
- Briefing prep time vs. manual.
- Percentage of items with a source.
- Missing-documentation flags raised.
- Human edits or rejections per draft; the Taiwan team names editing metrics as the next thing to measure ([Chen](https://www.jmir.org/2026/1/e81604)).

## Open questions

- Do myneva.carecenter or Swuppi expose read APIs for orders and reports? Not found on their public pages. This decides how real the integration story can be.
- Does voize's handover overview list order changes or missing entries? Its page only says it "bundles all relevant info" ([voize](https://www.voize.ai/de/loesungen/altenpflege)). Ask for a demo or check user forums.
- All LLM *handover* evidence comes from hospitals, emergency departments or synthetic data. No long-term-care handover study was found.
- Only Birdie and Hippocratic AI publish price figures; voize and Swuppi publish only their licence model. Everyone else is quote-based, so the cost of an orchestration layer has no public reference point.
- voize's care-level agent targets the German care-level system (Pflegegrad); whether it applies in Austria was not checked.
- An ICU "LLM handover simulation" paper (AJAICS Health, 2025) appeared in searches. It was **excluded**: its reference list is unrelated to its topic. Do not cite it.
- For handover format and timing in Austrian homes, see RoutinesHandover. For AI Act, GDPR and the outbound-call legality of escalation, see RegulationSafety.

## Sources

1. Schwabe K et al. Time Savings Through an AI Speech Assistant… JMIR 2026;28:e86078 — https://www.jmir.org/2026/1/e86078
2. DRKS00035512 (PYSA registry entry) — https://drks.de/search/de/trial/DRKS00035512
3. Ronquillo CE. Beyond Time Saved… JMIR 2026 — https://www.jmir.org/2026/1/e101190
4. Chen RJ et al. LLM for nursing handover documentation, Taiwan. JMIR 2026 — https://www.jmir.org/2026/1/e81604
5. Hartman V et al. LLM-generated EM handoff notes. JAMA Netw Open 2024 — https://pubmed.ncbi.nlm.nih.gov/39625719
6. Conway A et al. Extraction from synthetic nursing handover transcripts. JMIR Nursing 2026 — https://nursing.jmir.org/2026/1/e106133
7. Kletter R et al. LLM documentation support with care workers (Vienna). Front Digit Health 2026 — https://pmc.ncbi.nlm.nih.gov/articles/PMC13848141
8. Pilz M et al. CDSS in German nursing homes. Health Care Manag Sci 2026 — https://link.springer.com/article/10.1007/s10729-026-09794-2
9. Götz V et al. Staff acceptance of bed-exit surveillance (cogvis vs QUMEA). Sensors 2026 — https://pmc.ncbi.nlm.nih.gov/articles/PMC13765659
10. Bayen E et al. SafelyYou time on ground. JMIR 2021 — https://www.jmir.org/2021/6/e17551
11. NHS Lancashire & South Cumbria ICB. AI ceiling light reduces falls (Lancaster Univ. evaluation), 2026 — https://www.lancashireandsouthcumbria.icb.nhs.uk/news-and-media/latest-news/ai-ceiling-light-reduces-falls
12. voize: agents https://www.voize.ai/de/agenten · pricing https://www.voize.ai/de/preise · Altenpflege https://www.voize.ai/de/loesungen/altenpflege · study post https://www.voize.ai/de/blog/27-weniger-dokumentationszeit-charite-studie-belegt-wirkung-von-ki-sprachassistent-voize
13. Connext VIVA — https://www.connext.de/themen/viva.aspx
14. MEDIFOX DAN VEA — https://www.medifoxdan.de/wissen-einblicke/blog/die-pflege-spricht-vea-versteht-medifox-dan-praesentiert-neue-ki-basierte-sprachassistenz
15. myneva.carecenter — https://www.myneva.eu/de-at/produkt/myneva.carecenter · myneva.dm7 — http://www.dm-edv.de/
16. SENSO Stationär — https://www.develop-group.de/branchenloesung-senso/produktinformationen/care/stationaer
17. Swuppi — https://swuppi.com/dienstplanung/ · https://swuppi.com/
18. myo — https://myo.de/fuer-einrichtungen/
19. cogvis — https://cogvis.ai/blog/cogvisai-im-herz-jesu-krankenhaus-wien/ · https://cogvis.ai/produkt/
20. Vayyar Denham Manor case — https://vayyar.com/blog/elderly-care/the-moment-between-checks-how-denham-manor-halved-its-falls-rate-with-vayyar
21. Sensi.ai product — https://www.sensi.ai/product/
22. PointClickCare. AI Across the Resident Journey (eBook) — https://pointclickcare.com/wp-content/uploads/2026/09/PointClickCare-eBook-AI-Across-the-Resident-Journey.pdf
23. Nourish AI — https://nourishcare.com/ai/
24. Person Centred Software — https://personcentredsoftware.com/ · https://personcentredsoftware.com/solutions/intelligence
25. Birdie pricing — https://www.birdie.care/pricing
26. Hippocratic AI products — https://hippocraticai.com/products/
