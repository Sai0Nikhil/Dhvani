"""
Dhvani Adaptive Endpointing Engine
----------------------------------
Implements dynamic conversational turn-taking tailored for dyspneic,
elderly, and chronically ill patients in Indian primary healthcare.

Core Algorithm:
  1. Tracks speaker's intra-turn pause durations and estimates the 90th percentile (P90).
  2. wait_ms = clamp(1.6 * P90, 900, 3500); defaults to 1500 ms before data.
  3. Syntax Adjustment: +600 ms if partial transcript ends mid-clause (conjunctions,
     postpositions, or lacking sentence-final markers).
  4. Effort Adjustment: +400 ms if Speech-Effort Index is elevated above baseline.
  5. Cutoff Penalty: Each observed cutoff event raises the wait by 20%.
  6. Speaker Bypass: ASHA worker / staff speech is excluded from patient baseline.
"""

from typing import List, Dict, Any, Optional
import math


class DhvaniEndpointingEngine:
    def __init__(self, default_wait_ms: int = 1500, min_wait_ms: int = 900, max_wait_ms: int = 3500):
        self.default_wait_ms = default_wait_ms
        self.min_wait_ms = min_wait_ms
        self.max_wait_ms = max_wait_ms
        self.pauses: List[float] = []
        self.cutoff_count: int = 0
        self.p90_ms: float = 1100.0  # sensible prior for slow/dyspneic Indic speakers

    def record_pause(self, duration_ms: float, speaker_role: str = "patient") -> None:
        """
        Records an intra-turn pause duration in milliseconds.
        Bypasses recording if the speaker is staff/ASHA worker to avoid contaminating
        the patient's baseline with fluent speech.
        """
        if speaker_role.lower() != "patient":
            return

        if duration_ms > 0:
            self.pauses.append(duration_ms)
            self._update_p90()

    def _update_p90(self) -> None:
        """Computes the 90th percentile of observed intra-turn pauses."""
        if not self.pauses:
            return
        sorted_pauses = sorted(self.pauses)
        idx = math.floor(len(sorted_pauses) * 0.9)
        idx = min(idx, len(sorted_pauses) - 1)
        self.p90_ms = float(sorted_pauses[idx])

    def has_mid_clause_syntax(self, partial_transcript: str) -> bool:
        """
        Determines whether the partial transcript ends mid-clause.
        Checks for conjunctions, postpositions, or lack of sentence-final verbs
        in Hindi, Telugu, and English.
        """
        if not partial_transcript or not partial_transcript.strip():
            return False

        text = partial_transcript.strip().lower()
        words = text.split()
        if not words:
            return False

        last_word = words[-1]

        # Hindi conjunctions / postpositions / non-final markers
        hindi_mid_markers = {"aur", "se", "mein", "ki", "par", "ke", "ko", "toh", "ya", "lekin"}
        hindi_final_markers = {"hai", "hain", "hoon", "tha", "the", "thi", "gaya", "gayi", "hoga", "kijiye"}

        # Telugu conjunctions / non-final markers
        telugu_mid_markers = {"mariyu", "nunchi", "lo", "kani", "valla", "aina", "tho"}
        telugu_final_markers = {"undi", "unnaru", "vastundi", "aayindi", "ledu", "kadu", "andi"}

        # English mid-clause markers
        english_mid_markers = {"and", "from", "in", "that", "on", "to", "but", "or", "while", "because"}
        english_final_markers = {"is", "are", "was", "were", "done", "started", "severe", "days", "nights"}

        if last_word in hindi_mid_markers or last_word in telugu_mid_markers or last_word in english_mid_markers:
            return True

        # If it doesn't end with a recognized sentence-final verb or marker, treat as mid-clause
        all_final_markers = hindi_final_markers | telugu_final_markers | english_final_markers
        if last_word not in all_final_markers:
            return True

        return False

    def compute_wait_threshold(
        self,
        partial_transcript: str = "",
        speech_effort_index: float = 0.0,
        speaker_role: str = "patient"
    ) -> Dict[str, Any]:
        """
        Computes the live adaptive wait threshold in milliseconds.
        Returns the final wait threshold alongside an algorithmic telemetry breakdown.
        """
        # Base calculation from P90
        base_wait = 1.6 * self.p90_ms
        clamped_base = max(self.min_wait_ms, min(self.max_wait_ms, base_wait))

        # Syntax adjustment (+600 ms if partial transcript ends mid-clause)
        syntax_bonus = 600 if self.has_mid_clause_syntax(partial_transcript) else 0

        # Effort adjustment (+400 ms if Speech-Effort Index is elevated > 45)
        effort_bonus = 400 if speech_effort_index > 45.0 else 0

        # Subtotal before cutoff penalty
        subtotal = clamped_base + syntax_bonus + effort_bonus

        # Cutoff penalty multiplier (each cutoff raises wait by 20%)
        cutoff_multiplier = math.pow(1.2, self.cutoff_count)
        final_wait = round(subtotal * cutoff_multiplier)

        # Ensure bounded range
        final_wait = max(self.min_wait_ms, min(5000, final_wait))

        return {
            "p90_ms": round(self.p90_ms, 1),
            "base_wait_ms": round(clamped_base, 1),
            "syntax_bonus_ms": syntax_bonus,
            "effort_bonus_ms": effort_bonus,
            "cutoff_count": self.cutoff_count,
            "cutoff_multiplier": round(cutoff_multiplier, 2),
            "final_wait_ms": final_wait,
            "is_mid_clause": syntax_bonus > 0,
            "is_effort_elevated": effort_bonus > 0,
            "speaker_role": speaker_role
        }

    def register_cutoff_event(self) -> int:
        """Called when a premature interruption is detected. Increases cutoff penalty."""
        self.cutoff_count += 1
        return self.cutoff_count

    def reset_baseline(self) -> None:
        """Clears all learned pause baselines and cutoff counters."""
        self.pauses.clear()
        self.cutoff_count = 0
        self.p90_ms = 1100.0

# Backwards-compatibility alias
DhavniEndpointingEngine = DhvaniEndpointingEngine
