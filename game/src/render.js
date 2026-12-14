// All drawing for Lantern Tide: dawn sky, split-view lake, dock, fish and panels.
import { RARITY_LABEL, SHOP } from './species.js';

export const W = 1280;
export const H = 800;
export const WATER_Y = 368;
export const DOCK_X = 308;
export const ANGLER = { x: 238, y: 352 };
export const ROD_TIP = { x: 392, y: 196 };

const INK = '#f7f1de';
const PANEL = 'rgba(16,28,48,0.88)';
const GOLD = '#f2c14e';

export function buttonsFor(s) {
  const list = [];
  if (s.mode === 'title') list.push({ id: 'start', x: 470, y: 566, w: 340, h: 58, label: 'Start the day  (Enter)' });
  if (s.mode === 'caught') {
    list.push({ id: 'again', x: 408, y: 600, w: 210, h: 52, label: s.castsLeft > 0 ? 'Cast again  (Space)' : 'Finish day  (Space)' });
    if (s.castsLeft > 0) list.push({ id: 'shop', x: 642, y: 600, w: 210, h: 52, label: 'Visit shop  (B)' });
  }
  if (s.mode === 'shop') {
    SHOP.forEach((item, i) => list.push({ id: 'buy' + i, x: 742, y: 252 + i * 118, w: 150, h: 46, label: 'Buy  (' + (i + 1) + ')' }));
    list.push({ id: 'closeShop', x: 742, y: 612, w: 150, h: 48, label: 'Back  (Esc)' });
  }
  if (s.mode === 'end') list.push({ id: 'restart', x: 470, y: 690, w: 340, h: 54, label: 'Fish another day  (R)' });
  if (s.mode === 'aim') list.push({ id: 'shop', x: 1052, y: 716, w: 196, h: 46, label: 'Shop  (B)' });
  return list;
}

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function text(c, str, x, y, size, color = INK, align = 'left', weight = 600) {
  c.fillStyle = color;
  c.font = weight + ' ' + size + 'px "Segoe UI", system-ui, sans-serif';
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(str, x, y);
}

function panel(c, x, y, w, h) {
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.45)';
  c.shadowBlur = 24;
  c.shadowOffsetY = 8;
  rr(c, x, y, w, h, 18);
  c.fillStyle = PANEL;
  c.fill();
  c.shadowColor = 'transparent';
  c.strokeStyle = 'rgba(242,193,78,0.55)';
  c.lineWidth = 2;
  c.stroke();
  c.restore();
}

export function drawFish(c, x, y, size, sp, dir = 1, alpha = 1, wiggle = 0) {
  c.save();
  c.translate(x, y);
  c.scale(dir, 1);
  c.rotate(Math.sin(wiggle) * 0.08);
  c.globalAlpha = alpha;
  const L = size, Hh = size * 0.42;
  // tail
  c.fillStyle = sp.fin;
  c.beginPath();
  c.moveTo(-L * 0.42, 0);
  c.lineTo(-L * 0.72, -Hh * 0.62);
  c.quadraticCurveTo(-L * 0.6, 0, -L * 0.72, Hh * 0.62);
  c.closePath(); c.fill();
  // body
  const g = c.createLinearGradient(0, -Hh / 2, 0, Hh / 2);
  g.addColorStop(0, sp.body); g.addColorStop(0.62, sp.body); g.addColorStop(1, sp.belly);
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(-L * 0.48, 0);
  c.quadraticCurveTo(-L * 0.1, -Hh * 0.62, L * 0.34, -Hh * 0.3);
  c.quadraticCurveTo(L * 0.56, 0, L * 0.34, Hh * 0.3);
  c.quadraticCurveTo(-L * 0.1, Hh * 0.62, -L * 0.48, 0);
  c.fill();
  // dorsal fin + side fin
  c.fillStyle = sp.fin;
  c.beginPath();
  c.moveTo(-L * 0.08, -Hh * 0.42);
  c.quadraticCurveTo(L * 0.08, -Hh * 0.78, L * 0.22, -Hh * 0.34);
  c.quadraticCurveTo(L * 0.05, -Hh * 0.28, -L * 0.08, -Hh * 0.42);
  c.fill();
  c.beginPath();
  c.ellipse(L * 0.02, Hh * 0.16, L * 0.13, Hh * 0.2, 0.6, 0, Math.PI * 2);
  c.fill();
  // gill + eye
  c.strokeStyle = 'rgba(20,30,45,0.35)'; c.lineWidth = Math.max(1.5, size * 0.02);
  c.beginPath(); c.arc(L * 0.22, 0, Hh * 0.34, -1.1, 1.1); c.stroke();
  c.fillStyle = '#14202e';
  c.beginPath(); c.arc(L * 0.38, -Hh * 0.1, Math.max(2, size * 0.045), 0, Math.PI * 2); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.9)';
  c.beginPath(); c.arc(L * 0.4, -Hh * 0.14, Math.max(0.8, size * 0.016), 0, Math.PI * 2); c.fill();
  c.restore();
}

