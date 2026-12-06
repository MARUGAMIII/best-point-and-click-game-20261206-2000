// characters.js — the cast, drawn by silhouette first: Mira the postkeeper, Pell the crab
// ferryman, Captain Sorrel of the mail boat, and Biscuit the boathouse cat.

import { ellipse, glow, poly, roundRect } from "./paint.js";

function shadow(ctx, x, y, rx) {
  ellipse(ctx, x, y, rx, rx * 0.24, "rgba(4,6,16,0.42)");
}

/**
 * Mira, the night postkeeper: teal coat, red scarf, hair in a bun, letter satchel.
 * (x, y) is the ground under her boots; s scales her ~190px tall figure.
 */
export function drawMira(ctx, x, y, s, facing, walkPhase, t, holding = null) {
  const walking = walkPhase > 0;
  const bob = walking ? Math.abs(Math.sin(walkPhase)) * 5 : Math.sin(t * 1.7) * 1.6;
  const swing = walking ? Math.sin(walkPhase) * 17 : 0;
  shadow(ctx, x, y + 4, 44 * s);
  ctx.save();
  ctx.translate(x, y - bob * s);
  ctx.scale(facing * s, s);
  ctx.lineCap = "round";
  // boots and legs
  ctx.strokeStyle = "#2c3550";
  ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(-6, -66); ctx.lineTo(-9 + swing, -8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(9, -66); ctx.lineTo(11 - swing, -8); ctx.stroke();
  ctx.fillStyle = "#59371f";
  roundRect(ctx, -22 + swing, -13, 27, 11, 5, "#59371f");
  roundRect(ctx, -2 - swing, -13, 27, 11, 5, "#6b4426");
  // coat: a long teal flare with a warm lining edge
  const coat = ctx.createLinearGradient(0, -168, 0, -52);
  coat.addColorStop(0, "#1d7a78");
  coat.addColorStop(1, "#0f4c55");
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-21, -160);
  ctx.quadraticCurveTo(-30, -104, -36, -54);
  ctx.quadraticCurveTo(0, -42, 38, -54);
  ctx.quadraticCurveTo(30, -106, 21, -160);
  ctx.quadraticCurveTo(0, -172, -21, -160);
  ctx.fill();
  ctx.fillStyle = "#e8a33d";
  ctx.fillRect(-3, -158, 6, 104);
  for (const by of [-140, -116, -92]) ellipse(ctx, 0, by, 3.6, 3.6, "#ffe2a8");
  // satchel with the moon-stamped flap
  ctx.strokeStyle = "#7a4a24";
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(-18, -156); ctx.lineTo(24, -92); ctx.stroke();
  roundRect(ctx, 8, -102, 42, 36, 7, "#96602f");
  poly(ctx, [[8, -102], [50, -102], [29, -80]], "#7a4a24");
  ellipse(ctx, 29, -90, 6, 6, "#ffd98a");
  // arms: the far one swings, the near one carries or rests
  ctx.strokeStyle = "#14605f";
  ctx.lineWidth = 14;
  ctx.beginPath(); ctx.moveTo(-19, -150); ctx.quadraticCurveTo(-34, -118, -28 - swing * 0.7, -88); ctx.stroke();
  ctx.strokeStyle = "#1d7a78";
  ctx.beginPath();
  if (holding) { ctx.moveTo(19, -150); ctx.quadraticCurveTo(42, -126, 48, -104); }
  else { ctx.moveTo(19, -150); ctx.quadraticCurveTo(35, -118, 29 + swing * 0.7, -88); }
  ctx.stroke();
  ellipse(ctx, holding ? 49 : 29 + swing * 0.7, holding ? -102 : -86, 7.5, 7.5, "#f2c49b");
  // head, bun and scarf: hair swept back so her face reads in profile
  ellipse(ctx, -8, -188, 20, 25, "#3a2418");
  ellipse(ctx, 4, -184, 20, 23, "#f2c49b");
  ctx.fillStyle = "#3a2418";
  ctx.beginPath();
  ctx.arc(-2, -196, 21, Math.PI * 0.9, Math.PI * 1.95);
  ctx.quadraticCurveTo(16, -202, 20, -192);
  ctx.quadraticCurveTo(6, -198, -8, -196);
  ctx.quadraticCurveTo(-20, -192, -23, -184);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, -19, -208, 11, 11, "#3a2418");
  ellipse(ctx, -19, -208, 5, 5, "#e8a33d");
  ellipse(ctx, 13, -184, 2.8, 3.6, "#26202a");
  ellipse(ctx, 14, -186, 1.1, 1.1, "#ffffff");
  ctx.strokeStyle = "#a86a4a";
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(12, -173, 6, 0.25, 1.5); ctx.stroke();
  ellipse(ctx, 16, -176, 5, 3.4, "rgba(232,120,90,0.55)");
  ctx.fillStyle = "#c63d3d";
  roundRect(ctx, -19, -166, 42, 15, 7, "#c63d3d");
  const flutter = Math.sin(t * 3.1) * 5;
  poly(ctx, [[-16, -154], [2, -154], [-6, -112 + flutter], [-24, -118 + flutter]], "#a82f33");
  ctx.restore();
}

