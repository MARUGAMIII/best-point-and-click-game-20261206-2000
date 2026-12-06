// scenes.js — the three painted backdrops: the harbour pier at dusk, the boathouse,
// and the lamp room. Each is layered canvas painting: sky, sea, architecture, props,
// then the non-player characters who live there. Mira is drawn over the top by main.js.

import { W, SCENE_H, vGrad, glow, ellipse, poly, roundRect, roundRectPath, starField, moon, planks, stoneWall, sea, lantern, vignette, grain, seeded, clamp } from "./paint.js";
import { drawPell, drawSorrel, drawBiscuit } from "./characters.js";
import { drawItemIcon } from "./items.js";

function cloud(ctx, x, y, s, colour) {
  ctx.fillStyle = colour;
  for (const [dx, dy, r] of [[0, 0, 34], [38, 6, 26], [-40, 8, 24], [12, -14, 24], [-16, -10, 20]]) {
    ctx.beginPath();
    ctx.ellipse(x + dx * s, y + dy * s, r * s * 1.5, r * s * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function gull(ctx, x, y, s, t, phase) {
  const flap = Math.sin(t * 6 + phase) * 7;
  ctx.strokeStyle = "rgba(240,244,255,0.9)";
  ctx.lineWidth = 3 * s;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - 18 * s, y + flap * s);
  ctx.quadraticCurveTo(x - 6 * s, y - 6 * s, x, y);
  ctx.quadraticCurveTo(x + 6 * s, y - 6 * s, x + 18 * s, y + flap * s);
  ctx.stroke();
}

/** The mail boat: hull, mast, furled sail, crates of post. Docked, she fills the centre. */
function mailBoat(ctx, x, y, s, t, docked) {
  const bob = Math.sin(t * 1.3 + x) * (docked ? 2.5 : 5);
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(s, s);
  ctx.rotate(Math.sin(t * 0.9) * 0.012);
  // mast and rigging
  ctx.strokeStyle = "#4a3220";
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(6, -6); ctx.lineTo(6, -196); ctx.stroke();
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = "rgba(30,26,40,0.75)";
  ctx.beginPath();
  ctx.moveTo(6, -196); ctx.lineTo(-128, -34);
  ctx.moveTo(6, -196); ctx.lineTo(142, -40);
  ctx.moveTo(6, -150); ctx.lineTo(120, -36);
  ctx.stroke();
  // furled cream sail along the boom
  ctx.fillStyle = "#e9dcc0";
  ctx.beginPath();
  ctx.moveTo(10, -52);
  ctx.quadraticCurveTo(70, -34, 128, -44);
  ctx.quadraticCurveTo(70, -22, 12, -34);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#b89a5e";
  ctx.lineWidth = 3;
  for (const tx of [34, 66, 98]) { ctx.beginPath(); ctx.moveTo(tx, -46); ctx.lineTo(tx + 4, -30); ctx.stroke(); }
  // a small red pennant, snapping in the harbour wind
  const snap = Math.sin(t * 7) * 5;
  poly(ctx, [[6, -196], [52, -188 + snap], [6, -178]], "#c63d3d");
  // hull: deep teal with a cream stripe and a name board
  const hull = ctx.createLinearGradient(0, -52, 0, 44);
  hull.addColorStop(0, "#175e63");
  hull.addColorStop(1, "#0b343e");
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(-142, -46);
  ctx.quadraticCurveTo(-120, 26, -62, 42);
  ctx.lineTo(88, 42);
  ctx.quadraticCurveTo(138, 20, 152, -52);
  ctx.quadraticCurveTo(60, -34, -60, -36);
  ctx.quadraticCurveTo(-118, -38, -142, -46);
  ctx.fill();
  ctx.fillStyle = "#f0e2c0";
  ctx.beginPath();
  ctx.moveTo(-138, -38);
  ctx.quadraticCurveTo(0, -24, 148, -44);
  ctx.lineTo(144, -30);
  ctx.quadraticCurveTo(0, -12, -132, -26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#7a4a24";
  roundRect(ctx, -58, -6, 116, 26, 5, "#7a4a24");
  ctx.fillStyle = "#ffe9bd";
  ctx.font = "bold 17px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("MOONPOST", 0, 13);
  // crates and sacks of mail on deck
  roundRect(ctx, -112, -78, 52, 40, 4, "#96602f");
  ctx.strokeStyle = "#6e4525";
  ctx.lineWidth = 3;
  ctx.strokeRect(-112, -78, 52, 40);
  ctx.beginPath(); ctx.moveTo(-112, -78); ctx.lineTo(-60, -38); ctx.moveTo(-60, -78); ctx.lineTo(-112, -38); ctx.stroke();
  ellipse(ctx, 86, -52, 30, 22, "#c9b18a");
  ellipse(ctx, 112, -44, 24, 17, "#b89a6e");
  lantern(ctx, -128, -92, 0.85, t, true);
  ctx.restore();
  // her reflection, broken by the swell
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.translate(x, y + 96 * s);
  ctx.scale(s, -s * 0.55);
  ctx.fillStyle = "#175e63";
  ctx.beginPath();
  ctx.ellipse(0, 0, 140, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function lighthouse(ctx, x, baseY, t, lit) {
  // tapered tower, cream and harbour-red bands, stone foot
  const topY = 96;
  const wBase = 168;
  const wTop = 104;
  stoneWall(ctx, x - wBase / 2 - 16, baseY - 58, wBase + 32, 62, 31);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - wBase / 2, baseY - 40);
  ctx.lineTo(x - wTop / 2, topY + 66);
  ctx.lineTo(x + wTop / 2, topY + 66);
  ctx.lineTo(x + wBase / 2, baseY - 40);
  ctx.closePath();
  ctx.clip();
  const bands = ["#f2e4c4", "#c63d3d", "#f2e4c4", "#c63d3d", "#f2e4c4"];
  const bandH = (baseY - 40 - (topY + 66)) / bands.length;
  bands.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(x - wBase / 2, topY + 66 + i * bandH, wBase, bandH + 1);
  });
  const shade = ctx.createLinearGradient(x - wBase / 2, 0, x + wBase / 2, 0);
  shade.addColorStop(0, "rgba(20,16,48,0.42)");
  shade.addColorStop(0.42, "rgba(20,16,48,0)");
  shade.addColorStop(0.78, "rgba(255,214,150,0.20)");
  shade.addColorStop(1, "rgba(20,16,48,0.30)");
  ctx.fillStyle = shade;
  ctx.fillRect(x - wBase / 2, topY + 66, wBase, baseY);
  ctx.restore();
  // two small windows up the tower
  for (const wy of [238, 348]) {
    const ww = 30;
    roundRect(ctx, x - ww / 2, wy, ww, 44, 13, "#2c3550");
    roundRect(ctx, x - ww / 2 + 4, wy + 4, ww - 8, 36, 10, lit ? "#ffd98a" : "#7d94b8");
    if (lit) glow(ctx, x, wy + 22, 52, "rgba(255,205,110,0.8)", 0.4);
    ctx.strokeStyle = "#2c3550";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, wy + 4); ctx.lineTo(x, wy + 40); ctx.stroke();
  }
  // gallery, rail and lamp room
  ctx.fillStyle = "#2c2a3a";
  ctx.fillRect(x - 82, topY + 52, 164, 16);
  ctx.strokeStyle = "#1c1a26";
  ctx.lineWidth = 3.4;
  for (let i = 0; i <= 10; i++) {
    const rx = x - 78 + i * 15.6;
    ctx.beginPath(); ctx.moveTo(rx, topY + 52); ctx.lineTo(rx, topY + 26); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(x - 82, topY + 26); ctx.lineTo(x + 82, topY + 26); ctx.stroke();
  const lampGlow = lit ? 0.95 : 0.25;
  const glass = ctx.createRadialGradient(x, topY + 6, 4, x, topY + 6, 52);
  glass.addColorStop(0, lit ? "#fff6d8" : "#aebfd8");
  glass.addColorStop(1, lit ? "#f2a541" : "#5e7f9c");
  ctx.fillStyle = glass;
  roundRect(ctx, x - 46, topY - 38, 92, 92, 10, glass);
  ctx.strokeStyle = "#23202f";
  ctx.lineWidth = 6;
  roundRectPath(ctx, x - 46, topY - 38, 92, 92, 10);
  ctx.stroke();
  ctx.lineWidth = 4;
  for (const off of [-23, 0, 23]) { ctx.beginPath(); ctx.moveTo(x + off, topY - 38); ctx.lineTo(x + off, topY + 54); ctx.stroke(); }
  glow(ctx, x, topY + 6, lit ? 230 : 90, "rgba(255,205,110,0.95)", lampGlow * 0.55);
  if (lit) {
    // the great beam, sweeping the harbour
    const ang = Math.sin(t * 0.32) * 0.5 - 0.12;
    ctx.save();
    ctx.translate(x, topY + 6);
    ctx.rotate(ang);
    const beam = ctx.createLinearGradient(0, 0, -880, 0);
    beam.addColorStop(0, "rgba(255,240,190,0.55)");
    beam.addColorStop(1, "rgba(255,240,190,0)");
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(-880, -118);
    ctx.lineTo(-880, 96);
    ctx.lineTo(0, 16);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  poly(ctx, [[x - 62, topY - 38], [x + 62, topY - 38], [x, topY - 92]], "#8e2f3c");
  ellipse(ctx, x, topY - 94, 7, 7, "#e8b64c");
  // the door, arched, with a brass moon knocker
  roundRect(ctx, x - 42, baseY - 150, 84, 150, 40, "#4a2e1a");
  roundRect(ctx, x - 34, baseY - 142, 68, 142, 34, "#6e4525");
  ctx.strokeStyle = "rgba(40,22,8,0.7)";
  ctx.lineWidth = 3;
  for (const off of [-17, 0, 17]) { ctx.beginPath(); ctx.moveTo(x + off, baseY - 138); ctx.lineTo(x + off, baseY - 4); ctx.stroke(); }
  ellipse(ctx, x + 20, baseY - 78, 9, 9, "#e8b64c");
  ellipse(ctx, x + 17, baseY - 80, 6, 6, "#6e4525");
  lantern(ctx, x - 66, baseY - 128, 0.95, t, true);
}

function boathouseFront(ctx, t) {
  // weathered teal boathouse on the left of the pier, warm windows, a POST sign
  planks(ctx, 56, 292, 286, 216, "#2a6b6e", "rgba(10,34,38,0.85)", 36, 41);
  const shade = ctx.createLinearGradient(56, 0, 342, 0);
  shade.addColorStop(0, "rgba(16,12,40,0.34)");
  shade.addColorStop(0.6, "rgba(16,12,40,0)");
  shade.addColorStop(1, "rgba(255,190,110,0.16)");
  ctx.fillStyle = shade;
  ctx.fillRect(56, 292, 286, 216);
  // roof
  poly(ctx, [[34, 300], [199, 196], [364, 300], [330, 300], [199, 226], [68, 300]], "#5e3040");
  poly(ctx, [[34, 300], [199, 196], [364, 300], [348, 300], [199, 212], [50, 300]], "#7a4050");
  ctx.strokeStyle = "rgba(30,12,20,0.55)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(70 + i * 8, 292 - i * 13);
    ctx.lineTo(328 - i * 8, 292 - i * 13);
    ctx.stroke();
  }
  // chimney with a curl of woodsmoke
  ctx.fillStyle = "#6a5a6e";
  ctx.fillRect(282, 196, 34, 62);
  ctx.fillStyle = "#54465c";
  ctx.fillRect(276, 188, 46, 12);
  for (let i = 0; i < 5; i++) {
    const ph = (t * 0.24 + i * 0.2) % 1;
    ctx.globalAlpha = 0.34 * (1 - ph);
    ellipse(ctx, 299 + Math.sin(t + i * 2) * 9 + ph * 26, 178 - ph * 74, 12 + ph * 20, 9 + ph * 14, "#cfd8ec");
  }
  ctx.globalAlpha = 1;
  // round window, lit from within
  ellipse(ctx, 199, 272, 31, 31, "#2c2a3a");
  ellipse(ctx, 199, 272, 25, 25, "#ffd98a");
  glow(ctx, 199, 272, 76, "rgba(255,205,110,0.85)", 0.42);
  ctx.strokeStyle = "#2c2a3a";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(174, 272); ctx.lineTo(224, 272); ctx.moveTo(199, 247); ctx.lineTo(199, 297); ctx.stroke();
  // door with a porthole and a hanging sign
  roundRect(ctx, 138, 356, 96, 152, 10, "#3d2412");
  roundRect(ctx, 146, 364, 80, 144, 8, "#7a4a24");
  ctx.strokeStyle = "rgba(40,22,8,0.65)";
  ctx.lineWidth = 3;
  for (const off of [166, 186, 206]) { ctx.beginPath(); ctx.moveTo(off, 366); ctx.lineTo(off, 506); ctx.stroke(); }
  ellipse(ctx, 186, 398, 19, 19, "#2c2a3a");
  ellipse(ctx, 186, 398, 14, 14, "#ffe2a8");
  ellipse(ctx, 214, 440, 6, 6, "#e8b64c");
  ctx.strokeStyle = "#2c2a3a";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(252, 330); ctx.lineTo(308, 330); ctx.stroke();
  const sway = Math.sin(t * 1.8) * 0.05;
  ctx.save();
  ctx.translate(280, 330);
  ctx.rotate(sway);
  ctx.strokeStyle = "#2c2a3a";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-22, 14); ctx.moveTo(22, 0); ctx.lineTo(22, 14); ctx.stroke();
  roundRect(ctx, -46, 14, 92, 42, 7, "#f0e2c0");
  ctx.strokeStyle = "#7a4a24";
  ctx.lineWidth = 3.4;
  roundRectPath(ctx, -46, 14, 92, 42, 7);
  ctx.stroke();
  ctx.fillStyle = "#8e2f3c";
  ctx.font = "bold 25px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("POST", 0, 44);
  ctx.restore();
  // window boxes and a stack of parcels by the door
  roundRect(ctx, 258, 392, 62, 66, 6, "#2c3550");
  roundRect(ctx, 264, 398, 50, 54, 4, "#ffd98a");
  glow(ctx, 289, 425, 70, "rgba(255,205,110,0.8)", 0.36);
  ctx.strokeStyle = "#2c3550";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(289, 398); ctx.lineTo(289, 452); ctx.moveTo(264, 425); ctx.lineTo(314, 425); ctx.stroke();
  roundRect(ctx, 76, 452, 54, 42, 4, "#a87a48");
  roundRect(ctx, 86, 420, 42, 34, 4, "#c09a62");
  ctx.strokeStyle = "#7a5a30";
  ctx.lineWidth = 2.6;
  ctx.strokeRect(76, 452, 54, 42);
  ctx.beginPath(); ctx.moveTo(103, 452); ctx.lineTo(103, 494); ctx.moveTo(107, 420); ctx.lineTo(107, 454); ctx.stroke();
}

function tideBell(ctx, x, y, t, rung) {
  // a harbour bell on a crooked post: ring it and Pell surfaces, every time
  ctx.fillStyle = "#4a3220";
  ctx.fillRect(x - 9, y - 196, 18, 210);
  ctx.fillRect(x - 58, y - 214, 116, 16);
  ctx.strokeStyle = "#4a3220";
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(x - 6, y - 150); ctx.lineTo(x - 50, y - 200); ctx.stroke();
  const swing = rung > 0 ? Math.sin(t * 9) * 0.34 * Math.max(0, rung) : Math.sin(t * 1.4) * 0.045;
  ctx.save();
  ctx.translate(x + 34, y - 198);
  ctx.rotate(swing);
  const bell = ctx.createLinearGradient(-30, 0, 30, 0);
  bell.addColorStop(0, "#a87a2e");
  bell.addColorStop(0.45, "#f2c14e");
  bell.addColorStop(1, "#8a5c18");
  ctx.fillStyle = bell;
  ctx.beginPath();
  ctx.moveTo(-13, 0);
  ctx.quadraticCurveTo(-30, 26, -34, 58);
  ctx.lineTo(34, 58);
  ctx.quadraticCurveTo(30, 26, 13, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#8a5c18";
  ctx.fillRect(-37, 58, 74, 10);
  ellipse(ctx, 0, 76, 8, 8, "#5e3f10");
  ctx.strokeStyle = "#7a5a30";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 68); ctx.quadraticCurveTo(8, 104, 2, 140); ctx.stroke();
  ellipse(ctx, 2, 146, 6, 8, "#96602f");
  ctx.restore();
  glow(ctx, x + 34, y - 150, 66, "rgba(255,214,130,0.75)", 0.3);
  lantern(ctx, x - 46, y - 168, 0.9, t, true);
}

function telescope(ctx, x, y, t) {
  ctx.strokeStyle = "#4a3220";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  for (const dx of [-42, 0, 44]) {
    ctx.beginPath(); ctx.moveTo(x, y - 96); ctx.lineTo(x + dx, y); ctx.stroke();
  }
  ctx.save();
  ctx.translate(x, y - 104);
  ctx.rotate(-0.62);
  const tube = ctx.createLinearGradient(0, -18, 0, 18);
  tube.addColorStop(0, "#c98f3c");
  tube.addColorStop(0.5, "#8a5c18");
  tube.addColorStop(1, "#5e3f10");
  ctx.fillStyle = tube;
  roundRect(ctx, -66, -15, 150, 30, 13, tube);
  roundRect(ctx, 58, -19, 34, 38, 8, "#6e4a14");
  ellipse(ctx, 92, 0, 7, 16, "#bfe0f2");
  glow(ctx, 94, 0, 30, "rgba(190,225,255,0.8)", 0.35);
  roundRect(ctx, -84, -9, 22, 18, 6, "#3d2c10");
  ctx.fillStyle = "#e8b64c";
  ctx.fillRect(-30, -16, 9, 32);
  ctx.fillRect(28, -16, 9, 32);
  ctx.restore();
  ellipse(ctx, x, y - 100, 12, 12, "#2c2a3a");
}

function fishCrate(ctx, x, y, sardinesLeft, t) {
  roundRect(ctx, x - 56, y - 58, 112, 62, 5, "#96602f");
  planks(ctx, x - 56, y - 58, 112, 62, "#a87a48", "rgba(70,42,16,0.8)", 21, 53);
  ctx.strokeStyle = "#6e4525";
  ctx.lineWidth = 4;
  ctx.strokeRect(x - 56, y - 58, 112, 62);
  if (sardinesLeft > 0) {
    // silver backs piled on crushed ice, glinting
    ellipse(ctx, x, y - 58, 52, 15, "#dfeaf2");
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.translate(x - 34 + i * 17, y - 64 - (i % 2) * 7);
      ctx.rotate(-0.24 + i * 0.13);
      ctx.scale(0.62, 0.62);
      drawItemIcon(ctx, "sardine", 0, 0, t);
      ctx.restore();
    }
    glow(ctx, x, y - 66, 62, "rgba(210,235,255,0.7)", 0.3);
  } else {
    ellipse(ctx, x, y - 56, 48, 12, "#c8d8e6");
  }
  ctx.fillStyle = "#f0e2c0";
  ctx.font = "bold 15px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("SARDINES", x, y - 16);
}