function drawSky(c, s) {
  const g = c.createLinearGradient(0, 0, 0, WATER_Y);
  g.addColorStop(0, '#2c4a7c'); g.addColorStop(0.45, '#7d7fb0');
  g.addColorStop(0.78, '#e8907c'); g.addColorStop(1, '#f7c873');
  c.fillStyle = g; c.fillRect(0, 0, W, WATER_Y);
  // sun + glow, climbs with the clock
  const sunX = 980, sunY = 330 - s.dayFrac * 150;
  const glow = c.createRadialGradient(sunX, sunY, 8, sunX, sunY, 210);
  glow.addColorStop(0, 'rgba(255,226,150,0.95)');
  glow.addColorStop(0.25, 'rgba(255,190,110,0.45)');
  glow.addColorStop(1, 'rgba(255,180,100,0)');
  c.fillStyle = glow; c.fillRect(sunX - 220, sunY - 220, 440, 440);
  c.fillStyle = '#ffe9b0';
  c.beginPath(); c.arc(sunX, sunY, 34, 0, Math.PI * 2); c.fill();
  // clouds
  c.fillStyle = 'rgba(255,235,220,0.5)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 263 + s.time * (4 + i)) % (W + 260)) - 130;
    const cy = 66 + (i % 3) * 44;
    c.beginPath();
    c.ellipse(cx, cy, 74, 17, 0, 0, Math.PI * 2);
    c.ellipse(cx + 44, cy + 6, 52, 13, 0, 0, Math.PI * 2);
    c.fill();
  }
  // mountain layers
  const ridge = (base, amp, color, seedOff) => {
    c.fillStyle = color; c.beginPath(); c.moveTo(0, WATER_Y);
    for (let x = 0; x <= W; x += 64) {
      const y = base - Math.abs(Math.sin((x + seedOff) * 0.006)) * amp - Math.sin((x + seedOff) * 0.017) * amp * 0.3;
      c.lineTo(x, y);
    }
    c.lineTo(W, WATER_Y); c.closePath(); c.fill();
  };
  ridge(330, 120, 'rgba(74,88,138,0.75)', 300);
  ridge(356, 78, 'rgba(46,66,96,0.9)', 900);
  // pine shore
  c.fillStyle = '#233d3a';
  for (let x = 330; x < W; x += 26) {
    const hgt = 34 + ((x * 37) % 29);
    c.beginPath();
    c.moveTo(x, WATER_Y); c.lineTo(x + 11, WATER_Y - hgt); c.lineTo(x + 22, WATER_Y);
    c.closePath(); c.fill();
  }
  // birds
  c.strokeStyle = 'rgba(30,40,60,0.7)'; c.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const bx = 520 + i * 90 + Math.sin(s.time * 0.4 + i) * 14;
    const by = 104 + i * 18 + Math.cos(s.time * 0.9 + i * 2) * 5;
    const flap = Math.sin(s.time * 6 + i * 1.7) * 5;
    c.beginPath();
    c.moveTo(bx - 11, by + flap); c.quadraticCurveTo(bx, by - 5, bx, by);
    c.quadraticCurveTo(bx, by - 5, bx + 11, by + flap);
    c.stroke();
  }
}