/** Pell, the crab ferryman: one huge claw, a brass key he guards, eyestalks that follow Mira. */
export function drawPell(ctx, x, y, s, t, hasKey, lookX = 0) {
  const bob = Math.sin(t * 2.2) * 3;
  shadow(ctx, x, y + 6, 74 * s);
  ctx.save();
  ctx.translate(x, y + bob * s);
  ctx.scale(s, s);
  ctx.lineCap = "round";
  // walking legs
  ctx.strokeStyle = "#a83c22";
  ctx.lineWidth = 9;
  for (let i = 0; i < 3; i++) {
    const ph = Math.sin(t * 5 + i * 2.1) * 5;
    ctx.beginPath(); ctx.moveTo(-38 + i * 8, -26); ctx.quadraticCurveTo(-76, -34 + ph, -88, -4 + ph); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(38 - i * 8, -26); ctx.quadraticCurveTo(76, -34 - ph, 88, -4 - ph); ctx.stroke();
  }
  // shell
  const shell = ctx.createRadialGradient(-18, -74, 10, 0, -52, 82);
  shell.addColorStop(0, "#f0824a");
  shell.addColorStop(0.65, "#d8542e");
  shell.addColorStop(1, "#a83c22");
  ctx.fillStyle = shell;
  ctx.beginPath();
  ctx.ellipse(0, -50, 66, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(120,34,16,0.55)";
  ctx.lineWidth = 4;
  for (const off of [-34, 0, 34]) {
    ctx.beginPath();
    ctx.ellipse(off * 0.55, -56, 26, 30, 0, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
  }
  ellipse(ctx, -24, -76, 16, 8, "rgba(255,220,180,0.5)");
  // small claw (left) and the great claw (right), raised like a ferryman's lantern
  ctx.strokeStyle = "#c24828";
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(-52, -48); ctx.quadraticCurveTo(-86, -58, -92, -86); ctx.stroke();
  ellipse(ctx, -94, -94, 19, 15, "#e05f33");
  poly(ctx, [[-108, -104], [-84, -118], [-82, -96]], "#f0824a");
  ctx.lineWidth = 16;
  ctx.beginPath(); ctx.moveTo(52, -50); ctx.quadraticCurveTo(92, -66, 98, -104); ctx.stroke();
  const claw = ctx.createRadialGradient(88, -128, 6, 102, -116, 44);
  claw.addColorStop(0, "#f79a5c");
  claw.addColorStop(1, "#c24828");
  ctx.fillStyle = claw;
  ctx.beginPath();
  ctx.ellipse(102, -118, 34, 27, -0.5, 0, Math.PI * 2);
  ctx.fill();
  poly(ctx, [[112, -142], [146, -158], [128, -120]], "#f0824a");
  poly(ctx, [[96, -140], [118, -168], [122, -132]], "#e05f33");
  if (hasKey) {
    // the brass lighthouse key, dangling from the great claw
    const sway = Math.sin(t * 2.6) * 0.16;
    ctx.save();
    ctx.translate(126, -104);
    ctx.rotate(sway);
    ctx.strokeStyle = "#e8b64c";
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, 8, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 19); ctx.lineTo(0, 52); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 42); ctx.lineTo(14, 42); ctx.moveTo(0, 52); ctx.lineTo(11, 52); ctx.stroke();
    glow(ctx, 0, 30, 34, "rgba(255,205,100,0.8)", 0.35);
    ctx.restore();
  }
  // eyestalks
  for (const side of [-1, 1]) {
    ctx.strokeStyle = "#a83c22";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(side * 16, -84);
    ctx.quadraticCurveTo(side * 22, -112, side * 20 + lookX * 6, -124);
    ctx.stroke();
    ellipse(ctx, side * 20 + lookX * 6, -130, 11, 12, "#fff6e6");
    ellipse(ctx, side * 20 + lookX * 9, -129, 5, 6, "#26202a");
    ellipse(ctx, side * 18 + lookX * 9, -133, 1.8, 1.8, "#ffffff");
  }
  // a ferryman's cap, far too small, worn with pride
  poly(ctx, [[-30, -96], [30, -96], [18, -116], [-18, -116]], "#274b73");
  roundRect(ctx, -36, -100, 72, 9, 4, "#1b3554");
  ellipse(ctx, 0, -106, 5, 5, "#ffd98a");
  // mouth: a contented arc, or a wide grin after the sardine
  ctx.strokeStyle = "#7c2a16";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, -46, 17, 0.35, Math.PI - 0.35); ctx.stroke();
  ctx.restore();
}

