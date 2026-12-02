// The Keeper of the Ledger Gardens: a small gardener with a straw hat who walks the paths,
// carries the tool in hand where everyone can see it, and swings the can in an arc of water
// when a bed is watered. Drawn from primitives at (x, y) = feet centre.

export function drawKeeper(ctx, x, y, t, hand, action) {
  const bob = Math.sin(t * 6) * 1.4;
  const yy = y + bob * 0.3;
  // legs and boots
  ctx.fillStyle = '#5a4632';
  ctx.fillRect(x - 7, yy - 14, 5, 12);
  ctx.fillRect(x + 2, yy - 14, 5, 12);
  ctx.fillStyle = '#3a2c1e';
  ctx.fillRect(x - 8, yy - 3, 7, 3);
  ctx.fillRect(x + 2, yy - 3, 7, 3);
  // coat
  ctx.fillStyle = '#b8552f';
  ctx.beginPath();
  ctx.moveTo(x - 10, yy - 14);
  ctx.lineTo(x - 8, yy - 34);
  ctx.lineTo(x + 8, yy - 34);
  ctx.lineTo(x + 10, yy - 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(x - 1.5, yy - 34, 3, 18);
  // head and straw hat
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath();
  ctx.arc(x, yy - 41, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e3c565';
  ctx.beginPath();
  ctx.ellipse(x, yy - 46, 13, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, yy - 47, 6.4, Math.PI, 0);
  ctx.fill();
  // the tool in hand, at the right side, big enough to read at a glance
  const hx = x + 14;
  const hy = yy - 26 + Math.sin(t * 6) * 0.8;
  ctx.strokeStyle = '#7a5c38';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 7, yy - 30);
  ctx.lineTo(hx, hy);
  ctx.stroke();
  if (hand === 'can' || hand === 'seed') {
    ctx.fillStyle = hand === 'can' ? '#4a7fb5' : '#a4713a';
    ctx.beginPath();
    ctx.moveTo(hx - 6, hy - 7);
    ctx.lineTo(hx + 7, hy - 7);
    ctx.lineTo(hx + 5, hy + 6);
    ctx.lineTo(hx - 4, hy + 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#33587e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(hx + 6, hy - 4);
    ctx.lineTo(hx + 12, hy + 1);
    ctx.stroke();
    if (action === 'water') {
      ctx.fillStyle = 'rgba(120, 190, 240, 0.85)';
      for (let i = 0; i < 7; i += 1) {
        const dx = 13 + i * 3.4;
        const dy = 2 + i * i * 0.55;
        ctx.beginPath();
        ctx.arc(hx + dx, hy + dy, 1.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (hand === 'hoe') {
    ctx.strokeStyle = '#7a5c38';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(hx - 4, hy - 9);
    ctx.lineTo(hx + 5, hy + 8);
    ctx.stroke();
    ctx.fillStyle = '#9aa3ab';
    ctx.fillRect(hx + 2, hy + 6, 9, 3.4);
  } else if (hand === 'spray') {
    ctx.fillStyle = '#58a05c';
    ctx.fillRect(hx - 3, hy - 8, 8, 13);
    ctx.fillStyle = '#3c7340';
    ctx.fillRect(hx - 1, hy - 12, 4, 4);
    if (action === 'spray') {
      ctx.fillStyle = 'rgba(190, 240, 190, 0.8)';
      for (let i = 0; i < 6; i += 1) {
        ctx.beginPath();
        ctx.arc(hx + 10 + i * 3, hy - 6 + Math.sin(i * 1.8) * 3.4, 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (hand === 'basket') {
    ctx.fillStyle = '#b0824a';
    ctx.beginPath();
    ctx.moveTo(hx - 8, hy - 3);
    ctx.lineTo(hx + 9, hy - 3);
    ctx.lineTo(hx + 6, hy + 8);
    ctx.lineTo(hx - 5, hy + 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a6535';
    ctx.lineWidth = 1.6;
    for (const dy of [0, 4]) {
      ctx.beginPath();
      ctx.moveTo(hx - 7 + dy * 0.4, hy + dy);
      ctx.lineTo(hx + 8 - dy * 0.4, hy + dy);
      ctx.stroke();
    }
  }
}