function drawWater(c, s) {
  const g = c.createLinearGradient(0, WATER_Y, 0, H);
  g.addColorStop(0, '#3d7ea6'); g.addColorStop(0.18, '#2b648c');
  g.addColorStop(0.6, '#17456b'); g.addColorStop(1, '#0d2c4a');
  c.fillStyle = g; c.fillRect(0, WATER_Y, W, H - WATER_Y);
  // sun glitter path
  c.fillStyle = 'rgba(255,214,140,0.22)';
  for (let i = 0; i < 26; i++) {
    const y = WATER_Y + 8 + i * 7;
    const wob = Math.sin(s.time * 2.2 + i * 1.9) * (8 + i);
    const len = 26 + ((i * 53) % 60);
    c.fillRect(980 + wob - len / 2, y, len, 3);
  }
  // light rays underwater
  c.save();
  c.globalAlpha = 0.07; c.fillStyle = '#cfeaff';
  for (let i = 0; i < 5; i++) {
    const x = 420 + i * 190 + Math.sin(s.time * 0.3 + i) * 18;
    c.beginPath();
    c.moveTo(x, WATER_Y); c.lineTo(x + 60, WATER_Y);
    c.lineTo(x + 150, H); c.lineTo(x + 30, H);
    c.closePath(); c.fill();
  }
  c.restore();
  // surface ripples
  c.strokeStyle = 'rgba(220,242,255,0.5)'; c.lineWidth = 2;
  for (let i = 0; i < 18; i++) {
    const x = ((i * 173 + s.time * 26) % (W + 120)) - 60;
    const y = WATER_Y + 6 + (i % 4) * 9;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 22, y - 4, x + 48, y); c.stroke();
  }
  c.fillStyle = 'rgba(255,244,214,0.85)';
  c.fillRect(0, WATER_Y - 2, W, 3);
  // lake bed: rocks + weeds
  c.fillStyle = '#0a2438';
  c.beginPath(); c.moveTo(0, H);
  for (let x = 0; x <= W; x += 80) c.lineTo(x, H - 26 - Math.abs(Math.sin(x * 0.011)) * 30);
  c.lineTo(W, H); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(64,160,120,0.75)'; c.lineWidth = 4; c.lineCap = 'round';
  for (let i = 0; i < 22; i++) {
    const x = 360 + i * 44 + ((i * 29) % 17);
    const sway = Math.sin(s.time * 1.3 + i * 1.4) * 9;
    c.beginPath(); c.moveTo(x, H - 18);
    c.quadraticCurveTo(x + sway * 0.4, H - 70, x + sway, H - 104 - (i % 4) * 16);
    c.stroke();
  }
  c.fillStyle = 'rgba(200,235,255,0.55)';
  for (let i = 0; i < 16; i++) {
    const bx = 400 + ((i * 137) % 820);
    const by = H - 40 - ((s.time * (14 + i * 2) + i * 67) % 330);
    c.beginPath(); c.arc(bx + Math.sin(s.time * 2 + i) * 4, by, 2.4, 0, Math.PI * 2); c.fill();
  }
}

