# Dhvani (ध्वनि / ధ్వని)
> **The Voice Agent That Waits For You**  
> *Adaptive Turn-Taking, Speech-Effort Telemetry, and Clinical Triage for Breathless & Elderly Patients in Indian Healthcare.*

[![Docker Compose](https://img.shields.io/badge/docker--compose-passing-teal.svg)](#quickstart-docker)
[![Zero Keys Required](https://img.shields.io/badge/API_Keys-Zero_Required-green.svg)](#zero-keys-guarantee)
[![Tests Passing](https://img.shields.io/badge/tests-12%2F12%20passing-brightgreen.svg)](#testing--verification)
[![Pitch Deck PDF](https://img.shields.io/badge/Pitch_Deck-PDF_Ready_(611KB)-blue.svg)](#-round-2-submission-deliverables)
[![Track](https://img.shields.io/badge/Track-Healthcare%20Access-blue.svg)](#)

---

## 🏆 Round 2 Submission Deliverables

| Deliverable | Status / Resource Link | Description |
| :--- | :--- | :--- |
| **1. Public GitHub Repo** | [GitHub Repository](https://github.com/vukkasainikhil/dhavni) | Full production-ready source code, unit tests, Dockerfile, and docs. |
| **2. YouTube Demo Video ($\le$ 3 min)** | [Video Script & Cues](./docs/DEMO_VIDEO_SCRIPT.md) | Structured 2m 50s walkthrough of the 3-lane benchmark, reassurance audio, and SOAP card. |
| **3. Pitch Deck PDF ($\le$ 10 MB)** | [**Download Dhvani Pitch Deck (PDF)**](./Dhvani_Pitch_Deck.pdf) | 4-slide executive presentation covering Problem/Solution, Users, Safety, and Launch. (611 KB) |
| **4. Live Interactive Link** | Vercel Deployment Ready (`vercel.json`, `api/index.py`) | Production web app with optional Sarvam AI Indic Voice integration. |

---

## 📌 Executive Summary
Standard voice interfaces determine when a speaker has finished speaking by waiting out a fixed silence window (typically ~700 ms). For elderly, dyspneic, and chronically ill patients in India (COPD, asthma, tuberculosis, heart failure, and post-stroke speech slowdown), taking a 2-second breath pause mid-sentence causes the system to prematurely cut them off, mishear their complaint, or demand exhausting repetition. Increasing the timer to a fixed 2,000 ms still cuts off 3-second breath pauses while introducing painful dead air for fluent speech.

**Dhvani** solves this trade-off through:
1. **Live Adaptive Endpointing:** Estimates each speaker's personal 90th percentile pause duration ($P_{90}$) live on streaming audio, dynamically adjusting its wait threshold between 900 ms and 3,500 ms.
2. **Speech-Effort Telemetry:** Measures continuous acoustic parameters (speaking rate, pause-to-speech ratio, breath-group duration, acoustic peak bursts) to produce a 0–100 **Speech-Effort Index** relative to the patient's own baseline.
3. **Adaptive Dialogue Repair:** When respiratory effort rises, Dhvani speaks calm reassurances in Hindi (*"Ghabraiye mat, main sun rahi hoon"*) or Telugu (*"Tondara ledu, nenu vintunnanu"*), shortens subsequent questions, and switches to effortless binary yes/no touch/voice options.
4. **Structured Clinician Note (SOAP):** Delivers a pre-screened English summary with objective speech trends and urgent cardiac/respiratory red-flag alerts directly to consulting OPD doctors before the patient enters the room.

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
        StateCheck -->|Chest Pain / Dyspnea| RedFlagAlert["Trigger URGENT Alert & Alert Human"]
    end
    
    subgraph ClinicalOutput ["Clinician Interface (SOAP)"]
        StateCheck --> SOAP["Structured SOAP Note & HL7 FHIR JSON"]
        SOAP --> Readback["Voice Readback to Patient for Correction"]
    end
```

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
docker compose up --build
```
Open **[http://localhost:8000](http://localhost:8000)** in your browser to access the complete application.

### Run Locally (Without Docker):
```bash
# Install lightweight dependencies
pip install -r requirements.txt

# Run the FastAPI server
uvicorn app.main:app --host 0.0.0.0 --port 8000
```
Open **[http://localhost:8000](http://localhost:8000)** or directly open `index.html` in any modern web browser.

### Deploy to Vercel (With Optional Sarvam AI Key):
Dhvani is configured for instant one-click deployment on Vercel:
1. Import this repository in [Vercel](https://vercel.com).
2. (Optional) In **Project Settings $\rightarrow$ Environment Variables**, add:
   ```env
   SARVAM_API_KEY=your_sarvam_api_key_here
   ```
3. Deploy!
   - When `SARVAM_API_KEY` is present, Dhvani automatically activates **Sarvam Bulbul** for authentic Indic voice synthesis and **Sarvam Saaras** for ASR.
   - If omitted (e.g. for evaluators running offline), Dhvani seamlessly operates in **Zero-Key Mode** using client-side Web Audio DSP and browser speech synthesis.

---

## 🎯 The Three-Lane Benchmark (The Killer Demo)

The core centerpiece is an interactive controlled comparison feeding the **exact same audio stream** into three parallel virtual voice agents:

| Feature | Lane A: Standard Agent | Lane B: Fixed 2-Second Timer | Lane C: Dhvani (Adaptive) |
|---|---|---|---|
| **Silence Timeout** | Fixed 700 ms | Fixed 2,000 ms | **Dynamic: $\text{clamp}(1.6 \times P_{90}, 900, 3500)$ ms** |
| **Mid-Breath Pause (2.5s)** | ❌ **3+ Premature Cutoffs** | ❌ **Cutoff on 2.5s Pause** | ✅ **0 Cutoffs (Holds turn open)** |
| **Fluent Speech Cadence** | Quick reply | ❌ **2.0s Dead Air** | ✅ **Fast reply (~340 ms)** |
| **Adaptive Behavior** | None (Static) | None (Static) | ✅ **Shorter questions, Yes/No toggle** |
| **Effort Telemetry** | Discarded | Discarded | ✅ **Clinician Speech-Effort Index HUD** |

---

## 🧮 Mathematical Formulation

### 1. Adaptive Turn-Taking Threshold ($T_{\text{wait}}$)
$$T_{\text{wait}} = \left[ \text{clamp}\Big(1.6 \times P_{90}, \, 900\,\text{ms}, \, 3500\,\text{ms}\Big) + B_{\text{syntax}} + B_{\text{effort}} \right] \times 1.2^{N_{\text{cutoff}}}$$

* Where:
  * $P_{90}$ is the rolling 90th percentile of intra-turn pauses observed from the patient.
  * $B_{\text{syntax}} = +600\,\text{ms}$ if the partial transcript ends mid-clause with conjunctions (`aur`, `se`, `mein`, `ki`, `mariyu`) or lacks sentence-final markers.
  * $B_{\text{effort}} = +400\,\text{ms}$ if the Speech-Effort Index exceeds baseline ($\ge 45$).
  * $N_{\text{cutoff}}$ is the number of observed cutoff events.
  * *Speaker Bypass:* ASHA worker / staff speech is isolated to protect the patient's baseline from fluent speech contamination.

### 2. Speech-Effort Index ($\text{SEI} \in [0, 100]$)
$$\text{SEI} = \min\Big(100, \, \text{round}\big(45 \cdot f_{\text{pause}} + 35 \cdot f_{\text{rate}} + 20 \cdot f_{\text{bg}} + 5 \cdot N_{\text{cough}}\big)\Big)$$

* Where $f_{\text{pause}}$, $f_{\text{rate}}$, and $f_{\text{bg}}$ quantify deviations from the speaker's own baseline.

---

## 🩺 Clinical Safety & Guardrails
1. **Strictly Non-Diagnostic:** Dhvani does not diagnose diseases. All vocal biometrics are supportive behavioral trends relative to the patient's own baseline.
2. **Deterministic Triage Rules:** Emergency cardiac and respiratory symptoms (`seene mein dard`, `gunde noppi`, `saans phoolna`, `chest pain`) trigger instant rule-based escalation with a human-in-the-loop notification banner.
3. **Muted Playback:** Signal analysis is automatically paused during agent Text-to-Speech (TTS) playback to prevent acoustic echo and false self-interruption.
4. **Noise Floor Calibration:** A 2-second ambient noise estimation establishes a local energy threshold to prevent ceiling fan drone (65–75 dB) from corrupting pause detection.

---

## 🧪 Testing & Verification

Run the automated test suite verifying algorithms and acceptance criteria:
```bash
python3 -m unittest app/test_dhavni.py -v
```

### Test Coverage Summary:
* `test_three_lane_benchmark_simulation`: Verifies Lane A cutoffs $\ge 3$, Lane B cutoffs $\ge 1$, Lane C cutoffs $= 0$.
* `test_syntax_bonus_mid_clause`: Verifies $+600\,\text{ms}$ syntax padding on mid-clause conjunctions.
* `test_effort_bonus`: Verifies $+400\,\text{ms}$ padding on elevated vocal effort.
* `test_cutoff_penalty_multiplier`: Verifies $20\%$ backoff multiplier per interruption.
* `test_asha_worker_bypass`: Verifies fluent ASHA worker speech does not corrupt patient pause distribution.
* `test_red_flag_detection_hindi` & `test_red_flag_detection_telugu`: Verifies deterministic cardiac/respiratory red-flag triage.

---

## 👥 Team Information
* **Team:** Team Dhvani
* **Lead / Owner:** Sai Nikhil Vukka (`reachsainikhil@gmail.com`)
* **Members:** Naseera Faiza Shaik, Prof. Suryakanth V Gangashetty
* **Event:** Scaler × Wispr Flow Hackathon — *India Runs on Voice* (Round 2)
