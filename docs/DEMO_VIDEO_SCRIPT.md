# Dhavni — 3-Minute YouTube Video Demonstration Script
**Hackathon Track:** Healthcare Access — *India Runs on Voice* (Scaler × Wispr Flow)  
**Team:** Team Dhvani (Sai Nikhil Vukka, Naseera Faiza Shaik, Prof. Suryakanth V Gangashetty)  
**Strict Video Duration Limit:** $\le$ 3 minutes (180 seconds)  
**Target Video Time:** 2 minutes 50 seconds (170 seconds)

---

## 🎬 Production & Recording Guidelines
1. **Resolution:** 1080p (1920×1080) in browser fullscreen (`F11`).
2. **Audio:** High-quality microphone, clean input, no background music over speech.
3. **Subtitles:** **Mandatory English subtitles** whenever Hindi or Telugu is spoken so judges follow effortlessly.
4. **Camera:** Keep camera off or small in the corner—the software prototype is the star.
5. **Flow Synergy:** Mention Wispr Flow's place in the voice ecosystem.

---

## ⏱️ Scene-by-Scene Script & Timeline

### Scene 1: The Hook — A Real Breathless Cutoff (0:00 – 0:20) [20s]
**Visual:**
- Start directly on the screen (no static slides or logos).
- Show Lane A (Fixed 700 ms Silence Timeout).
- Speaker speaks with a simulated breath gasp into the mic or plays the first audio chunk:
  *"Teen din se..."* $\rightarrow$ **[gasp / 1.5s breath pause]**
- The screen instantly flashes red: **⚠️ CUT OFF SPEAKER**.

**Spoken Voiceover (Presenter):**
> *"Listen to that cutoff.*  
>  
> *When an elderly, breathless patient with COPD or acute chest pain tries to speak at an Indian OPD, they can’t speak continuously. They pause for two to three seconds just to breathe.*  
>  
> *Every standard voice interface uses a fixed 700-millisecond silence timer. The tragic result? The machine cuts them off mid-sentence every single time.*  
>  
> *Wispr Flow revolutionized voice for fluent speakers with miraculous speed. But who speaks for the breathless? Meet **Dhavni**: the voice agent that waits for you."*

---

### Scene 2: The Core Innovation — Three-Lane Live Benchmark (0:20 – 1:05) [45s]
**Visual:**
- Preset: **Kamla Devi (68, Breathless Cardiac Intake)**.
- Click **"Play 15-Second Demo (1-Click)"**.
- Show the 3 lanes reacting to the exact same audio stream:
  - **Lane A (Fixed 700ms):** Flashes red 3 times (**3 False Cutoffs**).
  - **Lane B (Fixed 2000ms):** Cut off on the 2.5s breath pause + 2.0s of dead air on fluent turns.
  - **Lane C (Dhavni):** Threshold number animates live ($1500\text{ ms} \rightarrow 2200\text{ ms} \rightarrow 3200\text{ ms}$), holding the turn open with **0 False Cutoffs**.
- Click **"Why is Dhavni Waiting?"** to show the live inputs:
  - Personal $P_{90}$ pause baseline ($1.6 \times P_{90}$)
  - Mid-clause syntactic bonus ($+600\text{ ms}$ because sentence ended without terminal verb *"hai"*)
  - Speech-effort compensation ($+400\text{ ms}$)

**Spoken Voiceover (Presenter):**
> *"Here is the exact same audio stream feeding three parallel lanes simultaneously.*  
>  
> *Lane A’s fixed 700 ms timer cuts Kamla Devi off three separate times. Lane B’s 2-second timer still cuts her off during her 2.5-second breath pause, while introducing agonizing dead air during fluent speech.*  
>  
> *Now watch Lane C — Dhavni. Dhavni estimates Kamla’s personal 90th-percentile pause ($P_{90}$) online. Because her speech ended mid-clause without a terminal verb and her vocal effort was rising, Dhavni dynamically broadened its silence window to 3,200 ms.*  
>  
> *Zero false cutoffs on this test timeline. Dhavni held the channel open until she genuinely finished her thought."*

---