function drawDockAndAngler(c, s) {
  // posts + planks
  c.fillStyle = '#4a3421';
  for (const px of [36, 150, 272]) c.fillRect(px, WATER_Y - 6, 18, 150);
  for (let i = 0; i < 7; i++) {
    c.fillStyle = i % 2 ? '#7a5636' : '#86603c';
    c.fillRect(i * 46, WATER_Y - 28, 43, 20);
  }
  c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(0, WATER_Y - 10, DOCK_X, 5);
  // crate + bucket of catches
  c.fillStyle = '#6d4c2c'; c.fillRect(52, WATER_Y - 74, 58, 46);
  c.strokeStyle = '#4a3421'; c.lineWidth = 3; c.strokeRect(52, WATER_Y - 74, 58, 46);
  c.beginPath(); c.moveTo(52, WATER_Y - 74); c.lineTo(110, WATER_Y - 28);
  c.moveTo(110, WATER_Y - 74); c.lineTo(52, WATER_Y - 28); c.stroke();
  c.fillStyle = '#8a97a5';
  c.beginPath(); c.moveTo(126, WATER_Y - 62); c.lineTo(168, WATER_Y - 62);
  c.lineTo(161, WATER_Y - 28); c.lineTo(133, WATER_Y - 28); c.closePath(); c.fill();
  c.fillStyle = '#b8d4e8';
  c.beginPath(); c.ellipse(147, WATER_Y - 62, 21, 5, 0, 0, Math.PI * 2); c.fill();
  // lantern post
  c.fillStyle = '#3a2a18'; c.fillRect(24, 196, 9, WATER_Y - 224);
  c.fillRect(24, 196, 52, 8);
  const flick = 0.85 + Math.sin(s.time * 11) * 0.08 + Math.sin(s.time * 23) * 0.05;
  const lg = c.createRadialGradient(66, 232, 4, 66, 232, 96 * flick);
  lg.addColorStop(0, 'rgba(255,214,130,0.9)');
  lg.addColorStop(0.35, 'rgba(255,180,90,0.35)');
  lg.addColorStop(1, 'rgba(255,180,90,0)');
  c.fillStyle = lg; c.fillRect(-40, 130, 220, 220);
  c.fillStyle = '#2c2013'; rr(c, 54, 212, 25, 36, 5); c.fill();
  c.fillStyle = '#ffd98a'; rr(c, 58, 217, 17, 26, 4); c.fill();
  // angler silhouette with hat and scarf
  const ax = ANGLER.x, ay = ANGLER.y;
  const lean = s.mode === 'reeling' ? Math.sin(s.time * 7) * 3 - 4 : 0;
  c.strokeStyle = '#1d2a3d'; c.lineCap = 'round';
  c.fillStyle = '#274b63';
  c.beginPath();
  c.moveTo(ax - 17 + lean, ay - 80); c.lineTo(ax + 19 + lean, ay - 80);
  c.lineTo(ax + 14, ay - 6); c.lineTo(ax - 14, ay - 6);
  c.closePath(); c.fill();
  c.fillStyle = '#e0a83c'; c.fillRect(ax - 14, ay - 16, 28, 6);
  c.lineWidth = 12;
  c.beginPath(); c.moveTo(ax + lean, ay - 10); c.lineTo(ax - 16, ay + 2); c.stroke();
  c.beginPath(); c.moveTo(ax + lean, ay - 10); c.lineTo(ax + 22, ay + 2); c.stroke();
  c.fillStyle = '#e8b48c';
  c.beginPath(); c.arc(ax + 3 + lean, ay - 96, 15, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#c94f36';
  c.beginPath(); c.ellipse(ax + 3 + lean, ay - 106, 27, 7, -0.08, 0, Math.PI * 2); c.fill();
  c.fillRect(ax - 11 + lean, ay - 124, 28, 18);
  c.fillStyle = '#e0a83c'; rr(c, ax - 12 + lean, ay - 84, 30, 11, 5); c.fill();
  // arms to rod grip
  const grip = { x: ax + 34 + lean, y: ay - 66 };
  c.strokeStyle = '#24344c'; c.lineWidth = 11;
  c.beginPath(); c.moveTo(ax + 2 + lean, ay - 72); c.lineTo(grip.x, grip.y); c.stroke();
  c.beginPath(); c.moveTo(ax + 2 + lean, ay - 64); c.lineTo(grip.x + 16, grip.y + 12); c.stroke();
  // rod, bending with power / tension
  const bend = s.mode === 'charging' ? s.power * 46
    : s.mode === 'reeling' ? 18 + s.tension * 0.55
    : s.mode === 'bite' ? 26 : 6;
  const tip = { x: ROD_TIP.x - bend * 0.5, y: ROD_TIP.y + bend };
  c.strokeStyle = '#5a3d22'; c.lineWidth = 6;
  c.beginPath(); c.moveTo(grip.x - 18, grip.y + 14);
  c.quadraticCurveTo(grip.x + 74, grip.y - 52, tip.x, tip.y); c.stroke();
  c.strokeStyle = '#8a6238'; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(grip.x - 18, grip.y + 14);
  c.quadraticCurveTo(grip.x + 74, grip.y - 52, tip.x, tip.y); c.stroke();
  return tip;
}

function drawLineAndBobber(c, s, tip) {
  const target = s.lineTarget();
  if (!target) return;
  const sag = s.mode === 'reeling' || s.mode === 'bite' ? 6 : 42;
  c.strokeStyle = 'rgba(247,241,222,0.9)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(tip.x, tip.y);
  c.quadraticCurveTo((tip.x + target.x) / 2, Math.max(tip.y, target.y) + sag, target.x, target.y);
  c.stroke();
  if (s.mode === 'waiting' || s.mode === 'bite' || s.mode === 'castFly') {
    const b = s.bobber;
    c.fillStyle = '#e4572e';
    c.beginPath(); c.arc(b.x, b.y, 9, Math.PI, 0); c.fill();
    c.fillStyle = '#f7f1de';
    c.beginPath(); c.arc(b.x, b.y, 9, 0, Math.PI); c.fill();
    c.strokeStyle = 'rgba(20,30,45,0.4)'; c.lineWidth = 1.5;
    c.beginPath(); c.arc(b.x, b.y, 9, 0, Math.PI * 2); c.stroke();
    c.fillStyle = '#f2c14e'; c.fillRect(b.x - 2, b.y - 20, 4, 12);
  }
  if (s.mode === 'waiting' || s.mode === 'bite') {
    c.strokeStyle = 'rgba(220,242,255,0.65)'; c.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const r = 16 + ((s.time * 22 + i * 17) % 46);
      c.globalAlpha = 0.7 - r / 90;
      c.beginPath(); c.ellipse(s.bobber.x, WATER_Y + 4, r, r * 0.26, 0, 0, Math.PI * 2); c.stroke();
    }
    c.globalAlpha = 1;
  }
}

