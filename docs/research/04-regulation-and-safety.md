# 04 — Regulation & safety constraints for CarePilot (Austria/EU, status Dec 2026)

Research input for the team brainstorm. This is not legal advice. `[UNVERIFIED]` marks claims I could not confirm at the source. `[INTERPRETATION]` marks our own reading of the law.

## Key findings

1. **The intended purpose decides whether software is a medical device, and the pitch counts.** The intended purpose includes what the manufacturer says "in promotional or sales materials or statements". Software that only stores, archives, communicates or does simple search is not medical-device software (MDSW). Neither is software for "staff planning, e-mailing, web or voice messaging … word processing". ([MDCG 2019-11 rev.1, §2, §3.1, decision step 3](https://health.ec.europa.eu/system/files/2025-06/mdcg_2019_11_en.pdf))
2. **Medication suggestions are MDSW.** MDCG names software that analyses patient data "to suggest dosage adjustments or flag potential drug interactions" as MDSW. The same applies to EHR modules giving "therapy recommendations and/or alerts" and to all decision-support software that combines medical knowledge with patient-specific data. Under Rule 11 such software is at least class IIa, IIb if a wrong decision could cause serious deterioration, and III if it could cause death. ([MDCG 2019-11 rev.1, §3.2, §4.2.1, Annex I b/c.1](https://health.ec.europa.eu/system/files/2025-06/mdcg_2019_11_en.pdf))
3. **Personalised therapeutic exercise is MDSW; generic wellness is not.** "Recommending personalised rehabilitation exercises" from a patient's pathology data is MDSW. "Wellness or fitness apps" are not. ([MDCG 2019-11 rev.1, §3.1–3.2](https://health.ec.europa.eu/system/files/2025-06/mdcg_2019_11_en.pdf))
4. **MDSW of class IIa or higher that uses AI is automatically a high-risk AI system.** Article 6(1) AI Act applies because a notified body must assess the product ([MDCG 2025-6, Q2 table](https://health.ec.europa.eu/system/files/2025-06/mdcg_2025-6_en.pdf)). The AI Omnibus ([Reg. (EU) 2026/1744](https://eur-lex.europa.eu/eli/reg/2026/1744), in force since 27 Jul 2026) moved the dates. High-risk rules apply from **2 Aug 2028** for Annex I products such as medical devices and from **2 Dec 2027** for Annex III. Transparency duties under Art. 50 have applied since **2 Aug 2026**, and the prohibitions since 2 Feb 2025. ([AI Act Service Desk timeline](https://ai-act-service-desk.ec.europa.eu/en/ai-act/timeline/timeline-implementation-eu-ai-act))
5. **The voice agent faces workplace limits.**
   - Inferring staff emotions at work is **prohibited**, except for medical or safety reasons ([AI Act Art. 5(1)(f)](https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng)).
   - AI that allocates tasks "based on individual behaviour or personal traits" or monitors staff performance is high-risk ([Annex III 4(b)](https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng)).
   - People must be told they are talking to an AI ([Art. 50(1)](https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng)).
   - In Austria, control systems that "touch human dignity" need the works council's consent ([ArbVG §96(1) Z3](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008329)).
6. **A care home can process health data without consent, but needs a DPIA.**
   - Legal basis: GDPR Art. 9(2)(h), health/social care, provided the data is handled under professional secrecy (Art. 9(3)) ([GDPR](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32016R0679)). Care staff are bound to secrecy by [GuKG §6](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10011026).
   - The Austrian DPIA ordinance makes a data protection impact assessment (DPIA, *Datenschutz-Folgenabschätzung*) mandatory for processing with new technologies "insbesondere durch den Einsatz von künstlicher Intelligenz". This criterion alone is enough to trigger it ([DSFA-V §2(2) Z4](https://www.ris.bka.gv.at/eli/bgbl/ii/2018/278/P2/NOR40209192)).
7. **Sending resident data to Grok is a third-country transfer.**
   - xAI's DPA (its docs now say "SpaceXSI") covers transfers out of Europe with SCCs under Irish law ([DPA §SCCs](https://x.ai/legal/data-processing-addendum)).
   - API inputs and outputs are kept for 30 days unless zero data retention (ZDR) is switched on ([Security FAQ](https://docs.grok.com/developers/faq/security)).
   - Only a global endpoint (no region guarantee) and a US endpoint are documented; there is no EU option ([Regional endpoints](https://docs.grok.com/developers/advanced-api-usage/regions)).
8. **Only a physician orders medication.**
   - A registered nurse (DGKP) acts "nach ärztlicher Anordnung" ([GuKG §15](https://ris.bka.gv.at/eli/bgbl/i/1997/108/P15/NOR40264587)). A DGKP may continue a physician's prescription (*weiterverordnen*) but "a change to medicines prescribed by a physician … is not permitted" ([GuKG §15b(2)](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10011026)).
   - Nursing assistants (PA) and advanced nursing assistants (PFA) give medicines only "im Einzelfall nach ärztlicher Anordnung" ([GuKG §§83, 83a](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10011026)).
9. **Sensors are not a restriction of liberty in themselves; the response to the alarm can be.** Austria's Supreme Court (OGH) held that electronic monitoring is not *per se* a restriction of liberty (*Freiheitsbeschränkung*). It becomes one when the alarm leads to the resident being held back or brought back ([OGH 7 Ob 113/18w](https://ris.bka.gv.at/Dokument.wxe?Abfrage=Justiz&Dokumentnummer=JJT_20180704_OGH0002_0070OB00113_18W0000_000)). From that point the Heimaufenthaltsgesetz applies: strict necessity (§4), an order by a physician or DGKP (§5), documentation (§6) and notifying the resident's representative (§7) ([HeimAufG](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=20003231)).
10. **LLM summaries hallucinate and omit.**
    - 42% of GPT-4 emergency-department summaries contained hallucinations and 47% omitted relevant information ([Williams 2025](https://pubmed.ncbi.nlm.nih.gov/40526634)).
    - LLM discharge narratives had 2.91 errors per summary vs 1.82 for physicians ([Williams, JAMA IM 2025](https://pubmed.ncbi.nlm.nih.gov/40323616)).
    - Wrong AI suggestions cut correct ratings even for very experienced readers, from 82.3% to 45.5% ([Dratsch 2023](https://pubmed.ncbi.nlm.nih.gov/37129490)).

## Details

### 1. MDR 2017/745: where the device line runs
- **Qualification steps** ([MDCG 2019-11 rev.1 §3.3, Fig. 1](https://health.ec.europa.eu/system/files/2025-06/mdcg_2019_11_en.pdf)):
  - Does the software do more than storage, archival, communication, simple search or lossless compression?
  - Is it for the benefit of an individual patient?
  - Does it have a medical purpose under MDR Art. 2(1)?
- Search using natural-language processing is not "simple search" once it contributes to a medical purpose (§3.1).
- "Risk of harm … is not a criterion" for qualification (§3.1). Intended purpose is.
- **Modules** (§7): products may mix device and non-device modules. MDCG gives examples:
  - Non-device: modules that "store patient medical history" or "link to drug prescription and dispensing systems".
  - Device: "expert assistance for clinical decision-making".
  - The manufacturer must document the boundaries between modules.
- **Rule 11** (MDR Annex VIII, quoted in MDCG §4.2.1):
  - Information "used to take decisions with diagnosis or therapeutic purposes" → class IIa. IIb if a wrong decision could cause serious deterioration; III if it could cause death or irreversible deterioration.
  - Monitoring physiological processes → IIa. Monitoring vital parameters where variations could put the patient in immediate danger → IIb.
  - Everything else → class I. ([MDR consolidated](https://eur-lex.europa.eu/eli/reg/2017/745/2026-01-01/eng))
- **Healthcare IT examples** ([MDCG Annex I](https://health.ec.europa.eu/system/files/2025-06/mdcg_2019_11_en.pdf)):
  - An EHR that "solely" replaces paper files is not a device. Modules that suggest dosage changes or flag interactions are.
  - Communication systems (paging, speech-to-text, email) are not devices. A module "generating alarms based on … patient specific physiological parameters" is.
  - In telemedicine, "threshold alerts may qualify".
- **Handover summary (*Dienstübergabe*):** MDCG gives no example for LLM summarisation of nursing documentation. `[INTERPRETATION]` It stays outside the MDR only while it restates documented facts for communication, without interpreting, prioritising by clinical risk or recommending.

### 2. AI Act (Reg. 2024/1689 as amended by 2026/1744)
- **High-risk via the MDR:** MDR class I (non-sterile, non-measuring) → not high-risk. Class IIa, IIb, III → high-risk ([MDCG 2025-6 Q2](https://health.ec.europa.eu/system/files/2025-06/mdcg_2025-6_en.pdf)).
- The Omnibus narrowed "safety component": AI used only for "user assistance … service efficiency, automation, convenience" is not a safety component unless its failure endangers health or safety ([EP summary of the final act](https://oeil.europarl.europa.eu/oeil/en/document-summary?id=1910754)).
- **Relevant Annex III entries** ([AI Act](https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng)):
  - 1(c) emotion recognition.
  - 4(b) task allocation or performance monitoring of workers.
  - 5(d) AI that sets "priority in the dispatching of emergency first response services, including … medical aid". `[INTERPRETATION]` This is the closest entry to fall-alert prioritisation.
- **Human oversight (Art. 14(4))** must let overseers:
  - (a) understand the system's capacities and limitations;
  - (b) stay aware of "automation bias";
  - (c) interpret its output correctly;
  - (d) "disregard, override or reverse" the output;
  - (e) stop the system ("stop button").
- **Deployer duties (Art. 26),** i.e. the care home:
  - use the system according to its instructions;
  - give oversight to people with "competence, training and authority";
  - keep logs for **≥6 months**;
  - inform workers' representatives before using the system at work (26(7));
  - inform the people affected by Annex III decisions (26(11)).
- **Transparency (Art. 50(1)):** people must be told they are interacting with AI. Applies from 2 Aug 2026 ([timeline](https://ai-act-service-desk.ec.europa.eu/en/ai-act/timeline/timeline-implementation-eu-ai-act)).
- **AI literacy:** the Omnibus softened this to "measures to support AI literacy". There is no longer a guaranteed level per person ([EP summary](https://oeil.europarl.europa.eu/oeil/en/document-summary?id=1910754)).
- **Product liability:** the new Product Liability Directive treats software, including software reached over a network or the cloud, as a "product". It applies to products placed on the market after **9 Dec 2026** ([Dir. 2024/2853 Art. 2, 4](https://eur-lex.europa.eu/eli/dir/2024/2853/oj)).

| Date | What applies |
|---|---|
| 2 Feb 2025 | Prohibitions (incl. workplace emotion recognition), AI literacy |
| 2 Aug 2026 | Art. 50 transparency, enforcement start |
| 2 Dec 2027 | Annex III high-risk obligations |
| 2 Aug 2028 | Annex I high-risk obligations (AI medical devices) |

### 3. GDPR, Austrian data protection law, ELGA
- **Legal basis:** Art. 9(2)(h) covers "the provision of health or social care". Art. 9(3) requires a professional bound to secrecy ([GDPR](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32016R0679)). Nursing professions have a statutory secrecy duty ([GuKG §6](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10011026)) and a documentation duty covering assessment, diagnosis, plan and measures ([GuKG §5](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10011026)).
- **DPIA:** required under GDPR Art. 35(3)(b) for large-scale Art. 9 data. In Austria it is also required when:
  - new technologies make the impact hard to assess, "in particular" through AI ([DSFA-V §2(2) Z4](https://www.ris.bka.gv.at/eli/bgbl/ii/2018/278/P2/NOR40209192));
  - processing touches the most private sphere (*höchstpersönlicher Bereich*), "even if based on consent" (Z6);
  - two criteria from §2(3) apply, e.g. large-scale Art. 9 data plus "patients".
- **Processors (LLM, tracing, hosting):** an Art. 28 contract is required, and the processor acts "only on documented instructions … including with regard to transfers". Without an adequacy decision, transfers need Art. 46 safeguards, e.g. SCCs ([GDPR](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32016R0679)).
- **EU-US Data Privacy Framework (DPF):** the General Court upheld it on 3 Sep 2025 ([CURIA PR 106/25](https://curia.europa.eu/jcms/upload/docs/application/pdf/2025-09/cp250106en.pdf)). An appeal, C-703/25 P, was lodged on 31 Oct 2025 ([OJ C/2025/6610](https://eur-lex.europa.eu/eli/C/2025/6610)). Its current status is `[UNVERIFIED]`. Whether xAI is DPF-certified is also `[UNVERIFIED]`: check the [DPF list](https://www.dataprivacyframework.gov/list).
- **Grok specifics:**
  - The xAI DPA has a general subprocessor authorisation and SCCs ([DPA](https://x.ai/legal/data-processing-addendum)).
  - 30-day retention; ZDR is team-wide.
  - Voice Agent call recordings and transcripts are stored unless ZDR is on.
  - Text-to-speech audio is watermarked ([Security FAQ](https://docs.grok.com/developers/faq/security)).
- **Langfuse** offers an EU cloud region and a DPA ([Langfuse FAQ](https://langfuse.com/faq/all/fifteen-questions-langfuse-answered)). Traces contain prompts, so they are health data too `[INTERPRETATION]`.
- **ELGA** (national e-health record, [GTelG 2012](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=20008120)):
  - Care facilities (*Einrichtungen der Pflege*) may read all ELGA health data (§21(2) Z5), but only for Art. 9(2)(h) purposes by the treating provider or persons it instructs (§14(2)).
  - Access is time-limited to 90 days after the identity check (§18(6)).
  - ELGA data stores must be located in the EU (§20(1)).
  - Care situation reports (*Pflegesituationsberichte*) become mandatory in ELGA from 1 Jan 2027 (§13(3)).
- **Capacity:** adults are presumed able to decide (*entscheidungsfähig*) in case of doubt ([ABGB §24(2)](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10001622&Paragraf=24)).

### 4. Medication and delegation (GuKG)
- DGKP carry out medical diagnostics and therapy "nach ärztlicher Anordnung". They may pass single tasks on to assistant grades "nach Maßgabe der ärztlichen Anordnung" and supervise them ([§15(1), (4)](https://ris.bka.gv.at/eli/bgbl/i/1997/108/P15/NOR40264587)).
- §15b (in force 1 Sep 2025): a DGKP may prescribe medicines only from a ministerial list in nutrition, body care and nursing interventions or prophylaxes. Continuing a prescription must be reported back to the physician when the resident's situation changes. Changing a physician's prescription is not allowed ([GuKG](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10011026)).
- Pflegeassistenz may give oral, transdermal and inhaled medicines and subcutaneous insulin or anticoagulant injections. This requires a case-by-case physician order and supervision by a physician or DGKP (§83). Pflegefachassistenz needs a case-by-case order (§83a) ([GuKG](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10011026)).

### 5. Monitoring and tracking residents
- **What counts as a restriction:** a restriction exists when a change of location is prevented "gegen oder ohne ihren Willen" by "mechanische, elektronische oder medikamentöse Maßnahmen". It is not a restriction if a decision-capable resident consents, and "only the resident personally" can give that consent ([HeimAufG §3](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=20003231)).
- **Conditions (§4):** mental illness or intellectual disability; a serious and substantial danger; the measure is indispensable and proportionate; and gentler care measures are insufficient.
- **Who orders:** a physician for medication-based restrictions, a designated DGKP for nursing measures (§5).
- **OGH case:** a bed-exit sensor is an electronic means. The monitoring becomes a restriction when the alarm triggers holding back or bringing back. The case involved a sensor alarm with no defined staff response ([OGH 7 Ob 113/18w](https://ris.bka.gv.at/Dokument.wxe?Abfrage=Justiz&Dokumentnummer=JJT_20180704_OGH0002_0070OB00113_18W0000_000)).
- **Ethics (Austrian Bioethics Commission, *Bioethikkommission*):** limit data collection to what is strictly necessary, set retention limits, restrict who can view recordings, make systems "tell you what they're doing", and avoid deceiving or infantilising people with dementia. It questions whether 24-hour video monitoring of someone with mild dementia is justified ([Stellungnahme 2018](https://www.bundeskanzleramt.gv.at/dam/jcr:4f5000de-5d0f-457b-ba32-2621d1c7c2ae/Pflegeroboter.pdf)).

### 6. LLM failure modes and safeguards
| Study | Setting | Finding |
|---|---|---|
| [Williams 2025, PLOS Digit Health](https://pubmed.ncbi.nlm.nih.gov/40526634) | 100 ED visits, GPT-4 | 33% error-free; 42% hallucination, 47% omission; errors clustered in "Plan"; mean harm low (0.57/7) |
| [Williams 2025, JAMA IM](https://pubmed.ncbi.nlm.nih.gov/40323616) | 100 inpatient discharges | Quality comparable; LLM less comprehensive, 2.91 vs 1.82 errors/summary; authors suggest use "after human review" |
| [Asgari 2025, npj Digit Med](https://pubmed.ncbi.nlm.nih.gov/40360677) | 12,999 annotated sentences | 1.47% hallucination, 3.45% omission; prompt iteration reduced major errors; authors employed by vendor |
| [Van Veen 2024, Nat Med](https://pubmed.ncbi.nlm.nih.gov/38413730) | 4 summarisation tasks, 10 physicians | Adapted LLMs equivalent (45%) or superior (36%) to experts; both made errors with harm potential |
| [Dratsch 2023, Radiology](https://pubmed.ncbi.nlm.nih.gov/37129490) | 27 radiologists, sham AI | Automation bias at every experience level |

Recommended safeguards follow from this evidence and from AI Act Art. 14/26 `[INTERPRETATION]`:
- Every summary sentence links to the source entry it came from.
- A fixed omission checklist runs on every summary.
- No free-text "plan" section.
- A nurse signs off before anything is used or stored.
- Every prompt, output, edit and sign-off goes to an append-only audit log, kept ≥6 months.

## Implications for CarePilot

| Feature | Regulatory classification / risk | Safe hackathon framing |
|---|---|---|
| Handover summary (*Dienstübergabe*) | Likely not MDSW while it only restates documentation for communication ([MDCG §3.1, Annex I c/d](https://health.ec.europa.eu/system/files/2025-06/mdcg_2019_11_en.pdf)). GDPR Art. 9 and DPIA apply. Risk: hallucination or omission ([Williams](https://pubmed.ncbi.nlm.nih.gov/40526634)) | "Draft handover from today's documentation". Each line cites its source entry, has a fixed checklist, needs nurse sign-off, and has no recommendations or "plan" |
| Behaviour-change flag | Borderline. A descriptive diff of documented observations is probably not a device. A clinical risk flag or early warning ("possible delirium") is MDSW under Rule 11, class IIa or higher ([MDCG Annex I c.1, d.1](https://health.ec.europa.eu/system/files/2025-06/mdcg_2019_11_en.pdf)) | "What changed since last shift": e.g. intake down vs the resident's own documented values, with the source entries shown. No diagnosis words, no urgency score |
| Medication suggestion | MDSW, Rule 11, IIa–III → high-risk AI (Art. 6(1)) from 2 Aug 2028. Austrian law: only a physician orders; DGKP may not change a prescription ([GuKG §15b](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10011026)) | Do not build it. Show the existing physician order and administration times, record what was given, and draft a question to the physician ("query for Dr. X") that a nurse sends |
| Exercise suggestion | Personalised therapeutic exercise based on a pathology = MDSW ([MDCG §3.2](https://health.ec.europa.eu/system/files/2025-06/mdcg_2019_11_en.pdf)). Generic activity = not | Reminders of mobilisation measures already in the care plan written by the DGKP or physiotherapist. No new exercises generated |
| Fall alert routing | Routing or paging an existing alarm = communication system, not MDSW. Detecting falls from sensor data = alarm module, likely MDSW `[UNVERIFIED]`. HeimAufG applies if the alarm leads to bringing back ([OGH](https://ris.bka.gv.at/Dokument.wxe?Abfrage=Justiz&Dokumentnummer=JJT_20180704_OGH0002_0070OB00113_18W0000_000)). Annex III 5(d) is borderline | A simulated nurse-call event routed to the on-duty person with an escalation chain. Never the only alarm channel. Resident consent/order status shown |
| Voice call to staff | Art. 50(1) disclosure. Art. 5(1)(f) bans inferring emotion from voice. Annex III 4(b) if it allocates tasks by behaviour or monitors performance. ArbVG §96 works council. Grok stores recordings unless ZDR is on | Agent says it is an AI. It reads back the alert or summary and logs the acknowledgement. No stress or emotion inference, no staff scoring; routing by role and shift only |
| Sensor tracking | GDPR Art. 9. DPIA mandatory ([DSFA-V](https://www.ris.bka.gv.at/eli/bgbl/ii/2018/278/P2/NOR40209192)). HeimAufG. Vital-sign monitoring = Rule 11 IIa, or IIb for immediate-danger vitals | Synthetic event stream, no cameras or microphones. Per-sensor "purpose + legal basis + HeimAufG relevance" fields. Bedroom and bathroom data off by default |

**The agent must:**
- Treat every output as a draft for a named, qualified person: DGKP for care decisions, physician for medication.
- Show the source of every factual claim.
- Log prompt, model, output, edits, sign-off and the user to an append-only audit trail.
- Offer override and stop ([Art. 14(4)](https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng)).
- Disclose that it is an AI in voice and UI.

**The agent must not:**
- order, change or "optimise" medication or doses;
- suggest diagnoses;
- score residents' risk;
- infer emotions from voice;
- rank staff;
- trigger restraint-like responses ("bring resident back");
- write into the official nursing record (*Pflegedokumentation*) without sign-off.

**Data it needs:** all fictional for the demo.
- Resident profile.
- Physician orders as structured data: substance, dose, schedule, prescriber, date.
- Care plan (*Pflegeplanung*) measures.
- Shift documentation entries with IDs, timestamps and authors.
- Configured baselines entered by staff.
- Staff roster (role, qualification: DGKP/PFA/PA).
- Consent and representative status per resident.
- HeimAufG measure register.

**Pitch wording:** say "documentation and communication assistant" and avoid "recommends", "detects", "predicts" and "prevents falls". The intended purpose is read from statements like these ([MDCG §2](https://health.ec.europa.eu/system/files/2025-06/mdcg_2019_11_en.pdf)).

**Real deployment later (not hackathon):** DPIA, an Art. 28 DPA with SCCs and a transfer impact assessment, or an EU-hosted model. Pseudonymise before calling the LLM. ZDR. Langfuse EU region. Works-council agreement. Keep ELGA-sourced data out of external LLM calls until legally reviewed `[INTERPRETATION]`.

## Open questions
- Would an Austrian authority (the medical device authority is presumably BASG `[UNVERIFIED]`) treat an LLM handover summary as non-device? Is a formal borderline enquiry worth it?
- Does internal fall-alert prioritisation fall under AI Act Annex III 5(d) ("medical aid" dispatch)? There is no Commission guidance yet `[UNVERIFIED]`.
- Is xAI/SpaceXSI on the DPF list, and does it offer an EU processing region under an enterprise contract?
- What is the GDPR basis for sensor data of residents without decision capacity: Art. 9(2)(h) alone, or with consent from their representative (*Erwachsenenvertreter*)?
- What do the documentation and reporting duties under the nine state care-home laws (*Landes-Heimgesetze*) add? Not researched.
- Does a care home count as a "health institution" for the MDR in-house exemption (Art. 5(5))?

## Sources
1. MDCG 2019-11 rev.1, Qualification & classification of software (Jun 2025) — https://health.ec.europa.eu/system/files/2025-06/mdcg_2019_11_en.pdf
2. MDCG 2025-6 / AIB 2025-1, MDR–AI Act interplay FAQ (Jun 2025) — https://health.ec.europa.eu/system/files/2025-06/mdcg_2025-6_en.pdf
3. Regulation (EU) 2017/745 (MDR), consolidated — https://eur-lex.europa.eu/eli/reg/2017/745/2026-01-01/eng
4. Regulation (EU) 2024/1689 (AI Act) — https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng
5. Regulation (EU) 2026/1744 (AI Omnibus) — https://eur-lex.europa.eu/eli/reg/2026/1744 ; EP summary — https://oeil.europarl.europa.eu/oeil/en/document-summary?id=1910754
6. AI Act Service Desk, implementation timeline — https://ai-act-service-desk.ec.europa.eu/en/ai-act/timeline/timeline-implementation-eu-ai-act
7. Regulation (EU) 2016/679 (GDPR) — https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32016R0679
8. DSFA-V (BGBl. II 278/2018) §2 — https://www.ris.bka.gv.at/eli/bgbl/ii/2018/278/P2/NOR40209192
9. GuKG, consolidated (§§5, 6, 15, 15b, 83, 83a) — https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10011026
10. Heimaufenthaltsgesetz, consolidated — https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=20003231
11. OGH 7 Ob 113/18w (4 Jul 2018) — https://ris.bka.gv.at/Dokument.wxe?Abfrage=Justiz&Dokumentnummer=JJT_20180704_OGH0002_0070OB00113_18W0000_000
12. GTelG 2012, consolidated (§§14, 18, 20, 21) — https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=20008120
13. ABGB §24; ArbVG §96 — https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10001622&Paragraf=24 ; https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008329
14. Bioethikkommission, Roboter in der Betreuung alter Menschen (2018) — https://www.bundeskanzleramt.gv.at/dam/jcr:4f5000de-5d0f-457b-ba32-2621d1c7c2ae/Pflegeroboter.pdf
15. xAI/SpaceXSI DPA, Security FAQ, Regional endpoints — https://x.ai/legal/data-processing-addendum ; https://docs.grok.com/developers/faq/security ; https://docs.grok.com/developers/advanced-api-usage/regions
16. Langfuse FAQ (GDPR, DPA) — https://langfuse.com/faq/all/fifteen-questions-langfuse-answered
17. CURIA PR 106/25 (T-553/23 Latombe) and appeal C-703/25 P — https://curia.europa.eu/jcms/upload/docs/application/pdf/2025-09/cp250106en.pdf ; https://eur-lex.europa.eu/eli/C/2025/6610
18. Directive (EU) 2024/2853 (Product Liability) — https://eur-lex.europa.eu/eli/dir/2024/2853/oj
19. Williams et al., PLOS Digit Health 2025 — https://pubmed.ncbi.nlm.nih.gov/40526634 ; Williams et al., JAMA Intern Med 2025 — https://pubmed.ncbi.nlm.nih.gov/40323616
20. Asgari et al., npj Digit Med 2025 — https://pubmed.ncbi.nlm.nih.gov/40360677 ; Van Veen et al., Nat Med 2024 — https://pubmed.ncbi.nlm.nih.gov/38413730 ; Dratsch et al., Radiology 2023 — https://pubmed.ncbi.nlm.nih.gov/37129490