### Scene 3: Live Mic & Adaptive State Machine (1:05 – 1:45) [40s]
**Visual:**
- Switch to **Live Mic** mode (labeled *"Simulated Breathlessness"*).
- Point to the 2-second ambient noise calibration banner (*-48 dB noise floor*).
- Speak with deliberate breath pauses.
- Show the **Dialogue State Stepper** advance: `LISTENING` $\rightarrow$ `EFFORT RISING` $\rightarrow$ `SIMPLIFIED`.
- Click **"Replay Audio"** to hear Dhavni speak:  
  *"घबराइए मत, मैं सुन रही हूँ। आराम से बताइए।"*  
  *(English Subtitle: "Don't worry, I am listening. Take your time.")*
- Toggle language to **తెలుగు (Telugu)** to show the instant language shift:  
  *"తొందర లేదు, నేను వింటున్నాను. నిదానంగా చెప్పండి."*
- Highlight the **Haan / Nahi (Yes / No)** large touch buttons.

**Spoken Voiceover (Presenter):**
> *"In live mic mode, Dhavni first calibrates a 2-second ambient noise floor to reject ward ceiling fan hum.*  
>  
> *When our acoustic telemetry detects pause ratio exceeding 45%, Dhavni doesn’t rush the patient. It speaks calming reassurance in colloquial Hindi or Telugu:*  
> *'Ghabraiye mat, main sun rahi hoon. Aaram se bataiye.'*  
>  
> *It instantly collapses complex open-ended questions into single-clause binary questions with large touch targets for breathless hands."*

---

### Scene 4: Deterministic Red Flags & Clinician SOAP Card (1:45 – 2:25) [40s]
**Visual:**
- Highlight red-flag symptom match: *"seene mein dard"* (chest pain).
- Show the red banner: **"Priority escalated to URGENT. Alerting human clinician."**
- Scroll to the **Clinician Intake Note (SOAP Card)**:
  - **S (Subjective):** Regional patient transcript + English translation.
  - **O (Objective):** Supportive speech trends against patient baseline (Speaking rate $1.2\text{ wps}$, Pause ratio $48\%$, Effort Index $72/100$, 2 cough bursts).
  - Prominent disclaimer: *"Supportive speech trends only; Dhavni never diagnoses."*
- Click **"Download JSON"** (FHIR-aligned `ClinicalImpression`).
- Click **"Read Back to Patient"** and show the patient voice-correction workflow: *"That's wrong"*.

**Spoken Voiceover (Presenter):**
> *"For safety, Dhavni never uses generative LLMs for medical triage. Deterministic keyword matching scans for acute red flags like 'seene mein dard' or 'oopiri aadatledu', immediately escalating priority to URGENT.*  
>  
> *For the OPD physician and community ASHA worker, Dhavni compiles a structured SOAP note. The subjective words are preserved in their native dialect with an English translation, accompanied by non-diagnostic vocal trend telemetry.*  
>  
> *With one tap, the note exports in standard FHIR-aligned JSON for Ayushman Bharat integration, while a patient readback verification ensures full informed consent."*

---

### Scene 5: Honest Limits, Zero-Key Docker & Closing (2:25 – 2:50) [25s]
**Visual:**
- Switch briefly to terminal: run `python3 -m unittest app/test_dhavni.py` showing **12 tests passing in 0.02s**.
- Show the header badge: `Voice: Browser (Zero-Key)` and `Voice: Sarvam AI (Bulbul)`.
- Show the closing screen.

**Spoken Voiceover (Presenter):**
> *"An honest limit: in heavy 85 dB ward noise, acoustic pause tracking degrades, which is why our 2-second calibration and patient/ASHA role separation are essential.*  
>  
> *Evaluators can clone our repo and run `docker compose up` with **zero secret keys**—all DSP and 12 unit tests execute 100% locally. In production, setting `SARVAM_API_KEY` activates Sarvam AI's Saaras STT and Bulbul expressive neural voice.*  
>  
> *When Kamla Devi paused at the hospital, she wasn't quiet because nothing was wrong. She was quiet because the machine wouldn't wait.*  
>  
> *Thank you from Team Dhvani."*

---

## 🏆 Checklist for Submitting
1. Upload video to YouTube as **Unlisted** (or Public).
2. Title: `Dhavni — The Voice Agent That Waits for You | Scaler × Wispr Flow Hackathon`
3. Ensure duration is strictly under 3:00 (target: 2:45–2:50).
4. Verify link plays cleanly in an incognito/logged-out window.
