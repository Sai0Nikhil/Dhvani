"""
Dhvani FastAPI Application Server
---------------------------------
Serves the interactive single-page web prototype and provides REST APIs
for adaptive turn-taking calculation, Speech-Effort telemetry, and clinical SOAP generation.

Zero Secret Keys Guarantee:
  - Boots immediately without any third-party API keys (OpenAI, Google, etc.).
  - Evaluators can run `docker compose up` and access full functionality at http://localhost:8000.
"""

from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
import os
import pathlib

from app.endpointing import DhvaniEndpointingEngine
from app.telemetry import SpeechEffortAnalyzer
from app.triage import ClinicalTriageEngine
from app.sarvam_client import SarvamVoiceClient

# Application definition
app = FastAPI(
    title="Dhvani API",
    description="Adaptive Breath-Aware Turn-Taking & Clinical Speech-Effort Engine for Indian Healthcare",
    version="1.0.0"
)

# Shared Core Engines
endpointing_engine = DhvaniEndpointingEngine()
telemetry_analyzer = SpeechEffortAnalyzer()
triage_engine = ClinicalTriageEngine()
sarvam_client = SarvamVoiceClient()

# Paths
BASE_DIR = pathlib.Path(__file__).parent.parent.resolve()
STATIC_DIR = BASE_DIR / "static"
STATIC_DIR.mkdir(parents=True, exist_ok=True)


# ==================== PYDANTIC DATA SCHEMAS ====================

class EndpointingRequest(BaseModel):
    partial_transcript: str = Field(default="", description="Recognized speech so far")
    speech_effort_index: float = Field(default=0.0, ge=0.0, le=100.0)
    speaker_role: str = Field(default="patient", description="'patient' or 'asha'")
    observed_pauses_ms: Optional[List[float]] = Field(default=None)


class TimelineEvent(BaseModel):
    type: str = Field(description="'speech' or 'pause'")
    duration_ms: float = Field(ge=0, description="Duration in milliseconds")
    text: Optional[str] = Field(default="", description="Text spoken during interval")
    is_cough: Optional[bool] = Field(default=False)


class TelemetryRequest(BaseModel):
    events: List[TimelineEvent]


class SoapRequest(BaseModel):
    patient_name: str = Field(default="Kamla Devi")
    patient_age: int = Field(default=68)
    patient_gender: str = Field(default="Female")
    transcript_native: str
    transcript_en: str
    telemetry: Dict[str, Any]
    language: str = Field(default="hi")


# ==================== API ENDPOINTS ====================

@app.api_route("/api/health", methods=["GET", "HEAD"])
def health_check() -> Dict[str, Any]:
    """Health check ensuring zero-key standalone functionality."""
    return {
        "status": "online",
        "service": "Dhvani Voice Agent",
        "team": "Team Dhvani",
        "version": "1.0.0",
        "zero_keys_required": True,
        "mode": "standalone_browser_and_api"
    }


@app.post("/api/endpointing/calculate")
def calculate_endpointing(req: EndpointingRequest) -> Dict[str, Any]:
    """Calculates live adaptive wait threshold based on P90, syntax, and effort."""
    if req.observed_pauses_ms:
        for p in req.observed_pauses_ms:
            endpointing_engine.record_pause(p, speaker_role=req.speaker_role)

    result = endpointing_engine.compute_wait_threshold(
        partial_transcript=req.partial_transcript,
        speech_effort_index=req.speech_effort_index,
        speaker_role=req.speaker_role
    )
    return result


@app.post("/api/endpointing/reset")
def reset_endpointing() -> Dict[str, str]:
    """Clears learned pause baselines between speakers."""
    endpointing_engine.reset_baseline()
    return {"message": "Learned speaker baseline successfully reset to default."}


@app.post("/api/telemetry/analyze")
def analyze_telemetry(req: TelemetryRequest) -> Dict[str, Any]:
    """Computes objective Speech-Effort Index and acoustic metrics from timeline."""
    raw_events = [ev.model_dump() for ev in req.events]
    return telemetry_analyzer.analyze_timeline(raw_events)


@app.post("/api/triage/generate-soap")
def generate_soap(req: SoapRequest) -> Dict[str, Any]:
    """Generates structured clinical SOAP note and FHIR ClinicalImpression resource."""
    return triage_engine.generate_soap_note(
        patient_name=req.patient_name,
        patient_age=req.patient_age,
        patient_gender=req.patient_gender,
        transcript_native=req.transcript_native,
        transcript_en=req.transcript_en,
        telemetry=req.telemetry,
        language=req.language
    )


class IntakeProcessRequest(BaseModel):
    patient_name: str = Field(default="OPD Patient")
    patient_age: int = Field(default=45)
    patient_gender: str = Field(default="Unspecified")
    transcript: str
    events: List[TimelineEvent] = Field(default_factory=list)
    language: str = Field(default="en")
    speaker_role: str = Field(default="patient")


