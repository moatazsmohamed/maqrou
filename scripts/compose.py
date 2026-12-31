import json, os, subprocess, sys

ROOT = '/workspace/maqrou/media'
PARTS = f'{ROOT}/parts'
os.makedirs(PARTS, exist_ok=True)

def dur(path):
    out = subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=nw=1:nk=1',path]).decode().strip()
    return float(out)

scenes = [
    ('s1','title'), ('s2',None), ('s3',None), ('s4',None), ('s5',None), ('s6',None), ('s7','end'),
]
parts = []
for sid, card in scenes:
    narr = f'{ROOT}/narration/{sid}.mp3'
    nd = dur(narr)
    clip = f'{ROOT}/clips/{sid}.webm'
    has_clip = os.path.exists(clip)
    vd = dur(clip) if has_clip else 0
    trim = 2.6 if sid in ('s3', 's4', 's5', 's6') else 0.0
    vd = max(0.5, vd - trim)
    total = max(nd + 0.9, vd + 0.3)
    out = f'{PARTS}/{sid}.mp4'
    if has_clip:
        cmd = ['ffmpeg','-y','-ss',f'{trim:.2f}','-i',clip,'-i',narr,'-filter_complex',
               f'[0:v]fps=30,scale=1280:800:force_original_aspect_ratio=decrease,pad=1280:800:(ow-iw)/2:(oh-ih)/2,setsar=1,tpad=stop_mode=clone:stop_duration={total:.2f}[v];'
               f'[1:a]aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur={total:.2f},loudnorm=I=-16:TP=-1.5:LRA=11[a]',
               '-map','[v]','-map','[a]','-t',f'{total:.2f}']
    else:
        cmd = ['ffmpeg','-y','-loop','1','-i',f'{ROOT}/cards/{card}.png','-i',narr,'-filter_complex',
               f'[0:v]fps=30,scale=1280:800,setsar=1,format=yuv420p[v];'
               f'[1:a]aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur={total:.2f},loudnorm=I=-16:TP=-1.5:LRA=11[a]',
               '-map','[v]','-map','[a]','-t',f'{total:.2f}']
    cmd += ['-c:v','libx264','-preset','medium','-crf','20','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-ar','48000','-ac','2', out]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    parts.append(out)
    print(f'{sid}: narr={nd:.1f} clip={vd:.1f} -> {total:.1f}s')

with open(f'{PARTS}/list.txt','w') as f:
    for p in parts:
        f.write(f"file '{p}'\n")

final = f'{ROOT}/maqrou-demo.mp4'
subprocess.run(['ffmpeg','-y','-f','concat','-safe','0','-i',f'{PARTS}/list.txt','-c','copy','-movflags','+faststart',final], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
print('final:', final, f'{dur(final):.1f}s', os.path.getsize(final)//1024, 'KB')
