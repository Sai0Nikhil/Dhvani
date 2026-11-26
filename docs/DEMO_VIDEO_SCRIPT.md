# Dhavni — 3-Minute YouTube Video Demonstration Script
**Hackathon Track:** Healthcare Access — *India Runs on Voice* (Scaler × Wispr Flow)  
**Team:** Team Dhvani (Sai Nikhil Vukka, Naseera Faiza Shaik, Prof. Suryakanth V Gangashetty)  
**Strict Video Duration Limit:** $\le$ 3 minutes (180 seconds)  
**Target Video Time:** 2 minutes 50 seconds (170 seconds)

---

## Recording Checklist Before You Record
1. **Screen Resolution:** 1080p (1920×1080) or 1440p in fullscreen browser.
2. **Setup:** Have the web app open at `http://localhost:8000` (or your live Vercel URL).
3. **Audio:** Good microphone, test system sound so browser audio / Sarvam TTS is audible.
4. **Mouse Cursor:** Enable mouse halo or clear pointer in OBS / screen recorder.

---

## Scene-by-Scene Script & Timeline

### Scene 1: The Problem — Why Voice Agents Fail in Indian OPDs (0:00 – 0:30) [30s]
**Visual:**
- Start with camera on presenter or zoomed in on the Dhavni header & Kamla Devi Patient Card.
- Point to the phrase: *"The voice agent that waits for you"*.

**Spoken Voiceover (Presenter):**
> *"India has over 55 million citizens living with chronic respiratory illnesses like COPD, asthma, and post-TB lung damage. When 68-year-old Kamla Devi walks into a government Primary Health Centre with severe chest pain, she can barely speak three words before pausing for two to three seconds to catch her breath.*  
>  
> *Every existing conversational voice agent—from commercial IVRs to modern LLM agents—uses a fixed silence timeout of 700 to 900 milliseconds. The tragic result? The agent constantly cuts her off mid-sentence, causing panic, confusion, and clinical abandonment.*  
>  
> *Meet **Dhavni**: the first breath-aware, adaptive voice agent engineered for breathless Indian patients."*

---

### Scene 2: The Core Innovation — Three-Lane Live Comparison (0:30 – 1:25) [55s]
**Visual:**
- Select preset: **Kamla Devi (Breathless Cardiac Patient)**.
- Click the teal button: **"Play 15-Second Demo (1-Click)"**.
- Focus camera on the Three-Lane HUD:
  - Watch the incoming speech stream: *"Teen din se... seene mein dard... aur saans phoolti hai... chalne par"*.
  - Lane A flashes red badges: **"⚠️ CUT OFF SPEAKER"** (3 times).
  - Lane B flashes: **"⚠️ 2.5s PAUSE CUT OFF"** and dead air counter.
  - Lane C (Dhavni) stays green, holding the turn open.
- Hover over the **"Why is Dhavni Waiting?"** diagnostic breakdown showing $P_{90} \times 1.6$, mid-clause syntax bonus ($+600\text{ ms}$), and effort bonus ($+400\text{ ms}$).

**Spoken Voiceover (Presenter):**
> *"Watch what happens when the exact same breathless speech stream is fed into three parallel systems simultaneously:*  
>  
> *In **Lane A**, standard commercial agents cut Kamla Devi off three separate times. She never gets to finish her sentence.*  
>  
> *In **Lane B**, a fixed 2-second timeout still cuts her off during her 2.5-second breath pause, while wasting seconds of dead air during fluent speech.*  
>  
> *Now look at **Lane C — Dhavni**. Dhavni tracks Kamla's personal pause distribution live, estimating her 90th percentile pause ($P_{90}$). Because her sentence ended mid-clause without a terminal verb and her speech effort was elevated, Dhavni dynamically expanded its silence threshold to 3,200 milliseconds.*  
>  
> *Result? **Zero false cutoffs.** Dhavni waited patiently until she genuinely finished her thought."*

---

