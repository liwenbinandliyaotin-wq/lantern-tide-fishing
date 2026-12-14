// Lantern Tide: game state, input and the cast → bite → reel → log → shop loop.
import { SPECIES, SHOP, rankForDay } from './species.js';
import { makeRng, range, pickWeighted } from './random.js';
import { draw, buttonsFor, W, H, WATER_Y, DOCK_X } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7) || 7;
const shot = params.get('shot');
const rng = makeRng(seed);

const canvas = document.getElementById('lake');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const CASTS_PER_DAY = 12;

function freshState() {
  return {
    mode: 'title', time: 0, paused: false, muted: isMuted(),
    coins: 25, earned: 0, caught: [], totalKg: 0, best: null,
    castsLeft: CASTS_PER_DAY, clockMin: 360, dayFrac: 0,
    levels: { rod: 0, line: 0, bait: 0 },
    aimX: 820, power: 0, holding: false,
    bobber: { x: 820, y: WATER_Y }, castFrom: null, castTo: null, castT: 0,
    waitLeft: 0, biteLeft: 0, biteWindow: 1,
    fishOn: null, tension: 0, progress: 0, surgeLeft: 0, surgeIn: 2,
    lastCatch: null, message: '', shopNote: '',
    mouse: { x: -99, y: -99 }, splashes: [], swimmers: [],
    titleFish: SPECIES[6],
    rank: rankForDay(0, 0),
    lineTarget() {
      if (this.mode === 'castFly' || this.mode === 'waiting' || this.mode === 'bite') return this.bobber;
      if (this.mode === 'reeling' && this.fishOn) return { x: this.fishOn.x - 30, y: this.fishOn.y - 8 };
      if (this.mode === 'title' && this.fishOn) return { x: this.fishOn.x - 30, y: this.fishOn.y - 8 };
      return null;
    },
  };
}

let s = freshState();

function spawnSwimmers() {
  s.swimmers = [];
  for (let i = 0; i < 9; i++) {
    const sp = pickWeighted(rng, SPECIES, (f) => f.weight);
    s.swimmers.push({
      species: sp,
      x: range(rng, 420, 1220), y: range(rng, WATER_Y + 70, H - 130),
      size: range(rng, 52, 96) + sp.rarity * 8,
      dir: rng() < 0.5 ? 1 : -1, speed: range(rng, 14, 34), phase: rng() * 9,
    });
  }
}
spawnSwimmers();

function announce(msg) { statusEl.textContent = msg; }

function splash(x, n = 14, spread = 46) {
  for (let i = 0; i < n; i++) {
    s.splashes.push({
      x: x + range(rng, -spread, spread), y: WATER_Y - range(rng, 2, 30),
      r: range(rng, 2, 5), life: range(rng, 0.5, 1), vy: range(rng, -40, -8),
    });
  }
}

function startDay() {
  const keepMuted = s.muted;
  s = freshState();
  s.muted = keepMuted;
  s.mode = 'aim';
  spawnSwimmers();
  announce('A new dawn. Aim with the mouse, hold to charge, release to cast.');
}

function beginCharge() {
  if (s.mode !== 'aim') return;
  s.mode = 'charging';
  s.power = 0.08;
  s.holding = true;
}

function releaseCast() {
  if (s.mode !== 'charging') return;
  s.holding = false;
  s.castsLeft--;
  s.clockMin += 60; // each cast takes about an hour of daylight
  s.dayFrac = Math.min(1, (s.clockMin - 360) / 720);
  const reach = 430 + s.power * 800;
  const targetX = Math.max(400, Math.min(1240, (s.aimX * 0.45 + reach * 0.55)));
  s.castFrom = { x: 392, y: 196 };
  s.castTo = { x: targetX, y: WATER_Y };
  s.castT = 0;
  s.mode = 'castFly';
  s.message = '';
  sfx.cast();
}

function landBobber() {
  s.bobber = { x: s.castTo.x, y: WATER_Y };
  s.mode = 'waiting';
  const bait = s.levels.bait;
  s.waitLeft = Math.max(0.9, range(rng, 1.6, 4.2) - bait * 0.55);
  splash(s.bobber.x, 16);
  sfx.splash();
  announce('Bobber down. Wait for a bite.');
}