function drawHud(c, s) {
  c.fillStyle = 'rgba(13,24,42,0.86)'; c.fillRect(0, 0, W, 62);
  c.fillStyle = GOLD; c.fillRect(0, 62, W, 3);
  text(c, '🏮 Lantern Tide', 22, 32, 24, INK, 'left', 800);
  const hh = Math.floor(s.clockMin / 60), mm = Math.floor(s.clockMin % 60);
  const clock = String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0');
  const items = [
    ['🕐 ' + clock, 300], ['🎣 Casts left ' + s.castsLeft, 452],
    ['🪙 ' + s.coins + ' coins', 660], ['🐟 Caught ' + s.caught.length, 852],
    ['⚖ ' + s.totalKg.toFixed(1) + ' kg', 1022],
  ];
  for (const [label, x] of items) text(c, label, x, 32, 21, INK, 'left', 700);
  text(c, (s.muted ? '🔇 M' : '🔊 M') + '   ⏸ P', 1246, 32, 17, '#bcd2e8', 'right', 600);
  // gear strip
  text(c, 'Rod Lv' + s.levels.rod + ' · Line Lv' + s.levels.line + ' · Bait Lv' + s.levels.bait,
    22, 84, 16, 'rgba(247,241,222,0.92)', 'left', 700);
}

function drawLogStrip(c, s) {
  if (!s.caught.length) return;
  const rows = s.caught.slice(-4).reverse();
  const hgt = 44 + rows.length * 30;
  panel(c, 20, H - hgt - 58, 348, hgt);
  text(c, '📋 Day log — worth ' + s.earned + ' coins', 38, H - hgt - 34, 18, GOLD, 'left', 800);
  rows.forEach((f, i) => {
    const y = H - hgt + 4 + i * 30;
    drawFish(c, 66, y, 44, f.species, 1, 1, s.time * 3 + i);
    text(c, f.species.name, 100, y, 17, INK, 'left', 700);
    text(c, f.kg.toFixed(2) + ' kg · ' + f.coins + '🪙', 352, y, 16, '#bcd2e8', 'right', 600);
  });
}

function drawHint(c, s) {
  const hints = {
    title: 'A dawn, a dock, twelve casts. Make the day worth something.',
    aim: 'Move mouse to aim · HOLD mouse / Space to charge · release to cast · B shop',
    charging: 'Release to cast — farther water hides rarer fish!',
    castFly: 'Away it goes…',
    waiting: 'Wait for the bite… watch the bobber',
    bite: 'NOW! Click or press Space to set the hook!',
    reeling: 'HOLD to reel · release to ease off · keep tension in the green, never let it max out!',
    caught: 'A catch for the log!',
    shop: 'Spend coins on gear · keys 1–3 buy · Esc back to the dock',
    end: 'The lanterns come on. Day over.',
  };
  c.fillStyle = 'rgba(13,24,42,0.82)'; c.fillRect(0, H - 44, W, 44);
  text(c, s.message || hints[s.mode] || '', W / 2, H - 22, 19,
    s.mode === 'bite' ? '#ffd166' : INK, 'center', 700);
}

