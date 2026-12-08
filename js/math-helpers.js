// Shared mathematical & scientific-plot rendering helpers

export function createViewport(width, height, xMin, xMax, yMin, yMax) {
  return {
    width,
    height,
    xMin,
    xMax,
    yMin,
    yMax,
    toPx(x, y) {
      const px = ((x - xMin) / (xMax - xMin)) * width;
      const py = height - ((y - yMin) / (yMax - yMin)) * height;
      return [px, py];
    },
    toWorld(px, py) {
      const x = xMin + (px / width) * (xMax - xMin);
      const y = yMin + ((height - py) / height) * (yMax - yMin);
      return [x, y];
    },
    scaleX(dx) {
      return (dx / (xMax - xMin)) * width;
    },
    scaleY(dy) {
      return (dy / (yMax - yMin)) * height;
    }
  };
}

/**
 * Renders a clean academic contour plot (light topographic tints + crisp isolines + axes/ticks).
 */
export function renderContourBackground(vp, fn, opts = {}) {
  const off = document.createElement('canvas');
  off.width = vp.width;
  off.height = vp.height;
  const ctx = off.getContext('2d');
  const img = ctx.createImageData(vp.width, vp.height);
  const data = img.data;

  const vals = new Float32Array(vp.width * vp.height);
  let minV = Infinity;
  let maxV = -Infinity;

  for (let py = 0; py < vp.height; py++) {
    const y = vp.yMin + ((vp.height - py) / vp.height) * (vp.yMax - vp.yMin);
    for (let px = 0; px < vp.width; px++) {
      const x = vp.xMin + (px / vp.width) * (vp.xMax - vp.xMin);
      const v = fn(x, y);
      vals[py * vp.width + px] = v;
      if (v < minV) minV = v;
      if (v > maxV) maxV = v;
    }
  }

  const useLog = opts.logScale ?? false;
  const levels = opts.levels ?? 16;
  const transform = (v) => {
    if (!useLog) return (v - minV) / (maxV - minV + 1e-9);
    const s = Math.log1p(Math.max(0, v - minV));
    const sMax = Math.log1p(Math.max(0, maxV - minV));
    return s / (sMax + 1e-9);
  };

  for (let py = 0; py < vp.height; py++) {
    for (let px = 0; px < vp.width; px++) {
      const idx = py * vp.width + px;
      const t = Math.max(0, Math.min(1, transform(vals[idx])));

      // Clean academic palette: soft ice-blue (low) -> pale ivory (mid) -> warm parchment/sand (high)
      let r, g, b;
      if (t < 0.45) {
        const u = t / 0.45;
        r = 222 + u * 26;
        g = 236 + u * 14;
        b = 250 - u * 8;
      } else if (t < 0.8) {
        const u = (t - 0.45) / 0.35;
        r = 248 + u * 2;
        g = 250 - u * 18;
        b = 242 - u * 34;
      } else {
        const u = (t - 0.8) / 0.2;
        r = 250 - u * 10;
        g = 232 - u * 32;
        b = 208 - u * 38;
      }

      let isLine = false;
      if (px > 0 && py > 0) {
        const lvl = Math.floor(t * levels);
        const lvlL = Math.floor(Math.max(0, Math.min(1, transform(vals[idx - 1]))) * levels);
        const lvlU = Math.floor(Math.max(0, Math.min(1, transform(vals[idx - vp.width]))) * levels);
        if (lvl !== lvlL || lvl !== lvlU) isLine = true;
      }

      const p = idx * 4;
      if (isLine) {
        data[p] = Math.max(0, r - 44);
        data[p + 1] = Math.max(0, g - 44);
        data[p + 2] = Math.max(0, b - 42);
      } else {
        data[p] = r;
        data[p + 1] = g;
        data[p + 2] = b;
      }
      data[p + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  drawAxesAndGrid(ctx, vp);
  return off;
}

export function drawAxesAndGrid(ctx, vp) {
  ctx.save();
  // Light coordinate grid at integer steps
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.08)';
  ctx.lineWidth = 1;
  const xStart = Math.ceil(vp.xMin);
  const xEnd = Math.floor(vp.xMax);
  const yStart = Math.ceil(vp.yMin);
  const yEnd = Math.floor(vp.yMax);

  for (let x = xStart; x <= xEnd; x++) {
    const [px] = vp.toPx(x, 0);
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px, vp.height);
    ctx.stroke();
  }
  for (let y = yStart; y <= yEnd; y++) {
    const [, py] = vp.toPx(0, y);
    ctx.beginPath();
    ctx.moveTo(0, py);
    ctx.lineTo(vp.width, py);
    ctx.stroke();
  }

  // Main axes
  const [ox, oy] = vp.toPx(0, 0);
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  if (ox >= 0 && ox <= vp.width) {
    ctx.moveTo(ox, 0);
    ctx.lineTo(ox, vp.height);
  }
  if (oy >= 0 && oy <= vp.height) {
    ctx.moveTo(0, oy);
    ctx.lineTo(vp.width, oy);
  }
  ctx.stroke();

  // Numeric tick labels
  ctx.font = '500 10.5px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillStyle = 'rgba(15, 23, 42, 0.58)';
  if (oy >= 12 && oy <= vp.height - 12) {
    for (let x = xStart; x <= xEnd; x++) {
      if (x === 0) continue;
      const [px] = vp.toPx(x, 0);
      ctx.fillText(String(x), px + 3, oy + 12);
    }
  }
  if (ox >= 12 && ox <= vp.width - 20) {
    for (let y = yStart; y <= yEnd; y++) {
      if (y === 0) continue;
      const [, py] = vp.toPx(0, y);
      ctx.fillText(String(y), ox + 4, py - 3);
    }
  }
  ctx.restore();
}

export function drawArrow(ctx, x1, y1, x2, y2, color, width = 2.2, headSize = 8) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 2) return;
  const angle = Math.atan2(dy, dx);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - headSize * Math.cos(angle - Math.PI / 6), y2 - headSize * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(x2 - headSize * Math.cos(angle + Math.PI / 6), y2 - headSize * Math.sin(angle + Math.PI / 6));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawPoint(ctx, x, y, color, radius = 5.5, label = '') {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();

  if (label) {
    ctx.font = '600 11.5px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.strokeText(label, x + radius + 5, y + 4);
    ctx.fillStyle = '#0f172a';
    ctx.fillText(label, x + radius + 5, y + 4);
  }
  ctx.restore();
}