function rollFish() {
  // Farther casts and better bait tilt the lake toward rarer residents.
  const depth = Math.max(0, (s.bobber.x - 560) / 680); // 0 shallows → 1 deep
  const baitBoost = 1 + s.levels.bait * 0.55;
  const sp = pickWeighted(rng, SPECIES, (f) =>
    f.weight * Math.pow(1 + depth * 1.9, f.rarity - 1) * (f.rarity > 2 ? baitBoost : 1));
  const kg = range(rng, sp.kg[0], sp.kg[1]);
  return {
    species: sp, kg,
    coins: Math.max(2, Math.round(kg * sp.coinsPerKg)),
    x: s.bobber.x, y: WATER_Y + 26,
    size: 74 + Math.min(120, kg * 17) + sp.rarity * 7,
  };
}

function startBite() {
  s.fishOn = rollFish();
  s.biteWindow = 0.95 + s.levels.rod * 0.28;
  s.biteLeft = s.biteWindow;
  s.mode = 'bite';
  splash(s.bobber.x, 20, 30);
  sfx.bite();
  announce('A fish bites! Click now to set the hook.');
}

function hookFish() {
  s.mode = 'reeling';
  s.tension = 38;
  s.progress = 4;
  s.surgeIn = range(rng, 1.4, 2.6);
  s.surgeLeft = 0;
  s.fishOn.y = WATER_Y + 14;
  sfx.splash();
  announce('Hooked a ' + s.fishOn.species.name + '. Hold to reel, watch the tension.');
}

function loseFish(reason) {
  s.fishOn = null;
  s.holding = false;
  s.message = reason;
  sfx.snap();
  announce(reason);
  if (s.castsLeft <= 0) return endDay();
  s.mode = 'aim';
}

function landFish() {
  const f = s.fishOn;
  s.fishOn = null;
  s.holding = false;
  s.caught.push(f);
  s.lastCatch = f;
  s.coins += f.coins;
  s.earned += f.coins;
  s.totalKg += f.kg;
  if (!s.best || f.coins > s.best.coins) s.best = f;
  s.mode = 'caught';
  splash(DOCK_X + 30, 22, 60);
  sfx.catch(); sfx.coin();
  announce('Caught a ' + f.species.name + ', ' + f.kg.toFixed(2) + ' kilos, worth ' + f.coins + ' coins.');
}

function endDay() {
  s.mode = 'end';
  s.rank = rankForDay(s.earned, s.caught.length);
  s.message = '';
  announce('Day over. ' + s.caught.length + ' fish, ' + s.earned + ' coins earned, rank ' + s.rank.grade + '.');
}

function buy(index) {
  const item = SHOP[index];
  const lvl = s.levels[item.id];
  if (lvl >= 3) { s.shopNote = item.name + ' is already at its best.'; sfx.denied(); return; }
  const price = item.prices[lvl];
  if (s.coins < price) {
    s.shopNote = 'Not enough coins for ' + item.name + ' — catch and sell more fish first.';
    sfx.denied();
    return;
  }
  s.coins -= price;
  s.levels[item.id]++;
  s.shopNote = 'Bought ' + item.name + ' Lv' + s.levels[item.id] + ' for ' + price + ' coins. 🎉';
  sfx.coin();
  announce(s.shopNote);
}

function pressButton(id) {
  sfx.click();
  if (id === 'start') startDay();
  else if (id === 'again') { if (s.castsLeft > 0) { s.mode = 'aim'; s.message = ''; } else endDay(); }
  else if (id === 'shop') { s.mode = 'shop'; s.shopNote = ''; }
  else if (id === 'closeShop') { s.mode = s.castsLeft > 0 ? 'aim' : 'end'; if (s.mode === 'end') endDay(); }
  else if (id === 'restart') startDay();
  else if (id.startsWith('buy')) buy(Number(id.slice(3)));
}

function primaryPress() {
  if (s.paused) return;
  for (const b of buttonsFor(s)) {
    if (s.mouse.x >= b.x && s.mouse.x <= b.x + b.w && s.mouse.y >= b.y && s.mouse.y <= b.y + b.h) {
      pressButton(b.id);
      return;
    }
  }
  if (s.mode === 'aim') beginCharge();
  else if (s.mode === 'bite') hookFish();
  else if (s.mode === 'reeling') s.holding = true;
}

function primaryRelease() {
  if (s.mode === 'charging') releaseCast();
  if (s.mode === 'reeling') s.holding = false;
}

