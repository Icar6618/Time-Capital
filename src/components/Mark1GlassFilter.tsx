import { useEffect, useState } from 'react';

function createSquircleBevelMap({
  width = 380,
  height = 180,
  radius = 28,
  bevel = 24,
  power = 1.65
}: {
  width?: number;
  height?: number;
  radius?: number;
  bevel?: number;
  power?: number;
}): string {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const imgData = ctx.createImageData(width, height);
  const data = imgData.data;
  const halfW = width / 2;
  const halfH = height / 2;
  const bx = halfW - radius;
  const by = halfH - radius;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const px = x + 0.5 - halfW;
      const py = y + 0.5 - halfH;
      const ax = Math.abs(px);
      const ay = Math.abs(py);
      const qx = ax - bx;
      const qy = ay - by;

      const ox = Math.max(qx, 0);
      const oy = Math.max(qy, 0);
      const outLen = Math.hypot(ox, oy);
      const inDist = Math.min(Math.max(qx, qy), 0);
      const sdf = outLen + inDist - radius;

      let r = 128;
      let g = 128;

      if (sdf < 0) {
        const distFromEdge = -sdf;
        if (distFromEdge < bevel) {
          let nx = 0;
          let ny = 0;
          if (outLen > 0.0001) {
            nx = (ox / outLen) * Math.sign(px);
            ny = (oy / outLen) * Math.sign(py);
          } else if (qx > qy) {
            nx = Math.sign(px);
          } else {
            ny = Math.sign(py);
          }

          const t = 1 - distFromEdge / bevel;
          const outerFade = Math.min(1, distFromEdge / 3);
          const mag = Math.pow(t, power) * outerFade;

          r = Math.round(128 + nx * mag * 127);
          g = Math.round(128 + ny * mag * 127);
        }
      }

      const idx = (y * width + x) * 4;
      data[idx] = Math.max(0, Math.min(255, r));
      data[idx + 1] = Math.max(0, Math.min(255, g));
      data[idx + 2] = 128;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return canvas.toDataURL('image/png');
}

export function Mark1GlassFilter() {
  const [mapUrl, setMapUrl] = useState<string>('');

  useEffect(() => {
    setMapUrl(createSquircleBevelMap({ width: 380, height: 180, radius: 28, bevel: 24, power: 1.65 }));
  }, []);

  if (!mapUrl) return null;

  return (
    <svg
      aria-hidden="true"
      width="0"
      height="0"
      style={{ position: 'fixed', width: 0, height: 0, pointerEvents: 'none' }}
    >
      <defs>
        <filter
          id="prism-warp-filter"
          filterUnits="objectBoundingBox"
          primitiveUnits="objectBoundingBox"
          colorInterpolationFilters="sRGB"
        >
          <feImage
            href={mapUrl}
            x="0"
            y="0"
            width="1"
            height="1"
            preserveAspectRatio="none"
            result="bevelMap"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="bevelMap"
            scale="0.28"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  );
}
