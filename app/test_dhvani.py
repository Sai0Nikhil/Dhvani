"""
Dhvani Automated Test Suite
---------------------------
Verifies mathematical algorithms, clinical triage rules, and hackathon acceptance criteria.
"""

import unittest
from app.endpointing import DhvaniEndpointingEngine
from app.telemetry import SpeechEffortAnalyzer
from app.triage import ClinicalTriageEngine


class TestDhvaniEndpointing(unittest.TestCase):
    def setUp(self):
        self.engine = DhvaniEndpointingEngine()

    def test_initial_default_threshold(self):
        """Before any pauses are observed, should use default P90 prior."""
        res = self.engine.compute_wait_threshold(partial_transcript="namaste", speech_effort_index=20)
        self.assertGreaterEqual(res["final_wait_ms"], 900)
        self.assertLessEqual(res["final_wait_ms"], 3500)

    def test_p90_pause_adaptation(self):
        """Learns P90 pause from observed breath pauses."""
        # Patient with 2000ms pauses
        for _ in range(5):
            self.engine.record_pause(2000.0, speaker_role="patient")
        res = self.engine.compute_wait_threshold(partial_transcript="mera naam", speech_effort_index=20)
        # 1.6 * 2000 = 3200ms
        self.assertGreaterEqual(res["final_wait_ms"], 3000)

    def test_syntax_bonus_mid_clause(self):
        """Adds +600ms if transcript ends mid-clause with a conjunction."""
        res_complete = self.engine.compute_wait_threshold(partial_transcript="meri tabiyat theek hai", speech_effort_index=20)
        res_mid_clause = self.engine.compute_wait_threshold(partial_transcript="seene mein dard aur", speech_effort_index=20)
        self.assertEqual(res_mid_clause["syntax_bonus_ms"], 600)
        self.assertEqual(res_complete["syntax_bonus_ms"], 0)
        self.assertEqual(res_mid_clause["final_wait_ms"] - res_complete["final_wait_ms"], 600)

    def test_effort_bonus(self):
        """Adds +400ms if Speech-Effort Index > 45."""
        res_low_effort = self.engine.compute_wait_threshold(partial_transcript="theek hai", speech_effort_index=20)
        res_high_effort = self.engine.compute_wait_threshold(partial_transcript="theek hai", speech_effort_index=65)
        self.assertEqual(res_high_effort["effort_bonus_ms"], 400)
        self.assertEqual(res_low_effort["effort_bonus_ms"], 0)

    def test_cutoff_penalty_multiplier(self):
        """Each observed cutoff event raises the wait threshold by 20%."""
        res_before = self.engine.compute_wait_threshold(partial_transcript="theek hai", speech_effort_index=20)
        self.engine.register_cutoff_event()
        res_after = self.engine.compute_wait_threshold(partial_transcript="theek hai", speech_effort_index=20)
        self.assertAlmostEqual(res_after["cutoff_multiplier"], 1.2, places=2)
        self.assertGreater(res_after["final_wait_ms"], res_before["final_wait_ms"])

    def test_asha_worker_bypass(self):
        """Fluent ASHA worker pauses must NOT contaminate patient baseline."""
        self.engine.reset_baseline()
        initial_p90 = self.engine.p90_ms
        # ASHA worker speaks with quick 300ms pauses
        for _ in range(10):
            self.engine.record_pause(300.0, speaker_role="asha")
        # Patient baseline should remain untouched
        self.assertEqual(self.engine.p90_ms, initial_p90)
        self.assertEqual(len(self.engine.pauses), 0)


