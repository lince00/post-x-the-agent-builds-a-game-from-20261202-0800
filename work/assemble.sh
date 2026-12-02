#!/bin/bash
# Assemble video.mp4 for post-x-the-agent-builds-a-game-from-20261202-0800.
# segAB: stills (prompt types out 0.7s each, code lines appear 0.9s each)
# segC: real gameplay, first 24.5 s (run 1, game over, R restart, run 2)
# end: last frame held 2.5 s, blur 28px + saturation 0.35 easing in over
#   0.8 s (xfade clean -> blurred), press-pack 9:16 card overlaid, referral
#   code typed in at rest (t >= 1.433 s), JetBrains Mono Bold 62, #191419.
set -e
cd "$(dirname "$0")/.."
W=work
FONT=/home/hatch/workspace/makefun/entries/post-x-the-agent-builds-a-game-from-20261201-0800-anchored/work/JetBrainsMono-Bold.ttf
CODE=xxm9hycx

# --- concat list for stills ---
{ for f in "$W"/stills/a0*.png; do printf "file 'stills/%s'\nduration 0.7\n" "$(basename "$f")"; done
  for f in "$W"/stills/b*.png; do printf "file 'stills/%s'\nduration 0.9\n" "$(basename "$f")"; done
  printf "file 'stills/b14.png'\n"; } > "$W/concatAB.txt"

ffmpeg -y -v error -f concat -safe 0 -i "$W/concatAB.txt" \
  -vf "scale=1080:1920,fps=30,format=yuv420p" -c:v libx264 -r 30 "$W/segAB.mp4"

# --- gameplay: first 24.5 s, upscale to 1080x1920 ---
ffmpeg -y -v error -i "$W/gameplay/"*.webm -t 24.5 \
  -vf "scale=1080:1920:flags=lanczos,fps=30,format=yuv420p" -c:v libx264 -r 30 "$W/segC.mp4"

# --- end card: last frame of segC held 2.5 s ---
ffmpeg -y -v error -sseof -0.2 -i "$W/segC.mp4" -frames:v 1 "$W/last.png"
ffmpeg -y -v error -loop 1 -t 0.8 -i "$W/last.png" \
  -vf "scale=1080:1920,format=yuv420p" -c:v libx264 -r 30 "$W/end-clean.mp4"
ffmpeg -y -v error -loop 1 -t 2.5 -i "$W/last.png" \
  -vf "scale=1080:1920,gblur=sigma=28,eq=saturation=0.35,format=yuv420p" -c:v libx264 -r 30 "$W/end-blur.mp4"
ffmpeg -y -v error -i "$W/end-clean.mp4" -i "$W/end-blur.mp4" \
  -filter_complex "[0:v][1:v]xfade=transition=fade:duration=0.8:offset=0,format=yuv420p" \
  -t 2.5 -r 30 "$W/end-base.mp4"
ffmpeg -y -v error -i "$W/end-base.mp4" -i "$W/card-9x16.webm" \
  -filter_complex "[1:v]format=yuva420p[card];[0:v][card]overlay=0:0:format=yuv420,drawbox=x=208:y=1230:w=9:h=82:color=white:thickness=fill:enable='gte(t,1.433)',drawtext=fontfile=$FONT:text='$CODE':fontsize=62:fontcolor=0x191419:x=210:y=1232:enable='gte(t,1.433)',format=yuv420p" \
  -t 2.5 -r 30 "$W/end.mp4"

# --- final concat + silent audio ---
printf "file 'segAB.mp4'\nfile 'segC.mp4'\nfile 'end.mp4'\n" > "$W/concatFinal.txt"
ffmpeg -y -v error -f concat -safe 0 -i "$W/concatFinal.txt" \
  -f lavfi -i anullsrc=r=48000:cl=stereo \
  -c:v libx264 -pix_fmt yuv420p -r 30 -c:a aac -shortest -movflags +faststart video.mp4

ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_name,width,height,r_frame_rate -of default=noprint_wrappers=1 video.mp4
ls -la video.mp4
