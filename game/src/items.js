// items.js — everything Mira can carry, and how each object is drawn in the inventory strip.

import { ellipse, glow, poly, roundRect } from "./paint.js";

export const ITEMS = {
  letter:    { name: "Moon Letter",   hint: "Sealed with silver wax. For Captain Sorrel, tonight, by hand." },
  matches:   { name: "Matchbox",      hint: "Dry matches, rattling like tiny maracas. Three left, probably." },
  sardine:   { name: "Silver Sardine", hint: "Still shining. Somebody on this pier would trade a kingdom for it." },
  brassKey:  { name: "Brass Key",     hint: "The lighthouse door key. Pell polished it with his claw." },
  boatHook:  { name: "Boat Hook",     hint: "Long enough to reach high shelves and low opinions." },
  oilFlask:  { name: "Lamp Oil",      hint: "A full flask of harbour lamp oil. Smells of storms and oranges." },
  crank:     { name: "Crank Handle",  hint: "Fits the lamp's winding socket. Turns the lens, keeps the light honest." },
  cloth:     { name: "Lens Cloth",    hint: "Soft as a secret. For glass that has seen a hundred fogs." },
};

/** Draw one inventory object centred on (x, y) inside roughly a 64px box. */
export function drawItemIcon(ctx, id, x, y, t = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = "round";
  if (id === "letter") {
    ctx.rotate(-0.06);
    roundRect(ctx, -30, -20, 60, 42, 4, "#f4e8c8");
    poly(ctx, [[-30, -20], [30, -20], [0, 6]], "#e6d3a3");
    ctx.strokeStyle = "#b89a5e";
    ctx.lineWidth = 2;
    ctx.strokeRect(-30, -20, 60, 42);
    ellipse(ctx, 0, 4, 10, 10, "#8e2f3c");
    ellipse(ctx, -3, 1, 6, 6, "#f4e8c8");
    glow(ctx, 0, 4, 26, "rgba(255,220,150,0.8)", 0.3 + Math.sin(t * 2.4) * 0.08);
  } else if (id === "matches") {
    roundRect(ctx, -30, -14, 60, 30, 4, "#b8452e");
    roundRect(ctx, -30, -14, 60, 12, 4, "#e8a33d");
    ellipse(ctx, 0, 8, 9, 7, "#f4e8c8");
    ctx.strokeStyle = "#7a4a24";
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(14, -14); ctx.lineTo(26, -30); ctx.stroke();
    ellipse(ctx, 27, -32, 5, 6, "#c63d3d");
  } else if (id === "sardine") {
    const g = ctx.createLinearGradient(0, -14, 0, 14);
    g.addColorStop(0, "#dfeaf2");
    g.addColorStop(0.55, "#9db8cc");
    g.addColorStop(1, "#5e7f9c");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(-4, 0, 30, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    poly(ctx, [[22, 0], [38, -13], [38, 13]], "#7d9cb8");
    poly(ctx, [[-8, -11], [4, -20], [8, -10]], "#7d9cb8");
    ellipse(ctx, -22, -3, 4, 4, "#1c2733");
    ellipse(ctx, -23, -4, 1.4, 1.4, "#ffffff");
    ctx.strokeStyle = "rgba(40,70,100,0.6)";
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(-12, 0, 9, -1.1, 1.1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-26, 6); ctx.quadraticCurveTo(0, 12, 22, 3); ctx.stroke();
  } else if (id === "brassKey") {
    ctx.rotate(0.5);
    ctx.strokeStyle = "#e8b64c";
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(-18, 0, 13, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(34, 0); ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(24, 13); ctx.moveTo(34, 0); ctx.lineTo(34, 10); ctx.stroke();
    glow(ctx, 4, 0, 36, "rgba(255,205,100,0.8)", 0.28);
  } else if (id === "boatHook") {
    ctx.rotate(0.7);
    roundRect(ctx, -4, -34, 8, 62, 4, "#96602f");
    ctx.strokeStyle = "#c8d2dc";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.quadraticCurveTo(2, -48, 16, -46);
    ctx.quadraticCurveTo(26, -44, 24, -34);
    ctx.stroke();
    ctx.fillStyle = "#7a4a24";
    ctx.fillRect(-4, 18, 8, 6);
  } else if (id === "oilFlask") {
    const g = ctx.createLinearGradient(0, -26, 0, 26);
    g.addColorStop(0, "#f2c14e");
    g.addColorStop(1, "#c47b1e");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-7, -24);
    ctx.lineTo(7, -24);
    ctx.quadraticCurveTo(24, -8, 24, 10);
    ctx.quadraticCurveTo(24, 26, 0, 26);
    ctx.quadraticCurveTo(-24, 26, -24, 10);
    ctx.quadraticCurveTo(-24, -8, -7, -24);
    ctx.fill();
    roundRect(ctx, -9, -32, 18, 10, 3, "#7a4a24");
    ellipse(ctx, -9, 4, 6, 13, "rgba(255,246,220,0.55)");
    ellipse(ctx, 0, 12, 9, 7, "#8e2f3c");
    ellipse(ctx, -3, 10, 4.5, 4.5, "#f4e8c8");
  } else if (id === "crank") {
    ctx.strokeStyle = "#8a93a6";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-26, 18);
    ctx.lineTo(2, 18);
    ctx.lineTo(2, -14);
    ctx.lineTo(26, -14);
    ctx.stroke();
    ellipse(ctx, -26, 18, 9, 9, "#5e6a80");
    ellipse(ctx, -26, 18, 4, 4, "#2c3550");
    roundRect(ctx, 14, -22, 24, 16, 7, "#96602f");
  } else if (id === "cloth") {
    ctx.rotate(-0.12);
    poly(ctx, [[-28, -16], [22, -22], [30, 14], [-18, 22]], "#7fb3b0");
    poly(ctx, [[-28, -16], [22, -22], [8, 2], [-14, 4]], "#9cc8c4");
    ctx.strokeStyle = "rgba(240,255,252,0.8)";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.strokeRect(-22, -14, 44, 30);
    ctx.setLineDash([]);
    ellipse(ctx, 16, -8, 5, 5, "#ffd98a");
  }
  ctx.restore();
}