function drawMeters(c, s) {
  if (s.mode === 'charging') {
    const x = 440, y = 648, w = 400;
    panel(c, x - 18, y - 40, w + 36, 92);
    text(c, 'CAST POWER', x + w / 2, y - 18, 17, GOLD, 'center', 800);
    c.fillStyle = 'rgba(255,255,255,0.16)'; rr(c, x, y, w, 24, 12); c.fill();
    const g = c.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, '#5ec98a'); g.addColorStop(0.7, '#f2c14e'); g.addColorStop(1, '#e4572e');
    c.fillStyle = g; rr(c, x, y, w * s.power, 24, 12); c.fill();
    text(c, Math.round(s.power * 100) + '%', x + w / 2, y + 12, 16, '#14202e', 'center', 800);
  }
  if (s.mode === 'reeling' && s.fishOn) {
    const x = 390, w = 500;
    panel(c, x - 20, 596, w + 40, 118);
    text(c, 'REELING IN — ' + s.fishOn.species.name + ' (' + RARITY_LABEL[s.fishOn.species.rarity] + ')',
      x + w / 2, 620, 18, GOLD, 'center', 800);
    c.fillStyle = 'rgba(255,255,255,0.16)'; rr(c, x, 634, w, 18, 9); c.fill();
    c.fillStyle = '#5ec9d8'; rr(c, x, 634, w * s.progress / 100, 18, 9); c.fill();
    text(c, '🐟 ' + Math.round(s.progress) + '% to the dock', x + Math.max(86, w * s.progress / 200), 643, 14, '#0b2a3a', 'center', 800);
    // tension bar with green zone
    const ty = 666;
    c.fillStyle = 'rgba(255,255,255,0.16)'; rr(c, x, ty, w, 22, 11); c.fill();
    c.fillStyle = 'rgba(94,201,138,0.55)';
    c.fillRect(x + w * 0.35, ty, w * 0.4, 22);
    c.fillStyle = 'rgba(228,87,46,0.65)';
    c.fillRect(x + w * 0.88, ty, w * 0.12, 22);
    const tx = x + w * Math.min(100, s.tension) / 100;
    c.fillStyle = s.tension > 88 ? '#ff5a3c' : '#f7f1de';
    rr(c, tx - 6, ty - 5, 12, 32, 5); c.fill();
    text(c, 'TENSION', x + 10, ty + 11, 13, '#dcebf8', 'left', 800);
    text(c, 'green = sweet spot', x + w * 0.55, ty + 11, 13, '#0e2c1c', 'center', 800);
    if (s.tension > 88) text(c, '⚠ ABOUT TO SNAP!', x + w / 2, ty - 16, 15, '#ff8a70', 'center', 900);
  }
  if (s.mode === 'bite') {
    const b = s.bobber;
    const frac = Math.max(0, s.biteLeft / s.biteWindow);
    c.strokeStyle = '#ffd166'; c.lineWidth = 6;
    c.beginPath(); c.arc(b.x, b.y - 64, 30, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2); c.stroke();
    c.fillStyle = '#e4572e';
    c.beginPath(); c.arc(b.x, b.y - 64, 25, 0, Math.PI * 2); c.fill();
    text(c, '!', b.x, b.y - 63, 36, '#fff7e6', 'center', 900);
  }
}

function drawButtons(c, s) {
  for (const b of buttonsFor(s)) {
    const hot = s.mouse.x >= b.x && s.mouse.x <= b.x + b.w && s.mouse.y >= b.y && s.mouse.y <= b.y + b.h;
    c.save();
    c.shadowColor = 'rgba(0,0,0,0.4)'; c.shadowBlur = 12; c.shadowOffsetY = 4;
    rr(c, b.x, b.y, b.w, b.h, 14);
    c.fillStyle = hot ? '#f7cf6b' : GOLD; c.fill();
    c.restore();
    text(c, b.label, b.x + b.w / 2, b.y + b.h / 2, 19, '#2a1f08', 'center', 800);
  }
}

function drawTitle(c, s) {
  panel(c, 300, 108, 600, 434);
  text(c, '🏮 LANTERN TIDE 🏮', 600, 168, 50, GOLD, 'center', 900);
  text(c, 'One dawn. One dock. Twelve casts.', 600, 214, 23, INK, 'center', 700);
  const lines = [
    '🎯  Aim with the mouse, hold to charge, release to cast',
    '❗  Click the instant a fish bites to set the hook',
    '🎣  Hold to reel — keep line tension in the green zone',
    '🪙  Every catch is weighed, priced and entered in the log',
    '🛒  Spend coins between casts on rod, line and bait',
    '🌅  Far water hides rarer fish. The day ends at dusk.',
  ];
  lines.forEach((l, i) => text(c, l, 352, 268 + i * 38, 19, '#e6eef8', 'left', 600));
  drawFish(c, 600, 512, 104, s.titleFish, 1, 1, s.time * 4);
}