@app.post("/api/intake/process")
def process_autonomous_intake(req: IntakeProcessRequest) -> Dict[str, Any]:
    """
    Runs the complete autonomous voice intake pipeline on real user speech/text:
    1. Objective Speech-Effort Telemetry
    2. Online P90 Adaptive Endpointing
    3. Deterministic Clinical Red-Flag Triage & SOAP/FHIR generation
    4. Context-aware conversational response in the patient's language
    """
    raw_events = [ev.model_dump() for ev in req.events]
    if not raw_events:
        word_count = max(len(req.transcript.split()), 1)
        raw_events = [{"type": "speech", "duration_ms": word_count * 450, "text": req.transcript}]

    for ev in raw_events:
        if ev.get("type") == "pause" and not ev.get("is_final"):
            endpointing_engine.record_pause(ev.get("duration_ms", 0), speaker_role=req.speaker_role)

    telemetry = telemetry_analyzer.analyze_timeline(raw_events)
    effort_idx = telemetry.get("speech_effort_index", 0)
    endpointing = endpointing_engine.compute_wait_threshold(
        partial_transcript=req.transcript,
        speech_effort_index=effort_idx,
        speaker_role=req.speaker_role,
    )
    gloss_map = {
        "seene mein dard": "chest pain",
        "सीने में दर्द": "chest pain",
        "gunde noppi": "chest pain",
        "గుండె నొప్పి": "chest pain",
        "ఛాతీలో నొప్పి": "chest pain",
        "saans phoolti hai": "shortness of breath",
        "saans phoolti": "shortness of breath",
        "साँस फूलती": "shortness of breath",
        "aayasam": "breathlessness",
        "ఆయాసం": "breathlessness",
        "oopiri aadatledu": "difficulty breathing",
        "bukhar": "fever",
        "बुखार": "fever",
        "jwaram": "fever",
        "జ్వరం": "fever",
        "khansi": "cough",
        "खांसी": "cough",
        "daggu": "cough",
        "దగ్గు": "cough",
        "teen din se": "for three days",
        "moodu rojula nunchi": "for three days",
        "chalne par": "upon walking",
        "nadavatam valla": "upon walking",
        "chakkar": "dizziness",
        "aur": "and",
        "mariyu": "and",
    }
    english_gloss = req.transcript
    lowered = english_gloss.lower()
    matched_glosses = [eng for src, eng in gloss_map.items() if src in lowered]
    if matched_glosses:
        # Preserve original text if mostly English, otherwise build readable clinical gloss
        unique_glosses = list(dict.fromkeys(matched_glosses))
        english_gloss = f"Reported symptoms: {', '.join(unique_glosses)} (Original: \"{req.transcript}\")"

    soap_doc = triage_engine.generate_soap_note(
        patient_name=req.patient_name,
        patient_age=req.patient_age,
        patient_gender=req.patient_gender,
        transcript_native=req.transcript,
        transcript_en=english_gloss,
        telemetry=telemetry,
        language=req.language,
    )

    assessment = soap_doc["soap"]["A"]
    priority = assessment["suggested_priority"]
    soap = {
        "patient_header": soap_doc["patient"],
        "subjective": soap_doc["soap"]["S"],
        "objective": soap_doc["soap"]["O"],
        "assessment": {
            "suggested_priority": priority,
            "matched_flags": assessment.get("flagged_symptoms", []),
            "action_notice": (
                "Alerting human clinician immediately. Prioritize for immediate OPD triage / ECG."
                if priority == "URGENT"
                else "Specific symptom flag detected. Routine clinician queue with note alert."
                if priority == "ELEVATED"
                else "Standard clinical intake queue."
            ),
        },
        "fhir_resource": soap_doc["fhir_resource"],
    }
    high_effort = effort_idx >= 45

    if priority == "URGENT":
        replies = {
            "hi": {
                "spoken": "घबराइए मत, मैं सुन रही हूँ। मैंने आपके सीने के दर्द को तुरंत नोट कर लिया है।",
                "question": "क्या चलते समय या सीढ़ियाँ चढ़ते समय यह तकलीफ बढ़ती है?",
            },
            "te": {
                "spoken": "తొందర లేదు, నేను వింటున్నాను. మీ ఛాతీ నొప్పి వివరాలను వెంటనే నమోదు చేశాను.",
                "question": "నడుస్తున్నప్పుడు లేదా మెట్లు ఎక్కుతున్నప్పుడు ఈ నొప్పి లేదా ఆయాసం పెరుగుతుందా?",
            },
            "en": {
                "spoken": "Don't worry, I am listening carefully. I have flagged your chest symptoms as urgent.",
                "question": "Does this discomfort worsen when walking or climbing stairs?",
            },
        }
    elif high_effort or priority == "ELEVATED":
        replies = {
            "hi": {
                "spoken": "आराम से सांस लीजिए, मैं आपका इंतजार कर रही हूँ। मैंने आपके लक्षण दर्ज कर लिए हैं।",
                "question": "क्या यह समस्या पिछले कुछ दिनों से लगातार बनी हुई है?",
            },
            "te": {
                "spoken": "నిదానంగా ఊపిరి తీసుకోండి, నేను మీ కోసం వేచి ఉన్నాను. మీ లక్షణాలు నమోదు చేశాను.",
                "question": "ఈ సమస్య గత కొన్ని రోజులుగా కొనసాగుతోందా?",
            },
            "en": {
                "spoken": "Take your time and breathe comfortably. I have recorded your symptoms.",
                "question": "Have these symptoms been ongoing for the past few days?",
            },
        }
    else:
        replies = {
            "hi": {
                "spoken": "धन्यवाद, मैंने आपकी बात पूरी तरह सुन और दर्ज कर ली है।",
                "question": "क्या आप चाहते हैं कि मैं यह विवरण डॉक्टर के पास भेज दूँ?",
            },
            "te": {
                "spoken": "ధన్యవాదాలు, మీరు చెప్పిన వివరాలు స్పష్టంగా నమోదు చేయబడ్డాయి.",
                "question": "ఈ వివరాలను నేను డాక్టర్ గారికి పంపవచ్చా?",
            },
            "en": {
                "spoken": "Thank you, I captured everything you shared clearly.",
                "question": "Should I send this clinical summary to the doctor's queue now?",
            },
        }

    reply = replies.get(req.language, replies["en"])
    return {
        "telemetry": telemetry,
        "endpointing": endpointing,
        "soap": soap,
        "reply": reply,
    }