### Scene 3: Dialogue State Machine & Clinical Safety Guardrails (1:25 – 2:05) [40s]
**Visual:**
- Scroll down to the **Dialogue State Machine** & **Speech-Effort Dashboard**.
- Show the state stepper highlighting: `LISTENING` $\rightarrow$ `EFFORT RISING` $\rightarrow$ `SIMPLIFIED` $\rightarrow$ `RED FLAG`.
- Click **"Replay Audio"** to let the evaluator hear Dhavni's calming Indic reassurance:  
  *"घबराइए मत, मैं सुन रही हूँ। आराम से बताइए।"* (or Telugu *"తొందర లేదు, నేను వింటున్నాను"*).
- Point to the two large, high-contrast touch buttons: **हाँ (Yes)** and **नहीं (No)**.
- Point to the Red Flag banner: **"Priority escalated to URGENT. Alerting human clinician."**

**Spoken Voiceover (Presenter):**
> *"Dhavni does not just listen; it actively adapts its dialogue strategy. When our acoustic engine detects that pause-to-speech ratio exceeds 45%, Dhavni proactively reassures the patient in colloquial Hindi or Telugu:*  
> *'Ghabraiye mat, main sun rahi hoon. Aaram se bataiye.'*  
>  
> *It automatically collapses complex open-ended questions into single-clause binary inquiries with massive touch targets for breathless fingers.*  
>  
> *Crucially, our deterministic, zero-hallucination safety engine instantly flags red-flag symptoms like 'seene mein dard' or 'oopiri aadatledu', immediately escalating priority to URGENT without relying on unpredictable generative models."*

---

### Scene 4: Objective SOAP Intake Card & Interoperability (2:05 – 2:40) [35s]
**Visual:**
- Scroll to the **Clinician Intake Note (SOAP Card)**.
- Highlight **S (Subjective):** Patient words with English translation.
- Highlight **O (Objective):** Acoustic speech measurements (Speaking rate $1.2\text{ wps}$, Pause ratio $48\%$, Effort Index $72/100$, Cough bursts).
- Highlight the medical disclaimer: *"Supportive speech trends only; Dhavni never diagnoses."*
- Click **"Download JSON"** and quickly show the FHIR `ClinicalImpression` JSON.
- Click **"Read Back to Patient"** and show the patient correction workflow.

**Spoken Voiceover (Presenter):**
> *"For the overworked OPD doctor and community ASHA worker, Dhavni generates a structured clinical SOAP note.*  
>  
> *The Subjective section preserves the patient's exact regional words alongside an English translation. The Objective section supplies non-invasive acoustic telemetry—quantifying speaking rate collapse and breath-group duration—while clearly disclaiming that no medical diagnosis is made.*  
>  
> *With one tap, the note exports into standard HL7 FHIR format, ready to plug into Ayushman Bharat Digital Mission (ABDM) electronic health records, while a patient readback verification ensures full consent."*

---

### Scene 5: Zero-Key Resilience & Sarvam AI Integration (2:40 – 3:00) [20s]
**Visual:**
- Switch to terminal or point to the header badge:
  `🎙️ Voice: Sarvam AI (Bulbul)` or `🔊 Voice: Browser (Zero-Key)`.
- Show `docker-compose.yml` or the passing test suite (`12 tests passed`).

**Spoken Voiceover (Presenter):**
> *"Dhavni is engineered for real-world resilience. Evaluators can clone the repository and run `docker compose up` with **zero secret keys**—all algorithms and DSP run 100% locally in-browser.*  
>  
> *In production, setting `SARVAM_API_KEY` unlocks Sarvam AI's Saaras Indic ASR and Bulbul expressive neural voice.*  
>  
> *Dhavni: because in healthcare, the most empathetic thing an AI can do is simply wait. Thank you."*

---

## Tips for High Hackathon Score
- Keep energy confident, compassionate, and clear.
- Do not let the video exceed 3:00 (target 2:45–2:55).
- Mention **Team Dhvani** and **India Runs on Voice (Scaler × Wispr Flow)**.
- Upload to YouTube as **Unlisted** or **Public**, titled:  
  `Dhavni — The Voice Agent That Waits for You | India Runs on Voice Hackathon Demo`
