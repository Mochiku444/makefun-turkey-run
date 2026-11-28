// Sprites: every character and prop is drawn here with canvas paths — original
// Thanksgiving art, no image files. Each draw function takes the ground point (x, y)
// the thing stands on and paints upward from it, facing right where it matters.

import { PALETTE } from './config.js';

/** A rounded rectangle path (the HUD tape and signs are built from these). */
export function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/**
 * The turkey, the player. `pose` carries runPhase (legs), ducking, airborne and a
 * squash factor (1 is neutral) so the run cycle can stretch and squash. Hero size
 * for the title screen is just a bigger ctx scale by the caller.
 */
export function drawTurkey(ctx, x, y, pose) {
  const duck = pose.ducking ? 1 : 0;
  const bodyY = y - 34 + duck * 12;
  const squash = pose.squash || 1;
  ctx.save();
  ctx.translate(x, bodyY);
  ctx.scale(2 - squash, squash);
  ctx.translate(-x, -bodyY);
  // Legs: two orange sticks scissoring with the run phase; tucked when airborne.
  ctx.strokeStyle = '#e8862e';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const legSwing = pose.airborne ? 6 : Math.sin(pose.runPhase) * 13;
  ctx.beginPath();
  ctx.moveTo(x - 6, bodyY + 16);
  ctx.lineTo(x - 6 + legSwing, y - duck * 10);
  ctx.moveTo(x + 10, bodyY + 16);
  ctx.lineTo(x + 10 - legSwing, y - duck * 10);
  ctx.stroke();
  // Tail fan: fanned behind, in the skin's colour band. The fan is the health
  // bar Hollis reads: every lost heart is a feather he has already plucked.
  const skin = pose.skin || null;
  const fan = skin ? skin.fan : ['#b8641f', '#d98e4a', '#8a4b1d', '#c33d21', '#e8a33d'];
  const feathers = pose.feathers === undefined ? 5 : pose.feathers;
  for (let i = 0; i < feathers; i += 1) {
    const angle = -0.5 - i * 0.26 + duck * 0.2;
    ctx.save();
    ctx.translate(x - 26, bodyY - 2);
    ctx.rotate(angle);
    ctx.fillStyle = fan[i % fan.length];
    ctx.beginPath();
    ctx.ellipse(-16, 0, 20, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = skin ? skin.body : '#a5672a';
  ctx.beginPath();
  ctx.ellipse(x, bodyY, 34, 24, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = skin ? skin.bodyLight : '#bf7f36';
  ctx.beginPath();
  ctx.ellipse(x + 4, bodyY + 4, 27, 18, -0.08, 0, Math.PI * 2);
  ctx.fill();
  // Wing, flapping a little while airborne.
  ctx.save();
  ctx.translate(x - 2, bodyY - 2);
  ctx.rotate(pose.airborne ? Math.sin(pose.runPhase * 2.2) * 0.5 - 0.3 : 0.15);
  ctx.fillStyle = skin ? skin.wing : '#8a4b1d';
  ctx.beginPath();
  ctx.ellipse(-4, 6, 17, 10, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Neck and head, stretched up when running, low when ducking.
  const headX = x + 34;
  const headY = bodyY - 22 + duck * 14;
  ctx.strokeStyle = skin ? skin.neck : '#a5672a';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(x + 22, bodyY - 8);
  ctx.quadraticCurveTo(x + 30, bodyY - 16 + duck * 8, headX, headY + 6);
  ctx.stroke();
  ctx.fillStyle = '#7d94a8';
  ctx.beginPath();
  ctx.arc(headX, headY, 12.5, 0, Math.PI * 2);
  ctx.fill();
  // Snood and wattle: the red dangly bits.
  ctx.fillStyle = PALETTE.red;
  ctx.beginPath();
  ctx.ellipse(headX + 6, headY + 8, 4.5, 9, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Beak and eye.
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.moveTo(headX + 10, headY - 2);
  ctx.lineTo(headX + 24, headY + 1);
  ctx.lineTo(headX + 10, headY + 5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(headX + 4, headY - 3, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The farmer: plaid shirt, overalls, straw hat, arms pumping; `reach` stretches his grab arm. */
export function drawFarmer(ctx, x, y, pose) {
  const bob = pose.searching ? 0 : Math.abs(Math.sin(pose.runPhase)) * 5;
  const top = y - 148 + bob;
  ctx.save();
  // Legs in denim, scissoring.
  ctx.strokeStyle = '#33549e';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  const swing = pose.searching ? 0 : Math.sin(pose.runPhase) * 17;
  ctx.beginPath();
  ctx.moveTo(x - 4, top + 92);
  ctx.lineTo(x - 4 + swing, y);
  ctx.moveTo(x + 12, top + 92);
  ctx.lineTo(x + 12 - swing, y);
  ctx.stroke();
  // Boots.
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(x - 12 + swing, y - 7, 17, 7);
  ctx.fillRect(x + 4 - swing, y - 7, 17, 7);
  // Overalls body.
  ctx.fillStyle = '#3f66b0';
  roundRect(ctx, x - 20, top + 44, 46, 54, 6);
  ctx.fill();
  // Plaid shirt: red with a lighter cross-hatch.
  ctx.fillStyle = '#b03a2a';
  roundRect(ctx, x - 23, top + 12, 52, 38, 7);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,170,0.5)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x - 23, top + 20 + i * 11);
    ctx.lineTo(x + 29, top + 20 + i * 11);
    ctx.stroke();
  }
  // Back arm pumping; front arm reaching for the turkey (or holding the knife up).
  ctx.strokeStyle = '#b03a2a';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x - 14, top + 22);
  ctx.lineTo(x - 30, top + 46 + (pose.searching ? 0 : Math.sin(pose.runPhase) * 9));
  ctx.stroke();
  const reach = pose.reach || 0;
  ctx.beginPath();
  ctx.moveTo(x + 22, top + 22);
  ctx.lineTo(x + 40 + reach * 26, top + 34 - reach * 8);
  ctx.stroke();
  // Head, beard, straw hat.
  ctx.fillStyle = '#e8b58c';
  ctx.beginPath();
  ctx.arc(x + 3, top + 2, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8d3c8';
  ctx.beginPath();
  ctx.arc(x + 5, top + 9, 10, 0.4, Math.PI - 0.4);
  ctx.fill();
  ctx.fillStyle = '#e8c33d';
  ctx.beginPath();
  ctx.ellipse(x + 3, top - 10, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  roundRect(ctx, x - 8, top - 22, 22, 13, 4);
  ctx.fill();
  // Determined eye, looking right (or scanning when searching).
  ctx.fillStyle = PALETTE.ink;
  const lookX = pose.searching ? Math.sin(pose.runPhase * 0.7) * 4 : 5;
  ctx.beginPath();
  ctx.arc(x + 8 + lookX, top, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** A wooden farm fence: two rails and posts, to jump. */
export function drawFence(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x + 6, y - h, 10, h);
  ctx.fillRect(x + w - 16, y - h, 10, h);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(x, y - h + 8, w, 11);
  ctx.fillRect(x, y - h / 2, w, 11);
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.fillRect(x, y - h + 17, w, 3);
  ctx.fillRect(x, y - h / 2 + 9, w, 3);
}

/** A round hay bale with spiral wrap lines. */
export function drawHayBale(ctx, x, y, w, h) {
  ctx.fillStyle = '#dcb84e';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y - h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b8933a';
  ctx.lineWidth = 3;
  for (let i = 1; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y - h / 2, (w / 2) * (i / 3.6), (h / 2) * (i / 3.6), 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

/** A mud puddle: flat, glossy, slows the turkey and splashes. */
export function drawMud(ctx, x, y, w) {
  ctx.fillStyle = '#5d3d1e';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y - 4, w / 2, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,240,200,0.25)';
  ctx.beginPath();
  ctx.ellipse(x + w / 3, y - 6, w / 6, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** A haystack: cover to hide in. Drawn around the turkey when it hides inside. */
export function drawHaystack(ctx, x, y, w, h) {
  ctx.fillStyle = '#e3c356';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + w * 0.1, y - h, x + w / 2, y - h);
  ctx.quadraticCurveTo(x + w * 0.9, y - h, x + w, y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c2a03e';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i += 1) {
    const sx = x + 14 + i * (w - 28) / 4;
    ctx.beginPath();
    ctx.moveTo(sx, y - 6);
    ctx.quadraticCurveTo(sx + 6, y - h * 0.5, sx + 2, y - h * 0.82);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(x + w / 2 - 3, y - h - 12, 6, 14);
}

/** A row of tall corn: the cornfield's hiding cover, swaying slightly. */
export function drawCornRow(ctx, x, y, w, h, sway) {
  for (let sx = x + 12; sx < x + w; sx += 22) {
    const lean = Math.sin(sway + sx * 0.05) * 4;
    ctx.strokeStyle = PALETTE.cornGreen;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(sx, y);
    ctx.quadraticCurveTo(sx + lean, y - h * 0.6, sx + lean * 1.6, y - h);
    ctx.stroke();
    ctx.fillStyle = PALETTE.cornYellow;
    ctx.beginPath();
    ctx.ellipse(sx + lean + 5, y - h * 0.62, 6, 13, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7fae4e';
    ctx.beginPath();
    ctx.ellipse(sx - 7, y - h * 0.4, 12, 4.5, -0.6, 0, Math.PI * 2);
    ctx.ellipse(sx + 9, y - h * 0.3, 12, 4.5, 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** A scarecrow: a tall, solid stage-2 obstacle in a floppy hat. */
export function drawScarecrow(ctx, x, y, w, h) {
  const cx = x + w / 2;
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(cx - 4, y - h, 8, h);
  ctx.fillRect(cx - w / 2, y - h + 34, w, 8);
  ctx.fillStyle = '#7a5ba6';
  roundRect(ctx, cx - 15, y - h + 42, 30, 46, 5);
  ctx.fill();
  ctx.strokeStyle = '#dcb84e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - w / 2 + 4, y - h + 38);
  ctx.lineTo(cx - 12, y - h + 48);
  ctx.moveTo(cx + w / 2 - 4, y - h + 38);
  ctx.lineTo(cx + 12, y - h + 48);
  ctx.stroke();
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(cx, y - h + 26, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(cx - 5, y - h + 23, 2, 0, Math.PI * 2);
  ctx.arc(cx + 5, y - h + 23, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(cx, y - h + 30, 6, 0.3, Math.PI - 0.3);
  ctx.stroke();
  ctx.fillStyle = '#c9862b';
  ctx.beginPath();
  ctx.ellipse(cx, y - h + 10, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(cx - 9, y - h, 18, 11);
}

/** A rolling barrel, coming at the turkey in the cornfield. */
export function drawBarrel(ctx, x, y, w, rotation) {
  const cx = x + w / 2;
  const cy = y - w / 2;
  ctx.fillStyle = PALETTE.wood;
  ctx.beginPath();
  ctx.arc(cx, cy, w / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, w / 2 - 3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 4, 0);
  ctx.lineTo(w / 2 - 4, 0);
  ctx.moveTo(0, -w / 2 + 4);
  ctx.lineTo(0, w / 2 - 4);
  ctx.stroke();
  ctx.restore();
}

/** A kitchen oven with a fire door that opens and shuts; flames when open. */
export function drawOven(ctx, x, y, w, h, doorOpen, time) {
  ctx.fillStyle = '#4c4f57';
  roundRect(ctx, x, y - h, w, h, 8);
  ctx.fill();
  ctx.fillStyle = '#62666f';
  roundRect(ctx, x, y - h, w, 26, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(x + 24 + i * 30, y - h + 13, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  // The fire door: a dark mouth, glowing and flaming while open.
  const doorH = h * 0.52;
  const doorY = y - doorH - 10;
  ctx.fillStyle = '#1d1a17';
  roundRect(ctx, x + 12, doorY, w - 24, doorH, 6);
  ctx.fill();
  if (doorOpen > 0.05) {
    const flicker = 0.85 + Math.sin(time * 31) * 0.15;
    ctx.fillStyle = PALETTE.fire;
    ctx.beginPath();
    ctx.ellipse(x + w / 2, doorY + doorH - 6, (w - 40) / 2 * doorOpen, 16 * flicker * doorOpen + 3, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.fireCore;
    ctx.beginPath();
    ctx.ellipse(x + w / 2, doorY + doorH - 5, (w - 58) / 2 * doorOpen, 9 * flicker * doorOpen + 2, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(255,123,36,${0.20 * doorOpen})`;
    roundRect(ctx, x + 4, doorY - 6, w - 8, doorH + 12, 8);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.metalDark;
  ctx.fillRect(x + 12, doorY - 8, w - 24, 6);
}

/** A kitchen table: the turkey slides under it, so the gap underneath matters. */
export function drawTable(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x + 8, y - 26, 10, 26);
  ctx.fillRect(x + w - 18, y - 26, 10, 26);
  ctx.fillStyle = PALETTE.wood;
  roundRect(ctx, x, y - h, w, 16, 4);
  ctx.fill();
  // A checked cloth over the top.
  ctx.fillStyle = '#c33d21';
  ctx.fillRect(x + 14, y - h, w - 28, 9);
  ctx.fillStyle = 'rgba(255,246,227,0.55)';
  for (let sx = x + 24; sx < x + w - 20; sx += 18) ctx.fillRect(sx, y - h, 5, 9);
  // A pumpkin pie waiting on top: comic stakes.
  ctx.fillStyle = '#d98e4a';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.62, y - h - 4, 17, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.arc(x + w * 0.62, y - h - 8, 4.5, 0, Math.PI * 2);
  ctx.fill();
}

/** A hanging pot on a chain, swinging over the kitchen floor: duck under it. */
export function drawHangingPot(ctx, x, y, w, swing) {
  const cx = x + w / 2;
  const topY = y - 218;
  const potY = y - 62 + Math.sin(swing) * 5;
  ctx.strokeStyle = '#555a63';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, topY);
  ctx.lineTo(cx + Math.sin(swing) * 9, potY);
  ctx.stroke();
  ctx.fillStyle = '#3f434b';
  ctx.beginPath();
  ctx.ellipse(cx + Math.sin(swing) * 9, potY + 12, w / 2, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(cx + Math.sin(swing) * 9 - w / 2, potY, w, 12);
  ctx.fillStyle = '#2e3238';
  ctx.fillRect(cx + Math.sin(swing) * 9 - w / 2 - 3, potY - 3, w + 6, 6);
}

/** A corn cob pickup, bobbing and golden; `golden` adds the sparkle ring. */
export function drawCorn(ctx, x, y, golden, time) {
  const bobY = y - 46 + Math.sin(time * 3 + x * 0.02) * 5;
  ctx.save();
  ctx.translate(x, bobY);
  ctx.rotate(-0.5);
  if (golden) {
    ctx.fillStyle = 'rgba(255,207,63,0.35)';
    ctx.beginPath();
    ctx.arc(0, 0, 24 + Math.sin(time * 6) * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = golden ? PALETTE.gold : PALETTE.cornYellow;
  ctx.beginPath();
  ctx.ellipse(0, 0, 10, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = golden ? '#d9a41f' : '#d9a41f';
  ctx.lineWidth = 1.6;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 6, -18);
    ctx.lineTo(i * 6, 18);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.cornGreen;
  ctx.beginPath();
  ctx.ellipse(-6, 18, 5, 11, 0.5, 0, Math.PI * 2);
  ctx.ellipse(6, 18, 5, 11, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The carving knife, spinning flat through the air: the farmer's thrown danger. */
export function drawKnife(ctx, x, y, rotation) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.fillStyle = PALETTE.metal;
  ctx.beginPath();
  ctx.moveTo(-22, -4);
  ctx.lineTo(12, -5);
  ctx.quadraticCurveTo(24, -2, 24, 2);
  ctx.lineTo(12, 5);
  ctx.lineTo(-22, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.metalDark;
  ctx.fillRect(-22, -1.2, 40, 2.4);
  ctx.fillStyle = '#6e4520';
  roundRect(ctx, -34, -4.5, 13, 9, 4);
  ctx.fill();
  ctx.restore();
}

/** The Freedom Gate: a forest arch with a carved sign, the end of the run. */
export function drawFreedomGate(ctx, x, y, time) {
  ctx.fillStyle = '#5d4020';
  ctx.fillRect(x, y - 240, 16, 240);
  ctx.fillRect(x + 190, y - 240, 16, 240);
  ctx.fillStyle = '#4a7c3a';
  ctx.beginPath();
  ctx.arc(x + 8, y - 248, 52, 0, Math.PI * 2);
  ctx.arc(x + 198, y - 248, 52, 0, Math.PI * 2);
  ctx.arc(x + 103, y - 262, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d8a3c';
  ctx.beginPath();
  ctx.arc(x + 60, y - 236, 34, 0, Math.PI * 2);
  ctx.arc(x + 150, y - 240, 36, 0, Math.PI * 2);
  ctx.fill();
  // Sign board, gently swinging.
  ctx.save();
  ctx.translate(x + 103, y - 218);
  ctx.rotate(Math.sin(time * 1.4) * 0.03);
  ctx.fillStyle = PALETTE.wood;
  roundRect(ctx, -72, 0, 144, 40, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 3;
  roundRect(ctx, -72, 0, 144, 40, 6);
  ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('FREEDOM', 0, 21);
  ctx.restore();
}

/** A HUD heart; `filled` false draws the empty outline. */
export function drawHeart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 24, size / 24);
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.bezierCurveTo(-14, -4, -8, -15, 0, -7);
  ctx.bezierCurveTo(8, -15, 14, -4, 0, 8);
  ctx.closePath();
  if (filled) {
    ctx.fillStyle = PALETTE.heart;
    ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(255,233,189,0.5)';
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }
  ctx.restore();
}

/** A pumpkin-patch roadblock: ribbed, stemmed, and grinning about it. */
export function drawPumpkin(ctx, x, y, w, h) {
  const cx = x + w / 2;
  const cy = y - h / 2;
  ctx.fillStyle = '#5d8a3c';
  ctx.fillRect(cx - 3, y - h - 7, 6, 9);
  ctx.fillStyle = '#e8862e';
  ctx.beginPath();
  ctx.ellipse(cx, cy, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(146,79,18,0.65)';
  ctx.lineWidth = 2.5;
  for (const f of [-0.55, 0, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, (w / 2) * Math.abs(f || 0.18), h / 2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // The carved grin: two triangle eyes and a jagged mouth, faintly lit.
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath();
  ctx.moveTo(cx - 16, cy - 8);
  ctx.lineTo(cx - 7, cy - 8);
  ctx.lineTo(cx - 11.5, cy - 1);
  ctx.closePath();
  ctx.moveTo(cx + 7, cy - 8);
  ctx.lineTo(cx + 16, cy - 8);
  ctx.lineTo(cx + 11.5, cy - 1);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 15, cy + 7);
  for (let i = 0; i < 5; i += 1) {
    ctx.lineTo(cx - 15 + (i + 0.5) * 6, cy + 7 + (i % 2 === 0 ? 4 : -1));
  }
  ctx.lineTo(cx + 15, cy + 11);
  ctx.lineTo(cx - 15, cy + 11);
  ctx.closePath();
  ctx.fill();
}

/** A slice of pumpkin pie on a plate, bobbing like the corn: dessert, weaponised. */
export function drawPie(ctx, x, y, time) {
  const bobY = y - 40 + Math.sin(time * 3 + x * 0.02) * 5;
  ctx.save();
  ctx.translate(x, bobY);
  ctx.fillStyle = 'rgba(232,163,61,0.30)';
  ctx.beginPath();
  ctx.arc(0, 0, 25 + Math.sin(time * 6) * 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.ellipse(0, 8, 24, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // The slice: a wedge of spiced orange under a crust edge.
  ctx.fillStyle = '#d97c26';
  ctx.beginPath();
  ctx.moveTo(-17, 4);
  ctx.lineTo(15, -6);
  ctx.lineTo(17, 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b8641f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(15, -6);
  ctx.lineTo(17, 4);
  ctx.stroke();
  // A proud dollop of cream.
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.arc(2, -2, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The caught gag, tastefully: a covered serving platter with two turkey feet sticking out. */
export function drawPlatter(ctx, x, y, w) {
  ctx.fillStyle = '#8d939e';
  ctx.beginPath();
  ctx.ellipse(x, y, w / 2, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.metal;
  ctx.beginPath();
  ctx.arc(x, y - 4, w * 0.36, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y - 4 - w * 0.36, 7, 0, Math.PI * 2);
  ctx.fill();
  // Two orange feet poking out from under the dome, still wiggling.
  ctx.strokeStyle = '#e8862e';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.3, y - 6);
  ctx.lineTo(x + w * 0.42, y + 8);
  ctx.moveTo(x + w * 0.42, y + 8);
  ctx.lineTo(x + w * 0.48, y + 2);
  ctx.moveTo(x + w * 0.42, y + 8);
  ctx.lineTo(x + w * 0.36, y + 13);
  ctx.stroke();
}
