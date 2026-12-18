# 02 – Resident profile & care documentation: contents and standards

Scope: what a nursing-home resident record contains in Austria/DACH, which assessment instruments go into it, how daily observations and doctors' orders are recorded, how this maps to HL7 FHIR and ELGA, and where biography work fits in. It ends with a minimal profile schema for the CarePilot demo. Research date: 2026-12-18.

## Key findings

- **Austrian law only sets a minimum for nursing records.** Nurses must document every nursing measure they carry out. The record must contain at least the nursing history (Pflegeanamnese), nursing diagnosis (Pflegediagnose), care plan (Pflegeplanung) and the measures taken (Pflegemaßnahmen). Residents, their legal representatives and people they authorise can inspect it and get the first copy free ([GuKG § 5](https://www.ris.bka.gv.at/Dokumente/Bundesnormen/NOR40264584/NOR40264584.html)).
- **Vienna's nursing-home law lists the fields the home must record for each resident.** Identity, admission date and reason, trusted person or legal representative, the main responsible nurses, general health, ADLs "taking the biography into account", history, diagnosis and therapy, goals, the measures that serve those goals, freedom restrictions under HeimAufG, and the Pflegegeld level. The record must be kept 10 years after the stay ends ([WWPG § 17](https://www.jusline.at/gesetz/wwpg/paragraf/17)).
- **Germany's "Strukturmodell" (EinSTEP) slims documentation down to 4 elements:**
  1. The structured information collection (SIS®), with Field A (the resident's own view), Field B (six topic fields, Themenfelder) and Field C (a risk matrix covering pressure ulcer, falls, incontinence, pain and nutrition).
  2. A 24-hour plan of measures (Maßnahmenplan).
  3. A report sheet (Berichteblatt) that records **only deviations and events**.
  4. Targeted evaluation.

  ([EinSTEP Strukturen](https://www.ein-step.de/strukturen); [EinSTEP 3.1, 2026](https://cdn.prod.website-files.com/66867cfecea6f93a2305684f/69c54737566a803fbeb73e0f_EinSTEP-Information-%20und%20Schulungsunterlagen%203.1%20(EinSTEP-Internetseite%2002.2026).pdf))
- **Since July 2024 the GuKG no longer requires doctors' orders (ärztliche Anordnung) to be written.** The 2024 amendment also dropped the rule that nurses document carrying the order out. The trade union federation ÖGB criticised this as a step back for traceability ([ÖGB on the GuKG amendment 2024](https://www.oegb.at/content/dam/oegb/downloads/OEGB_Grundlageninfo_GuKG-Novelle%202024.pdf)). A "general order" (generelle Anordnung) is now allowed for standardised monitoring measures ([GuKG § 15](https://ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10011026&Paragraf=15)). Doctors must still keep their own records, including the medicines used ([ÄrzteG § 51](http://www.ris.bka.gv.at/Dokumente/Bundesnormen/NOR40279710/NOR40279710.html)).
- **As-needed medication (PRN, Bedarfsmedikation) is the highest-risk order type.** Austria's National Preventive Mechanism (NPM, run by the Volksanwaltschaft) allows nurses to give it only if the doctor's criteria for timing and dose are unambiguous ([Volksanwaltschaft NPM](https://volksanwaltschaft.gv.at/fileadmin/user_upload/Downloads/Berichte/PB/Empfehlungen_des_NPM_2025.pdf)).
  - **What the order must state:** the reason for use (Bedarfsgrund), minimum and maximum single dose, maximum daily dose and minimum interval between doses ([AkdÄ](https://www.akdae.de/fileadmin/user_upload/akdae/Arzneimitteltherapie/AVP/Artikel/201701/039.pdf)).
  - **What each dose record must contain:** reason, dose, date and time, and the nurse who gave it; effect and tolerability are then monitored (same source).
- **Most standards say *when* to (re)assess, not how often:** at the start of care, when the situation changes, and at individually set intervals. This applies to falls ([DNQP falls](https://www.dnqp.de/fileadmin/HSOS/Homepages/DNQP/Dateien/Expertenstandards/Sturzprophylaxe/Sturz_2Akt_Auszug.pdf)), pressure ulcers ([DNQP pressure ulcer](https://www.dnqp.de/fileadmin/HSOS/Homepages/DNQP/Dateien/Expertenstandards/Dekubitusprophylaxe/Dekubitus_2Akt_Auszug.pdf)) and pain ([DNQP pain](https://www.dnqp.de/fileadmin/HSOS/Homepages/DNQP/Dateien/Expertenstandards/Schmerzmanagement/Schmerz-Akt2020_Auszug.pdf)). Exceptions with a fixed rhythm: the nutrition screen MNA every 3 months ([MNA FAQ](https://www.mna-elderly.com/faq)) and interRAI LTCF on admission and every 3 months ([CIHI](https://www.cihi.ca/sites/default/files/document/about-interrai-ltcf-assessment-infosheet-en.pdf)).
- **Delirium needs daily watching.** Everyone in long-term care should be observed at least daily for recent changes or fluctuations. If signs appear, assess with the 4AT ([NICE CG103](https://www.nice.org.uk/guidance/cg103/chapter/Recommendations)). A 4AT score of 4 or more means "possible delirium" and should prompt a clinical assessment ([4AT FAQ](https://www.the4at.com/4at-faq)).
- **ELGA access and Austria's FHIR status:**
  - Austrian nursing homes can read a resident's ELGA data (Austria's electronic health record) from admission until 90 days after discharge. e-Medikation (ELGA's medication service) keeps prescribed and dispensed drugs for 18 months ([ELGA for care facilities](https://www.elga.gv.at/fach-infos/fach-infos-gda/pflegeeinrichtungen/)).
  - ELGA exchanges data as HL7 CDA documents ([ELGA e-Medikation FHIR IG](https://fhir.hl7.at/r5-ELGA-e-medikation-main/intro_de.html)). FHIR guides from HL7 Austria exist but some are still CI builds ([HL7 Austria IG registry](https://fhir.hl7.at/)).
- **ELGA already defines a nursing summary for handovers between institutions.** The CDA nursing situation report (Pflegesituationsbericht) has these sections: nursing diagnoses, mobility, personal care and dressing, nutrition, elimination, skin, breathing, sleep, pain, orientation and consciousness, social situation and behaviour, communication, role and meaning, vital signs, treatment-relevant information, medication administration, and legal documents such as advance directives (Patientenverfügung). Risks get their own highlighted subsection ([Pflegesituationsbericht IG v2.06.3](https://www.gesundheit.gv.at/dam/jcr:bd69439e-cd6e-4546-b850-8f191ff8ee52/Implementierungsleitfaden_Pflegesituationsbericht_V2.06.3.pdf)).
- **Biography and preferences are a regulatory and guideline expectation, not an optional extra.**
  - NICE recommends a structured tool for the likes and dislikes, routines and personal history of people with dementia ([NICE NG97](https://www.nice.org.uk/guidance/ng97/chapter/Recommendations)).
  - Germany's dementia expert standard requires capturing preferences and competences at the start of care, together with relatives ([DNQP dementia](https://www.dnqp.de/fileadmin/HSOS/Homepages/DNQP/Dateien/Expertenstandards/Demenz/Demenz_1Akt_Auszug.pdf)).
  - Austria's NPM recommends well-founded biographies as a way to avoid medication used as a restraint ([Volksanwaltschaft NPM](https://volksanwaltschaft.gv.at/fileadmin/user_upload/Downloads/Berichte/PB/Empfehlungen_des_NPM_2025.pdf)).

## Details

### 1. Documentation structure in DACH nursing homes

**Austria**

- **Nursing process (Pflegeprozess).** GuKG § 5(2) explicitly names four parts the record must contain: Pflegeanamnese → Pflegediagnose → Pflegeplanung → Pflegemaßnahmen ([GuKG § 5](https://www.ris.bka.gv.at/Dokumente/Bundesnormen/NOR40264584/NOR40264584.html)). A 10-year retention period is written into the law only for nurses working freelance (§ 5(4)).
- **Home operator duties (Vienna).** The home operator (Heimträger) keeps one record per resident that covers nursing, medical and therapeutic measures. The record must be confidential and protected against misuse ([WWPG § 17](https://jusline.at/gesetz/wwpg/paragraf/17); official consolidated text in [RIS](https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=LrW&Gesetzesnummer=20000277)). The other eight federal states have their own nursing-home acts; I did not check those `[UNVERIFIED]`.
- **Care allowance level (Pflegegeld).** The level is recorded in the resident file (WWPG § 17(3)8). There are 7 levels. Level 1 starts at more than 65 hours of care need per month; levels 5–7 need more than 180 hours plus additional criteria. Dementia adds a lump-sum supplement for complicating factors (Erschwerniszuschlag) ([BPGG § 4](https://ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008859&Paragraf=4)).

**Germany: Strukturmodell / SIS®**

The model runs a 4-phase nursing process: information collection → planning → implementation → evaluation. It deliberately leaves out steps 2–3 (nursing diagnosis and goals) of the classic 6-phase model ([EinSTEP Strukturen](https://www.ein-step.de/strukturen)).

*Inference:* An Austrian product should therefore keep a nursing-diagnosis field, because GuKG § 5(2) requires one.

| SIS element | Content | Source |
|---|---|---|
| Field A | The resident's own view: "Was bewegt Sie im Augenblick? Was brauchen Sie? Was können wir für Sie tun?" ("What is on your mind right now? What do you need? What can we do for you?") | [EinSTEP 3.1](https://cdn.prod.website-files.com/66867cfecea6f93a2305684f/69c54737566a803fbeb73e0f_EinSTEP-Information-%20und%20Schulungsunterlagen%203.1%20(EinSTEP-Internetseite%2002.2026).pdf) |
| Field B: TF1–TF6 | 1. Cognitive and communicative abilities<br>2. Mobility<br>3. Illness-related demands and burdens<br>4. Self-care<br>5. Living in social relationships<br>6. Living situation (Wohnen/Häuslichkeit) in residential care<br>Based on the areas of the German care-needs assessment (Begutachtungsinstrument) | same; [EinSTEP Strukturen](https://www.ein-step.de/strukturen) |
| Field C (risk matrix) | Per topic field, yes/no for pressure ulcer, falls, incontinence, pain and nutrition, plus whether further assessment is needed | [EinSTEP 3.1](https://cdn.prod.website-files.com/66867cfecea6f93a2305684f/69c54737566a803fbeb73e0f_EinSTEP-Information-%20und%20Schulungsunterlagen%203.1%20(EinSTEP-Internetseite%2002.2026).pdf) |
| Maßnahmenplan | Care, support, risk-management and medical-care measures (Behandlungspflege) laid out along the 24-hour day | [EinSTEP Strukturen](https://www.ein-step.de/strukturen) |
| Berichteblatt | Only deviations from the plan, acute changes, events and time-limited observation periods. Medical-care tasks are still signed off one by one, for liability reasons | same |
| Evaluation | Targeted rather than routine. The "small circle" (adjust the plan of measures) is the normal case; SIS is redone only after serious changes | same |

EinSTEP also notes that assessment instruments *support* professional judgement and never replace it ([EinSTEP 3.1](https://cdn.prod.website-files.com/66867cfecea6f93a2305684f/69c54737566a803fbeb73e0f_EinSTEP-Information-%20und%20Schulungsunterlagen%203.1%20(EinSTEP-Internetseite%2002.2026).pdf)).

### 2. Assessment instruments

| Instrument | Measures | Scoring | How often | Source |
|---|---|---|---|---|
| Barthel Index (ADL) | Physical self-care | 10 items, 0–100. 0–30 = largely dependent; 100 = fully independent. Scored from observing the resident over ≥24 h; the Hamburg manual (Hamburger Manual) is the binding scoring rule in German coding | No interval set in the sources; *inference:* on admission and on change | [KCG](https://www.kcgeriatrie.de/assessments-in-der-geriatrie/assessmentbereiche/selbstversorgung) |
| interRAI LTCF (successor of RAI-MDS) | Comprehensive: function, cognition, mood, social life and preferences. Produces Clinical Assessment Protocols (CAPs), outcome scales and quality indicators | Many items | Admission (in Canada by day 4), then every 3 months | [CIHI](https://www.cihi.ca/sites/default/files/document/about-interrai-ltcf-assessment-infosheet-en.pdf); [CIHI timelines](https://www.cihi.ca/en/interrai-implementation-toolkit/understanding-interrai-ltcf-interrai-hc-and-interrai-ca/interrai-assessment-types-and-timelines) |
| Fall risk (DNQP standard) | Screening, then a deeper look at person-, medication- and environment-related risk factors. The standard defines risk factors, not a named score | — | At the start of care, on change, after every fall, at individual intervals. Every fall is documented and analysed | [DNQP falls 2022](https://www.dnqp.de/fileadmin/HSOS/Homepages/DNQP/Dateien/Expertenstandards/Sturzprophylaxe/Sturz_2Akt_Auszug.pdf) |
| Braden Scale | Pressure-ulcer risk | 6 subscales: sensory perception, moisture, activity, mobility, friction/shear, nutrition | Per DNQP: at start, at individual intervals, and immediately when mobility changes | [Bergstrom 1987](https://pubmed.ncbi.nlm.nih.gov/3299278/); [DNQP](https://www.dnqp.de/fileadmin/HSOS/Homepages/DNQP/Dateien/Expertenstandards/Dekubitusprophylaxe/Dekubitus_2Akt_Auszug.pdf) |
| Pain: self-report, or PAINAD (German: BESD) observation scale | Pain intensity. PAINAD is for people who cannot report pain themselves | PAINAD: 5 items, 0–10. German BESD observed for 2 minutes during care | Screening at the start of care, repeated at individual intervals | [DNQP pain](https://www.dnqp.de/fileadmin/HSOS/Homepages/DNQP/Dateien/Expertenstandards/Schmerzmanagement/Schmerz-Akt2020_Auszug.pdf); [Warden 2003](https://pubmed.ncbi.nlm.nih.gov/12807591/); [Basler 2006](https://pubmed.ncbi.nlm.nih.gov/16850304/) |
| MNA-SF → full MNA | Risk of malnutrition | Short form (MNA-SF) on admission; full MNA if the score is below 12 | Every 3 months | [MNA FAQ](https://www.mna-elderly.com/faq) |
| MMSE (German: MMST) | Cognition | 0–30. 24–30 = none or mild impairment; 17–23 = moderate; ≤16 = severe. Takes 5–15 minutes | No interval in the sources; *inference:* baseline, then when indicated | [Folstein 1975](https://pubmed.ncbi.nlm.nih.gov/1202204/); [KCG](https://www.kcgeriatrie.de/assessments-in-der-geriatrie/assessmentbereiche/kognition) |
| Delirium: daily observation + 4AT (or CAM) | Acute change in cognition, perception or function | 4AT: 0–12; ≥4 = possible delirium. Takes under 2 minutes | Observe daily; use the 4AT when signs appear | [NICE CG103](https://www.nice.org.uk/guidance/cg103/chapter/Recommendations); [4AT](https://www.the4at.com/4at-faq); [CAM](https://pubmed.ncbi.nlm.nih.gov/2240918/) |
| Behaviour in dementia | Working theories about what the person experiences and why they behave as they do ("Verstehenshypothesen"). Progress notes must be traceable | Free text | Ongoing | [DNQP dementia](https://www.dnqp.de/fileadmin/HSOS/Homepages/DNQP/Dateien/Expertenstandards/Demenz/Demenz_1Akt_Auszug.pdf) |

### 3. Daily tracking, doctors' orders and medication plans

**Daily items** — vital signs, fluid and food intake, sleep, mobility, mood and behaviour, continence, wounds:

- **What goes on the Berichteblatt.** Under SIS only deviations, events and time-limited observation protocols are written there. Example from EinSTEP: monitoring orientation right after a resident moves in ([EinSTEP 3.1](https://cdn.prod.website-files.com/66867cfecea6f93a2305684f/69c54737566a803fbeb73e0f_EinSTEP-Information-%20und%20Schulungsunterlagen%203.1%20(EinSTEP-Internetseite%2002.2026).pdf)).
- **Vital-sign codes.** The FHIR R4 vital-signs profile fixes LOINC codes: heart rate 8867-4, blood pressure panel 85354-9, temperature 8310-5, SpO₂ 59408-5, body weight 29463-7, respiratory rate 9279-1 ([FHIR vital signs](https://hl7.org/fhir/R4/observation-vitalsigns.html)).
- **Measurement frequency.** For monitoring, GuKG § 15(1) allows a general physician order ([GuKG § 15](https://ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10011026&Paragraf=15)). No source gives a statutory frequency for vital signs; it comes from the order or the care plan `[UNVERIFIED]`.

**Orders and medication**

- **Doctor's record.** The doctor documents diagnosis, course of illness and therapies, including the drugs used and their identification data. Diagnoses must use the classification set by ministerial regulation ([ÄrzteG § 51](http://www.ris.bka.gv.at/Dokumente/Bundesnormen/NOR40279710/NOR40279710.html)); in practice that is ICD-10 `[UNVERIFIED]`.
- **Written orders.** The GuKG no longer requires them (since 2024), but unions consider them "unabdingbar" (indispensable) ([ÖGB](https://www.oegb.at/content/dam/oegb/downloads/OEGB_Grundlageninfo_GuKG-Novelle%202024.pdf)). The NPM's nursing-home recommendation (2014) requires unambiguous physician criteria for PRN. Its 2017 hospital and psychiatry recommendation requires PRN orders to be "präzise" (precise) ([Volksanwaltschaft NPM](https://volksanwaltschaft.gv.at/fileadmin/user_upload/Downloads/Berichte/PB/Empfehlungen_des_NPM_2025.pdf)).
- **Medication-plan format (DACH reference).** Germany's national medication plan (BMP, v2.8, 2025) gives per entry: active ingredient or brand, strength and form, a dose scheme of morning–noon–evening–night (W-X-Y-Z) or free text, instructions and reason. Entries can be grouped, e.g. under PRN ([KBV BMP spec](https://www.kbv.de/documents/infothek/rechtsquellen/weitere-vertraege/praxen/medikationsplan/medikationsplan-anlage-3.pdf)).
- **PRN order fields:** reason with how severe the symptom must be, contraindications, initial and maximum single dose, maximum daily or cumulative dose, minimum interval, and validity period or review date ([AkdÄ](https://www.akdae.de/fileadmin/user_upload/akdae/Arzneimitteltherapie/AVP/Artikel/201701/039.pdf)).
- **PRN dose record:** reason, given or skipped, dose, date and time, the nurse; then check effect, side effects and vital signs (same source).

### 4. Interoperability

| Care concept (German) | FHIR R4 resource | Note |
|---|---|---|
| Stammdaten (master data) | [Patient](https://hl7.org/fhir/R4/patient.html) | — |
| Pflegeplan / Maßnahmenplan | [CarePlan](https://hl7.org/fhir/R4/careplan.html) | `activity` holds the planned measures |
| Pflegeziele (care goals) | [Goal](https://hl7.org/fhir/R4/goal.html) | — |
| Vitalwerte, assessment scores, Berichteblatt observations | [Observation](https://hl7.org/fhir/R4/observation.html) + [vital-signs profile](https://hl7.org/fhir/R4/observation-vitalsigns.html) | — |
| Ärztliche Medikamenten-Anordnung (medication order) | [MedicationRequest](https://hl7.org/fhir/R4/medicationrequest.html) | PRN = `Dosage.asNeeded[x]` + `maxDosePerPeriod` ([Dosage](https://hl7.org/fhir/R4/dosage.html)) |
| Verabreichung / Abzeichnung (administration / sign-off) | [MedicationAdministration](https://hl7.org/fhir/R4/medicationadministration.html) | Intended for administrations in care settings |
| Diagnosen, Pflegediagnosen | [Condition](https://hl7.org/fhir/R4/condition.html) | — |
| Allergien / Unverträglichkeiten (allergies / intolerances) | [AllergyIntolerance](https://hl7.org/fhir/R4/allergyintolerance.html) | — |

**Austria**

- **e-Medikation.** Its legal basis is GTelG 2012 § 16a. Documents (prescription, dispensing, medication list) are exchanged as CDA ([ELGA e-Medikation IG](https://fhir.hl7.at/r5-ELGA-e-medikation-main/intro_de.html)).
- **Nursing-home access.** Homes can access ELGA from admission until 90 days after discharge. e-Befund (ELGA's findings service) includes nursing discharge letters (pflegerische Entlassungsbriefe) from public hospitals ([ELGA](https://www.elga.gv.at/fach-infos/fach-infos-gda/pflegeeinrichtungen/)).
- **Pflegesituationsbericht.** The CDA guide is final (v2.06.3, 2021). Its "Hilfsmittel" section explicitly does **not** represent an order ([IG](https://www.gesundheit.gv.at/dam/jcr:bd69439e-cd6e-4546-b850-8f191ff8ee52/Implementierungsleitfaden_Pflegesituationsbericht_V2.06.3.pdf)). Whether it is in production use is `[UNVERIFIED]`.

### 5. Biography work (Biografiearbeit) and preferences

- **Legal anchor (Austria).** WWPG § 17(3)3 requires ADL information "unter Berücksichtigung der Biographie" (taking the biography into account) ([WWPG § 17](https://www.jusline.at/gesetz/wwpg/paragraf/17)). The NPM recommends biography work, validation and supportive care planning for residents with dementia ([Volksanwaltschaft NPM](https://volksanwaltschaft.gv.at/fileadmin/user_upload/Downloads/Berichte/PB/Empfehlungen_des_NPM_2025.pdf)).
- **Guidelines.**
  - NICE NG97 1.1.3: use a structured tool for likes, dislikes, routines and personal history. 1.4.1: activities should match the person's preferences. 1.4.3: consider group reminiscence therapy. Staff training should cover "the person as an individual, and their life story" ([NICE NG97](https://www.nice.org.uk/guidance/ng97/chapter/Recommendations)).
  - DNQP dementia 2026, criterion P1: capture support needs, preferences and competences at the start of care and when needed, involving relatives. Relatives supply biographical background, habits and values ([DNQP dementia](https://www.dnqp.de/fileadmin/HSOS/Homepages/DNQP/Dateien/Expertenstandards/Demenz/Demenz_1Akt_Auszug.pdf)).
- **Evidence.** Reminiscence therapy has small, inconsistent benefits. In care homes it probably slightly improves quality of life (SMD 0.46), and the MMSE improves by +1.87 points at the end of treatment ([Cochrane 2018](https://www.cochrane.org/evidence/CD001120_reminiscence-therapy-dementia)).
- **Why it matters for CarePilot (inference).** Biography turns behaviour into something staff can interpret, and lets suggestions be personal, for example music, routines and the right form of address.

## Implications for CarePilot

### Proposed minimal resident-profile schema (25 fields, fictional examples)

| # | Field | Example | Source standard | Update frequency |
|---|---|---|---|---|
| 1 | Identity + admission (name, birth date, sex, admitted on, reason) | "Maria K., 1938-04-02, F, 2026-03-01, after hip fracture" | [WWPG § 17(2)](https://www.jusline.at/gesetz/wwpg/paragraf/17); FHIR Patient | On admission |
| 2 | Trusted person / legal representative + contact | "Daughter Eva, +43 …" | WWPG § 17(2)4 | On change |
| 3 | Primary responsible nurse (Bezugspflege) | "DGKP Huber" | WWPG § 17(3)1 | On change |
| 4 | Pflegegeld level | 4 | WWPG § 17(3)8; [BPGG § 4](https://ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008859&Paragraf=4) | On official decision |
| 5 | Advance directive / legal documents | "Patientenverfügung: yes, no resuscitation" | [Pflegesituationsbericht § 4.4.2](https://www.gesundheit.gv.at/dam/jcr:bd69439e-cd6e-4546-b850-8f191ff8ee52/Implementierungsleitfaden_Pflegesituationsbericht_V2.06.3.pdf) | On change |
| 6 | Freedom-restricting measures (HeimAufG) | "none" / "bed rail, start–end" | WWPG § 17(3)7; [NPM](https://volksanwaltschaft.gv.at/fileadmin/user_upload/Downloads/Berichte/PB/Empfehlungen_des_NPM_2025.pdf) | Per event |
| 7 | Medical diagnoses (ICD-10) | "F01 vascular dementia; I10" | [ÄrzteG § 51](http://www.ris.bka.gv.at/Dokumente/Bundesnormen/NOR40279710/NOR40279710.html); FHIR Condition | Per physician update |
| 8 | Allergies / intolerances | "Penicillin – rash" | FHIR AllergyIntolerance | On discovery |
| 9 | Scheduled medication plan | "Ramipril 5 mg 1-0-0-0, hypertension" | [BMP](https://www.kbv.de/documents/infothek/rechtsquellen/weitere-vertraege/praxen/medikationsplan/medikationsplan-anlage-3.pdf); FHIR MedicationRequest | Per physician order |
| 10 | PRN orders | "Paracetamol 500 mg if NRS ≥4, max 4×/24 h, ≥6 h apart, review 2027-01" | [AkdÄ](https://www.akdae.de/fileadmin/user_upload/akdae/Arzneimitteltherapie/AVP/Artikel/201701/039.pdf); FHIR Dosage.asNeeded | Per physician order |
| 11 | Medication administrations (incl. PRN + effect) | "08:00 given, Nurse A; PRN 14:10, NRS 6→2" | AkdÄ; FHIR MedicationAdministration | Every dose |
| 12 | Other doctor's orders (monitoring, wound care) | "BP daily 08:00; dressing change Mon/Thu" | [GuKG § 15](https://ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10011026&Paragraf=15) | Per order |
| 13 | Resident's own view (SIS Field A) | "Wants to walk to the garden again" | [EinSTEP](https://www.ein-step.de/strukturen) | Admission + major change |
| 14 | Nursing diagnoses / problems | "Impaired walking" | [GuKG § 5(2)](https://www.ris.bka.gv.at/Dokumente/Bundesnormen/NOR40264584/NOR40264584.html); FHIR Condition | On evaluation |
| 15 | Care goals | "Walks 20 m with rollator by 2027-02" | WWPG § 17(3)5; FHIR Goal | On evaluation |
| 16 | Plan of measures (24 h) | "07:30 assist shower; 10:00 walking practice" | EinSTEP; GuKG § 5(2); FHIR CarePlan | On evaluation |
| 17 | Risk matrix flags | pressure ulcer N, falls Y, incontinence Y, pain Y, nutrition N | [EinSTEP 3.1 Field C](https://cdn.prod.website-files.com/66867cfecea6f93a2305684f/69c54737566a803fbeb73e0f_EinSTEP-Information-%20und%20Schulungsunterlagen%203.1%20(EinSTEP-Internetseite%2002.2026).pdf) | Admission + on change |
| 18 | Barthel Index | 45 | [KCG](https://www.kcgeriatrie.de/assessments-in-der-geriatrie/assessmentbereiche/selbstversorgung) | Admission + on change |
| 19 | Braden score | 14 | [Braden](https://pubmed.ncbi.nlm.nih.gov/3299278/); [DNQP](https://www.dnqp.de/fileadmin/HSOS/Homepages/DNQP/Dateien/Expertenstandards/Dekubitusprophylaxe/Dekubitus_2Akt_Auszug.pdf) | Individual interval + mobility change |
| 20 | MNA-SF + weight | 10 (at risk), 58 kg | [MNA](https://www.mna-elderly.com/faq) | Every 3 months |
| 21 | Cognition (MMSE) | 19 | [Folstein](https://pubmed.ncbi.nlm.nih.gov/1202204/) | Baseline + when indicated |
| 22 | Pain score (NRS or PAINAD/BESD) | PAINAD 3 | [DNQP pain](https://www.dnqp.de/fileadmin/HSOS/Homepages/DNQP/Dateien/Expertenstandards/Schmerzmanagement/Schmerz-Akt2020_Auszug.pdf) | Per plan + after PRN analgesic |
| 23 | Vital signs | BP 138/82, HR 76, T 36.8 | [FHIR vital signs](https://hl7.org/fhir/R4/observation-vitalsigns.html) | Per order |
| 24 | Report entries (Berichteblatt): deviations/events incl. falls, intake, sleep, mood, continence, wounds, delirium signs, 4AT | "Night: restless 02–04, 4AT 5 → doctor informed" | EinSTEP; [NICE CG103](https://www.nice.org.uk/guidance/cg103/chapter/Recommendations) | Per shift / event |
| 25 | Biography & preferences | "Former baker, wakes 05:30, loves Schlager, says 'Frau K.'" | [NICE NG97 1.1.3](https://www.nice.org.uk/guidance/ng97/chapter/Recommendations); [DNQP dementia](https://www.dnqp.de/fileadmin/HSOS/Homepages/DNQP/Dateien/Expertenstandards/Demenz/Demenz_1Akt_Auszug.pdf); WWPG § 17(3)3 | Admission + ongoing |

### What the agent should do

- **Build the shift handover (Dienstübergabe) from deviations, not from everything.** Use Berichteblatt entries since the last shift, active risk flags, PRN doses given and their effect, new or changed orders, and reassessments now due. This matches the SIS logic (deviations only) ([EinSTEP](https://www.ein-step.de/strukturen)).
- **Flag acute changes against the resident's baseline** (cognition, perception, function, sleep), with the 4AT as a *suggestion* ([NICE CG103](https://www.nice.org.uk/guidance/cg103/chapter/Recommendations)).
- **Track due dates.** MNA after 3 months; fall and pressure-ulcer reassessment after a fall or a change in mobility; PRN order review dates.
- **Personalise suggestions from field 25.** Activities should match the person's preferences ([NICE NG97 1.4.1](https://www.nice.org.uk/guidance/ng97/chapter/Recommendations)).
- **For PRN:** show the order's limits (doses used out of the maximum, time since the last dose) and prompt the nurse to record the effect ([AkdÄ](https://www.akdae.de/fileadmin/user_upload/akdae/Arzneimitteltherapie/AVP/Artikel/201701/039.pdf)).
- **Only draft documentation (e.g. from voice).** The nurse who carried out the measure reviews and signs it. Documentation is that person's legal duty ([GuKG § 5(1)](https://www.ris.bka.gv.at/Dokumente/Bundesnormen/NOR40264584/NOR40264584.html)).

### What the agent must not do

- **Never create, change or "interpret" doctors' orders or PRN criteria.** In nursing homes, PRN may only be given within unambiguous physician criteria. Nursing staff must not make discretionary diagnostic or therapeutic decisions of their own ([NPM, nursing homes 2014](https://volksanwaltschaft.gv.at/fileadmin/user_upload/Downloads/Berichte/PB/Empfehlungen_des_NPM_2025.pdf)).
- **Never present a score as a diagnosis.** Instruments support judgement but do not replace it ([EinSTEP 3.1](https://cdn.prod.website-files.com/66867cfecea6f93a2305684f/69c54737566a803fbeb73e0f_EinSTEP-Information-%20und%20Schulungsunterlagen%203.1%20(EinSTEP-Internetseite%2002.2026).pdf)). A 4AT of 4 or more means "assess clinically", not "delirium" ([4AT](https://www.the4at.com/4at-faq)).
- **Never suggest freedom restriction for fall prevention.** The DNQP falls standard rejects it ([DNQP falls](https://www.dnqp.de/fileadmin/HSOS/Homepages/DNQP/Dateien/Expertenstandards/Sturzprophylaxe/Sturz_2Akt_Auszug.pdf)).
- **Never connect to real ELGA or e-Medikation in the demo.** Access is legally bound to the treatment relationship and its time window ([ELGA](https://www.elga.gv.at/fach-infos/fach-infos-gda/pflegeeinrichtungen/)). Use fictional FHIR bundles only.

## Open questions

- **Other federal states.** The equivalents of WWPG § 17 in the other eight Heimgesetze were not checked.
- **GÖG guidance not read.** The GÖG "Arbeitshilfe Pflegedokumentation 2017", Austria's federal recommendation on structuring nursing documentation, returned HTTP 403. Its recommended long-term-care structure is unread.
- **Which instruments Austrian homes actually use** (Barthel, interRAI, in-house forms) is not established, and neither is whether any instrument is mandated by a federal state `[UNVERIFIED]`.
- **Orders in practice after the 2024 amendment.** How Austrian homes now document orders (still written, or e-orders via the home's software?) is unknown.
- **ELGA status.** Is the Pflegesituationsbericht in production? Can nursing homes write to e-Medikation, or only read it?
- **FHIR baseline.** Should the demo target FHIR R4 (most tooling) or R5 (the HL7 Austria Core R5 v2.1.0 build)? This needs a team decision.

## Sources

1. GuKG § 5 Pflegedokumentation — https://www.ris.bka.gv.at/Dokumente/Bundesnormen/NOR40264584/NOR40264584.html
2. GuKG § 15 Kompetenzen bei medizinischer Diagnostik und Therapie — https://ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10011026&Paragraf=15
3. ÖGB, Grundlageninfo GuKG-Novelle 2024 — https://www.oegb.at/content/dam/oegb/downloads/OEGB_Grundlageninfo_GuKG-Novelle%202024.pdf
4. Wiener Wohn- und Pflegeheimgesetz § 17 — https://www.jusline.at/gesetz/wwpg/paragraf/17 (RIS: https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=LrW&Gesetzesnummer=20000277)
5. ÄrzteG 1998 § 51 — http://www.ris.bka.gv.at/Dokumente/Bundesnormen/NOR40279710/NOR40279710.html
6. Bundespflegegeldgesetz § 4 — https://ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10008859&Paragraf=4
7. Volksanwaltschaft, Empfehlungen des NPM (2025) — https://volksanwaltschaft.gv.at/fileadmin/user_upload/Downloads/Berichte/PB/Empfehlungen_des_NPM_2025.pdf
8. EinSTEP, Strukturen — https://www.ein-step.de/strukturen
9. EinSTEP Informations- und Schulungsunterlagen 3.1 (Feb 2026) — https://cdn.prod.website-files.com/66867cfecea6f93a2305684f/69c54737566a803fbeb73e0f_EinSTEP-Information-%20und%20Schulungsunterlagen%203.1%20(EinSTEP-Internetseite%2002.2026).pdf
10. AkdÄ, Anforderungen an Verordnung und Anwendung von Bedarfsmedikation (AVP 2017) — https://www.akdae.de/fileadmin/user_upload/akdae/Arzneimitteltherapie/AVP/Artikel/201701/039.pdf
11. KBV, Spezifikation Bundeseinheitlicher Medikationsplan v2.8 — https://www.kbv.de/documents/infothek/rechtsquellen/weitere-vertraege/praxen/medikationsplan/medikationsplan-anlage-3.pdf
12. DNQP Expertenstandards (excerpts): falls 2022, pressure ulcer 2017, pain 2020, dementia 2026 — https://www.dnqp.de/expertenstandards-und-auditinstrumente
13. KCG (Medizinischer Dienst), Barthel-Index & MMST — https://www.kcgeriatrie.de/assessments-in-der-geriatrie/assessmentbereiche/selbstversorgung
14. CIHI, About the interRAI LTCF Assessment — https://www.cihi.ca/sites/default/files/document/about-interrai-ltcf-assessment-infosheet-en.pdf
15. Instrument papers (PubMed): Bergstrom 1987 Braden; Warden 2003 PAINAD; Basler 2006 BESD; Folstein 1975 MMSE; Inouye 1990 CAM — https://pubmed.ncbi.nlm.nih.gov/3299278/ · /12807591/ · /16850304/ · /1202204/ · /2240918/
16. MNA FAQ (Nestlé Nutrition Institute) — https://www.mna-elderly.com/faq
17. 4AT FAQ — https://www.the4at.com/4at-faq
18. NICE CG103 Delirium — https://www.nice.org.uk/guidance/cg103/chapter/Recommendations
19. NICE NG97 Dementia — https://www.nice.org.uk/guidance/ng97/chapter/Recommendations
20. Cochrane, Reminiscence therapy for dementia (Woods 2018) — https://www.cochrane.org/evidence/CD001120_reminiscence-therapy-dementia
21. ELGA, Fachinformationen für Pflegeeinrichtungen — https://www.elga.gv.at/fach-infos/fach-infos-gda/pflegeeinrichtungen/
22. ELGA CDA Implementierungsleitfaden Pflegesituationsbericht v2.06.3 — https://www.gesundheit.gv.at/dam/jcr:bd69439e-cd6e-4546-b850-8f191ff8ee52/Implementierungsleitfaden_Pflegesituationsbericht_V2.06.3.pdf
23. ELGA e-Medikation FHIR IG (HL7 Austria) + IG registry — https://fhir.hl7.at/r5-ELGA-e-medikation-main/intro_de.html · https://fhir.hl7.at/
24. HL7 FHIR R4 resources (Patient, CarePlan, Goal, Observation, vital signs, MedicationRequest, Dosage, MedicationAdministration, Condition, AllergyIntolerance) — https://hl7.org/fhir/R4/resourcelist.html
