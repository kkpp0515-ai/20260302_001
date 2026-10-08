# usage: python3 burn.py input.mp4 subs.json output.mp4
# subs.json: {"font":"Noto Sans CJK KR","hook":"...", "lines":[[start,end,"text"],...], "end":{"title":"...","cta":"...","dur":2.5}}
import json,subprocess,sys
inp,sj,out=sys.argv[1:4]
S=json.load(open(sj))
W,H=map(int,subprocess.check_output(['ffprobe','-v','0','-select_streams','v:0','-show_entries','stream=width,height','-of','csv=p=0',inp]).decode().strip().split(','))
dur=float(subprocess.check_output(['ffprobe','-v','0','-show_entries','format=duration','-of','csv=p=0',inp]).decode())
f=S['font']; fs=int(H*0.056)
def t(x):
    h=int(x//3600);m=int(x%3600//60);s=x%60;return f"{h}:{m:02d}:{s:05.2f}"
ass=f"""[Script Info]
PlayResX: {W}
PlayResY: {H}
WrapStyle: 0
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Sub,{f},{fs},&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,1,0,0,0,100,100,0,0,1,{max(3,fs//9)},2,2,40,40,{int(H*0.2)},1
Style: Hook,{f},{int(fs*1.05)},&H0000E6FF,&H00FFFFFF,&H00000000,&HA0000000,1,0,0,0,100,100,0,0,3,14,0,8,40,40,{int(H*0.09)},1
Style: Title,{f},{int(fs*1.45)},&H0000D7FF,&H00FFFFFF,&H00000000,&H00000000,1,0,0,0,100,100,0,0,1,{fs//7},3,5,50,50,0,1
Style: CTA,{f},{int(fs*0.95)},&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,1,0,0,0,100,100,0,0,1,{fs//9},2,2,50,50,{int(H*0.28)},1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
for a,b,tx in S['lines']:
    ass+=f"Dialogue: 0,{t(a)},{t(b)},Sub,,0,0,0,,{{\\fad(120,120)}}{tx}\n"
if S.get('hook'):
    ass+=f"Dialogue: 1,{t(0)},{t(S.get('hook_end',dur))},Hook,,0,0,0,,{S['hook']}\n"
E=S.get('end')
if E:
    ed=E['dur']
    ass+=f"Dialogue: 2,{t(dur)},{t(dur+ed)},Title,,0,0,0,,{{\\fad(200,0)}}{E['title']}\n"
    ass+=f"Dialogue: 2,{t(dur)},{t(dur+ed)},CTA,,0,0,0,,{{\\fad(400,0)}}{E['cta']}\n"
open(out+'.ass','w').write(ass)
vf=f"tpad=stop_mode=clone:stop_duration={E['dur'] if E else 0},eq=brightness=-0.0" 
if E: vf=f"tpad=stop_mode=clone:stop_duration={E['dur']},drawbox=enable='gte(t,{dur})':x=0:y=0:w=iw:h=ih:color=black@0.65:t=fill"
vf+=f",ass={out}.ass"
af=f"apad=pad_dur={E['dur'] if E else 0}"
cmd=['ffmpeg','-y','-i',inp,'-vf',vf,'-af',af,'-c:v','libx264','-crf','19','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-shortest' if not E else '-movflags','+faststart' if E else '+faststart',out]
cmd=[c for c in cmd]
subprocess.run(['ffmpeg','-y','-i',inp,'-vf',vf,'-af',af,'-c:v','libx264','-crf','19','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart',out],check=True)