export function drawTrail(ctx, vp, pts, color, width = 2.2, showDots = false) {
  if (!pts.length) return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  pts.forEach(([x, y], i) => {
    const [px, py] = vp.toPx(x, y);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.stroke();

  if (showDots) {
    ctx.fillStyle = color;
    pts.forEach(([x, y]) => {
      const [px, py] = vp.toPx(x, y);
      ctx.beginPath();
      ctx.arc(px, py, 2.5, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  ctx.restore();
}

export function drawLegendBox(ctx, items, width = 248) {
  const height = 12 + items.length * 18;
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1;
  ctx.fillRect(10, 10, width, height);
  ctx.strokeRect(10, 10, width, height);
  ctx.font = '600 11.5px -apple-system, BlinkMacSystemFont, sans-serif';
  items.forEach((item, idx) => {
    ctx.fillStyle = item.color;
    ctx.fillText(item.text, 18, 26 + idx * 18);
  });
  ctx.restore();
}

export function getCanvasPointerPos(canvas, e) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return [(e.clientX - rect.left) * scaleX, (e.clientY - rect.top) * scaleY];
}

export function eigenvalues2x2(a, b, c, d) {
  const tr = a + d;
  const det = a * d - b * c;
  const disc = Math.max(0, tr * tr - 4 * det);
  const sq = Math.sqrt(disc);
  return [(tr + sq) / 2, (tr - sq) / 2];
}