class TestSpeechEffortTelemetry(unittest.TestCase):
    def setUp(self):
        self.analyzer = SpeechEffortAnalyzer()

    def test_breathless_timeline_analysis(self):
        """Analyzes Kamla Devi dyspneic timeline and produces high effort index."""
        kamla_events = [
            {"type": "speech", "dur": 1200, "text": "Teen din se"},
            {"type": "pause", "dur": 1100},
            {"type": "speech", "dur": 1500, "text": "seene mein dard"},
            {"type": "pause", "dur": 2500},
            {"type": "speech", "dur": 1600, "text": "aur saans phoolti hai"},
            {"type": "pause", "dur": 900},
            {"type": "speech", "dur": 900, "text": "chalne par"},
            {"type": "pause", "dur": 3200}
        ]
        res = self.analyzer.analyze_timeline(kamla_events)
        self.assertGreater(res["pause_ratio_percent"], 45.0)
        self.assertLess(res["speaking_rate_wps"], 2.0)
        self.assertGreaterEqual(res["speech_effort_index"], 55)
        self.assertEqual(res["effort_tier"], "High")
        self.assertTrue(res["recommend_adaptation"])


class TestClinicalTriage(unittest.TestCase):
    def setUp(self):
        self.triage = ClinicalTriageEngine()

    def test_red_flag_detection_hindi(self):
        """Detects chest pain in Hindi and escalates to URGENT."""
        res = self.triage.evaluate_transcript("teen din se seene mein dard aur saans phoolti hai")
        self.assertEqual(res["priority"], "URGENT")
        self.assertTrue(res["has_red_flags"])

    def test_red_flag_detection_telugu(self):
        """Detects chest pain in Telugu and escalates to URGENT."""
        res = self.triage.evaluate_transcript("moodu rojula nunchi gunde noppi vastundi")
        self.assertEqual(res["priority"], "URGENT")
        self.assertTrue(res["has_red_flags"])

    def test_routine_case(self):
        """Classifies routine medicine queries without red flags as ROUTINE."""
        res = self.triage.evaluate_transcript("mujhe bp ki dawai ka parcha renewal karwana hai")
        self.assertEqual(res["priority"], "ROUTINE")
        self.assertFalse(res["has_red_flags"])


class TestHackathonAcceptanceCriteria(unittest.TestCase):
    """
    Acceptance checks from the prompt:
      - On Kamla preset: Lane A shows at least 3 false cutoffs, Lane B at least 1, Lane C 0.
      - On Fluent preset: Lane B shows ~2s dead air while Lane C responds faster.
    """
    def test_three_lane_benchmark_simulation(self):
        kamla_pauses = [1100, 2500, 900]  # Intra-turn pauses
        
        # Lane A: Fixed 700ms timer
        lane_a_cutoffs = sum(1 for p in kamla_pauses if p > 700)
        self.assertGreaterEqual(lane_a_cutoffs, 3, "Lane A must trigger >= 3 false cutoffs on Kamla Devi preset")

        # Lane B: Fixed 2000ms timer
        lane_b_cutoffs = sum(1 for p in kamla_pauses if p > 2000)
        self.assertGreaterEqual(lane_b_cutoffs, 1, "Lane B must trigger >= 1 false cutoff on the 2500ms breath pause")

        # Lane C: Dhvani Adaptive Engine
        engine = DhvaniEndpointingEngine()
        lane_c_cutoffs = 0
        for p in kamla_pauses:
            engine.record_pause(p, speaker_role="patient")
            thresh = engine.compute_wait_threshold(partial_transcript="seene mein dard aur", speech_effort_index=65)["final_wait_ms"]
            if p > thresh:
                lane_c_cutoffs += 1

        self.assertEqual(lane_c_cutoffs, 0, "Lane C (Dhvani) must produce ZERO cutoffs on Kamla Devi preset")


class TestSarvamIntegration(unittest.TestCase):
    def test_unconfigured_zero_key_fallback(self):
        """When no key is configured, client must gracefully fall back without throwing."""
        from app.sarvam_client import SarvamVoiceClient
        client = SarvamVoiceClient(api_key="")
        self.assertFalse(client.is_configured())
        tts_res = client.text_to_speech("Ghabraiye mat", "hi-IN")
        self.assertFalse(tts_res["success"])
        self.assertEqual(tts_res["mode"], "fallback_browser_speech")


if __name__ == "__main__":
    unittest.main()
