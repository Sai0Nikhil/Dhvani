"""
Dhavni Clinical Triage & SOAP Generator
---------------------------------------
Deterministic, rule-based clinical keyword triage and FHIR-aligned
SOAP note generation for Indian OPD/PHC consultations.

Guiding Principles:
  1. Deterministic rules over probabilistic LLM hallucination for red-flag safety.
  2. Immediate escalation: Acute chest pain + dyspnea keywords trigger URGENT human priority.
  3. Structured output: FHIR-aligned JSON and clean markdown for clinical staff.
"""

from typing import Dict, Any, List
from datetime import datetime, timezone


class ClinicalTriageEngine:
    # High-Risk Symptom Dictionary (Hindi, Telugu, English)
    CHEST_PAIN_KEYWORDS = {
        "seene mein dard", "chhati mein dard", "chaati dard", "seena dard",
        "gunde noppi", "gundelo noppi", "chathi noppi",
        "chest pain", "chest tightness", "chest pressure", "angina"
    }

    DYSPNEA_KEYWORDS = {
        "saans phoolti", "saans phoolna", "saans lene mein takleef", "dum ghutna",
        "aayasam", "oopiri aadatledu", "swasa kastam", "oopiri tippukolekapovadam",
        "breathless", "shortness of breath", "dyspnea", "difficulty breathing"
    }

    SYNCOPE_KEYWORDS = {
        "behoshi", "chakkar aana", "giddiness", "chakkar",
        "spruha tappadam", "kadupu tippadam", "kallu thiragadam",
        "fainting", "syncope", "passed out", "blackout"
    }

    def evaluate_transcript(self, transcript: str) -> Dict[str, Any]:
        """Scans transcript for high-risk cardiac and respiratory emergency markers."""
        text = transcript.lower()
        matched_flags = []

        # Check chest pain
        for kw in self.CHEST_PAIN_KEYWORDS:
            if kw in text:
                matched_flags.append({"category": "Cardiac", "keyword": kw, "severity": "High"})
                break

        # Check dyspnea
        for kw in self.DYSPNEA_KEYWORDS:
            if kw in text:
                matched_flags.append({"category": "Respiratory", "keyword": kw, "severity": "High"})
                break

        # Check syncope
        for kw in self.SYNCOPE_KEYWORDS:
            if kw in text:
                matched_flags.append({"category": "Neurological/Cardiac", "keyword": kw, "severity": "Medium-High"})
                break

        # Triage Priority Decision
        if any(f["category"] == "Cardiac" for f in matched_flags) or (
            any(f["category"] == "Respiratory" for f in matched_flags) and len(matched_flags) >= 2
        ):
            priority = "URGENT"
            action_notice = "Alerting human clinician immediately. Prioritize for immediate OPD triage / ECG."
        elif matched_flags:
            priority = "ELEVATED"
            action_notice = "Specific symptom flag detected. Routine clinician queue with note alert."
        else:
            priority = "ROUTINE"
            action_notice = "Standard clinical intake queue."

        return {
            "priority": priority,
            "has_red_flags": len(matched_flags) > 0,
            "matched_flags": matched_flags,
            "action_notice": action_notice
        }

    def generate_soap_note(
        self,
        patient_name: str,
        patient_age: int,
        patient_gender: str,
        transcript_native: str,
        transcript_en: str,
        telemetry: Dict[str, Any],
        language: str = "hi"
    ) -> Dict[str, Any]:
        """
        Assembles a structured SOAP note with objective speech telemetry
        and FHIR ClinicalImpression resource payload.
        """
        triage = self.evaluate_transcript(transcript_native + " " + transcript_en)

        # Subjective (Patient's reported history)
        subjective = {
            "native_transcript": transcript_native,
            "english_translation": transcript_en,
            "language": language
        }

        # Objective (Computed speech telemetry - strictly non-diagnostic)
        objective = {
            "speaking_rate_wps": telemetry.get("speaking_rate_wps", 0.0),
            "pause_ratio_percent": telemetry.get("pause_ratio_percent", 0.0),
            "avg_breath_group_sec": telemetry.get("avg_breath_group_sec", 0.0),
            "longest_pause_sec": telemetry.get("longest_pause_sec", 0.0),
            "speech_effort_index": telemetry.get("speech_effort_index", 0),
            "effort_tier": telemetry.get("effort_tier", "Low"),
            "coughs_detected": telemetry.get("cough_events", 0),
            "vitals_note": "No invasive or clinical vitals measured. Supportive acoustic telemetry only."
        }

        # Assessment (Rule-based clinical categorization)
        assessment = {
            "suggested_priority": triage["priority"],
            "red_flags_detected": triage["has_red_flags"],
            "flagged_symptoms": triage["matched_flags"],
            "rules_fired": [f"{f['category']}: keyword '{f['keyword']}'" for f in triage["matched_flags"]]
        }

        # Plan (Space reserved for consulting physician)
        plan = {
            "clinician_action_space": "Pending physician clinical evaluation, 12-lead ECG, and vitals check."
        }

        # FHIR-Aligned JSON Structure (HL7 FHIR ClinicalImpression / Observation format)
        fhir_resource = {
            "resourceType": "ClinicalImpression",
            "id": f"dhavni-intake-{int(datetime.now(timezone.utc).timestamp())}",
            "status": "in-progress",
            "subject": {
                "display": f"{patient_name}, {patient_age}{patient_gender[0].upper() if patient_gender else ''}"
            },
            "effectiveDateTime": datetime.now(timezone.utc).isoformat(),
            "summary": f"{triage['priority']} triage flag based on acoustic speech-effort and symptom keywords.",
            "finding": [
                {
                    "itemCodeableConcept": {
                        "text": f["keyword"],
                        "coding": [{"system": "http://snomed.info/sct", "display": f["category"]}]
                    }
                }
                for f in triage["matched_flags"]
            ],
            "telemetryObservation": objective,
            "disclaimer": "Supportive speech-effort trends only; Dhavni never diagnoses."
        }

        return {
            "patient": {
                "name": patient_name,
                "age": patient_age,
                "gender": patient_gender
            },
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "soap": {
                "S": subjective,
                "O": objective,
                "A": assessment,
                "P": plan
            },
            "fhir_resource": fhir_resource
        }