/** Captain Sorrel of the mail boat: oilskin coat, white beard, a lamp of her own. */
export function drawSorrel(ctx, x, y, s, t, wave = false) {
  const bob = Math.sin(t * 1.9 + 2) * 2;
  shadow(ctx, x, y + 4, 46 * s);
  ctx.save();
  ctx.translate(x, y + bob * s);
  ctx.scale(s, s);
  ctx.lineCap = "round";
  ctx.strokeStyle = "#33304a";
  ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(-8, -62); ctx.lineTo(-11, -8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -62); ctx.lineTo(13, -8); ctx.stroke();
  roundRect(ctx, -24, -13, 27, 11, 5, "#2a2130");
  roundRect(ctx, 0, -13, 27, 11, 5, "#2a2130");
  const coat = ctx.createLinearGradient(0, -164, 0, -50);
  coat.addColorStop(0, "#e0a83c");
  coat.addColorStop(1, "#b87a24");
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-24, -156);
  ctx.quadraticCurveTo(-34, -100, -38, -50);
  ctx.quadraticCurveTo(0, -38, 40, -50);
  ctx.quadraticCurveTo(32, -104, 24, -156);
  ctx.quadraticCurveTo(0, -168, -24, -156);
  ctx.fill();
  ctx.fillStyle = "#8a5c18";
  ctx.fillRect(-3, -154, 6, 100);
  // arms: one raised in greeting when the lamp is lit
  ctx.strokeStyle = "#c98f2e";
  ctx.lineWidth = 14;
  ctx.beginPath(); ctx.moveTo(-22, -146); ctx.quadraticCurveTo(-38, -112, -32, -82); ctx.stroke();
  ctx.beginPath();
  if (wave) {
    const w = Math.sin(t * 6) * 10;
    ctx.moveTo(22, -146); ctx.quadraticCurveTo(48, -168, 54 + w, -196);
  } else {
    ctx.moveTo(22, -146); ctx.quadraticCurveTo(38, -112, 32, -82);
  }
  ctx.stroke();
  ellipse(ctx, wave ? 55 + Math.sin(t * 6) * 10 : 32, wave ? -198 : -80, 7.5, 7.5, "#e8b088");
  // head, beard, sou'wester hat
  ellipse(ctx, 0, -182, 21, 23, "#e8b088");
  ctx.fillStyle = "#e9e4da";
  ctx.beginPath();
  ctx.moveTo(-19, -176);
  ctx.quadraticCurveTo(-16, -128, 0, -118);
  ctx.quadraticCurveTo(16, -128, 19, -176);
  ctx.quadraticCurveTo(0, -162, -19, -176);
  ctx.fill();
  ellipse(ctx, -8, -186, 2.6, 3.4, "#26202a");
  ellipse(ctx, 9, -186, 2.6, 3.4, "#26202a");
  ctx.strokeStyle = "#c9c2b4";
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-14, -196); ctx.lineTo(-3, -194); ctx.moveTo(4, -194); ctx.lineTo(15, -196); ctx.stroke();
  ellipse(ctx, 0, -176, 5, 4, "#d99a72");
  ctx.fillStyle = "#274b73";
  ctx.beginPath();
  ctx.ellipse(0, -202, 34, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  poly(ctx, [[-20, -202], [20, -202], [13, -228], [-13, -228]], "#31598a");
  ctx.fillStyle = "#ffd98a";
  ctx.fillRect(-20, -208, 40, 6);
  ctx.restore();
}

