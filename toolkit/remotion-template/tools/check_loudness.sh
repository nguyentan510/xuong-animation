#!/usr/bin/env bash
# Đo âm lượng phim đã xuất: độ to tích hợp (LUFS) và đỉnh (dB).
# Mục tiêu mặc định cho nền tảng video ngắn: khoảng -14 LUFS, đỉnh < -1 dB (codex/10_sound.md).
# Nếu đỉnh > -1 dB thì tạo bản hạ 2 dB (video giữ nguyên).
# Chạy: bash tools/check_loudness.sh out/film.mp4 [LUFS_đích]
set -e
F=$1
TARGET=${2:--14}
LUFS=$(ffmpeg -nostats -i "$F" -af ebur128 -f null - 2>&1 | sed -n 's/^ *I: *\(-\?[0-9.]*\) LUFS/\1/p' | tail -1)
MAX=$(ffmpeg -i "$F" -af volumedetect -f null - 2>&1 | sed -n 's/.*max_volume: \(-\?[0-9.]*\) dB/\1/p')
echo "Độ to tích hợp: $LUFS LUFS (đích $TARGET ± 2)"
echo "Đỉnh âm lượng: $MAX dB"
[ -z "$LUFS" ] && { echo "Không đo được LUFS (file không có âm thanh?)"; exit 1; }
python3 -c "import sys; l=float('$LUFS'); t=float('$TARGET'); print('LUFS: OK' if abs(l-t)<=2 else f'LUFS: lệch {l-t:+.1f} so với đích, chỉnh mix')"
if python3 -c "import sys; sys.exit(0 if float('$MAX') > -1 else 1)"; then
  ffmpeg -loglevel error -y -i "$F" -c:v copy -af volume=-2dB -c:a aac -b:a 192k "${F%.mp4}-final.mp4"
  echo "Đã hạ 2 dB -> ${F%.mp4}-final.mp4"
fi