@app.get("/api/presets")
def get_presets() -> Dict[str, Any]:
    """Provides benchmark presets for the three-lane comparison demo."""
    return {
        "kamla": {
            "name": "Kamla Devi (68)",
            "scenario": "Severe exertional chest pain and breathlessness for 3 nights.",
            "timeline": [
                {"type": "speech", "text": "Teen din se", "duration_ms": 1200},
                {"type": "pause", "duration_ms": 1100},
                {"type": "speech", "text": "seene mein dard", "duration_ms": 1500},
                {"type": "pause", "duration_ms": 2500},  # Mid-sentence breath pause
                {"type": "speech", "text": "aur saans phoolti hai", "duration_ms": 1600},
                {"type": "pause", "duration_ms": 900},
                {"type": "speech", "text": "chalne par", "duration_ms": 900},
                {"type": "pause", "duration_ms": 3200, "is_final": True}  # Terminal silence
            ]
        },
        "fluent": {
            "name": "Fluent Speaker",
            "scenario": "Rapid conversational speech with pauses under 450 ms.",
            "timeline": [
                {"type": "speech", "text": "Mera naam Ramesh Kumar hai", "duration_ms": 1400},
                {"type": "pause", "duration_ms": 350},
                {"type": "speech", "text": "mujhe dawai ka parcha renewal karwana hai", "duration_ms": 1800},
                {"type": "pause", "duration_ms": 2600, "is_final": True}
            ]
        }
    }


# ==================== SARVAM AI INDIC VOICE APIS ====================

class SarvamTtsRequest(BaseModel):
    text: str
    language: str = Field(default="hi-IN", description="Language code e.g. hi-IN, te-IN, en-IN")
    speaker: str = Field(default="meera")
    api_key: Optional[str] = Field(default=None, description="Optional override API key")


@app.get("/api/sarvam/status")
def sarvam_status() -> Dict[str, Any]:
    """Returns Sarvam AI configuration status and available Indic voice models."""
    return {
        "configured": sarvam_client.is_configured(),
        "models": {
            "stt": "saaras:v2",
            "tts": "bulbul:v1"
        },
        "supported_languages": ["hi-IN", "te-IN", "ta-IN", "kn-IN", "en-IN"],
        "notice": "Zero-key resilience: Defaults to native browser SpeechSynthesis if unconfigured."
    }


@app.post("/api/sarvam/tts")
def sarvam_tts(req: SarvamTtsRequest) -> Dict[str, Any]:
    """Generates authentic regional Indian speech via Sarvam Bulbul or gracefully falls back."""
    client = SarvamVoiceClient(api_key=req.api_key) if req.api_key else sarvam_client
    return client.text_to_speech(
        text=req.text,
        target_language_code=req.language,
        speaker=req.speaker
    )


# ==================== STATIC FRONTEND SERVING ====================

if (STATIC_DIR / "index.html").exists():
    app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")

    @app.api_route("/", methods=["GET", "HEAD"])
    @app.api_route("/lab", methods=["GET", "HEAD"])
    @app.api_route("/patient", methods=["GET", "HEAD"])
    @app.api_route("/clinician", methods=["GET", "HEAD"])
    @app.api_route("/architecture", methods=["GET", "HEAD"])
    def serve_frontend():
        return FileResponse(STATIC_DIR / "index.html")
elif (BASE_DIR / "index.html").exists():
    @app.api_route("/", methods=["GET", "HEAD"])
    def serve_root_frontend():
        return FileResponse(BASE_DIR / "index.html")
