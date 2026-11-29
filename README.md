# Dhvani (ध्वनि / ధ్వని)
> **The Voice Agent That Waits For You**  
> *Adaptive Turn-Taking, Speech-Effort Telemetry, and Clinical Triage for Breathless & Elderly Patients in Indian Healthcare.*

[![Docker Compose](https://img.shields.io/badge/docker--compose-passing-teal.svg)](#-quickstart-docker)
[![Zero Keys Required](https://img.shields.io/badge/API_Keys-Zero_Required-green.svg)](#zero-keys-guarantee)
[![Tests Passing](https://img.shields.io/badge/tests-12%2F12%20passing-brightgreen.svg)](#-testing--verification)
[![Pitch Deck PDF](https://img.shields.io/badge/Pitch_Deck-PDF_Ready_(612KB)-blue.svg)](#-round-2-submission-deliverables)
[![Track](https://img.shields.io/badge/Track-Healthcare%20Access-blue.svg)](#)

---

## 🏆 Round 2 Submission Deliverables

| Deliverable | Status / Link | Description |
| :--- | :--- | :--- |
| **1. Public GitHub Repo** | [GitHub Repository](https://github.com/vukkasainikhil/dhvani) | Production source code, Docker container, 12 passing unit tests, and documentation. |
| **2. YouTube Demo Video ($\le$ 3 min)** | [Demo Video Script & Cues](./docs/DEMO_VIDEO_SCRIPT.md) | Structured 2m 45s demonstration with Indic neural voiceover and burned-in subtitles. |
| **3. Pitch Deck PDF ($\le$ 10 MB)** | [**Download Dhvani Pitch Deck (PDF)**](./Dhvani_Pitch_Deck.pdf) | 4-slide executive widescreen deck covering Problem, Users, Safety, and Launch (612 KB). |
| **4. Live Interactive Link** | Vercel Serverless Ready (`vercel.json`, `api/index.py`) | Interactive Web Audio DSP prototype with optional Sarvam AI Indic Voice streaming. |

---

## 📱 Interactive Prototype Showcase

### 1. Studio Lab: Three-Lane Live Benchmark & Acoustic Telemetry
*Feeding the exact same dyspneic speech stream simultaneously across three turn-taking strategies:*

![Dhvani Studio Lab - Three Lane Benchmark](./docs/app-studio-lab.png)

### 2. Patient Experience: Warm Indic Kiosk Interface
*Distraction-free interface with dynamic breathing orb, trilingual toggle (हिन्दी / తెలుగు / English), and effortless 72px touch targets:*

![Dhvani Patient Experience Interface](./docs/app-patient-view.png)

---

## 📌 Executive Summary
Standard voice interfaces determine when a speaker has finished speaking by waiting out a fixed silence window (typically ~700 ms). For elderly, dyspneic, and chronically ill patients in India (55 Million suffering from COPD, asthma, tuberculosis, cardiac angina, and post-stroke speech slowdown), taking a 2-second breath pause mid-sentence causes the system to prematurely cut them off, mishear their complaint, or demand exhausting repetition. Increasing the timer to a fixed 2,000 ms still cuts off 3-second breath pauses while introducing painful dead air for fluent speech.

**Dhvani** solves this trade-off through:
1. **Live Adaptive Endpointing:** Estimates each speaker\'s personal 90th percentile pause duration ($P_{90}$) live on streaming audio, dynamically adjusting its wait threshold between 900 ms and 3,500 ms.
2. **Speech-Effort Telemetry:** Measures continuous acoustic parameters (speaking rate, pause-to-speech ratio, breath-group duration, acoustic peak bursts) to produce a 0–100 **Speech-Effort Index** relative to the patient\'s own baseline.
3. **Adaptive Dialogue Repair:** When respiratory effort rises, Dhvani speaks calm reassurances in Hindi (*"Ghabraiye mat, main sun rahi hoon"*) or Telugu (*"Tondara ledu, nenu vintunnanu"*), shortens subsequent questions, and switches to effortless binary yes/no touch/voice options.
4. **Structured Clinician Note (SOAP):** Delivers a pre-screened English summary with objective speech trends and urgent cardiac/respiratory red-flag alerts directly to consulting OPD doctors before the patient enters the room.

---

## 🎯 The Three-Lane Benchmark (The Core Innovation)

| Feature | Lane A: Standard Commercial Agent | Lane B: Fixed 2-Second Timer | Lane C: Dhvani (Adaptive Engine) |
|---|---|---|---|
| **Silence Timeout** | Fixed 700 ms | Fixed 2,000 ms | **Dynamic: $\\text{clamp}(1.6 \\times P_{90}, 900, 3500)$ ms** |
| **Mid-Breath Pause (2.5s)** | ❌ **3 False Cutoffs (Flashing Red)** | ❌ **Cutoff on 2.5s Pause** | ✅ **0 Cutoffs (Holds turn open)** |
| **Fluent Speech Cadence** | Quick reply | ❌ **2.0s Dead Air** | ✅ **Fast reply (~340 ms)** |
| **Syntactic Awareness** | None | None | ✅ **+600 ms bonus on incomplete clauses** |
| **Effort Telemetry** | Discarded | Discarded | ✅ **Clinician Speech-Effort Index HUD (0-100)** |
| **Clinical Safety** | Unchecked | Unchecked | ✅ **Deterministic Red Flag Triage (#A-42)** |

---

## 📑 Executive Pitch Deck (4-Slide Widescreen Gallery)

<div align="center">

| Slide 1: Problem & Breakthrough | Slide 2: Target Personas & Impact |
|:---:|:---:|
| [![Slide 1](./docs/slide-1.png)](./Dhvani_Pitch_Deck.pdf) | [![Slide 2](./docs/slide-2.png)](./Dhvani_Pitch_Deck.pdf) |
| **Slide 3: Architecture & Safety Guardrails** | **Slide 4: Launch & Scaling Roadmap** |
| [![Slide 3](./docs/slide-3.png)](./Dhvani_Pitch_Deck.pdf) | [![Slide 4](./docs/slide-4.png)](./Dhvani_Pitch_Deck.pdf) |

</div>

> [!TIP]
> Download the official widescreen PDF: [**`Dhvani_Pitch_Deck.pdf`**](./Dhvani_Pitch_Deck.pdf) (612 KB, 16:9 vector presentation).

---

## 🏗️ Architecture

```mermaid
flowchart TD
    AudioIn["Audio Stream (Live Mic / Replay Timeline)"] --> PreProc["Noise Floor Calibration (2s Ambient Baseline)"]
    PreProc --> VAD["Voiced-Region & Pause Interval Tracker"]
    
    subgraph CoreEngine ["Dhvani Adaptive Core Engine"]
        VAD --> P90["P90 Pause Distribution Estimator"]
        P90 --> Syntax["Mid-Clause Syntax Heuristic (+600ms)"]
        Syntax --> EffortAdjust["Speech-Effort Adjustment (+400ms)"]
        EffortAdjust --> CutoffPenalty["Cutoff Multiplier (1.2^n)"]
        CutoffPenalty --> DynamicWait["Live Adaptive Threshold wait_ms"]
    end
    
    subgraph TelemetryEngine ["Speech-Effort Telemetry Engine"]
        VAD --> RateCalc["Speaking Rate (wps)"]
        VAD --> PauseCalc["Pause-to-Speech Ratio (%)"]
        VAD --> BGCalc["Avg Breath-Group Length (s)"]
        RateCalc & PauseCalc & BGCalc --> EffortScore["Speech-Effort Index (0-100)"]
    end
    
    subgraph DialogueEngine ["Adaptive State Machine"]
        DynamicWait & EffortScore --> StateCheck{"Effort Rising / Red Flag?"}
        StateCheck -->|Effort > 45| Reassure["Speak Reassurance (Hindi / Telugu)"]
        Reassure --> Simplify["Switch to Binary Yes/No (Haan/Nahi)"]
        StateCheck -->|Chest Pain / Dyspnea| RedFlagAlert["Trigger URGENT Alert (#A-42)"]
    end
    
    subgraph ClinicalOutput ["Clinician Interface (SOAP)"]
        StateCheck --> SOAP["Structured SOAP Note & HL7 FHIR JSON"]
        SOAP --> Readback["Voice Readback to Patient for Correction"]
    end
```

---

<details>
<summary><b>🔬 Click to Expand: Live Mathematical Formulation & Heuristics</b></summary>

### 1. Adaptive Turn-Taking Threshold ($T_{\\text{wait}}$)
$$T_{\\text{wait}} = \\left[ \\text{clamp}\\Big(1.6 \\times P_{90}, \\, 900\\,\\text{ms}, \\, 3500\\,\\text{ms}\\Big) + B_{\\text{syntax}} + B_{\\text{effort}} \\right] \\times 1.2^{N_{\\text{cutoff}}}$$

* Where:
  * $P_{90}$ is the rolling 90th percentile of intra-turn pauses observed from the patient.
  * $B_{\\text{syntax}} = +600\\,\\text{ms}$ if the partial transcript ends mid-clause with conjunctions (`aur`, `se`, `mein`, `ki`, `mariyu`) or lacks sentence-final markers.
  * $B_{\\text{effort}} = +400\\,\\text{ms}$ if the Speech-Effort Index exceeds baseline ($\\ge 45$).
  * $N_{\\text{cutoff}}$ is the number of observed cutoff events.
  * *Speaker Bypass:* ASHA worker / staff speech is isolated to protect the patient\'s baseline from fluent speech contamination.

### 2. Speech-Effort Index ($\\text{SEI} \\in [0, 100]$)
$$\\text{SEI} = \\min\\Big(100, \\, \\text{round}\\big(45 \\cdot f_{\\text{pause}} + 35 \\cdot f_{\\text{rate}} + 20 \\cdot f_{\\text{bg}} + 5 \\cdot N_{\\text{cough}}\\big)\\Big)$$

* Where $f_{\\text{pause}}$, $f_{\\text{rate}}$, and $f_{\\text{bg}}$ quantify deviations from the speaker\'s own baseline.

</details>

---

<details>
<summary><b>🩺 Click to Expand: Sample Clinician SOAP Note & HL7 FHIR Export</b></summary>

```text
CLINICAL INTAKE NOTE (SOAP Format) — Dhvani
Suggested Priority: URGENT
Date: 2026-11-29 | Patient: Kamla Devi (68F) | Queue Token: #A-42

[SUBJECTIVE]
• Chief Complaint: Severe exertional chest pain for 3 nights.
• Regional Transcript (Hindi): "तीन दिन से सीने में दर्द और साँस फूलती है चलने पर।"
• English Gloss: "Chest pain and breathlessness for three days, worsens upon walking."
• Patient Confirmation: Exertional worsening verified via single-tap Haan/Nahi.

[OBJECTIVE (ACOUSTIC SPEECH TELEMETRY)]
• Speech-Effort Index: 68 / 100 (HIGH EFFORT)
• Conversational Speaking Rate: 0.82 wps (Significantly slowed vs normal 2.5 wps)
• Pause-to-Speech Ratio: 62%
• Average Breath-Group Duration: 1.4 seconds
• Noise Floor Energy: 14% (Within calibrated OPD tolerance)
• Turn-Taking Adaptation: P90 = 2,500ms; Wait threshold widened to 3,200ms (0 cutoffs).

[ASSESSMENT]
• Acute exertional chest discomfort with phonatory dyspnea.
• Red-Flag Keywords Detected: "seene mein dard" (Hindi), "gunde noppi" (Telugu).
• Suggested Clinical Triage: URGENT (Priority Token #A-42).

[PLAN]
• Expedited triage to Medical Officer OPD Room 3.
• Immediate ECG & SpO2 vitals check recommended.

Disclaimer: Supportive speech trends only; Dhvani never diagnoses.
```

</details>

---

## ⚡ Quickstart (Docker)

### Zero-Keys Guarantee
> [!IMPORTANT]
> **No secret keys or cloud accounts are required to run this project.**  
> Dhvani starts and executes its full interactive 3-lane benchmark, speech-effort analysis, and SOAP generation out-of-the-box.

### Run with Docker Compose:
```bash
# Clone the repository
git clone https://github.com/vukkasainikhil/dhvani.git
cd dhvani

# Start the application container
PORT=8080 docker compose up -d
```
Open **[http://localhost:8080](http://localhost:8080)** in your browser to access the complete application.

### Run Locally (Without Docker):
```bash
# Install lightweight dependencies
pip install -r requirements.txt

# Run the FastAPI server
uvicorn app.main:app --host 0.0.0.0 --port 8080
```
Open **[http://localhost:8080](http://localhost:8080)** or directly open `index.html` in any modern web browser.

### Deploy to Vercel (With Optional Sarvam AI Key):
Dhvani is configured for instant one-click deployment on Vercel:
1. Import this repository in [Vercel](https://vercel.com).
2. (Optional) In **Project Settings $\\rightarrow$ Environment Variables**, add:
   ```env
   SARVAM_API_KEY=your_sarvam_api_key_here
   ```
3. Deploy!
   - When `SARVAM_API_KEY` is present, Dhvani automatically activates **Sarvam Bulbul** for authentic Indic voice synthesis and **Sarvam Saaras** for ASR.
   - If omitted (e.g. for evaluators running offline), Dhvani seamlessly operates in **Zero-Key Mode** using client-side Web Audio DSP and browser speech synthesis.

---

## 🧪 Testing & Verification

Run the automated test suite verifying algorithms and acceptance criteria:
```bash
python3 -m unittest app/test_dhvani.py -v
```

### Test Coverage Summary:
* `test_three_lane_benchmark_simulation`: Verifies Lane A cutoffs $\\ge 3$, Lane B cutoffs $\\ge 1$, Lane C cutoffs $= 0$.
* `test_syntax_bonus_mid_clause`: Verifies $+600\\,\\text{ms}$ syntax padding on mid-clause conjunctions.
* `test_effort_bonus`: Verifies $+400\\,\\text{ms}$ padding on elevated vocal effort.
* `test_cutoff_penalty_multiplier`: Verifies $20\\%$ backoff multiplier per interruption.
* `test_asha_worker_bypass`: Verifies fluent ASHA worker speech does not corrupt patient pause distribution.
* `test_red_flag_detection_hindi` & `test_red_flag_detection_telugu`: Verifies deterministic cardiac/respiratory red-flag triage.

---

## 👥 Team Information
* **Team:** Team Dhvani
* **Lead / Owner:** Sai Nikhil Vukka (`reachsainikhil@gmail.com`)
* **Members:** Naseera Faiza Shaik, Prof. Suryakanth V Gangashetty
* **Event:** Scaler × Wispr Flow Hackathon — *India Runs on Voice* (Round 2)