export function paintPier(ctx, G, t) {
  const night = G.flags.lampLit ? 1 : 0;
  vGrad(ctx, 0, 0, W, 360, night
    ? [[0, "#0a1430"], [0.55, "#16264e"], [1, "#27406e"]]
    : [[0, "#2a3568"], [0.42, "#5a4a86"], [0.74, "#c96a5e"], [1, "#f2a65e"]]);
  starField(ctx, 17, night ? 240 : 130, 300, night ? 1 : 0.72);
  moon(ctx, 902, 92, 44);
  cloud(ctx, 240, 92, 1.15, night ? "rgba(38,52,96,0.85)" : "rgba(90,70,120,0.75)");
  cloud(ctx, 640, 66, 0.9, night ? "rgba(34,48,92,0.8)" : "rgba(120,84,128,0.65)");
  cloud(ctx, 880, 150, 0.75, night ? "rgba(40,56,104,0.8)" : "rgba(160,96,110,0.55)");
  // far headland with a scatter of village lights
  poly(ctx, [[0, 352], [0, 292], [150, 262], [330, 292], [470, 352]], night ? "#101e3e" : "#3a3462");
  const rnd = seeded(23);
  for (let i = 0; i < 26; i++) {
    const lx = 20 + rnd() * 400;
    const ly = 292 + rnd() * 44;
    ctx.globalAlpha = 0.55 + rnd() * 0.45;
    ellipse(ctx, lx, ly, 2.6, 2.6, "#ffd98a");
  }
  ctx.globalAlpha = 1;
  sea(ctx, 348, t, night);
  // the mail boat: out on the water until the lamp guides her in
  if (G.flags.lampLit) mailBoat(ctx, 468, 452, 1.06, t, true);
  else mailBoat(ctx, 472, 404, 0.72, t, false);
  // pier deck in the foreground
  poly(ctx, [[0, SCENE_H], [0, 500], [1280, 478], [1280, SCENE_H]], "#6e4a2c");
  planks(ctx, 0, 478, W, SCENE_H - 478, "#7a5636", "rgba(44,26,10,0.85)", 30, 61);
  ctx.fillStyle = "rgba(255,190,110,0.13)";
  ctx.fillRect(0, 478, W, 7);
  for (const px of [70, 330, 610, 920, 1210]) {
    ctx.fillStyle = "#4a3220";
    ctx.fillRect(px, 500, 22, 96);
    ellipse(ctx, px + 11, 500, 15, 7, "#5e4028");
    ctx.strokeStyle = "rgba(210,235,255,0.5)";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(px + 11, 592, 30 + Math.sin(t * 2 + px) * 5, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // coiled rope and a bucket, the pier's small furniture
  ctx.strokeStyle = "#c9b18a";
  ctx.lineWidth = 7;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(352, 566 - i * 7, 40 - i * 8, 12 - i * 2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  poly(ctx, [[946, 540], [982, 540], [976, 578], [952, 578]], "#7d94b8");
  ctx.strokeStyle = "#5e7f9c";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(964, 540, 17, Math.PI, 0); ctx.stroke();

  boathouseFront(ctx, t);
  lighthouse(ctx, 1108, 512, t, G.flags.lampLit);
  telescope(ctx, 606, 540, t);
  fishCrate(ctx, 478, 556, G.flags.sardinesLeft, t);
  tideBell(ctx, 742, 552, t, G.bellSwing);
  // Pell keeps his post by the bell, key in claw until he is paid in sardine
  drawPell(ctx, 856, 560, 0.92, t, !G.flags.pellFed, clamp((G.player.x - 856) / 420, -1, 1));
  if (G.flags.lampLit && !G.flags.letterDelivered) drawSorrel(ctx, 668, 552, 0.98, t, true);
  if (G.flags.letterDelivered) drawSorrel(ctx, 668, 552, 0.98, t, false);
  for (let i = 0; i < 4; i++) {
    const gx = ((t * 26 + i * 340) % 1420) - 70;
    gull(ctx, gx, 120 + i * 44 + Math.sin(t + i * 2) * 12, 0.9, t, i * 1.9);
  }
  vignette(ctx, night ? 0.42 : 0.3);
  grain(ctx, 71, 0.04);
}

function interiorWall(ctx, warm) {
  planks(ctx, 0, 0, W, SCENE_H, warm ? "#6e4a30" : "#54465c", "rgba(26,16,8,0.8)", 44, warm ? 83 : 97);
  vGrad(ctx, 0, 0, W, SCENE_H, [[0, "rgba(10,8,26,0.5)"], [0.5, "rgba(10,8,26,0)"], [1, "rgba(10,8,26,0.42)"]]);
  // floorboards running away from the viewer
  poly(ctx, [[0, SCENE_H], [0, 500], [W, 500], [W, SCENE_H]], "#5e4028");
  planks(ctx, 0, 500, W, SCENE_H - 500, "#6b4a2e", "rgba(36,20,8,0.85)", 26, 103);
  ctx.fillStyle = "rgba(255,205,130,0.12)";
  ctx.fillRect(0, 496, W, 6);
}

function archedWindow(ctx, x, y, w, h, t, night) {
  roundRect(ctx, x - 10, y - 10, w + 20, h + 20, 90, "#3d2c1c");
  ctx.save();
  roundRectPath(ctx, x, y, w, h, 80);
  ctx.clip();
  vGrad(ctx, x, y, w, h, night
    ? [[0, "#0d1a3e"], [0.6, "#1c3464"], [1, "#2c4a7d"]]
    : [[0, "#3a4478"], [0.55, "#8a5a86"], [1, "#e08a5e"]]);
  starField(ctx, 29, 60, y + h * 0.6, 0.8);
  moon(ctx, x + w * 0.72, y + 64, 30);
  sea(ctx, y + h * 0.62, t, night);
  ctx.restore();
  ctx.strokeStyle = "#3d2c1c";
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + h * 0.46); ctx.lineTo(x + w, y + h * 0.46); ctx.stroke();
  roundRectPath(ctx, x, y, w, h, 80);
  ctx.lineWidth = 7;
  ctx.stroke();
  glow(ctx, x + w / 2, y + h / 2, w * 0.85, "rgba(150,180,240,0.5)", 0.22);
}

export function paintBoathouse(ctx, G, t) {
  interiorWall(ctx, true);
  archedWindow(ctx, 92, 74, 252, 330, t, G.flags.lampLit);
  lantern(ctx, 470, 128, 1.15, t, true);
  lantern(ctx, 1030, 118, 1.0, t, true);
  // roof beams
  ctx.fillStyle = "#3d2c1c";
  for (const bx of [420, 700, 980]) {
    ctx.save();
    ctx.translate(bx, 0);
    ctx.rotate(0.32);
    ctx.fillRect(-13, -40, 26, 210);
    ctx.restore();
  }
  ctx.fillRect(0, 0, W, 26);
  // a little boat on stands, mid-repair, name freshly painted
  ctx.save();
  ctx.translate(560, 452);
  const patienceHull = ctx.createLinearGradient(0, -100, 0, 10);
  patienceHull.addColorStop(0, "#1d7a78");
  patienceHull.addColorStop(1, "#0b343e");
  ctx.fillStyle = patienceHull;
  ctx.beginPath();
  ctx.moveTo(-196, -98);
  ctx.quadraticCurveTo(-168, -18, -104, 2);
  ctx.lineTo(112, 2);
  ctx.quadraticCurveTo(172, -22, 202, -106);
  ctx.quadraticCurveTo(60, -88, -80, -88);
  ctx.quadraticCurveTo(-160, -88, -196, -98);
  ctx.fill();
  poly(ctx, [[-192, -96], [198, -104], [188, -80], [-176, -74]], "#f0e2c0");
  ctx.fillStyle = "#0f4c55";
  ctx.fillRect(-168, -74, 344, 12);
  ctx.fillStyle = "#ffe9bd";
  ctx.font = "bold 24px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("PATIENCE", 0, -30);
  ctx.strokeStyle = "#4a3220";
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(-110, 0); ctx.lineTo(-136, 62); ctx.moveTo(-86, 0); ctx.lineTo(-64, 62);
  ctx.moveTo(96, -2); ctx.lineTo(72, 62); ctx.moveTo(122, -2); ctx.lineTo(146, 62);
  ctx.stroke();
  ctx.restore();
  // barrels and crates of post waiting for the boat
  for (const [bx, by, s] of [[118, 556, 1], [186, 562, 0.86], [1096, 560, 0.95]]) {
    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(s, s);
    const barrel = ctx.createLinearGradient(-34, 0, 34, 0);
    barrel.addColorStop(0, "#6e4525");
    barrel.addColorStop(0.5, "#96602f");
    barrel.addColorStop(1, "#5e3a1c");
    ctx.fillStyle = barrel;
    ctx.beginPath();
    ctx.moveTo(-30, -78);
    ctx.quadraticCurveTo(-40, -38, -30, 0);
    ctx.lineTo(30, 0);
    ctx.quadraticCurveTo(40, -38, 30, -78);
    ctx.closePath();
    ctx.fill();
    ellipse(ctx, 0, -78, 30, 9, "#a87a48");
    ctx.strokeStyle = "#3d2c1c";
    ctx.lineWidth = 5;
    for (const hy of [-62, -38, -14]) {
      ctx.beginPath(); ctx.moveTo(-36, hy); ctx.quadraticCurveTo(0, hy + 7, 36, hy); ctx.stroke();
    }
    ctx.restore();
  }
  roundRect(ctx, 232, 492, 74, 62, 5, "#a87a48");
  roundRect(ctx, 246, 452, 56, 44, 5, "#c09a62");
  ctx.strokeStyle = "#7a5a30";
  ctx.lineWidth = 3;
  ctx.strokeRect(232, 492, 74, 62);
  ctx.beginPath(); ctx.moveTo(269, 492); ctx.lineTo(269, 554); ctx.moveTo(274, 452); ctx.lineTo(274, 496); ctx.stroke();
  // the high shelf: lamp oil and jars, just out of reach
  ctx.fillStyle = "#4a3220";
  ctx.fillRect(852, 196, 356, 16);
  ctx.fillRect(876, 212, 14, 44);
  ctx.fillRect(1170, 212, 14, 44);
  for (let i = 0; i < 4; i++) {
    const jx = 1090 + i * 34;
    roundRect(ctx, jx, 152, 26, 44, 6, ["#7fb3b0", "#c98a52", "#8a9cc0", "#b86a7a"][i]);
    ctx.fillStyle = "#3d2c1c";
    ctx.fillRect(jx + 3, 144, 20, 10);
  }
  if (!G.flags.oilTaken) {
    glow(ctx, 952, 150, 74, "rgba(255,205,110,0.85)", 0.4);
    drawItemIcon(ctx, "oilFlask", 952, 158, t);
  }
  roundRect(ctx, 990, 158, 58, 38, 4, "#96602f");
  ctx.fillStyle = "#f0e2c0";
  ctx.font = "bold 14px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("WICKS", 1019, 182);
  // boat hook leaning by the window, until Mira takes it
  if (!G.flags.hookTaken) {
    ctx.save();
    ctx.translate(392, 516);
    ctx.rotate(0.3);
    roundRect(ctx, -6, -238, 12, 238, 6, "#96602f");
    ctx.strokeStyle = "#c8d2dc";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(0, -238);
    ctx.quadraticCurveTo(4, -268, 30, -262);
    ctx.quadraticCurveTo(48, -258, 44, -238);
    ctx.stroke();
    ctx.restore();
    glow(ctx, 430, 262, 56, "rgba(255,225,170,0.7)", 0.3);
  }
  // the red toolbox, with Biscuit asleep on the lid
  roundRect(ctx, 842, 452, 196, 92, 10, "#a8322c");
  roundRect(ctx, 842, 452, 196, 30, 10, "#c63d3d");
  ctx.strokeStyle = "#6e1f1c";
  ctx.lineWidth = 4;
  roundRectPath(ctx, 842, 452, 196, 92, 10);
  ctx.stroke();
  ctx.strokeStyle = "#5e3a1c";
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(940, 452, 34, Math.PI, 0); ctx.stroke();
  roundRect(ctx, 922, 474, 36, 26, 5, "#e8b64c");
  ellipse(ctx, 940, 487, 5, 7, "#5e3f10");
  ctx.fillStyle = "#f0e2c0";
  ctx.font = "bold 17px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("LAMP TOOLS", 940, 528);
  if (!G.flags.catFed) drawBiscuit(ctx, 940, 452, 1.02, t, G.flags.catAwake);
  else drawBiscuit(ctx, 1078, 556, 0.95, t, true);
  // door back to the pier
  roundRect(ctx, 1148, 330, 104, 224, 10, "#3d2412");
  roundRect(ctx, 1156, 338, 88, 216, 8, "#6e4525");
  ellipse(ctx, 1200, 396, 24, 24, "#2c2a3a");
  ellipse(ctx, 1200, 396, 18, 18, G.flags.lampLit ? "#ffe2a8" : "#e8a37a");
  ellipse(ctx, 1172, 452, 6, 6, "#e8b64c");
  ctx.fillStyle = "#f0e2c0";
  ctx.font = "bold 16px Georgia, serif";
  ctx.fillText("PIER", 1200, 322);
  // hanging nets and floats
  ctx.strokeStyle = "rgba(220,230,240,0.4)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(640 + i * 22, 30);
    ctx.quadraticCurveTo(650 + i * 22, 110, 640 + i * 22, 168);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(634, 44 + i * 19);
    ctx.quadraticCurveTo(706, 58 + i * 19, 780, 44 + i * 19);
    ctx.stroke();
  }
  for (const [fx, fy, c] of [[668, 176, "#c63d3d"], [716, 188, "#f0e2c0"], [760, 172, "#e8a33d"]]) {
    ellipse(ctx, fx, fy, 13, 13, c);
    ellipse(ctx, fx - 4, fy - 4, 4, 4, "rgba(255,255,255,0.65)");
  }
  vignette(ctx, 0.4);
  grain(ctx, 113, 0.045);
}

export function paintLampRoom(ctx, G, t) {
  stoneWall(ctx, 0, 0, W, 506, 127);
  vGrad(ctx, 0, 0, W, SCENE_H, [[0, "rgba(8,8,28,0.55)"], [0.45, "rgba(8,8,28,0.05)"], [1, "rgba(8,8,28,0.45)"]]);
  poly(ctx, [[0, SCENE_H], [0, 502], [W, 502], [W, SCENE_H]], "#4c3a2c");
  planks(ctx, 0, 502, W, SCENE_H - 502, "#5e4630", "rgba(30,18,8,0.85)", 26, 131);
  archedWindow(ctx, 66, 66, 238, 356, t, G.flags.lampLit);
  // chart table with the keeper's chart: the puzzle's own instructions, in story
  ctx.fillStyle = "#4a3220";
  ctx.fillRect(330, 428, 190, 16);
  ctx.fillRect(344, 444, 16, 92);
  ctx.fillRect(490, 444, 16, 92);
  ctx.save();
  ctx.translate(425, 402);
  ctx.rotate(-0.03);
  roundRect(ctx, -96, -58, 192, 92, 4, "#f0e2c0");
  ctx.strokeStyle = "#b89a5e";
  ctx.lineWidth = 3;
  ctx.strokeRect(-96, -58, 192, 92);
  ctx.strokeStyle = "#7d94b8";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-84, 18);
  ctx.bezierCurveTo(-40, -26, 6, 26, 44, -18);
  ctx.bezierCurveTo(62, -38, 76, -30, 86, -40);
  ctx.stroke();
  ellipse(ctx, 58, -30, 7, 7, "#c63d3d");
  ellipse(ctx, -58, -34, 12, 12, "#e8b64c");
  ellipse(ctx, -62, -37, 8, 8, "#f0e2c0");
  ctx.fillStyle = "#5e4a2c";
  ctx.font = "bold 15px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("KEEPER'S CHART", 0, 26);
  ctx.restore();
  // the drawer under the chart, where matches live
  roundRect(ctx, 356, 452, 138, 44, 6, "#6e4525");
  ctx.strokeStyle = "#3d2412";
  ctx.lineWidth = 3.4;
  roundRectPath(ctx, 356, 452, 138, 44, 6);
  ctx.stroke();
  ellipse(ctx, 425, 474, 8, 8, "#e8b64c");
  if (G.flags.drawerOpen && !G.flags.matchesTaken) drawItemIcon(ctx, "matches", 425, 440, t);
  // the great lens: brass rings, prism glass, the lamp at its heart
  const lx = 742;
  const ly = 268;
  glow(ctx, lx, ly, G.flags.lampLit ? 330 : 150, "rgba(255,205,110,0.95)", G.flags.lampLit ? 0.65 : 0.3);
  ctx.fillStyle = "#2c2a3a";
  ctx.fillRect(lx - 150, 452, 300, 22);
  ctx.fillRect(lx - 118, 474, 26, 62);
  ctx.fillRect(lx + 92, 474, 26, 62);
  // oil reservoir tank under the lens
  const tank = ctx.createLinearGradient(lx - 92, 0, lx + 92, 0);
  tank.addColorStop(0, "#8a5c18");
  tank.addColorStop(0.5, "#d9a441");
  tank.addColorStop(1, "#7a4e14");
  ctx.fillStyle = tank;
  roundRect(ctx, lx - 92, 392, 184, 62, 16, tank);
  ctx.strokeStyle = "#5e3f10";
  ctx.lineWidth = 4;
  roundRectPath(ctx, lx - 92, 392, 184, 62, 16);
  ctx.stroke();
  ellipse(ctx, lx - 52, 392, 17, 9, "#5e3f10");
  ellipse(ctx, lx - 52, 388, 13, 7, G.flags.oilFilled ? "#f2c14e" : "#2c2a3a");
  ctx.fillStyle = "#3d2c10";
  ctx.font = "bold 15px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(G.flags.oilFilled ? "OIL · FULL" : "OIL · EMPTY", lx + 18, 430);
  // crank socket on the right of the pedestal
  ellipse(ctx, lx + 132, 424, 21, 21, "#2c2a3a");
  ellipse(ctx, lx + 132, 424, 12, 12, "#17142a");
  if (G.flags.crankFitted) {
    ctx.save();
    ctx.translate(lx + 132, 424);
    ctx.rotate(G.flags.wound ? -0.7 : 0.9);
    ctx.strokeStyle = "#8a93a6";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(52, 0); ctx.lineTo(52, 34); ctx.stroke();
    roundRect(ctx, 38, 26, 30, 17, 8, "#96602f");
    ctx.restore();
  }
  // lens glass: concentric prism rings around the flame
  for (let i = 5; i >= 1; i--) {
    const r = 34 + i * 27;
    const ring = ctx.createRadialGradient(lx - r * 0.3, ly - r * 0.3, r * 0.2, lx, ly, r);
    ring.addColorStop(0, G.flags.lensClean ? "rgba(255,244,200,0.95)" : "rgba(196,190,170,0.92)");
    ring.addColorStop(0.72, G.flags.lensClean ? "rgba(242,190,90,0.88)" : "rgba(150,146,132,0.9)");
    ring.addColorStop(1, G.flags.lensClean ? "rgba(184,122,36,0.95)" : "rgba(104,100,92,0.95)");
    ctx.fillStyle = ring;
    ctx.beginPath();
    ctx.arc(lx, ly, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(94,63,16,0.75)";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,250,230,0.5)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(lx, ly, r - 7, Math.PI * 1.05, Math.PI * 1.55);
    ctx.stroke();
  }
  if (!G.flags.lensClean) {
    // a century of fog, salt and seagull opinions, smeared on the glass
    const rnd = seeded(139);
    for (let i = 0; i < 20; i++) {
      const a = rnd() * Math.PI * 2;
      const d = 30 + rnd() * 108;
      ctx.globalAlpha = 0.1 + rnd() * 0.15;
      ellipse(ctx, lx + Math.cos(a) * d, ly + Math.sin(a) * d, 13 + rnd() * 26, 7 + rnd() * 13, "#e8e4d4");
    }
    ctx.globalAlpha = 1;
  }
  // the flame itself, or the cold wick waiting
  if (G.flags.lampLit) {
    const flick = Math.sin(t * 11) * 4 + Math.sin(t * 23) * 2;
    const flame = ctx.createRadialGradient(lx, ly + 8, 2, lx, ly, 58);
    flame.addColorStop(0, "#ffffff");
    flame.addColorStop(0.35, "#ffe9a8");
    flame.addColorStop(0.72, "#f2a541");
    flame.addColorStop(1, "rgba(198,61,61,0)");
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(lx - 26, ly + 34);
    ctx.quadraticCurveTo(lx - 30, ly - 22, lx + flick, ly - 62);
    ctx.quadraticCurveTo(lx + 30, ly - 22, lx + 26, ly + 34);
    ctx.quadraticCurveTo(lx, ly + 48, lx - 26, ly + 34);
    ctx.fill();
    glow(ctx, lx, ly, 210, "rgba(255,220,150,0.95)", 0.55);
  } else {
    ellipse(ctx, lx, ly + 26, 20, 12, "#3d2c1c");
    ctx.strokeStyle = "#17142a";
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(lx, ly + 24); ctx.quadraticCurveTo(lx + 5, ly + 2, lx - 2, ly - 14); ctx.stroke();
    ellipse(ctx, lx - 2, ly - 16, 5, 7, "#26202a");
  }
  // brass frame and hanging chains
  ctx.strokeStyle = "#8a5c18";
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.arc(lx, ly, 176, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "#5e3f10";
  ctx.lineWidth = 4;
  for (const a of [0.5, 1.35, 2.2, 3.6, 4.5, 5.4]) {
    const bx = lx + Math.cos(a) * 176;
    const by = ly + Math.sin(a) * 176;
    ellipse(ctx, bx, by, 8, 8, "#e8b64c");
  }
  ctx.strokeStyle = "rgba(60,52,72,0.9)";
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(lx - 120, ly - 130); ctx.lineTo(lx - 170, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(lx + 120, ly - 130); ctx.lineTo(lx + 170, 0); ctx.stroke();
  // lens cloth on its rail, until taken
  ctx.strokeStyle = "#4a3220";
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(966, 356); ctx.lineTo(1086, 356); ctx.stroke();
  ctx.fillRect(972, 356, 10, 150);
  ctx.fillRect(1070, 356, 10, 150);
  if (!G.flags.clothTaken) {
    poly(ctx, [[992, 356], [1058, 356], [1050, 436], [1000, 436]], "#7fb3b0");
    poly(ctx, [[992, 356], [1058, 356], [1046, 392], [1002, 392]], "#9cc8c4");
    ellipse(ctx, 1036, 380, 7, 7, "#ffd98a");
    glow(ctx, 1025, 396, 58, "rgba(190,240,235,0.7)", 0.28);
  }
  // door back down to the pier, and a keeper's stool with a teapot
  roundRect(ctx, 1136, 316, 112, 222, 12, "#3d2412");
  roundRect(ctx, 1144, 324, 96, 214, 10, "#6e4525");
  ellipse(ctx, 1192, 384, 25, 25, "#2c2a3a");
  ellipse(ctx, 1192, 384, 19, 19, G.flags.lampLit ? "#ffe2a8" : "#8a6a9c");
  ellipse(ctx, 1164, 438, 6, 6, "#e8b64c");
  ctx.fillStyle = "#f0e2c0";
  ctx.font = "bold 16px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("DOWN", 1192, 306);
  lantern(ctx, 1096, 150, 1.05, t, true);
  ellipse(ctx, 1064, 528, 34, 10, "#4a3220");
  ctx.fillRect(1058, 528, 12, 34);
  ellipse(ctx, 1064, 506, 22, 17, "#8e2f3c");
  poly(ctx, [[1082, 500], [1102, 492], [1084, 512]], "#8e2f3c");
  ctx.strokeStyle = "rgba(240,244,255,0.75)";
  ctx.lineWidth = 3;
  const steam = Math.sin(t * 2.4) * 5;
  ctx.beginPath();
  ctx.moveTo(1060, 486);
  ctx.bezierCurveTo(1050 + steam, 466, 1072 - steam, 452, 1062, 432);
  ctx.stroke();
  vignette(ctx, 0.42);
  grain(ctx, 149, 0.045);
}
