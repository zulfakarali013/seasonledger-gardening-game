// Plant art: every crop drawn from primitives, recognisable at every stage.
// Stage 0 a sown mound with seed dots, 1 a two-leaf sprout, 2 a leafy plant with buds,
// 3 the full plant carrying its fruit in the crop's own colour. Drawn inside a bed rect.

function leaf(ctx, x, y, len, ang, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function fruitDot(ctx, x, y, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.35, 0, Math.PI * 2);
  ctx.fill();
}

// Draw `crop` at growth `progress` in the rect (x, y, w, h); `sway` is a small time phase.
export function drawCrop(ctx, crop, progress, x, y, w, h, sway) {
  const cx = x + w / 2;
  const ground = y + h - 6;
  const stage = progress >= 1 ? 3 : progress >= 0.5 ? 2 : progress >= 0.2 ? 1 : 0;
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  if (stage === 0) {
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(cx, ground - 2, w * 0.3, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8dcc0';
    for (const dx of [-9, 0, 9]) {
      ctx.beginPath();
      ctx.arc(cx + dx, ground - 4, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  const height = stage === 1 ? h * 0.3 : stage === 2 ? h * 0.62 : h * 0.8;
  const bend = Math.sin(sway) * (stage === 1 ? 1 : 2.2);
  const topX = cx + bend;
  const topY = ground - height;
  ctx.strokeStyle = crop.hue;
  ctx.lineWidth = stage === 1 ? 2 : 3.4;
  ctx.beginPath();
  ctx.moveTo(cx, ground);
  ctx.quadraticCurveTo(cx + bend * 0.4, ground - height * 0.6, topX, topY);
  ctx.stroke();
  const leafLen = stage === 1 ? 9 : stage === 2 ? 15 : 18;
  leaf(ctx, cx + bend * 0.3, ground - height * 0.45, leafLen, -0.5 + bend * 0.02, crop.hue);
  leaf(ctx, cx + bend * 0.3, ground - height * 0.45, leafLen, Math.PI + 0.5 + bend * 0.02, crop.hue);
  if (stage >= 2) {
    leaf(ctx, cx + bend * 0.6, ground - height * 0.7, leafLen * 0.85, -0.9, crop.hue);
    leaf(ctx, cx + bend * 0.6, ground - height * 0.7, leafLen * 0.85, Math.PI + 0.9, crop.hue);
  }
  if (stage === 2) {
    fruitDot(ctx, topX, topY - 2, 3, crop.fruit);
    return;
  }
  if (stage === 3) {
    const big = crop.yield === 1;
    if (big) {
      fruitDot(ctx, topX, topY - 4, 9, crop.fruit);
      fruitDot(ctx, cx - 10, ground - height * 0.45, 6, crop.fruit);
      fruitDot(ctx, cx + 11, ground - height * 0.5, 6, crop.fruit);
    } else {
      for (const [dx, dy] of [[-11, 0.55], [10, 0.62], [-4, 0.8], [7, 0.34], [0, 0.15]]) {
        fruitDot(ctx, cx + dx, ground - height * dy, 4.6, crop.fruit);
      }
    }
  }
}

// A withered crop: grey stalks, crossed.
export function drawWithered(ctx, x, y, w, h) {
  const cx = x + w / 2;
  const ground = y + h - 6;
  ctx.strokeStyle = '#8d8578';
  ctx.lineWidth = 2.4;
  for (const dx of [-8, 0, 8]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx, ground);
    ctx.lineTo(cx + dx * 0.4, ground - h * 0.42);
    ctx.stroke();
  }
  ctx.strokeStyle = '#6f695e';
  ctx.beginPath();
  ctx.moveTo(cx - 12, ground - h * 0.3);
  ctx.lineTo(cx + 12, ground - h * 0.52);
  ctx.stroke();
}

// Pest markers: aphids as a cluster of dark dots, a caterpillar as a striped arc.
export function drawPest(ctx, pest, x, y, w, h, t) {
  if (pest === 'aphid') {
    ctx.fillStyle = '#33302a';
    for (let i = 0; i < 7; i += 1) {
      const px = x + w * 0.5 + Math.sin(i * 2.3 + t) * w * 0.22;
      const py = y + h * 0.34 + Math.cos(i * 1.7) * 6;
      ctx.beginPath();
      ctx.arc(px, py, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (pest === 'caterpillar') {
    const cx = x + w / 2 + Math.sin(t * 0.8) * 4;
    const cy = y + h * 0.4;
    for (let i = 0; i < 4; i += 1) {
      ctx.fillStyle = i % 2 ? '#7fae3f' : '#a4c65a';
      ctx.beginPath();
      ctx.arc(cx - 9 + i * 6, cy - Math.sin(i * 0.9) * 3, 4.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
