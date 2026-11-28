import subprocess
import glob
import os
import sys

RAW_DIR = "/home/sai-nikhil/Wisper_Hackathon/media/raw_video"
OUTPUT_MP4 = "/home/sai-nikhil/Wisper_Hackathon/media/Dhavni_Demo_Video_YourVoice.mp4"

def merge(audio_input):
    if not os.path.exists(audio_input):
        print(f"Error: Audio file '{audio_input}' not found.")
        sys.exit(1)

    webm_files = glob.glob(os.path.join(RAW_DIR, "*.webm"))
    if not webm_files:
        print(f"Error: No raw .webm video found in {RAW_DIR}")
        sys.exit(1)

    latest_webm = max(webm_files, key=os.path.getmtime)
    print(f"📹 Using screen recording: {latest_webm}")
    print(f"🎙️ Using your audio: {audio_input}")

    cmd = [
        "ffmpeg", "-y",
        "-i", latest_webm,
        "-i", audio_input,
        "-c:v", "libx264",
        "-preset", "fast",
        "-crf", "18",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-b:a", "192k",
        "-shortest",
        OUTPUT_MP4
    ]

    subprocess.run(cmd, check=True)
    out_dur = float(subprocess.check_output([
        'ffprobe', '-v', 'error',
        '-show_entries', 'format=duration',
        '-of', 'default=noprint_wrappers=1:nokey=1',
        OUTPUT_MP4
    ]).decode().strip())
    size_mb = os.path.getsize(OUTPUT_MP4) / (1024 * 1024)

    print("\n" + "="*50)
    print(f"🎉 YOUR VIDEO WITH YOUR VOICE IS READY: {OUTPUT_MP4}")
    print(f"⏱️ Exact Duration: {out_dur:.2f}s ({int(out_dur//60)}m {int(out_dur%60)}s)")
    print(f"📦 Size: {size_mb:.2f} MB")
    print("="*50)

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python3 scripts/merge_my_audio.py <path_to_your_voice_file.mp3/wav/m4a>")
    else:
        merge(sys.argv[1])
