import subprocess
import os
import json

EDGE_TTS = "/home/sai-nikhil/.local/bin/edge-tts"
VOICE = "en-IN-NeerjaExpressiveNeural"
RATE = "+5%"
OUT_DIR = "/home/sai-nikhil/Wisper_Hackathon/media/v2_audio"
os.makedirs(OUT_DIR, exist_ok=True)

SEGMENTS = [
    (
        "01_intro",
        "When a breathless patient with chest pain or COPD speaks at an Indian OPD, they pause for two to three seconds just to breathe. Standard voice agents enforce a fixed 700-millisecond timer, cutting them off mid-sentence every single time. Wispr Flow mastered speed for fluent speakers. Meet Dhvani: the voice agent that waits for you."
    ),
    (
        "02_lab",
        "In our Three-Lane Comparison Lab, the exact same patient audio feeds three systems in parallel. Lane A's 700-millisecond timer interrupts Kamla Devi three times. Lane B's 2-second timer still cuts her off on her 2.5-second breath pause. Now watch Lane C: Dhvani. By tracking her personal 90th-percentile pause online and adding syntax padding mid-clause, Dhvani holds the turn open with zero false cutoffs."
    ),
    (
        "03_patient",
        "Next, let's switch to the distraction-free Patient Kiosk. With one tap, the entire interface and voice switch across Hindi, Telugu, and English, powered by studio neural Indic voices out of the box and Sarvam Bulbul in the cloud. When a patient speaks or enters real symptoms like seene mein dard aur saans phoolti hai, Dhvani's backend runs live acoustic telemetry and responds with calm reassurance and simple Yes or No choices."
    ),
    (
        "04_clinician",
        "On the Clinician SOAP Console, Dhvani never uses generative LLMs for emergencies. Deterministic triage flags chest pain as URGENT, generates an English clinical translation alongside the patient's native words, and exports standard HL7 FHIR JSON with emergency token A-42."
    ),
    (
        "05_arch",
        "Evaluators can run docker compose up with zero API keys: all DSP, neural Indic voices, and 12 unit tests run 100 percent locally. When Kamla Devi paused at the hospital, she wasn't quiet because nothing was wrong. She was quiet because the machine wouldn't wait. Thank you from Team Dhvani."
    ),
]


def fmt_srt(sec: float) -> str:
    h = int(sec // 3600)
    m = int((sec % 3600) // 60)
    s = int(sec % 60)
    ms = int(round((sec - int(sec)) * 1000))
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def main():
    concat_list = os.path.join(OUT_DIR, "concat.txt")
    silence_mp3 = os.path.join(OUT_DIR, "pause.mp3")
    subprocess.run([
        "ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono",
        "-t", "0.45", "-q:a", "9", "-acodec", "libmp3lame", silence_mp3
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    srt_entries = []
    concat_lines = []
    cursor = 0.0
    idx = 1

    for name, text in SEGMENTS:
        mp3_path = os.path.join(OUT_DIR, f"{name}.mp3")
        vtt_path = os.path.join(OUT_DIR, f"{name}.vtt")
        subprocess.run([
            EDGE_TTS, "--voice", VOICE, f"--rate={RATE}",
            "--text", text, "--write-media", mp3_path, "--write-subtitles", vtt_path
        ], check=True)

        dur = float(subprocess.check_output([
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", mp3_path
        ]).decode().strip())

        # Split into readable ~12-word subtitle chunks proportioned over dur
        words = text.split()
        chunk_size = 14
        chunks = [" ".join(words[i:i + chunk_size]) for i in range(0, len(words), chunk_size)]
        total_words = len(words)
        seg_cursor = cursor
        for ch in chunks:
            ch_dur = dur * (len(ch.split()) / total_words)
            srt_entries.append(
                f"{idx}\n{fmt_srt(seg_cursor)} --> {fmt_srt(seg_cursor + ch_dur)}\n{ch}\n"
            )
            seg_cursor += ch_dur
            idx += 1

        concat_lines.append(f"file '{mp3_path}'\n")
        concat_lines.append(f"file '{silence_mp3}'\n")
        cursor += dur + 0.45

    with open(concat_list, "w") as f:
        f.writelines(concat_lines)

    master_mp3 = "/home/sai-nikhil/Wisper_Hackathon/media/dhvani_v2_narration.mp3"
    subprocess.run([
        "ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", concat_list,
        "-c:a", "libmp3lame", "-b:a", "192k", master_mp3
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

    srt_path = "/home/sai-nikhil/Wisper_Hackathon/media/dhvani_v2_subtitles.srt"
    with open(srt_path, "w") as f:
        f.write("\n".join(srt_entries))

    final_dur = float(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", master_mp3
    ]).decode().strip())
    print(f"Generated {master_mp3} | Duration: {final_dur:.2f}s ({int(final_dur//60)}m {int(final_dur%60)}s)")


if __name__ == "__main__":
    main()