function drawCaught(c, s) {
  const f = s.lastCatch;
  if (!f) return;
  panel(c, 390, 150, 500, 428);
  text(c, '🎉 CATCH #' + s.caught.length + ' LOGGED!', W / 2, 192, 30, GOLD, 'center', 900);
  drawFish(c, W / 2, 292, 230, f.species, 1, 1, s.time * 5);
  text(c, f.species.name, W / 2, 372, 34, INK, 'center', 900);
  text(c, '★'.repeat(f.species.rarity) + '☆'.repeat(5 - f.species.rarity) + '  ' + RARITY_LABEL[f.species.rarity],
    W / 2, 408, 20, GOLD, 'center', 800);
  text(c, '⚖ ' + f.kg.toFixed(2) + ' kg      🪙 +' + f.coins + ' coins', W / 2, 448, 24, '#e6eef8', 'center', 800);
  text(c, 'Day so far: ' + s.caught.length + ' fish · ' + s.totalKg.toFixed(1) + ' kg · ' + s.earned + ' coins earned',
    W / 2, 492, 18, '#bcd2e8', 'center', 600);
  text(c, 'Balance: ' + s.coins + ' coins · Casts left: ' + s.castsLeft, W / 2, 524, 18, '#bcd2e8', 'center', 600);
}

function shopRows(c, s, x, y, w, withButtons) {
  SHOP.forEach((item, i) => {
    const ry = y + i * 118;
    const lvl = s.levels[item.id];
    const maxed = lvl >= 3;
    const price = maxed ? null : item.prices[lvl];
    c.fillStyle = 'rgba(255,255,255,0.07)';
    rr(c, x, ry, w, 102, 14); c.fill();
    const icons = { rod: '🎣', line: '🧵', bait: '✨' };
    text(c, icons[item.id] + ' ' + item.name + '  Lv' + lvl + (maxed ? ' MAX' : ' → Lv' + (lvl + 1)),
      x + 20, ry + 28, 21, INK, 'left', 800);
    text(c, item.blurb, x + 20, ry + 58, 16, '#bcd2e8', 'left', 600);
    text(c, '●'.repeat(lvl) + '○'.repeat(3 - lvl), x + 20, ry + 84, 17, GOLD, 'left', 800);
    if (!withButtons) {
      text(c, maxed ? 'MAX' : price + ' 🪙', x + w - 18, ry + 52, 20,
        !maxed && s.coins >= price ? GOLD : '#8fa5bd', 'right', 800);
    } else if (maxed) {
      text(c, 'MAX', x + w - 92, ry + 52, 20, '#9fe8bb', 'center', 800);
    } else {
      text(c, price + ' 🪙', x + w - 92, ry + 24, 18, s.coins >= price ? GOLD : '#ff8a70', 'center', 800);
    }
  });
}

function drawShop(c, s) {
  panel(c, 300, 108, 680, 580);
  text(c, '🛒 Dockside Shop', W / 2, 150, 34, GOLD, 'center', 900);
  text(c, 'Balance: 🪙 ' + s.coins + ' coins   ·   Caught ' + s.caught.length + ' fish worth ' + s.earned + ' coins',
    W / 2, 190, 19, '#e6eef8', 'center', 700);
  shopRows(c, s, 348, 222, 584, true);
  text(c, s.shopNote || 'Better gear, bigger fish, richer day.', 348, 640, 17, '#9fe8bb', 'left', 700);
}

