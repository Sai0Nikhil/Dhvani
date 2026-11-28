import subprocess
import os
import sys

AUDIO = "/home/sai-nikhil/Wisper_Hackathon/media/dhavni_full_narration_neerja.mp3"
SUBTITLES = "/home/sai-nikhil/Wisper_Hackathon/media/dhavni_subtitles.srt"
OUTPUT_MP4 = "/home/sai-nikhil/Wisper_Hackathon/media/Dhavni_Custom_Merged_Demo.mp4"

def merge(video_input):
    if not os.path.exists(video_input):
        print(f"Error: Video file '{video_input}' not found.")
        sys.exit(1)
        
    print(f"🎬 Merging your custom screen recording '{video_input}' with Neerja AI Voiceover...")
    
    cmd = [
        "ffmpeg", "-y",
        "-i", video_input,
        "-i", AUDIO,
        "-vf", f"subtitles={SUBTITLES}:force_style='FontSize=20,PrimaryColour=&H00FFFFFF,OutlineColour=&H00000000,BackColour=&H80000000,BorderStyle=4,MarginV=25'",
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
    size_mb = os.path.getsize(OUTPUT_MP4) / (1024 * 1024)
    print("\n" + "="*50)
    print(f"🎉 Custom Merged Video Ready: {OUTPUT_MP4}")
    print(f"📦 Size: {size_mb:.2f} MB")
    print("="*50)

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python3 scripts/merge_custom_recording.py <path_to_your_recording.mp4>")
    else:
        merge(sys.argv[1])