/** Biscuit the boathouse cat: asleep on the toolbox, or awake and deeply unimpressed. */
export function drawBiscuit(ctx, x, y, s, t, awake) {
  shadow(ctx, x, y + 3, 52 * s);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineCap = "round";
  const breathe = Math.sin(t * (awake ? 3 : 1.4)) * (awake ? 1 : 2.4);
  // tail, curled round the body, tip flicking when awake
  ctx.strokeStyle = "#8a5a34";
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(38, -14);
  ctx.quadraticCurveTo(66, -8, 58, -30 - (awake ? Math.sin(t * 4) * 7 : 0));
  ctx.stroke();
  ctx.strokeStyle = "#6e4525";
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(60, -22); ctx.lineTo(58, -30 - (awake ? Math.sin(t * 4) * 7 : 0)); ctx.stroke();
  // body loaf
  const fur = ctx.createRadialGradient(-14, -44, 8, 0, -28, 66);
  fur.addColorStop(0, "#c98a52");
  fur.addColorStop(1, "#96602f");
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.ellipse(0, -26 + breathe * 0.4, 54, 30 + breathe, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(90,52,22,0.6)";
  ctx.lineWidth = 5;
  for (const off of [-26, -6, 16]) {
    ctx.beginPath();
    ctx.moveTo(off, -54 + breathe);
    ctx.quadraticCurveTo(off + 6, -36, off, -18);
    ctx.stroke();
  }
  // head resting on paws
  ellipse(ctx, -44, -34 + breathe * 0.5, 24, 20, "#c98a52");
  poly(ctx, [[-62, -48], [-56, -70], [-42, -52]], "#96602f");
  poly(ctx, [[-38, -54], [-26, -72], [-20, -48]], "#96602f");
  poly(ctx, [[-57, -52], [-54, -63], [-46, -53]], "#e8a0a0");
  poly(ctx, [[-33, -55], [-27, -64], [-24, -51]], "#e8a0a0");
  if (awake) {
    ellipse(ctx, -52, -36, 4.4, 5.4, "#2e4a2a");
    ellipse(ctx, -36, -36, 4.4, 5.4, "#2e4a2a");
    ellipse(ctx, -52, -38, 1.6, 1.6, "#ffffff");
    ellipse(ctx, -36, -38, 1.6, 1.6, "#ffffff");
  } else {
    ctx.strokeStyle = "#5e3a1c";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(-52, -38, 5, 0.3, Math.PI - 0.3); ctx.stroke();
    ctx.beginPath(); ctx.arc(-36, -38, 5, 0.3, Math.PI - 0.3); ctx.stroke();
    // drifting Zzz
    ctx.fillStyle = "rgba(230,238,255,0.85)";
    ctx.font = "bold 17px Georgia, serif";
    const zz = (t * 14) % 34;
    ctx.globalAlpha = 1 - zz / 40;
    ctx.fillText("z", -74, -62 - zz);
    ctx.font = "bold 23px Georgia, serif";
    ctx.fillText("Z", -88, -78 - zz * 0.8);
    ctx.globalAlpha = 1;
  }
  ellipse(ctx, -44, -27, 3.4, 2.6, "#c96a6a");
  ctx.strokeStyle = "rgba(255,246,230,0.75)";
  ctx.lineWidth = 1.8;
  for (const dy of [-4, 0, 4]) {
    ctx.beginPath(); ctx.moveTo(-58, -28 + dy); ctx.lineTo(-78, -30 + dy * 1.8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-30, -28 + dy); ctx.lineTo(-12, -30 + dy * 1.8); ctx.stroke();
  }
  ellipse(ctx, -52, -8, 13, 6, "#b57a44");
  ellipse(ctx, -28, -8, 13, 6, "#b57a44");
  ctx.restore();
}
