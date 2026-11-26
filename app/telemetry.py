"""
Dhavni Speech-Effort Telemetry Engine
------------------------------------
Extracts objective acoustic and timing measurements from speech/silence
timelines to quantify vocal effort relative to a patient's own baseline.

Safety & Medical Stance:
  - Non-diagnostic. Measurements represent supportive behavioral trends only.
  - Never outputs clinical claims like 'vocal fatigue diagnosis' or 'COPD confirmed'.
"""

from typing import List, Dict, Any


class SpeechEffortAnalyzer:
    def __init__(self, baseline_speaking_rate: float = 2.4, baseline_pause_ratio: float = 0.20):
        self.baseline_speaking_rate = baseline_speaking_rate
        self.baseline_pause_ratio = baseline_pause_ratio

    def analyze_timeline(self, events: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Analyzes a chronological timeline of speech and silence intervals.
        Each event is: {"type": "speech"|"pause", "duration_ms": int, "text"?: str}
        """
        if not events:
            return self._empty_result()

        total_speech_ms = 0
        total_pause_ms = 0
        speech_segments: List[float] = []
        pause_segments: List[float] = []
        total_words = 0
        cough_events = 0

        for ev in events:
            ev_type = ev.get("type", "").lower()
            dur = float(ev.get("duration_ms", ev.get("dur", 0)))

            if ev_type == "speech":
                total_speech_ms += dur
                speech_segments.append(dur)
                text = ev.get("text", "")
                if text:
                    total_words += len(text.strip().split())
                else:
                    # Approximation: ~1 word per 400ms of speech in slow Indic speech
                    total_words += max(1, int(dur / 400))
            elif ev_type in ("pause", "silence"):
                total_pause_ms += dur
                pause_segments.append(dur)

            # Check for simulated or detected cough bursts
            if ev.get("is_cough", False) or "[cough]" in str(ev.get("text", "")).lower():
                cough_events += 1

        total_duration_ms = total_speech_ms + total_pause_ms
        if total_duration_ms == 0:
            return self._empty_result()

        # 1. Speaking Rate
        # Conversational rate: words per total turn second (reflects dyspnea pauses)
        # Articulation rate: words per active phonation second
        speech_seconds = max(0.1, total_speech_ms / 1000.0)
        turn_seconds = max(0.1, total_duration_ms / 1000.0)
        articulation_rate_wps = round(total_words / speech_seconds, 2)
        conversational_rate_wps = round(total_words / turn_seconds, 2)
        speaking_rate_wps = conversational_rate_wps

        # 2. Pause-to-Speech Ratio (Percentage of turn spent silent/catching breath)
        pause_ratio = round((total_pause_ms / total_duration_ms), 3)
        pause_ratio_percent = round(pause_ratio * 100.0, 1)

        # 3. Breath-Group Duration (Average speech run between pauses in seconds)
        avg_breath_group_sec = (
            round((sum(speech_segments) / len(speech_segments)) / 1000.0, 2)
            if speech_segments else 0.0
        )

        # 4. Longest single pause
        longest_pause_sec = round((max(pause_segments) / 1000.0), 2) if pause_segments else 0.0

        # 5. Speech-Effort Index Calculation (0 to 100)
        # Weighted blend:
        # - Pause ratio elevation (45% weight): pauses > 35% indicate struggle
        # - Speaking rate drop (35% weight): conversational rate dropping below 1.5 wps
        # - Breath group fragmentation (20% weight): speech chunks < 1.8s
        pause_factor = min(1.0, max(0.0, (pause_ratio - 0.20) / 0.40))  # 0 at 20%, 1 at 60%
        rate_factor = min(1.0, max(0.0, (1.8 - conversational_rate_wps) / 1.2))  # 0 at 1.8 wps, 1 at 0.6 wps
        bg_factor = min(1.0, max(0.0, (2.5 - avg_breath_group_sec) / 1.8))  # 0 at 2.5s, 1 at 0.7s

        raw_index = (0.45 * pause_factor + 0.35 * rate_factor + 0.20 * bg_factor) * 100.0
        # If coughs were detected, add small acoustic strain bonus
        raw_index += cough_events * 5.0
        effort_index = int(max(0, min(100, round(raw_index))))

        # Effort Classification
        if effort_index < 35:
            effort_tier = "Low"
            recommend_adaptation = False
        elif effort_index <= 55:
            effort_tier = "Rising"
            recommend_adaptation = True
        else:
            effort_tier = "High"
            recommend_adaptation = True

        return {
            "total_duration_sec": round(total_duration_ms / 1000.0, 2),
            "speaking_rate_wps": speaking_rate_wps,
            "pause_ratio_percent": pause_ratio_percent,
            "avg_breath_group_sec": avg_breath_group_sec,
            "longest_pause_sec": longest_pause_sec,
            "cough_events": cough_events,
            "speech_effort_index": effort_index,
            "effort_tier": effort_tier,
            "recommend_adaptation": recommend_adaptation,
            "disclaimer": "Supportive speech-effort trends only; not a clinical vital or medical diagnosis."
        }

    def _empty_result(self) -> Dict[str, Any]:
        return {
            "total_duration_sec": 0.0,
            "speaking_rate_wps": 0.0,
            "pause_ratio_percent": 0.0,
            "avg_breath_group_sec": 0.0,
            "longest_pause_sec": 0.0,
            "cough_events": 0,
            "speech_effort_index": 0,
            "effort_tier": "Low",
            "recommend_adaptation": False,
            "disclaimer": "Supportive speech-effort trends only; not a clinical vital or medical diagnosis."
        }
