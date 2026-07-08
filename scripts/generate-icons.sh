#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="${ROOT}/LearPlayer.png"
BUILD="${ROOT}/build"
ICONSET="${BUILD}/icon.iconset"

mkdir -p "${BUILD}" "${ICONSET}" "${ROOT}/src/public" "${ROOT}/src/assets"

cp "${SRC}" "${BUILD}/icon.png"
cp "${SRC}" "${ROOT}/src/assets/learn-player.png"
cp "${SRC}" "${ROOT}/src/public/favicon.png"

sips -z 16 16     "${BUILD}/icon.png" --out "${ICONSET}/icon_16x16.png"
sips -z 32 32     "${BUILD}/icon.png" --out "${ICONSET}/icon_16x16@2x.png"
sips -z 32 32     "${BUILD}/icon.png" --out "${ICONSET}/icon_32x32.png"
sips -z 64 64     "${BUILD}/icon.png" --out "${ICONSET}/icon_32x32@2x.png"
sips -z 128 128   "${BUILD}/icon.png" --out "${ICONSET}/icon_128x128.png"
sips -z 256 256   "${BUILD}/icon.png" --out "${ICONSET}/icon_128x128@2x.png"
sips -z 256 256   "${BUILD}/icon.png" --out "${ICONSET}/icon_256x256.png"
sips -z 512 512   "${BUILD}/icon.png" --out "${ICONSET}/icon_256x256@2x.png"
sips -z 512 512   "${BUILD}/icon.png" --out "${ICONSET}/icon_512x512.png"
sips -z 1024 1024 "${BUILD}/icon.png" --out "${ICONSET}/icon_512x512@2x.png"

iconutil -c icns "${ICONSET}" -o "${BUILD}/icon.icns"
echo "Generated ${BUILD}/icon.icns"
