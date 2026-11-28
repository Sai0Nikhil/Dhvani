import re
import subprocess
import os

def parse_time(timestr):
    # Format: HH:MM:SS,mmm or HH:MM:SS.mmm
    timestr = timestr.replace('.', ',')
    parts = timestr.split(':')
    h = int(parts[0])
    m = int(parts[1])
    s, ms = parts[2].split(',')
    s = int(s)
    ms = int(ms)
    return h * 3600 + m * 60 + s + ms / 1000.0

def format_time(total_seconds):
    h = int(total_seconds // 3600)
    total_seconds %= 3600
    m = int(total_seconds // 60)
    total_seconds %= 60
    s = int(total_seconds)
    ms = int(round((total_seconds - s) * 1000))
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"

scenes = [f"/home/sai-nikhil/Wisper_Hackathon/media/audio/scene{i}" for i in range(1, 6)]

master_srt = "/home/sai-nikhil/Wisper_Hackathon/media/dhavni_subtitles.srt"

cumulative_offset = 0.0
global_index = 1

with open(master_srt, "w", encoding="utf-8") as out_f:
    for scene_base in scenes:
        vtt_file = scene_base + ".vtt"
        mp3_file = scene_base + ".mp3"
        
        # Get exact duration of this scene mp3
        probe = subprocess.check_output([
            'ffprobe', '-v', 'error',
            '-show_entries', 'format=duration',
            '-of', 'default=noprint_wrappers=1:nokey=1',
            mp3_file
        ]).decode().strip()
        scene_dur = float(probe)
        
        with open(vtt_file, "r", encoding="utf-8") as in_f:
            content = in_f.read()
            
        blocks = re.findall(r'(\d+:\d+:\d+[\.,]\d+)\s*-->\s*(\d+:\d+:\d+[\.,]\d+)\s*\n(.*?)(?=\n\s*\d+\s*\n|\n\s*$)', content, re.DOTALL)
        
        for start_str, end_str, text in blocks:
            start_sec = parse_time(start_str) + cumulative_offset
            end_sec = parse_time(end_str) + cumulative_offset
            text = text.strip()
            
            out_f.write(f"{global_index}\n")
            out_f.write(f"{format_time(start_sec)} --> {format_time(end_sec)}\n")
            out_f.write(f"{text}\n\n")
            global_index += 1
            
        cumulative_offset += scene_dur

print(f"Master Subtitles Created: {master_srt} with {global_index - 1} cue blocks.")

