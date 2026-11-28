// The renderer: paints the world state each frame — parallax stage backgrounds, the
// farmer, the turkey, obstacles and cover, particles, the tape-style HUD, and the
// title / pause / caught / escaped screens. It reads state, never changes it.

import {
  FARMER_NAME, FIELD, GOAL_METRES, GROUND_Y, PALETTE, QUALITY_PRESETS, SKINS, STAGES,
  TURKEY, gradeFor,
} from './config.js';
import { OBSTACLES, ovenDoorOpen } from './obstacles.js';
import { skinUnlocked } from './ledger.js';
import {
  drawBarrel, drawCorn, drawCornRow, drawFarmer, drawFence, drawFreedomGate, drawHayBale,
  drawHaystack, drawHeart, drawHangingPot, drawKnife, drawMud, drawOven, drawPie,
  drawPlatter, drawPumpkin, drawScarecrow, drawTable, drawTurkey, roundRect,
} from './sprites.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';
export const SCREEN_LEDGER = 'ledger';

/** Deterministic 0..1 hash of an integer, for placing background decoration. */
function hash(n) {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let view = { scale: 1, ox: 0, oy: 0, w: 0, h: 0 };
  let quality = QUALITY_PRESETS.high;
  /** The turkey's current paint job, chosen on the title screen from the ledger. */
  let currentSkin = SKINS[0];

  function setSkin(skin) {
    currentSkin = skin || SKINS[0];
  }

  /** Fit the canvas to its element, capping the pixel ratio by the quality preset. */
  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, quality.pixelRatio);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    view = {
      scale,
      ox: (canvas.width - FIELD.width * scale) / 2,
      oy: (canvas.height - FIELD.height * scale) / 2,
      w: canvas.width,
      h: canvas.height,
    };
  }

  function setQuality(preset) {
    quality = preset;
    resize();
  }

  // --- backgrounds ---------------------------------------------------------

  function drawSky(state) {
    const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    if (state.stageIndex === 2) {
      grad.addColorStop(0, '#e8d9b8');
      grad.addColorStop(1, '#f3e3c2');
    } else {
      grad.addColorStop(0, PALETTE.skyTop);
      grad.addColorStop(1, PALETTE.skyBottom);
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    if (state.stageIndex < 2) {
      // Sun and slow clouds.
      ctx.fillStyle = PALETTE.sun;
      ctx.beginPath();
      ctx.arc(1090, 110, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,250,230,0.85)';
      const drift = state.time * 6;
      for (let i = 0; i < 4; i += 1) {
        const cx = ((i * 340 + 120 - drift) % (FIELD.width + 240) + FIELD.width + 240) % (FIELD.width + 240) - 120;
        const cy = 62 + (i % 3) * 44;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 52, 17, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + 34, cy + 5, 36, 13, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawBarnyardBack(state) {
    const off = -(state.worldX * 0.3) % 640;
    ctx.fillStyle = PALETTE.farHill;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= FIELD.width; x += 80) {
      ctx.lineTo(x, GROUND_Y - 120 - Math.sin((x + state.worldX * 0.1) * 0.004) * 46);
    }
    ctx.lineTo(FIELD.width, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    // A red barn sliding by slowly, and back fences.
    for (let base = off - 640; base < FIELD.width + 640; base += 640) {
      const bx = base + 380;
      ctx.fillStyle = '#a33327';
      ctx.fillRect(bx, GROUND_Y - 190, 170, 130);
      ctx.fillStyle = '#84301f';
      ctx.beginPath();
      ctx.moveTo(bx - 12, GROUND_Y - 190);
      ctx.lineTo(bx + 85, GROUND_Y - 248);
      ctx.lineTo(bx + 182, GROUND_Y - 190);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.cream;
      ctx.fillRect(bx + 62, GROUND_Y - 140, 46, 80);
      ctx.strokeStyle = PALETTE.cream;
      ctx.lineWidth = 4;
      ctx.strokeRect(bx + 62, GROUND_Y - 140, 46, 80);
      ctx.beginPath();
      ctx.moveTo(bx + 62, GROUND_Y - 140);
      ctx.lineTo(bx + 108, GROUND_Y - 60);
      ctx.moveTo(bx + 108, GROUND_Y - 140);
      ctx.lineTo(bx + 62, GROUND_Y - 60);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(116,73,29,0.8)';
    const fenceOff = -(state.worldX * 0.55) % 46;
    for (let x = fenceOff - 46; x < FIELD.width; x += 46) ctx.fillRect(x, GROUND_Y - 64, 6, 64);
    ctx.fillRect(0, GROUND_Y - 58, FIELD.width, 6);
    ctx.fillRect(0, GROUND_Y - 30, FIELD.width, 6);
  }

  function drawCornfieldBack(state) {
    ctx.fillStyle = '#c98f2d';
    ctx.fillRect(0, GROUND_Y - 210, FIELD.width, 210);
    const off = -(state.worldX * 0.5) % 54;
    for (let x = off - 54; x < FIELD.width + 54; x += 54) {
      const i = Math.round((x + state.worldX * 0.5) / 54);
      const h = 150 + hash(i) * 60;
      drawCornRow(ctx, x - 30, GROUND_Y - 6, 66, h, state.time * 1.2 + i);
    }
    ctx.fillStyle = 'rgba(90,58,26,0.25)';
    ctx.fillRect(0, GROUND_Y - 14, FIELD.width, 14);
  }

  function drawKitchenBack(state) {
    // Wall tiles, cabinets, a window and hanging pans: the inside of the farmhouse.
    ctx.fillStyle = '#efe0c0';
    ctx.fillRect(0, 0, FIELD.width, GROUND_Y);
    ctx.strokeStyle = 'rgba(160,130,90,0.35)';
    ctx.lineWidth = 2;
    for (let y = 60; y < GROUND_Y; y += 56) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(FIELD.width, y);
      ctx.stroke();
    }
    const off = -(state.worldX * 0.55) % 460;
    for (let base = off - 460; base < FIELD.width + 460; base += 460) {
      ctx.fillStyle = '#7d94a8';
      ctx.fillRect(base + 40, 92, 130, 110);
      ctx.fillStyle = '#fdf6e0';
      ctx.fillRect(base + 50, 102, 110, 90);
      ctx.fillStyle = '#a33327';
      ctx.fillRect(base + 240, 70, 190, 96);
      ctx.fillStyle = '#84301f';
      ctx.fillRect(base + 252, 82, 76, 72);
      ctx.fillRect(base + 342, 82, 76, 72);
      ctx.fillStyle = PALETTE.ink;
      ctx.beginPath();
      ctx.arc(base + 320, 118, 4, 0, Math.PI * 2);
      ctx.fill();
      // Hanging pans.
      ctx.strokeStyle = '#555a63';
      ctx.beginPath();
      ctx.moveTo(base + 480, 60);
      ctx.lineTo(base + 480, 96);
      ctx.stroke();
      ctx.fillStyle = '#3f434b';
      ctx.beginPath();
      ctx.ellipse(base + 480, 108, 26, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Chequered floor.
    ctx.fillStyle = '#b08954';
    ctx.fillRect(0, GROUND_Y, FIELD.width, FIELD.height - GROUND_Y);
    ctx.fillStyle = 'rgba(90,58,26,0.35)';
    const foff = -(state.worldX) % 72;
    for (let x = foff - 72; x < FIELD.width; x += 72) ctx.fillRect(x, GROUND_Y, 3, FIELD.height - GROUND_Y);
  }

  function drawGround(state) {
    if (state.stageIndex === 2) return; // the kitchen draws its own floor
    ctx.fillStyle = PALETTE.ground;
    ctx.fillRect(0, GROUND_Y, FIELD.width, FIELD.height - GROUND_Y);
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(0, GROUND_Y, FIELD.width, 10);
    ctx.fillStyle = PALETTE.groundDark;
    const off = -(state.worldX) % 90;
    for (let x = off - 90; x < FIELD.width; x += 90) {
      const i = Math.round((x + state.worldX) / 90);
      ctx.fillRect(x + hash(i) * 40, GROUND_Y + 34 + hash(i + 50) * 60, 26, 5);
    }
    // Grass tufts whipping past.
    ctx.strokeStyle = '#a8761f';
    ctx.lineWidth = 3;
    const toff = -(state.worldX) % 130;
    for (let x = toff - 130; x < FIELD.width; x += 130) {
      const i = Math.round((x + state.worldX) / 130);
      const gx = x + hash(i + 9) * 60;
      ctx.beginPath();
      ctx.moveTo(gx, GROUND_Y + 4);
      ctx.lineTo(gx - 5, GROUND_Y - 9);
      ctx.moveTo(gx + 6, GROUND_Y + 4);
      ctx.lineTo(gx + 10, GROUND_Y - 11);
      ctx.stroke();
    }
  }

  // --- entities --------------------------------------------------------------

  function drawObstacle(ent, state) {
    const x = ent.x - state.worldX;
    const def = OBSTACLES[ent.kind];
    switch (ent.kind) {
      case 'fence': drawFence(ctx, x, GROUND_Y, def.w, def.h); break;
      case 'hayBale': drawHayBale(ctx, x, GROUND_Y, def.w, def.h); break;
      case 'mud': drawMud(ctx, x, GROUND_Y, def.w); break;
      case 'haystack': drawHaystack(ctx, x, GROUND_Y, def.w, def.h); break;
      case 'cornRow': drawCornRow(ctx, x, GROUND_Y, def.w, def.h, state.time * 1.6); break;
      case 'scarecrow': drawScarecrow(ctx, x, GROUND_Y, def.w, def.h); break;
      case 'barrel': drawBarrel(ctx, x, GROUND_Y, def.w, (state.worldX - ent.x) * 0.02 + ent.phase); break;
      case 'pumpkin': drawPumpkin(ctx, x, GROUND_Y, def.w, def.h); break;
      case 'oven': drawOven(ctx, x, GROUND_Y, def.w, def.h, ovenDoorOpen(ent.phase), state.time); break;
      case 'table': drawTable(ctx, x, GROUND_Y, def.w, def.h); break;
      case 'pot': drawHangingPot(ctx, x, GROUND_Y, def.w, state.time * 2 + ent.phase); break;
      default: break;
    }
  }

  function drawWorld(state) {
    drawSky(state);
    if (state.stageIndex === 0) drawBarnyardBack(state);
    else if (state.stageIndex === 1) drawCornfieldBack(state);
    else drawKitchenBack(state);
    drawGround(state);

    // The Freedom Gate, standing at the goal line.
    const gateX = GOAL_METRES * 6 - state.worldX;
    if (gateX > -260 && gateX < FIELD.width + 60) drawFreedomGate(ctx, gateX, GROUND_Y, state.time);

    // Mud and pickups sit on the ground plane, behind everything else.
    for (const ent of state.obstacles) if (ent.active && ent.kind === 'mud') drawObstacle(ent, state);
    for (const p of state.pickups) {
      if (!p.active) continue;
      if (p.kind === 'pie') drawPie(ctx, p.x - state.worldX, GROUND_Y - p.alt, state.time);
      else drawCorn(ctx, p.x - state.worldX, GROUND_Y - p.alt, p.golden, state.time);
    }
    // Solid obstacles, then the farmer, then knives, then the turkey.
    for (const ent of state.obstacles) {
      if (!ent.active || ent.kind === 'mud' || OBSTACLES[ent.kind].cover) continue;
      drawObstacle(ent, state);
    }
    const f = state.farmer;
    if (f.x > -190) {
      drawFarmer(ctx, f.x, GROUND_Y, {
        runPhase: f.runPhase,
        searching: f.searching,
        reach: 0.25 + f.meter * 0.75,
      });
      if (f.searching) {
        ctx.fillStyle = PALETTE.ink;
        ctx.font = 'bold 30px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('?', f.x + 6, GROUND_Y - 168 - Math.abs(Math.sin(state.time * 3)) * 5);
      }
    }
    for (const knife of state.knives) {
      if (knife.active) drawKnife(ctx, knife.x - state.worldX, GROUND_Y - knife.y, knife.rot);
    }
    // The turkey (blinking while invincible), then cover in front of it: hiding reads.
    const t = state.turkey;
    const blink = t.invincibleT > 0 && Math.floor(state.time * 14) % 2 === 0;
    if (!blink) {
      const squash = t.squashT > 0 ? 0.78 : t.grounded ? 1 : 1.06;
      drawTurkey(ctx, TURKEY.x, GROUND_Y - t.alt, {
        runPhase: t.runPhase,
        ducking: t.ducking,
        airborne: !t.grounded,
        squash,
        skin: currentSkin,
        feathers: 2 + state.hearts, // the fan is the health bar: plucked per hit
      });
    }
    for (const ent of state.obstacles) {
      if (ent.active && OBSTACLES[ent.kind].cover) drawObstacle(ent, state);
    }
    // Particles.
    for (const p of state.particles) {
      if (!p.active) continue;
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // --- HUD ----------------------------------------------------------------------

  function tape(x, y, w, h) {
    ctx.fillStyle = PALETTE.tape;
    roundRect(ctx, x, y, w, h, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,233,189,0.35)';
    ctx.lineWidth = 2;
    roundRect(ctx, x, y, w, h, 10);
    ctx.stroke();
  }

  function drawHud(state) {
    ctx.textBaseline = 'middle';
    // Score, top-left.
    tape(18, 16, 218, 58);
    ctx.fillStyle = PALETTE.tapeText;
    ctx.textAlign = 'left';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText('SCORE', 34, 34);
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText(String(state.score), 34, 58);
    // Distance and stage, top-centre.
    tape(452, 16, 376, 58);
    ctx.textAlign = 'center';
    ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.fillStyle = PALETTE.tapeText;
    ctx.fillText(`${Math.min(GOAL_METRES, Math.floor(state.distance))} m / ${GOAL_METRES} m`, 640, 40);
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillStyle = PALETTE.gold;
    ctx.fillText(STAGES[state.stageIndex].name, 640, 62);
    // Hearts, top-right.
    tape(1044, 16, 218, 58);
    for (let i = 0; i < 3; i += 1) drawHeart(ctx, 1086 + i * 62, 46, 40, i < state.hearts);
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillStyle = PALETTE.tapeText;
    ctx.textAlign = 'center';
    ctx.fillText('LIVES', 1153, 66);
    // The farmer meter, bottom-left: his face at the full end, the turkey at the empty.
    tape(18, 640, 430, 58);
    ctx.textAlign = 'left';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillStyle = PALETTE.tapeText;
    ctx.fillText(state.turkey.hidden ? `${FARMER_NAME} — LOST YOU!` : FARMER_NAME, 34, 658);
    ctx.fillStyle = 'rgba(255,233,189,0.22)';
    roundRect(ctx, 34, 668, 356, 18, 9);
    ctx.fill();
    const meter = state.farmer.meter;
    ctx.fillStyle = state.turkey.hidden ? '#7fae4e' : meter > 0.72 ? PALETTE.red : '#e8862e';
    if (meter > 0.01) {
      roundRect(ctx, 34, 668, Math.max(14, 356 * meter), 18, 9);
      ctx.fill();
    }
    // A mini turkey at the meter's full end: fill the bar and he catches it.
    ctx.save();
    ctx.translate(408, 690);
    ctx.scale(0.34, 0.34);
    drawTurkey(ctx, 0, 12, { runPhase: 0, ducking: false, airborne: false, squash: 1, skin: currentSkin });
    ctx.restore();
    // The dinner clock, under the hearts: the stake, ticking in plain sight.
    tape(1044, 82, 218, 42);
    ctx.textAlign = 'center';
    ctx.font = 'bold 19px system-ui, sans-serif';
    if (state.guestsArrived) {
      ctx.fillStyle = PALETTE.red;
      ctx.fillText('GUESTS ARE HERE!', 1153, 104);
    } else {
      const left = Math.max(0, Math.ceil(state.dinnerT));
      const clock = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
      ctx.fillStyle = left <= 30 ? PALETTE.red : PALETTE.tapeText;
      ctx.fillText(`DINNER IN ${clock}`, 1153, 104);
    }
    // Hollis's bark strip: his latest shout, over the meter, fading as it ages.
    if (state.barkT > 0 && state.barkText) {
      ctx.globalAlpha = Math.min(1, state.barkT / 0.5);
      tape(18, 588, 600, 42);
      ctx.textAlign = 'left';
      ctx.font = 'bold 18px system-ui, sans-serif';
      ctx.fillStyle = PALETTE.gold;
      ctx.fillText(`${FARMER_NAME}:`, 34, 610);
      ctx.fillStyle = PALETTE.tapeText;
      ctx.fillText(`"${state.barkText}"`, 128, 610);
      ctx.globalAlpha = 1;
    }
    // Golden burst notice.
    if (state.turkey.goldenT > 0) {
      ctx.textAlign = 'center';
      ctx.font = 'bold 24px system-ui, sans-serif';
      ctx.fillStyle = PALETTE.gold;
      ctx.fillText('★ GOLDEN BURST! ★', 640, 664);
    }
    // SPOTTED! flash.
    if (state.farmer.spottedFlash > 0 && !state.turkey.hidden) {
      ctx.globalAlpha = Math.min(1, state.farmer.spottedFlash * 1.6);
      ctx.textAlign = 'center';
      ctx.font = 'bold 44px system-ui, sans-serif';
      ctx.fillStyle = PALETTE.red;
      ctx.fillText('SPOTTED!', 640, 120);
      ctx.globalAlpha = 1;
    }
    // Stage banner.
    if (state.bannerT > 0) {
      const a = Math.min(1, state.bannerT / 0.5);
      ctx.globalAlpha = a;
      tape(390, 268, 500, 74);
      ctx.textAlign = 'center';
      ctx.font = 'bold 36px system-ui, sans-serif';
      ctx.fillStyle = PALETTE.gold;
      ctx.fillText(state.bannerText, 640, 306);
      ctx.globalAlpha = 1;
    }
  }

  /**
   * The fork: the run frozen, two signposted routes, both prices printed in
   * full, and a clock bar draining. Left is always the shortcut, right the
   * safe road — the turkey answers with ◀ ▶, 1/2, or a tap on a card.
   */
  function drawChoice(state) {
    const choice = state.choice;
    if (!choice) return;
    ctx.fillStyle = 'rgba(30,16,6,0.38)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    tape(370, 108, 540, 66);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 34px system-ui, sans-serif';
    ctx.fillText(choice.fork.name, 640, 142);
    // The choice clock.
    ctx.fillStyle = 'rgba(255,233,189,0.25)';
    roundRect(ctx, 440, 188, 400, 12, 6);
    ctx.fill();
    ctx.fillStyle = choice.t < 2 ? PALETTE.red : PALETTE.gold;
    roundRect(ctx, 440, 188, Math.max(12, 400 * (choice.t / 6)), 12, 6);
    ctx.fill();
    drawChoiceCard(120, choice.fork.left, '◀  1', '#c33d21');
    drawChoiceCard(700, choice.fork.right, '2  ▶', '#7fae4e');
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 19px system-ui, sans-serif';
    ctx.fillText('Pick a side — run out of time and you take the safe road, plain.', 640, 500);
  }

  function drawChoiceCard(x, option, keyHint, accent) {
    const y = 224;
    const w = 460;
    const h = 240;
    ctx.fillStyle = 'rgba(46,26,12,0.94)';
    roundRect(ctx, x, y, w, h, 16);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    roundRect(ctx, x, y, w, h, 16);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = accent;
    ctx.font = 'bold 25px system-ui, sans-serif';
    ctx.fillText(keyHint, x + w / 2, y + 36);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 31px system-ui, sans-serif';
    ctx.fillText(option.label, x + w / 2, y + 82);
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillStyle = PALETTE.tapeText;
    option.price.split('·').forEach((part, i) => {
      ctx.fillText(part.trim(), x + w / 2, y + 126 + i * 29);
    });
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText('TAP THIS CARD', x + w / 2, y + h - 22);
  }

  /** A rotated grade stamp, the debrief's seal: S/A/B/C/D by score. */
  function drawGradeStamp(cx, cy, grade) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.16);
    ctx.strokeStyle = PALETTE.red;
    ctx.lineWidth = 4;
    roundRect(ctx, -52, -38, 104, 76, 8);
    ctx.stroke();
    ctx.fillStyle = PALETTE.red;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText('GRADE', 0, -20);
    ctx.font = 'bold 40px system-ui, sans-serif';
    ctx.fillText(grade, 0, 12);
    ctx.restore();
  }

  // --- screens ---------------------------------------------------------------------

  function panel(w, h) {
    const x = (FIELD.width - w) / 2;
    const y = (FIELD.height - h) / 2;
    ctx.fillStyle = 'rgba(46,26,12,0.88)';
    roundRect(ctx, x, y, w, h, 18);
    ctx.fill();
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3;
    roundRect(ctx, x, y, w, h, 18);
    ctx.stroke();
    return { x, y };
  }

  function statsLines(state, best) {
    const lines = [
      `Distance  ${Math.floor(state.distance)} m`,
      `Corn  ${state.corn}${state.pies > 0 ? `  ·  Pie slices  ${state.pies}` : ''}`,
      `Forks chosen  ${state.forksTaken} / 3`,
    ];
    if (state.over === 'escaped' && state.timeBonus > 0) {
      lines.push(`Beat the dinner clock  +${state.timeBonus}`);
    }
    lines.push(`Score  ${state.score}`, `Best  ${Math.max(best, state.score)}`);
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillStyle = PALETTE.tapeText;
    ctx.textAlign = 'center';
    lines.forEach((line, i) => ctx.fillText(line, 640, 420 + i * 31));
  }

  function drawTitle(state, info) {
    // A living barnyard behind the title: scrolling fences, the hero turkey, and the
    // farmer lurking behind a fence at the right.
    drawSky(state);
    drawBarnyardBack({ ...state, worldX: state.time * 60 });
    drawGround({ ...state, worldX: state.time * 60 });
    drawFence(ctx, 880, GROUND_Y, 300, 120);
    drawFarmer(ctx, 1010, GROUND_Y - 6, { runPhase: 0, searching: true, reach: 0.1 });
    ctx.save();
    ctx.translate(180, GROUND_Y - 72);
    ctx.scale(1.9, 1.9);
    drawTurkey(ctx, 0, 40, {
      runPhase: state.time * 9, ducking: false, airborne: false, squash: 1,
      skin: info.skin, feathers: 5,
    });
    ctx.restore();
    // Title block.
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (quality.shadows) {
      ctx.shadowColor = 'rgba(58,35,19,0.55)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 5;
    }
    ctx.fillStyle = PALETTE.red;
    ctx.font = 'bold 104px system-ui, sans-serif';
    ctx.fillText('GOBBLE RUN', 640, 128);
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 33px system-ui, sans-serif';
    ctx.fillText('The Great Turkey Escape', 640, 192);
    ctx.font = 'bold 21px system-ui, sans-serif';
    ctx.fillStyle = '#6f4520';
    ctx.fillText('Outrun the farmer. Dodge the oven. Skip being dinner.', 640, 228);
    // Prompt and controls.
    const pulse = 0.72 + Math.sin(state.time * 4) * 0.28;
    ctx.globalAlpha = pulse;
    tape(440, 268, 400, 56);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 27px system-ui, sans-serif';
    ctx.fillText('SPACE / CLICK TO RUN', 640, 297);
    ctx.globalAlpha = 1;
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText('SPACE jump · again mid-air to flap · ↓ duck, slide & hide in hay and corn', 640, 356);
    ctx.fillText(`Reach the Freedom Gate at 1,200 m — do not let the ${FARMER_NAME} bar fill!`, 640, 386);
    // The feature manifest and the roster, on one tape panel: the title's scenery
    // scrolls, so anything that must be read sits on the panel, not on the art.
    tape(350, 398, 580, 174);
    ctx.fillStyle = PALETTE.tapeText;
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText('3 stages · 3 priced forks · 4 turkeys to earn · dinner at six, sharp', 640, 426);
    if (info.best > 0) {
      ctx.fillStyle = PALETTE.gold;
      ctx.font = 'bold 21px system-ui, sans-serif';
      ctx.fillText(`Best score: ${info.best}`, 640, 454);
    }
    // The roster row: ◀ ▶ (or A / D) cycles the turkeys the ledger has earned.
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 23px system-ui, sans-serif';
    ctx.fillText(`◀  TURKEY: ${info.skin.name}  ▶`, 640, 494);
    ctx.fillStyle = PALETTE.tapeText;
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText(info.skinNote, 640, 522);
    ctx.fillText(`L — SEASON LEDGER · ${info.ledger.escapes} escapes on record`, 640, 550);
    // Settings row: graphics preset boxes and the sound state.
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillStyle = PALETTE.ink;
    ctx.fillText('GRAPHICS (Q)', 468, 640);
    const presets = ['low', 'medium', 'high'];
    presets.forEach((key, i) => {
      const x = 566 + i * 118;
      const selected = info.qualityLabel === QUALITY_PRESETS[key].label;
      ctx.fillStyle = selected ? PALETTE.tape : 'rgba(46,26,12,0.25)';
      roundRect(ctx, x, 620, 106, 42, 8);
      ctx.fill();
      ctx.fillStyle = selected ? PALETTE.gold : PALETTE.ink;
      ctx.fillText(QUALITY_PRESETS[key].label, x + 53, 642);
    });
    ctx.fillStyle = PALETTE.ink;
    ctx.textAlign = 'left';
    ctx.fillText(`SOUND (M): ${info.muted ? 'OFF' : 'ON'}`, 1050, 640);
    ctx.textAlign = 'center';
  }

  /**
   * The Season Ledger: the career record as a screen — lifetime totals, the
   * best score under its grade stamp, and the roster with every bird's price
   * of admission printed next to it. This is the system's own portrait.
   */
  function drawLedger(state, info) {
    drawSky(state);
    drawBarnyardBack({ ...state, worldX: state.time * 60 });
    drawGround({ ...state, worldX: state.time * 60 });
    const ledger = info.ledger;
    const { x, y } = panel(880, 540);
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 40px system-ui, sans-serif';
    ctx.fillText('SEASON LEDGER', 640, y + 52);
    drawGradeStamp(x + 880 - 84, y + 62, gradeFor(ledger.best));
    const rows = [
      ['Runs on record', String(ledger.runs)],
      ['Escapes', String(ledger.escapes)],
      ['Lifetime distance', `${ledger.lifetimeMetres} m`],
      ['Lifetime corn', String(ledger.lifetimeCorn)],
      ['Best score', String(ledger.best)],
    ];
    ctx.font = 'bold 23px system-ui, sans-serif';
    rows.forEach(([label, value], i) => {
      const ry = y + 116 + i * 34;
      ctx.textAlign = 'left';
      ctx.fillStyle = PALETTE.tapeText;
      ctx.fillText(label, x + 70, ry);
      ctx.textAlign = 'right';
      ctx.fillStyle = PALETTE.gold;
      ctx.fillText(value, x + 560, ry);
    });
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('THE ROSTER — earned, never bought', 640, y + 316);
    SKINS.forEach((skin, i) => {
      const ry = y + 356 + i * 40;
      const unlocked = skinUnlocked(skin, ledger);
      const inUse = ledger.skin === skin.id;
      ctx.save();
      ctx.translate(x + 96, ry + 16);
      ctx.scale(0.62, 0.62);
      drawTurkey(ctx, 0, 14, {
        runPhase: 0, ducking: false, airborne: false, squash: 1, skin, feathers: 5,
      });
      ctx.restore();
      ctx.textAlign = 'left';
      ctx.font = 'bold 21px system-ui, sans-serif';
      ctx.fillStyle = unlocked ? PALETTE.tapeText : 'rgba(255,233,189,0.45)';
      ctx.fillText(skin.name, x + 150, ry + 14);
      ctx.textAlign = 'right';
      ctx.font = 'bold 18px system-ui, sans-serif';
      ctx.fillStyle = inUse ? '#7fae4e' : PALETTE.gold;
      ctx.fillText(inUse ? 'IN USE' : unlocked ? 'READY' : `LOCKED — ${skin.unlock}`, x + 810, ry + 14);
    });
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.tapeText;
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText('L or SPACE — back to the title · the ledger never lies', 640, y + 540 - 26);
  }

  function drawEnd(state, info, escaped) {
    drawWorld(state);
    ctx.fillStyle = 'rgba(30,16,6,0.45)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    const { y } = panel(640, 470);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (escaped) {
      ctx.fillStyle = '#7fae4e';
      ctx.font = 'bold 64px system-ui, sans-serif';
      ctx.fillText('ESCAPED!', 640, y + 62);
      ctx.fillStyle = PALETTE.tapeText;
      ctx.font = 'bold 26px system-ui, sans-serif';
      ctx.fillText('No dinner tonight.', 640, y + 112);
      ctx.save();
      ctx.translate(640, y + 196);
      ctx.scale(1.5, 1.5);
      drawTurkey(ctx, 0, 30, {
        runPhase: state.time * 10, ducking: false, airborne: false, squash: 1,
        skin: currentSkin, feathers: 2 + state.hearts,
      });
      ctx.restore();
    } else {
      ctx.fillStyle = PALETTE.red;
      ctx.font = 'bold 64px system-ui, sans-serif';
      ctx.fillText('CAUGHT!', 640, y + 62);
      ctx.fillStyle = PALETTE.tapeText;
      ctx.font = 'bold 26px system-ui, sans-serif';
      ctx.fillText('The farmer got his dinner.', 640, y + 112);
      drawPlatter(ctx, 640, y + 208, 190);
    }
    drawGradeStamp(872, y + 58, gradeFor(state.score));
    statsLines(state, info.best);
    const pulse = 0.72 + Math.sin(state.time * 4) * 0.28;
    ctx.globalAlpha = pulse;
    tape(470, 592, 340, 54);
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 25px system-ui, sans-serif';
    ctx.fillText(escaped ? 'PLAY AGAIN' : 'TRY AGAIN', 640, 620);
    ctx.globalAlpha = 1;
  }

  /** Draw one frame: `screen` decides the overlay; `info` carries best/quality/muted. */
  function draw(state, screen, info) {
    ctx.fillStyle = '#1d1208';
    ctx.fillRect(0, 0, view.w, view.h);
    ctx.save();
    ctx.translate(view.ox, view.oy);
    ctx.scale(view.scale, view.scale);
    if (state.shakeT > 0) {
      // A hit's little jolt: a few pixels, gone in a third of a second.
      const jolt = state.shakeT * 14;
      ctx.translate(Math.sin(state.time * 91) * jolt, Math.cos(state.time * 83) * jolt * 0.6);
    }
    if (screen === SCREEN_TITLE) {
      drawTitle(state, info);
    } else if (screen === SCREEN_LEDGER) {
      drawLedger(state, info);
    } else if (screen === SCREEN_CAUGHT) {
      drawEnd(state, info, false);
    } else if (screen === SCREEN_ESCAPED) {
      drawEnd(state, info, true);
    } else {
      drawWorld(state);
      drawHud(state);
      if (state.choice) drawChoice(state);
      if (screen === SCREEN_PAUSED) {
        ctx.fillStyle = 'rgba(30,16,6,0.5)';
        ctx.fillRect(0, 0, FIELD.width, FIELD.height);
        tape(440, 300, 400, 84);
        ctx.textAlign = 'center';
        ctx.fillStyle = PALETTE.gold;
        ctx.font = 'bold 38px system-ui, sans-serif';
        ctx.fillText('PAUSED', 640, 334);
        ctx.font = 'bold 19px system-ui, sans-serif';
        ctx.fillStyle = PALETTE.tapeText;
        ctx.fillText('P or Esc to run again', 640, 366);
      }
    }
    ctx.restore();
  }

  resize();
  return { draw, resize, setQuality, setSkin };
}
