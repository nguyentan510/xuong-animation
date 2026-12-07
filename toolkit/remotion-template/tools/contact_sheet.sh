#!/usr/bin/env bash
# Soát lỗi bằng mắt: xuất bản xem trước 30% rồi ghép 1 khung/giây thành các bảng 7x2 có mốc thời gian.
# Chạy: bash tools/contact_sheet.sh [Composition=Film]   -> out/contact-sheets/sheet-*.png
set -e
COMP=${1:-Film}
mkdir -p out/contact-sheets && rm -f out/contact-sheets/*.png
npx remotion render src/index.ts "$COMP" out/preview.mp4 --scale=0.3 --muted --log=error
FONT=$(fc-match -f '%{file}' sans 2>/dev/null || echo /usr/share/fonts/truetype/dejavu/DejaVuSans.ttf)
ffmpeg -loglevel error -y -i out/preview.mp4 -vf "fps=1,scale=216:384,drawtext=fontfile=$FONT:text='%{pts\:hms}':x=4:y=4:fontsize=16:fontcolor=red:box=1" out/contact-sheets/k%03d.png
n=$(ls out/contact-sheets/k*.png | wc -l); i=0
while [ $((i*14)) -lt "$n" ]; do
  ffmpeg -loglevel error -y -start_number $((i*14+1)) -i out/contact-sheets/k%03d.png -frames:v 1 -vf "tile=7x2" out/contact-sheets/sheet-$i.png; i=$((i+1))
done
rm out/contact-sheets/k*.png; echo "Xong: $(ls out/contact-sheets) — xem từng bảng: vật xoay sai, chữ chồng, vật cắt mép, khung trống"
