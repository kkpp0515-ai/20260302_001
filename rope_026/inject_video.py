import base64
import re
import os

html_path = r"c:\Users\kyono\OneDrive\Desktop\AI\AntiGravity_test_20260224\rope_026\026.html"
video_path = r"c:\Users\kyono\OneDrive\Desktop\AI\AntiGravity_test_20260224\rope_026\bg_movie.mp4"
output_path = r"c:\Users\kyono\OneDrive\Desktop\AI\AntiGravity_test_20260224\rope_026\026_video.html"

# Encode video
with open(video_path, "rb") as f:
    video_b64 = base64.b64encode(f.read()).decode('utf-8')
video_data_uri = f"data:video/mp4;base64,{video_b64}"

# Transparent PNG 1x1
transparent_png = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="

with open(html_path, "r", encoding="utf-8") as f:
    html = f.read()

# Replace gameBg url
# We find "gameBg":{"type":"image",..., "url":"data:image/jpeg;base64,XXXX"}
pattern = r'("gameBg"\s*:\s*\{[^}]*"url"\s*:\s*")data:image/[^;]+;base64,[^"]+(")'
html_new = re.sub(pattern, r'\1' + transparent_png + r'\2', html)

# Also check for "type":"video" support just in case, but let's just stick to HTML injection
injection = f"""
    <body>
    <video autoplay loop muted playsinline style="position:fixed; top:0; left:0; width:100%; height:100%; object-fit:cover; z-index:-999;">
        <source src="{video_data_uri}" type="video/mp4">
    </video>
    <style>
        body, html {{ background: transparent !important; }}
        canvas {{ background: transparent !important; }}
    </style>
"""

html_new = html_new.replace("<body>", injection)

with open(output_path, "w", encoding="utf-8") as f:
    f.write(html_new)

print("Created 026_video.html with video background injected.")
