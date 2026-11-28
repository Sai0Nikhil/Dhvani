import subprocess
import glob
import os
import sys

RAW_DIR = "/home/sai-nikhil/Wisper_Hackathon/media/raw_video"
AUDIO = "/home/sai-nikhil/Wisper_Hackathon/media/dhavni_full_narration_neerja.mp3"
SUBTITLES = "/home/sai-nikhil/Wisper_Hackathon/media/dhavni_subtitles.srt"
OUTPUT_MP4 = "/home/sai-nikhil/Wisper_Hackathon/media/Dhavni_Demo_Video_Final.mp4"

def main():
    webm_files = glob.glob(os.path.join(RAW_DIR, "*.webm"))
    if not webm_files:
        print("Error: No raw .webm video found in", RAW_DIR)
        sys.exit(1)
        
    latest_webm = max(webm_files, key=os.path.getmtime)
    print(f"Found latest raw video: {latest_webm}")
    
    # Check video duration
    v_dur = float(subprocess.check_output([
        'ffprobe', '-v', 'error',
        '-show_entries', 'format=duration',
        '-of', 'default=noprint_wrappers=1:nokey=1',
        latest_webm
    ]).decode().strip())
    
    a_dur = float(subprocess.check_output([
        'ffprobe', '-v', 'error',
        '-show_entries', 'format=duration',
        '-of', 'default=noprint_wrappers=1:nokey=1',
        AUDIO
    ]).decode().strip())
    
    print(f"Video Duration: {v_dur:.2f}s | Audio Duration: {a_dur:.2f}s")
    
    # Merge video and audio into high-compatibility 1080p H.264 MP4 with soft subtitles
    cmd = [
        "ffmpeg", "-y",
        "-i", latest_webm,
        "-i", AUDIO,
        "-i", SUBTITLES,
        "-c:v", "libx264",
        "-preset", "fast",
        "-crf", "18",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-b:a", "192k",
        "-c:s", "mov_text",
        "-metadata:s:s:0", "language=eng",
        "-metadata:s:s:0", "title=English Subtitles",
        "-shortest",
        OUTPUT_MP4
    ]
    
    print(f"Assembling final MP4 to {OUTPUT_MP4}...")
    subprocess.run(cmd, check=True)
    
    file_size_mb = os.path.getsize(OUTPUT_MP4) / (1024 * 1024)
    out_dur = float(subprocess.check_output([
        'ffprobe', '-v', 'error',
        '-show_entries', 'format=duration',
        '-of', 'default=noprint_wrappers=1:nokey=1',
        OUTPUT_MP4
    ]).decode().strip())
    
    print("\n" + "="*50)
    print(f"🎉 FINAL VIDEO READY: {OUTPUT_MP4}")
    print(f"⏱️ Exact Duration: {out_dur:.2f}s ({int(out_dur//60)}m {int(out_dur%60)}s) [Limit: <= 3m 00s]")
    print(f"📦 File Size: {file_size_mb:.2f} MB")
    print("="*50)

if __name__ == "__main__":
    main()