function update(dt) {
  if (s.paused) return;
  s.time += dt;
  for (const f of s.swimmers) {
    f.x += f.dir * f.speed * dt;
    if (f.x > 1260) { f.x = 1260; f.dir = -1; }
    if (f.x < 380) { f.x = 380; f.dir = 1; }
  }
  s.splashes = s.splashes.filter((p) => (p.life -= dt * 1.4) > 0);
  for (const p of s.splashes) p.y += p.vy * dt;

  if (s.mode === 'charging') {
    s.power = Math.min(1, s.power + dt * 0.85);
  } else if (s.mode === 'castFly') {
    s.castT += dt * 1.7;
    const t = Math.min(1, s.castT);
    s.bobber.x = s.castFrom.x + (s.castTo.x - s.castFrom.x) * t;
    s.bobber.y = s.castFrom.y + (s.castTo.y - s.castFrom.y) * t - Math.sin(t * Math.PI) * 150;
    if (t >= 1) landBobber();
  } else if (s.mode === 'waiting') {
    s.bobber.y = WATER_Y + Math.sin(s.time * 2.6) * 3.5;
    // nearest swimmer drifts toward the bobber for anticipation
    let near = null;
    for (const f of s.swimmers) if (!near || Math.abs(f.x - s.bobber.x) < Math.abs(near.x - s.bobber.x)) near = f;
    if (near) { near.x += Math.sign(s.bobber.x - near.x) * 26 * dt; near.dir = s.bobber.x >= near.x ? 1 : -1; }
    s.waitLeft -= dt;
    if (s.waitLeft <= 0) startBite();
  } else if (s.mode === 'bite') {
    s.bobber.y = WATER_Y + 7 + Math.sin(s.time * 18) * 3;
    s.biteLeft -= dt;
    if (s.biteLeft <= 0) loseFish('Too slow — the fish stole the bait and slipped away. 🐟💨');
  } else if (s.mode === 'reeling' && s.fishOn) {
    const f = s.fishOn;
    s.surgeIn -= dt;
    if (s.surgeIn <= 0) { s.surgeLeft = range(rng, 0.5, 0.9); s.surgeIn = range(rng, 1.8, 3.2); s.message = '🌊 It surges — ease off the reel!'; }
    const surging = s.surgeLeft > 0;
    if (surging) s.surgeLeft -= dt;
    const lineEase = 1 - s.levels.line * 0.16;
    const rodEase = 1 - s.levels.rod * 0.1;
    if (s.holding) {
      s.tension += (25 * f.species.fight * lineEase + (surging ? 15 * f.species.fight : 0)) * dt;
      const sweet = s.tension >= 35 && s.tension <= 78;
      s.progress += (sweet ? 22 : 14) * rodEase * dt / Math.sqrt(f.species.fight);
      if (Math.random() < dt * 7) sfx.reel();
    } else {
      s.tension -= 54 * dt;
      if (!surging && s.message.startsWith('🌊')) s.message = '';
      s.progress -= (surging ? 5.5 : 1.6) * f.species.fight * dt;
    }
    s.tension = Math.max(0, s.tension);
    s.progress = Math.max(0, Math.min(100, s.progress));
    const startX = Math.max(760, s.bobber.x);
    f.x = startX - (startX - (DOCK_X + 86)) * (s.progress / 100) + Math.sin(s.time * 6) * 12;
    f.y = WATER_Y + 12 + Math.sin(s.time * 9) * 7;
    if (s.tension >= 100) loseFish('💥 The line snapped! Ease off when tension hits the red.');
    else if (s.progress >= 100) landFish();
  }
}