function drawEnd(c, s) {
  panel(c, 150, 96, 980, 576);
  text(c, '🌇 Day Summary — what the day was worth', W / 2, 140, 34, GOLD, 'center', 900);
  // rank badge
  c.fillStyle = GOLD;
  c.beginPath(); c.arc(282, 248, 62, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#fff3cf'; c.lineWidth = 4;
  c.beginPath(); c.arc(282, 248, 52, 0, Math.PI * 2); c.stroke();
  text(c, s.rank.grade, 282, 250, 64, '#2a1f08', 'center', 900);
  text(c, s.rank.title, 282, 332, 15, INK, 'center', 800);
  const stats = [
    ['🐟 Fish caught', String(s.caught.length)],
    ['⚖ Total weight', s.totalKg.toFixed(1) + ' kg'],
    ['🪙 Coins earned', String(s.earned)],
    ['👛 Final balance', s.coins + ' coins'],
    ['🏆 Best catch', s.best ? s.best.species.name : '—'],
  ];
  stats.forEach(([k, v], i) => {
    text(c, k, 188, 384 + i * 42, 18, '#bcd2e8', 'left', 700);
    text(c, v, 486, 384 + i * 42, 18, INK, 'right', 800);
  });
  // log table
  text(c, '📋 Catch log', 520, 196, 22, GOLD, 'left', 800);
  const bySpecies = new Map();
  for (const f of s.caught) {
    const row = bySpecies.get(f.species.id) || { sp: f.species, n: 0, kg: 0, coins: 0 };
    row.n++; row.kg += f.kg; row.coins += f.coins;
    bySpecies.set(f.species.id, row);
  }
  const rows = [...bySpecies.values()].sort((a, b) => b.coins - a.coins);
  if (!rows.length) text(c, 'No fish today. The lake keeps its secrets.', 520, 240, 18, '#bcd2e8', 'left', 600);
  rows.slice(0, 8).forEach((r, i) => {
    const y = 238 + i * 44;
    drawFish(c, 556, y, 58, r.sp, 1, 1, i);
    text(c, r.sp.name + ' ×' + r.n, 600, y, 18, INK, 'left', 700);
    text(c, r.kg.toFixed(1) + ' kg · ' + r.coins + '🪙', 1090, y, 17, '#bcd2e8', 'right', 700);
  });
  text(c, '🛒 Dockside shop — next upgrades:', 188, 606, 16, GOLD, 'left', 800);
  SHOP.forEach((item, i) => {
    const lvl = s.levels[item.id];
    const label = item.name + ' Lv' + lvl + (lvl >= 3 ? ' MAX' : ' → ' + item.prices[lvl] + '🪙');
    const cx = 188 + i * 308;
    c.fillStyle = 'rgba(255,255,255,0.08)'; rr(c, cx, 622, 288, 36, 10); c.fill();
    text(c, label, cx + 144, 640, 16, '#e6eef8', 'center', 700);
  });
}

export function draw(c, s) {
  c.clearRect(0, 0, W, H);
  drawSky(c, s);
  drawWater(c, s);
  // swimming fish under the surface
  for (const f of s.swimmers) {
    drawFish(c, f.x, f.y + Math.sin(s.time * 2 + f.phase) * 6, f.size, f.species, f.dir, 0.82, s.time * 6 + f.phase);
  }
  // aim marker
  if (s.mode === 'aim' || s.mode === 'charging') {
    const ax = s.aimX;
    c.strokeStyle = 'rgba(255,209,102,0.95)'; c.lineWidth = 3;
    c.beginPath(); c.ellipse(ax, WATER_Y + 6, 34, 10, 0, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(ax, WATER_Y - 26); c.lineTo(ax, WATER_Y - 8); c.stroke();
    text(c, ax > 980 ? 'deep water: rarer fish' : ax > 720 ? 'open water' : 'shallows: easy fish',
      ax, WATER_Y - 44, 15, '#ffe9b0', 'center', 800);
  }
  const tip = drawDockAndAngler(c, s);
  drawLineAndBobber(c, s, tip);
  // hooked fish thrashing at the surface
  if ((s.mode === 'reeling' || s.mode === 'bite' || s.mode === 'title') && s.fishOn) {
    const f = s.fishOn;
    drawFish(c, f.x, f.y, f.size, f.species, -1, 1, s.time * 14);
    c.fillStyle = 'rgba(230,248,255,0.85)';
    for (let i = 0; i < 10; i++) {
      const px = f.x + Math.sin(s.time * 9 + i * 2.4) * f.size * 0.55;
      const py = WATER_Y - Math.abs(Math.sin(s.time * 7 + i)) * 34;
      c.beginPath(); c.arc(px, py, 3.4, 0, Math.PI * 2); c.fill();
    }
  }
  // splashes
  for (const p of s.splashes) {
    c.fillStyle = 'rgba(230,248,255,' + Math.max(0, p.life) + ')';
    c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill();
  }
  drawHud(c, s);
  if (s.mode !== 'title' && s.mode !== 'end' && s.mode !== 'shop') drawLogStrip(c, s);
  if (s.mode === 'title') { drawLogStrip(c, s); drawTitle(c, s); }
  if (s.mode === 'caught') drawCaught(c, s);
  if (s.mode === 'shop') drawShop(c, s);
  if (s.mode === 'end') drawEnd(c, s);
  drawMeters(c, s);
  drawButtons(c, s);
  drawHint(c, s);
  if (s.paused) {
    c.fillStyle = 'rgba(8,16,30,0.62)'; c.fillRect(0, 0, W, H);
    panel(c, 440, 300, 400, 180);
    text(c, '⏸ Paused', W / 2, 360, 40, GOLD, 'center', 900);
    text(c, 'Press P to keep fishing', W / 2, 416, 20, INK, 'center', 700);
  }
}
