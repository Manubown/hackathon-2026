# 03 — Medication and exercise personalisation: evidence base and where an agent may help

Research for the CarePilot brainstorm (Vienna hackathon). DACH sources first; the demo uses fictional data only. Every number links to its source; `[UNVERIFIED]` marks what I could not confirm at the source.

## Key findings

1. **Polypharmacy and inappropriate drugs are the norm.** Across 4,023 residents in 57 European nursing homes (Pflegeheime), 49.7% took 5–9 drugs and 24.3% took ≥10 ([Onder 2012](https://pubmed.ncbi.nlm.nih.gov/22219520)). In 48 Austrian homes (1,844 residents), 70.3% had ≥1 potentially inappropriate prescription (PIP) on the Austrian PIM list and 55% had a psychotropic one. The most common were prothipendyl (25.9%), lorazepam (14.5%) and diclofenac (6.1%) ([Mann 2013](https://pubmed.ncbi.nlm.nih.gov/23536016)).
2. **Explicit criteria exist that software can encode, and some are built for DACH.** PRISCUS 2.0 was built jointly for Germany and Austria: 187 PIMs, including dose and duration rules ([Mann 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10035347)). FORTA 2024 has 253 entries labelled A–D by experts from DE/AT/CH ([Pazan 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC12660370)). STOPP/START v3 has 133 STOPP and 57 START criteria ([O'Mahony 2023](https://pubmed.ncbi.nlm.nih.gov/37256475)).
3. **Medication review improves process measures but not reliably resident outcomes.** A Cochrane review of care homes (12 RCTs, 10,953 residents) found that problems were found and fixed and appropriateness improved (low certainty), but there was little or no difference in adverse drug events (ADEs) or mortality ([Alldred 2016](https://pubmed.ncbi.nlm.nih.gov/26866421)). The 2023 polypharmacy review (38 trials) found little or no difference in hospital admissions ([Cole 2023](https://www.cochrane.org/evidence/CD008165_review-ways-healthcare-professionals-can-make-sure-older-people-are-given-suitable-medicines)).
4. **Plain alerting failed in long-term care.** In a cluster RCT, decision support at order entry did not reduce ADEs (adjusted rate ratio 1.06, 95% CI 0.92–1.23). The authors blamed alert burden, narrow scope and missing lab data ([Gurwitz 2008](https://pubmed.ncbi.nlm.nih.gov/19093922)). In a second study there were 2.5 alerts per resident-month, and prescribers were only slightly more likely to act on them (RR 1.11) ([Judge 2006](https://pmc.ncbi.nlm.nih.gov/articles/PMC1513672)).
5. **Errors cluster in omissions and timing.** In the UK CHUMS study, 69.5% of residents had ≥1 medication error (mean 1.9). Administration errors occurred in 8.4% of opportunities and 49.1% of them were omissions ([Barber 2009](https://pmc.ncbi.nlm.nih.gov/articles/PMC2762085)). Across 10 studies, wrong-time errors made up 18–50.8% of administration errors ([Garratt 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC11729541)).
6. **PRN (as-needed) medication (Bedarfsmedikation) is a documented weak spot.** The order must state the reason, the maximum single dose, the minimum interval and the maximum number of doses per day. Each dose must be documented with its reason and effect. The studies cited by the AkdÄ (Drug Commission of the German Medical Association) found the reason missing in up to 81% of doses and the effect missing in up to 92% ([AkdÄ 2017](https://www.akdae.de/arzneimitteltherapie/arzneiverordnung-in-der-praxis/ausgaben-archiv/ausgaben-ab-2015/ausgabe/artikel/2017/2017-01/anforderungen-an-die-verordnung-und-anwendung-von-bedarfsmedikation-zur-gewahrleistung-von-arzneimitteltherapiesicherheit)).
7. **Exercise works in care facilities only while it continues.** WHO recommends multicomponent balance and strength training on ≥3 days/week, "as able" ([WHO 2020](https://iris.who.int/server/api/core/bitstreams/faa83413-d89e-4be9-bb01-b24671aef7ca/content)). In care facilities, active exercise probably lowers the rate of falls (rate ratio 0.68), but there is no effect once it stops (1.02). Multifactorial programmes tailored to each resident, with staff involved, reach 0.61 ([Dyer 2025](https://pubmed.ncbi.nlm.nih.gov/40832852)).
8. **Do not score fall risk in care homes.** The World Falls Guidelines recommend against fall-risk screening of residents (1A). Treat every resident as high risk: assess at admission, assess again after each fall, and always include rational deprescribing of fall-risk-increasing drugs (FRIDs) (1C) ([WFG 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9523684)).
9. **Behaviour change is the earliest signal, and good tools hand it to a human.** NICE says to observe residents at least daily for changes over hours or days in cognition, mobility, appetite, sleep and behaviour. A competent practitioner then does a 4AT, and a healthcare professional makes the diagnosis ([NICE CG103](https://www.nice.org.uk/guidance/cg103/chapter/recommendations)). Training homes in INTERACT, including the Stop and Watch tool, did not reduce hospitalisations in an RCT across 85 homes ([Kane 2017](https://pubmed.ncbi.nlm.nih.gov/28672291)). An app that routes staff observations to clinicians (HealthCall) was followed by 25% fewer emergency admissions (observational) ([NIHR 2024](https://evidence.nihr.ac.uk/alert/care-home-app-reduced-residents-hospital-admissions/)).
10. **The line between flag and decision is legal as well as clinical.** In Austria, registered nurses (DGKP) carry out medical-therapeutic measures only "nach ärztlicher Anordnung" (on a doctor's order) ([GuKG §15](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10011026&Paragraf=15)). EU guidance gives as an example of medical device software an EHR add-on that gives patient-specific therapy recommendations or drug-interaction alerts. Under MDR Rule 11 such software is class IIa or higher ([MDCG 2019-11 rev.1](https://health.ec.europa.eu/document/download/b45335c5-1679-4c71-a91c-fc7a4d37f12b_en?filename=md_mdcg_2019_11_guidance_qualification_classification_software_en.pdf)).

## Details

### 1. Potentially inappropriate medication (PIM) lists

| List | Scope | Structure | Note for CarePilot |
|---|---|---|---|
| PRISCUS 2.0 (2023) | DE + AT market, ≥65 years | 187 PIMs and 49 ambiguous ones. Has duration/dose rules: PPI >8 weeks; ibuprofen >1200 mg/day or >1 week without a PPI; risperidone >6 weeks ([Mann 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10035347)) | Main DACH list. The authors say it still needs validation and a check of everyday practicability ([Mann 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10035347)) |
| Austrian PIM list (2012) | AT | 73 drugs, set by Delphi with 8 experts; includes alternatives ([Mann 2012](https://pubmed.ncbi.nlm.nih.gov/22134410)) | Used in the Austrian nursing-home prevalence study. Whether it is still current: `[UNVERIFIED]` |
| FORTA 2024 | DE/AT/CH | 253 entries across 27 indications. A = indispensable, B = beneficial, C = questionable, D = avoid. CC BY-NC licence ([Pazan 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC12660370)) | A positive/negative list per indication, so it also covers omissions |
| STOPP/START v3 (2023) | Europe | 133 STOPP (PIM) and 57 START (potential omission) criteria, grouped by organ system; open access ([O'Mahony 2023](https://pubmed.ncbi.nlm.nih.gov/37256475)) | Criterion IDs map well to rule IDs |
| AGS Beers 2023 | USA | 5 lists: avoid; avoid with a given condition; caution; drug–drug interactions; renal dosing ([AGS 2023](https://www.americangeriatrics.org/media-center/news/many-older-adults-take-multiple-medications-updated-ags-beers-criteriar-will-help)) | AGS: the criteria "should never solely dictate how medications are prescribed" ([AGS 2023](https://www.americangeriatrics.org/media-center/news/many-older-adults-take-multiple-medications-updated-ags-beers-criteriar-will-help)) |
| STOPPFall / FRID tools | Europe | Drugs that increase fall risk; WFG recommends a validated structured tool when reviewing FRIDs ([WFG 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9523684)) | Combine with fall events |

### 2. Medication review and decision support in long-term care: what improved, what did not

- **Improved (process measures):** appropriateness scores, and medication problems identified and resolved ([Alldred 2016](https://pubmed.ncbi.nlm.nih.gov/26866421)). A systematic review of 7 computerised decision-support studies in long-term care found 5 positive: better orders, adverse drug reactions detected, lower injury risk. The other 2 found no improvement. Prescribers responded poorly to alerts that were too frequent or irrelevant, or that offered no action they could accept directly ([Marasinghe 2015](https://bmjopen.bmj.com/content/5/5/e006539)).
- **Not improved (outcomes):**
  - ADEs and mortality ([Alldred 2016](https://pubmed.ncbi.nlm.nih.gov/26866421)); hospital admissions and quality of life ([Cole 2023](https://www.cochrane.org/evidence/CD008165_review-ways-healthcare-professionals-can-make-sure-older-people-are-given-suitable-medicines)).
  - Falls from medication optimisation alone: rate ratio 0.92, 95% CI 0.75–1.13 ([Dyer 2025](https://pubmed.ncbi.nlm.nih.gov/40832852)).
  - ADEs from decision support at order entry ([Gurwitz 2008](https://pubmed.ncbi.nlm.nih.gov/19093922)).
- **Which alerts got acted on:** CNS side-effect alerts were 20% of all alerts, constipation 13%, renal/electrolyte 12% and warfarin 12%. Warfarin and CNS alerts were the most likely to lead to an appropriate action ([Judge 2006](https://pmc.ncbi.nlm.nih.gov/articles/PMC1513672)).

### 3. Medication errors in care homes

- **CHUMS (256 residents, 55 homes, mean 8.0 medicines)** ([Barber 2009](https://pmc.ncbi.nlm.nih.gov/articles/PMC2762085)):

  | Error type | Residents affected | Rate | Main detail |
  |---|---|---|---|
  | Prescribing | 39.1% | 8.3% of items | Incomplete information 37.9%, unnecessary drug 23.5%, dose 14.4%, omission 11.8% |
  | Monitoring | — | 14.7% of items that need monitoring | Highest mean harm: 3.7/10 |
  | Administration | 22.3% | 8.4% of opportunities | Omissions 49.1%, wrong dose 21.6%; the most common omissions were drugs that were not available |
  | Dispensing | 36.7% | 9.8% | — |

  Causes named by staff: doctors who were hard to reach, interrupted drug rounds, verbal communication and inaccurate records.
- **Garratt review (128 studies)** ([Garratt 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC11729541)):
  - Errors are mostly wrong-time errors and omissions, and they are more common on morning rounds.
  - Staff education reduced administration errors (OR 0.37, 5 studies).
  - Some omissions are deliberate and involve the resident, so an omission flag needs reason codes.
- **PRN:** the AkdÄ describes a resident given repeated melperone PRN doses for agitation who developed life-threatening respiratory depression. Nurses may not start drug therapy without a doctor's order; responsibility for the therapy stays with the doctor ([AkdÄ 2017](https://www.akdae.de/arzneimitteltherapie/arzneiverordnung-in-der-praxis/ausgaben-archiv/ausgaben-ab-2015/ausgabe/artikel/2017/2017-01/anforderungen-an-die-verordnung-und-anwendung-von-bedarfsmedikation-zur-gewahrleistung-von-arzneimitteltherapiesicherheit)). The 81%/92% documentation gaps come from geropsychiatric and psychiatric inpatient studies, not nursing homes.

### 4. Exercise and mobilisation (Mobilisation / Bewegungsförderung)

- **WHO 2020, age 65+** ([WHO 2020](https://iris.who.int/server/api/core/bitstreams/faa83413-d89e-4be9-bb01-b24671aef7ca/content)):
  - 150–300 min of moderate aerobic activity per week.
  - Muscle strengthening on ≥2 days per week.
  - Varied multicomponent training that emphasises functional balance and strength, on ≥3 days per week, to prevent falls.
  - Be "as physically active as their functional ability allows"; start small and increase gradually.
- **Programmes:**

  | Programme | Evidence | Caveat |
  |---|---|---|
  | Otago | Fall rate ratio 0.68 and 12-month death risk ratio 0.45 (7 trials, 1,503 people). Only 36.7% were still exercising ≥3×/week at 12 months ([Thomas 2010](https://pubmed.ncbi.nlm.nih.gov/20817938)) | Studied in people living at home, not in care homes |
  | Exercise in care facilities | Fall rate ratio 0.68 at the end of the programme, 1.02 after it stops; residents with cognitive impairment: RR 0.72 for falling ([Dyer 2025](https://pubmed.ncbi.nlm.nih.gov/40832852)) | Effect needs continued exercise |
  | Chair-based exercise | 25 studies, 1,388 people: handgrip +2.10 kg; 30-second chair stand +2.25 repetitions ([Klempel 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC7920319)) | Adults ≥50 in mixed settings; little long-term data |
  | Vivifrail (multicomponent) | Exercise level set by SPPB, walking speed and fall risk. Supervised 4-week blocks 3×/year helped institutionalised adults ([Izquierdo 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC12369211)) | Has individual prescription "passports" |

- **How programmes are individualised:**
  - Clinical Frailty Scale (CFS) from 1 to 9; WFG treats ≥4 as frail ([WFG 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9523684)). A commercial product that embeds the CFS may need a licence ([Dalhousie](https://www.dal.ca/sites/gmr/our-tools/permission-for-use.html)).
  - SPPB (balance, walking, chair rise) predicts mortality and admission to a nursing home ([Guralnik 1994](https://pubmed.ncbi.nlm.nih.gov/8126356)).
  - Gait speed below 0.8 m/s (1A). As an alternative, Timed Up and Go over 15 s (1B; the evidence is mixed).
  - For full assessment: Berg, Tinetti/POMA and SPPB; consider referral to a physiotherapist ([WFG 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9523684)).
- **Absolute contraindications (Vivifrail; to be confirmed by a doctor)** ([Vivifrail protocol](https://pmc.ncbi.nlm.nih.gov/articles/PMC7844975)):
  - heart attack in the last 3–6 months, or unstable angina;
  - uncontrolled arrhythmia; severe aortic stenosis; acute heart failure or respiratory failure;
  - blood pressure above 180/100 mmHg; acute thromboembolism;
  - uncontrolled orthostatic hypotension or diabetes;
  - fracture in the last month (no strength training).
- **Who decides in Austria:**
  - Physiotherapists set the physio diagnosis, goals and interventions ([MTDG §19](https://www.ris.bka.gv.at/eli/bgbl/i/2024/100/P19/NOR40264076)).
  - Physiotherapists can treat some cases without a doctor's referral since 1 Sept 2024. But acute treatment and social-insurance reimbursement still need a doctor's order (ärztliche Anordnung) ([Physio Austria 2026](https://www.physioaustria.at/sites/default/files/2026-03/Positionspapier%20Direktzugang_final.pdf)).
  - Registered nurses (DGKP) support daily activities and observe health status on their own authority ([GuKG §14](https://www.ris.bka.gv.at/eli/bgbl/i/1997/108/P14/NOR40185023)).
  - EU guidance counts software that recommends personalised rehabilitation exercises as medical device software ([MDCG 2019-11 rev.1](https://health.ec.europa.eu/document/download/b45335c5-1679-4c71-a91c-fc7a4d37f12b_en?filename=md_mdcg_2019_11_guidance_qualification_classification_software_en.pdf)).

### 5. Behaviour-change signals and early-warning tools

| Signal (change from the resident's usual state) | Clinical meaning | Source |
|---|---|---|
| New or worse confusion, slow responses, drowsiness | Possible delirium; the hypoactive form is often missed | [NICE CG103](https://www.nice.org.uk/guidance/cg103/chapter/recommendations) |
| Reduced mobility, needs more help walking or transferring | Delirium indicator; acute illness | [NICE CG103](https://www.nice.org.uk/guidance/cg103/chapter/recommendations), [Stop and Watch](https://www.ohsu.edu/sites/default/files/2019-03/INTERACT-Stop-and-Watch.pdf) |
| Eats or drinks less, weight change | Delirium indicator. ESPEN: treat all older people as at risk of low-intake dehydration and screen routinely for malnutrition | [NICE CG103](https://www.nice.org.uk/guidance/cg103/chapter/recommendations), [ESPEN 2022](https://pubmed.ncbi.nlm.nih.gov/35306388) |
| Sleep disturbance, withdrawal, agitation | Delirium indicators | [NICE CG103](https://www.nice.org.uk/guidance/cg103/chapter/recommendations) |
| New fall | Post-fall assessment, including precipitating illness | [WFG 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9523684) |
| Cloudy or smelly urine | Not a symptom of urinary tract infection; do not culture urine without symptoms | [AHRQ](https://www.ahrq.gov/nhguide/toolkits/determine-whether-to-treat/antibiotic-tool.html) |
| High NEWS2 (vital-sign score) | Among care-home residents admitted to hospital: 7-day death 14× more likely with a high score and 54× with a critically high score, compared with a low score. No evidence yet that NEWS2 measured in care homes improves care | [NIHR 2023](https://evidence.nihr.ac.uk/alert/news2-patient-score-can-predict-worsening-condition-in-care-home-residents/) |

**Tools in use:**
- **Stop and Watch:** a carer checklist that ends in "notify a nurse". Its licence says it "may not be resold or incorporated in software without permission of Florida Atlantic University" ([Stop and Watch](https://www.ohsu.edu/sites/default/files/2019-03/INTERACT-Stop-and-Watch.pdf)).
- **RESTORE2** (soft signs + NEWS2 + SBARD handover script): few homes used the full tool, and residential-care staff found NEWS2 complicated ([Nwolise 2024](https://journal.ilpnetwork.org/articles/10.31389/jltc.192)).
- **HealthCall:** staff record observations and are "not expected to interpret readings"; clinicians at a hub decide. Staff training took 90 minutes ([NIHR 2024](https://evidence.nihr.ac.uk/alert/care-home-app-reduced-residents-hospital-admissions/)).

### 6. Flag versus therapeutic decision

| Signal or rule | Source guideline | What the agent may show | Who decides |
|---|---|---|---|
| Active drug is on a PIM list | [PRISCUS 2.0](https://pmc.ncbi.nlm.nih.gov/articles/PMC10035347), [AT PIM list](https://pubmed.ncbi.nlm.nih.gov/22134410) | List name, version and entry text; adds the drug to the agenda of the next medication review | Treating doctor (Heimarzt/Hausarzt); pharmacist advises |
| Duration rule exceeded (PPI >8 weeks, risperidone >6 weeks, ibuprofen >1 week without PPI) | [PRISCUS 2.0](https://pmc.ncbi.nlm.nih.gov/articles/PMC10035347) | Start date, days on the drug, rule text | Doctor |
| STOPP or START criterion matched, including potential omissions | [STOPP/START v3](https://pubmed.ncbi.nlm.nih.gov/37256475) | Criterion ID and text, plus the data that matched (e.g. eGFR and its date) | Doctor |
| Fall recorded and FRIDs on the medication list | [WFG 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9523684) | "Post-fall assessment due; FRIDs present: …; request a medication review" | DGKP does the post-fall assessment; doctor decides on deprescribing |
| PRN doses exceed the ordered maximum or minimum interval, or reason/effect missing | [AkdÄ 2017](https://www.akdae.de/arzneimitteltherapie/arzneiverordnung-in-der-praxis/ausgaben-archiv/ausgaben-ab-2015/ausgabe/artikel/2017/2017-01/anforderungen-an-die-verordnung-und-anwendung-von-bedarfsmedikation-zur-gewahrleistung-von-arzneimitteltherapiesicherheit) | Count against the order, missing-field checklist, "order lacks a maximum dose: ask the prescriber" | DGKP gives doses within the order; doctor changes the order |
| Scheduled dose not signed off, or given outside its time window | [Barber 2009](https://pmc.ncbi.nlm.nih.gov/articles/PMC2762085), [Garratt 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC11729541) | Open items at shift handover (Dienstübergabe) with reason codes: refused, not available, held | DGKP in charge; ordering/pharmacy for drugs that are not available |
| Acute change in cognition, mobility, appetite, sleep or behaviour against the resident's baseline | [NICE CG103](https://www.nice.org.uk/guidance/cg103/chapter/recommendations) | "Change noted (who, when); a 4AT by competent staff is indicated." Never labels it "delirium" | 4AT by a competent practitioner; diagnosis by a doctor |
| Intake falling or weight changing | [ESPEN 2022](https://pubmed.ncbi.nlm.nih.gov/35306388) | Trend against baseline; "malnutrition screening due" | DGKP for nursing measures ([GuKG §14](https://www.ris.bka.gv.at/eli/bgbl/i/1997/108/P14/NOR40185023)); doctor for medical work-up |
| Suspected UTI (cloudy urine, confusion) | [AHRQ](https://www.ahrq.gov/nhguide/toolkits/determine-whether-to-treat/antibiotic-tool.html) | Minimum-criteria checklist showing which items are documented; "cloudy/smelly urine is not a criterion" | Doctor (antibiotics, urine culture) |
| Vital signs entered | [NIHR 2023](https://evidence.nihr.ac.uk/alert/news2-patient-score-can-predict-worsening-condition-in-care-home-residents/), [Nwolise 2024](https://journal.ilpnetwork.org/articles/10.31389/jltc.192) | NEWS2 total only if all 6 parameters were measured; the local escalation band; a draft SBARD call script | DGKP escalates; doctor or emergency service decides |
| Functional test due or changed (SPPB, gait speed, TUG, CFS) | [WFG 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9523684), [Izquierdo 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC12369211) | Last value, trend and re-test date; the physio plan as written; adherence log | Physiotherapist sets the programme ([MTDG §19](https://www.ris.bka.gv.at/eli/bgbl/i/2024/100/P19/NOR40264076)) |
| Exercise paused (e.g. recent fracture, blood pressure >180/100) or adherence gap | [Vivifrail protocol](https://pmc.ncbi.nlm.nih.gov/articles/PMC7844975), [Dyer 2025](https://pubmed.ncbi.nlm.nih.gov/40832852) | "Programme paused since …; benefit is not sustained without exercise: review with physio" | Doctor clears contraindications; physio restarts the programme |

## Implications for CarePilot

**What the agent should do:**
- **Rules are deterministic code, not LLM recall.** Each flag carries the list name, version, criterion ID and the input data it used, logged as a Langfuse span. Grok only explains a flag and routes it.
- **Few flags, delivered inside existing rituals.** Use the handover summary, the weekly medication-review list for the Heimarzt and the ward-round agenda, rather than pop-ups. This follows from the alert-burden evidence ([Gurwitz 2008](https://pubmed.ncbi.nlm.nih.gov/19093922), [Marasinghe 2015](https://bmjopen.bmj.com/content/5/5/e006539)).
- **Detect change against each resident's own baseline.** NICE asks for "recent" change, and Stop and Watch starts with "seems different than usual" ([NICE CG103](https://www.nice.org.uk/guidance/cg103/chapter/recommendations), [Stop and Watch](https://www.ohsu.edu/sites/default/files/2019-03/INTERACT-Stop-and-Watch.pdf)).
- **Voice agent:** capture observations as structured categories plus free text, read them back for confirmation, and store who reported and when. When it escalates, draft an SBARD message; a human sends it.
- **Exercise:** show the physio plan, sessions done and missed, re-test due dates and lapses. Benefit disappears when exercise stops ([Dyer 2025](https://pubmed.ncbi.nlm.nih.gov/40832852)).

**What the agent must not do:**
- Suggest a dose, start/stop/switch a drug, or say "safe to give another PRN".
- Name a diagnosis (delirium, UTI, infection) or suggest antibiotics or urine cultures.
- Rank residents by a fall-risk score. WFG recommends against screening ([WFG 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9523684)).
- Prescribe exercise type or intensity.
- Embed Stop and Watch or the CFS in a product without a licence.

**Data it needs:**
- Medication orders: substance or ATC code, dose, route, schedule, start date, regular vs PRN, and for PRN the reason, maximum single dose, minimum interval and maximum per day.
- Administration records: planned time, given time, status, reason code, staff member.
- eGFR/creatinine with dates, diagnoses and allergies.
- Vital signs (the 6 NEWS2 parameters), weight series and intake per shift.
- Falls log and baseline descriptors (cognition, mobility, sleep, appetite).
- Assessments: CFS, SPPB, gait speed, TUG, 4AT.
- Physio plan, contraindications with clearance date, care goals.

**Demo flows (fictional data):**
1. A handover summary with unsigned doses and PRN doses missing their effect.
2. "New confusion + drank less" → NICE change flag → SBARD draft to the doctor.
3. The PRISCUS rule for PPI >8 weeks → item on the medication-review agenda.

**Regulatory caveat:** turning patient-specific medication flags into a product makes CarePilot medical device software ([MDCG 2019-11 rev.1](https://health.ec.europa.eu/document/download/b45335c5-1679-4c71-a91c-fc7a4d37f12b_en?filename=md_mdcg_2019_11_guidance_qualification_classification_software_en.pdf)). The regulation research covers the details.

## Open questions

- Do Austrian homes still use the 2012 Austrian PIM list, or has PRISCUS 2.0 (which includes Austrian data) replaced it? `[UNVERIFIED]`
- What are the licence terms for embedding PRISCUS 2.0, STOPP/START v3 or Beers in software? Not checked.
- How does the Heimarzt receive information today (ELGA e-Medikation, phone, fax)? This decides where flags land.
- I found no trial of LLM-based or agent-based decision support in nursing homes. All the decision-support evidence above is rule-based alerting from 2006–2015, and my search was not exhaustive.
- NEWS2 and RESTORE2 have no validation in DACH care homes. Is a DACH equivalent in use? `[UNVERIFIED]`
- Which mobilisation and PRN tasks may assistant nursing grades (Pflegeassistenz / Pflegefachassistenz) take on by delegation? Not researched.

## Sources

- **Polypharmacy and PIM lists:** [Onder 2012, SHELTER](https://pubmed.ncbi.nlm.nih.gov/22219520) · [Mann 2013, Austrian nursing homes](https://pubmed.ncbi.nlm.nih.gov/23536016) · [Mann 2012, Austrian PIM list](https://pubmed.ncbi.nlm.nih.gov/22134410) · [Mann 2023, PRISCUS 2.0](https://pmc.ncbi.nlm.nih.gov/articles/PMC10035347) · [Pazan 2025, FORTA 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC12660370) · [O'Mahony 2023, STOPP/START v3](https://pubmed.ncbi.nlm.nih.gov/37256475) · [AGS 2023, Beers](https://www.americangeriatrics.org/media-center/news/many-older-adults-take-multiple-medications-updated-ags-beers-criteriar-will-help)
- **Reviews and decision support:** [Alldred 2016, Cochrane](https://pubmed.ncbi.nlm.nih.gov/26866421) · [Cole 2023, Cochrane](https://www.cochrane.org/evidence/CD008165_review-ways-healthcare-professionals-can-make-sure-older-people-are-given-suitable-medicines) · [Gurwitz 2008](https://pubmed.ncbi.nlm.nih.gov/19093922) · [Judge 2006](https://pmc.ncbi.nlm.nih.gov/articles/PMC1513672) · [Marasinghe 2015](https://bmjopen.bmj.com/content/5/5/e006539)
- **Medication errors:** [Barber 2009, CHUMS](https://pmc.ncbi.nlm.nih.gov/articles/PMC2762085) · [Garratt 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC11729541) · [AkdÄ 2017, Bedarfsmedikation](https://www.akdae.de/arzneimitteltherapie/arzneiverordnung-in-der-praxis/ausgaben-archiv/ausgaben-ab-2015/ausgabe/artikel/2017/2017-01/anforderungen-an-die-verordnung-und-anwendung-von-bedarfsmedikation-zur-gewahrleistung-von-arzneimitteltherapiesicherheit)
- **Exercise and falls:** [WHO 2020](https://iris.who.int/server/api/core/bitstreams/faa83413-d89e-4be9-bb01-b24671aef7ca/content) · [Dyer 2025, Cochrane](https://pubmed.ncbi.nlm.nih.gov/40832852) · [Thomas 2010, Otago](https://pubmed.ncbi.nlm.nih.gov/20817938) · [Klempel 2021, chair-based exercise](https://pmc.ncbi.nlm.nih.gov/articles/PMC7920319) · [Izquierdo 2021, ICFSR](https://pmc.ncbi.nlm.nih.gov/articles/PMC12369211) · [Vivifrail protocol](https://pmc.ncbi.nlm.nih.gov/articles/PMC7844975) · [Montero-Odasso 2022, WFG](https://pmc.ncbi.nlm.nih.gov/articles/PMC9523684) · [Guralnik 1994, SPPB](https://pubmed.ncbi.nlm.nih.gov/8126356) · [Dalhousie, CFS permission](https://www.dal.ca/sites/gmr/our-tools/permission-for-use.html)
- **Early warning:** [NICE CG103](https://www.nice.org.uk/guidance/cg103/chapter/recommendations) · [INTERACT Stop and Watch](https://www.ohsu.edu/sites/default/files/2019-03/INTERACT-Stop-and-Watch.pdf) · [Kane 2017, INTERACT RCT](https://pubmed.ncbi.nlm.nih.gov/28672291) · [Nwolise 2024, RESTORE2](https://journal.ilpnetwork.org/articles/10.31389/jltc.192) · [NIHR 2023, NEWS2](https://evidence.nihr.ac.uk/alert/news2-patient-score-can-predict-worsening-condition-in-care-home-residents/) · [NIHR 2024, HealthCall](https://evidence.nihr.ac.uk/alert/care-home-app-reduced-residents-hospital-admissions/) · [AHRQ minimum criteria](https://www.ahrq.gov/nhguide/toolkits/determine-whether-to-treat/antibiotic-tool.html) · [ESPEN 2022](https://pubmed.ncbi.nlm.nih.gov/35306388)
- **Law and regulation:** [GuKG §14](https://www.ris.bka.gv.at/eli/bgbl/i/1997/108/P14/NOR40185023) · [GuKG §15](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10011026&Paragraf=15) · [MTDG §19](https://www.ris.bka.gv.at/eli/bgbl/i/2024/100/P19/NOR40264076) · [Physio Austria 2026, direct access](https://www.physioaustria.at/sites/default/files/2026-03/Positionspapier%20Direktzugang_final.pdf) · [MDCG 2019-11 rev.1](https://health.ec.europa.eu/document/download/b45335c5-1679-4c71-a91c-fc7a4d37f12b_en?filename=md_mdcg_2019_11_guidance_qualification_classification_software_en.pdf)