// Deterministic screenshot states: a real mid-game moment, frozen for the camera.
function setupShot(name) {
  const demoCatch = (idx, kg) => {
    const sp = SPECIES[idx];
    return { species: sp, kg, coins: Math.round(kg * sp.coinsPerKg), x: 0, y: 0, size: 90 };
  };
  if (name === 'start') {
    s.mode = 'title';
    s.caught = [demoCatch(2, 1.84), demoCatch(3, 2.61), demoCatch(1, 0.72)];
    s.earned = s.caught.reduce((a, f) => a + f.coins, 0);
    s.coins = 25 + s.earned;
    s.totalKg = s.caught.reduce((a, f) => a + f.kg, 0);
    s.castsLeft = 9; s.clockMin = 540; s.dayFrac = 0.25;
    s.fishOn = { species: SPECIES[6], kg: 2.2, coins: 330, x: 1096, y: WATER_Y - 4, size: 126 };
    splash(1096, 16, 60);
    s.time = 3.2;
  } else if (name === 'play') {
    s.mode = 'reeling';
    s.caught = [demoCatch(2, 1.84), demoCatch(3, 2.61), demoCatch(4, 3.05), demoCatch(1, 0.72)];
    s.earned = s.caught.reduce((a, f) => a + f.coins, 0);
    s.coins = 25 + s.earned - 35;
    s.totalKg = s.caught.reduce((a, f) => a + f.kg, 0);
    s.castsLeft = 7; s.clockMin = 660; s.dayFrac = 0.42;
    s.levels = { rod: 1, line: 1, bait: 0 };
    s.bobber = { x: 1040, y: WATER_Y };
    s.fishOn = { species: SPECIES[5], kg: 4.8, coins: 346, x: 838, y: WATER_Y + 10, size: 150 };
    s.tension = 62; s.progress = 57; s.holding = true;
    s.time = 5.6;
    splash(838, 18, 70);
  } else if (name === 'end') {
    s.mode = 'end';
    s.caught = [demoCatch(6, 2.31), demoCatch(4, 3.05), demoCatch(3, 2.61), demoCatch(2, 1.84),
      demoCatch(2, 1.12), demoCatch(1, 0.72), demoCatch(0, 0.24), demoCatch(3, 1.48)];
    s.earned = s.caught.reduce((a, f) => a + f.coins, 0);
    s.coins = 25 + s.earned - 105;
    s.totalKg = s.caught.reduce((a, f) => a + f.kg, 0);
    s.best = s.caught[0];
    s.castsLeft = 0; s.clockMin = 1080; s.dayFrac = 1;
    s.levels = { rod: 2, line: 1, bait: 1 };
    s.rank = rankForDay(s.earned, s.caught.length);
    s.time = 8.4;
  }
}
if (shot) setupShot(shot);

function fitCanvas() {
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.width = Math.round(W * scale * devicePixelRatio);
  canvas.height = Math.round(H * scale * devicePixelRatio);
  canvas.style.width = Math.round(W * scale) + 'px';
  canvas.style.height = Math.round(H * scale) + 'px';
  canvas.style.left = Math.round((innerWidth - W * scale) / 2) + 'px';
  canvas.style.top = Math.round((innerHeight - H * scale) / 2) + 'px';
  canvas.style.position = 'fixed';
}
addEventListener('resize', fitCanvas);
fitCanvas();

function toGame(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
}
canvas.addEventListener('pointermove', (e) => {
  s.mouse = toGame(e);
  if (s.mode === 'aim' || s.mode === 'charging') {
    s.aimX = Math.max(420, Math.min(1230, s.mouse.x));
  }
});
canvas.addEventListener('pointerdown', (e) => { s.mouse = toGame(e); primaryPress(); });
addEventListener('pointerup', primaryRelease);

addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  if (k === 'p' || k === 'escape' && s.mode !== 'shop') {
    if (k === 'p') { s.paused = !s.paused; announce(s.paused ? 'Paused.' : 'Back to fishing.'); }
  }
  if (k === 'm') { s.muted = !s.muted; setMuted(s.muted); announce(s.muted ? 'Sound off.' : 'Sound on.'); }
  if (s.paused) return;
  if (k === ' ' || k === 'enter') {
    e.preventDefault();
    if (s.mode === 'title') startDay();
    else if (s.mode === 'caught') pressButton('again');
    else if (s.mode === 'end') startDay();
    else if (s.mode === 'bite') hookFish();
    else if (s.mode === 'aim') beginCharge();
    else if (s.mode === 'reeling') s.holding = true;
  }
  if (k === 'b' && (s.mode === 'aim' || s.mode === 'caught')) pressButton('shop');
  if (k === 'escape' && s.mode === 'shop') pressButton('closeShop');
  if (s.mode === 'shop' && ['1', '2', '3'].includes(k)) buy(Number(k) - 1);
  if (k === 'r' && s.mode === 'end') startDay();
  if (k === 'arrowleft') s.aimX = Math.max(420, s.aimX - 36);
  if (k === 'arrowright') s.aimX = Math.min(1230, s.aimX + 36);
});
addEventListener('keyup', (e) => {
  if (e.key === ' ') primaryRelease();
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) update(dt);
  else s.time += 0; // screenshot states stay exactly as posed
  const scale = canvas.width / W;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  draw(ctx, s);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
