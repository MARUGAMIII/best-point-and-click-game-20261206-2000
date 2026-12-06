// ui.js — everything the player reads and clicks besides the painted scenes:
// the inventory strip, dialogue box, verb menu, cursor label, title and ending cards.

import { W, H, SCENE_H, ellipse, glow, poly, roundRect, roundRectPath, vGrad } from "./paint.js";
import { ITEMS, drawItemIcon } from "./items.js";
import { isMuted } from "./audio.js";

export const INV_Y = SCENE_H;
export const SLOT = 92;
export const SLOT_X0 = 196;

export function wrapText(ctx, text, maxWidth) {
  const words = text.split(" ");
  const lines = [];
  let current = "";
  for (const word of words) {
    const trial = current ? `${current} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else current = trial;
  }
  if (current) lines.push(current);
  return lines;
}

function panel(ctx, x, y, w, h, r = 16) {
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 6;
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, "rgba(24,30,58,0.94)");
  g.addColorStop(1, "rgba(13,18,40,0.96)");
  ctx.fillStyle = g;
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "rgba(255,214,150,0.55)";
  ctx.lineWidth = 2;
  roundRectPath(ctx, x, y, w, h, r);
  ctx.stroke();
}

const SPEAKER_COLOURS = {
  Mira: "#7fe0d4",
  Pell: "#ffb37a",
  "Captain Sorrel": "#ffd98a",
  "": "#c9d4f2",
};

/** The inventory strip: satchel label, object slots, objective and the small buttons. */
export function drawInventory(ctx, G, t) {
  vGrad(ctx, 0, INV_Y, W, H - INV_Y, [[0, "#232c52"], [0.12, "#171f42"], [1, "#0d1330"]]);
  ctx.fillStyle = "rgba(255,214,150,0.75)";
  ctx.fillRect(0, INV_Y, W, 3);
  // satchel plate
  roundRect(ctx, 22, INV_Y + 18, 152, 88, 14, "#96602f");
  roundRect(ctx, 22, INV_Y + 18, 152, 34, 14, "#7a4a24");
  ellipse(ctx, 98, INV_Y + 52, 15, 15, "#ffd98a");
  ellipse(ctx, 92, INV_Y + 48, 10, 10, "#96602f");
  ctx.fillStyle = "#ffe9bd";
  ctx.font = "bold 19px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("SATCHEL", 98, INV_Y + 88);
  // slots
  for (let i = 0; i < 8; i++) {
    const x = SLOT_X0 + i * (SLOT + 8);
    const y = INV_Y + 14;
    const id = G.inventory[i];
    const selected = id && G.selected === id;
    const hovered = id && G.hoverItem === id;
    roundRect(ctx, x, y, SLOT, 96, 14, selected ? "#3d4a86" : hovered ? "#2a3568" : "#1b2448");
    ctx.strokeStyle = selected ? "#ffd98a" : "rgba(255,214,150,0.35)";
    ctx.lineWidth = selected ? 3.4 : 1.8;
    roundRectPath(ctx, x, y, SLOT, 96, 14);
    ctx.stroke();
    if (id) {
      if (selected) glow(ctx, x + SLOT / 2, y + 42, 52, "rgba(255,214,130,0.8)", 0.4);
      drawItemIcon(ctx, id, x + SLOT / 2, y + 40, t);
      ctx.fillStyle = selected ? "#ffe9bd" : "#dbe4ff";
      ctx.font = "bold 14.5px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(ITEMS[id].name, x + SLOT / 2, y + 86);
    } else {
      ellipse(ctx, x + SLOT / 2, y + 44, 5, 5, "rgba(190,205,245,0.28)");
    }
  }
  // objective + buttons on the right
  const bx = 1024;
  ctx.fillStyle = "#ffd98a";
  ctx.font = "bold 15px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("✦ OBJECTIVE", bx, INV_Y + 30);
  ctx.fillStyle = "#e6ecff";
  ctx.font = "15.5px Georgia, serif";
  const objLines = wrapText(ctx, G.objectiveText, 236).slice(0, 3);
  objLines.forEach((l, i) => ctx.fillText(l, bx, INV_Y + 52 + i * 18));
  drawButton(ctx, G, "hotspots", 1024, INV_Y + 96, 108, 24, G.showHotspots ? "◉ Hotspots" : "◎ Hotspots (H)");
  drawButton(ctx, G, "sound", 1142, INV_Y + 96, 108, 24, isMuted() ? "♪ Sound off" : "♪ Sound on");
}

export function drawButton(ctx, G, id, x, y, w, h, label) {
  const hovered = G.mouse.x >= x && G.mouse.x <= x + w && G.mouse.y >= y && G.mouse.y <= y + h;
  roundRect(ctx, x, y, w, h, 9, hovered ? "#3d4a86" : "#232c52");
  ctx.strokeStyle = "rgba(255,214,150,0.5)";
  ctx.lineWidth = 1.6;
  roundRectPath(ctx, x, y, w, h, 9);
  ctx.stroke();
  ctx.fillStyle = "#ffe9bd";
  ctx.font = "bold 14px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(label, x + w / 2, y + h / 2 + 5);
  return { id, x, y, w, h };
}

export const BUTTONS = [
  { id: "hotspots", x: 1024, y: INV_Y + 96, w: 108, h: 24 },
  { id: "sound", x: 1142, y: INV_Y + 96, w: 108, h: 24 },
];

/** Sparkle markers over usable hotspots; only the hovered one wears a name plate,
 *  so the painting stays clean and a screenshot still reads at a glance. */
export function drawHotspotMarkers(ctx, G, hotspots, t) {
  if (!G.showHotspots) return;
  ctx.save();
  ctx.font = "bold 17px Georgia, serif";
  ctx.textAlign = "center";
  for (const hs of hotspots) {
    const cx = hs.x + hs.w / 2;
    const cy = hs.y + 18;
    const pulse = 0.8 + Math.sin(t * 3.4 + cx * 0.05) * 0.28;
    glow(ctx, cx, cy, 34, "rgba(255,220,150,0.95)", 0.55 * pulse);
    ctx.fillStyle = "#ffe9bd";
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + t * 0.7;
      const r = i % 2 === 0 ? 13 * pulse : 5;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    if (G.hover === hs) {
      const labelW = ctx.measureText(hs.name).width + 26;
      const lx = Math.max(8, Math.min(W - labelW - 8, cx - labelW / 2));
      const ly = Math.max(8, hs.y - 38);
      roundRect(ctx, lx, ly, labelW, 30, 15, "rgba(13,18,40,0.9)");
      ctx.strokeStyle = "rgba(255,214,150,0.8)";
      ctx.lineWidth = 1.8;
      roundRectPath(ctx, lx, ly, labelW, 30, 15);
      ctx.stroke();
      ctx.fillStyle = "#ffe9bd";
      ctx.fillText(hs.name, lx + labelW / 2, ly + 21);
    }
  }
  ctx.restore();
}

/** The dialogue subtitle: a compact bar at the foot of the scene, so the painted
 *  characters stay in view while they speak. Choices stack just above the bar. */
export function drawDialogue(ctx, G, t) {
  const d = G.dialogue;
  if (!d) return;
  const current = d.lines[d.index];
  const who = current.who;
  ctx.font = who ? "25px Georgia, serif" : "italic 24px Georgia, serif";
  const lines = wrapText(ctx, current.text, W - 330).slice(0, 2);
  const boxH = lines.length > 1 ? 96 : 68;
  const y = SCENE_H - boxH - 10;
  d.boxH = boxH;
  panel(ctx, 64, y, W - 128, boxH, 16);
  if (who) {
    ctx.font = "bold 19px Georgia, serif";
    const nameW = Math.max(92, ctx.measureText(who).width + 38);
    roundRect(ctx, 84, y + boxH / 2 - 17, nameW, 34, 16, SPEAKER_COLOURS[who] || "#ffd98a");
    ctx.fillStyle = "#1b2448";
    ctx.textAlign = "center";
    ctx.fillText(who, 84 + nameW / 2, y + boxH / 2 + 7);
  }
  ctx.fillStyle = who ? "#f4f0e2" : "#c9d4f2";
  ctx.font = who ? "25px Georgia, serif" : "italic 24px Georgia, serif";
  ctx.textAlign = "left";
  const textX = who ? 262 : 96;
  lines.forEach((l, i) => ctx.fillText(l, textX, y + (lines.length > 1 ? 40 : 44) + i * 31));
  const hasChoices = d.choices && d.index === d.lines.length - 1 && !d.choiceMade;
  if (hasChoices) {
    d.choices.forEach((choice, i) => {
      const cy = y - 14 - (d.choices.length - i) * 44;
      const hovered = G.mouse.x >= 262 && G.mouse.x <= W - 96 && G.mouse.y >= cy && G.mouse.y <= cy + 38;
      roundRect(ctx, 262, cy, W - 358, 38, 11, hovered ? "#c63d3d" : "#232c52");
      ctx.strokeStyle = "rgba(255,214,150,0.65)";
      ctx.lineWidth = 1.8;
      roundRectPath(ctx, 262, cy, W - 358, 38, 11);
      ctx.stroke();
      ctx.fillStyle = "#fff6e6";
      ctx.font = "bold 20px Georgia, serif";
      ctx.fillText(`›  ${choice.text}`, 282, cy + 26);
    });
  } else {
    ctx.fillStyle = "#ffd98a";
    ctx.font = "bold 17px Georgia, serif";
    ctx.textAlign = "right";
    const bob = Math.sin(t * 5) * 2;
    ctx.fillText("▸", W - 88, y + boxH - 14 + bob);
  }
}

export function dialogueChoiceAt(G, x, y) {
  const d = G.dialogue;
  if (!d || !d.choices || d.index !== d.lines.length - 1 || d.choiceMade) return -1;
  const barY = SCENE_H - (d.boxH || 68) - 10;
  for (let i = 0; i < d.choices.length; i++) {
    const cy = barY - 14 - (d.choices.length - i) * 44;
    if (x >= 262 && x <= W - 96 && y >= cy && y <= cy + 38) return i;
  }
  return -1;
}

/** The verb menu that opens on a hotspot: Look / Talk / Take / Open, big and clickable. */
export function drawVerbMenu(ctx, G) {
  const m = G.menu;
  if (!m) return;
  const verbs = m.hotspot.verbs;
  const w = 218;
  const rowH = 44;
  const h = verbs.length * rowH + 46;
  const x = Math.max(10, Math.min(W - w - 10, m.x - w / 2));
  const y = Math.max(10, Math.min(SCENE_H - h - 10, m.y - h - 18));
  m.box = { x, y, w, h, rowH };
  panel(ctx, x, y, w, h, 14);
  ctx.fillStyle = "#ffd98a";
  ctx.font = "bold 17px Georgia, serif";
  ctx.textAlign = "center";
  const title = m.hotspot.name.length > 24 ? `${m.hotspot.name.slice(0, 23)}…` : m.hotspot.name;
  ctx.fillText(title, x + w / 2, y + 28);
  verbs.forEach((verb, i) => {
    const ry = y + 40 + i * rowH;
    const hovered = G.mouse.x >= x + 8 && G.mouse.x <= x + w - 8 && G.mouse.y >= ry && G.mouse.y <= ry + rowH - 6;
    roundRect(ctx, x + 8, ry, w - 16, rowH - 6, 10, hovered ? "#c63d3d" : "#2a3568");
    ctx.fillStyle = "#fff6e6";
    ctx.font = "bold 20px Georgia, serif";
    ctx.fillText(verb, x + w / 2, ry + 26);
  });
}

export function verbAt(G, x, y) {
  const m = G.menu;
  if (!m || !m.box) return null;
  const { box } = m;
  if (x < box.x || x > box.x + box.w || y < box.y || y > box.y + box.h) return null;
  const i = Math.floor((y - box.y - 40) / box.rowH);
  return m.hotspot.verbs[i] || null;
}

/** The custom cursor: a brass ring that names whatever answers back. */
export function drawCursor(ctx, G, t) {
  const { x, y } = G.mouse;
  if (x < 0) return;
  ctx.save();
  const active = G.hover || G.hoverItem || G.menu;
  const r = active ? 15 + Math.sin(t * 6) * 2 : 11;
  glow(ctx, x, y, 34, "rgba(255,220,150,0.85)", active ? 0.5 : 0.28);
  ctx.strokeStyle = "#ffd98a";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ellipse(ctx, x, y, 3, 3, "#ffe9bd");
  if (G.selected) drawItemIcon(ctx, G.selected, x + 26, y + 26, t);
  const label = G.cursorLabel;
  if (label && !G.menu && !G.dialogue) {
    ctx.font = "bold 18px Georgia, serif";
    const w = ctx.measureText(label).width + 26;
    const lx = Math.max(8, Math.min(W - w - 8, x - w / 2));
    const ly = y > 90 ? y - 58 : y + 30;
    roundRect(ctx, lx, ly, w, 32, 15, "rgba(13,18,40,0.9)");
    ctx.strokeStyle = "rgba(255,214,150,0.7)";
    ctx.lineWidth = 1.6;
    roundRectPath(ctx, lx, ly, w, 32, 15);
    ctx.stroke();
    ctx.fillStyle = "#ffe9bd";
    ctx.textAlign = "center";
    ctx.fillText(label, lx + w / 2, ly + 22);
  }
  ctx.restore();
}

/** A short toast when something is gained or the objective changes. */
export function drawToast(ctx, G, t) {
  if (!G.toast || t > G.toast.until) return;
  const remain = G.toast.until - t;
  ctx.save();
  ctx.globalAlpha = Math.min(1, remain / 0.5);
  ctx.font = "bold 21px Georgia, serif";
  const w = ctx.measureText(G.toast.text).width + 52;
  panel(ctx, (W - w) / 2, 26, w, 48, 24);
  ctx.fillStyle = "#ffe9bd";
  ctx.textAlign = "center";
  ctx.fillText(G.toast.text, W / 2, 57);
  ctx.restore();
}

export function drawTitle(ctx, G, t) {
  ctx.fillStyle = "rgba(8,10,28,0.42)";
  ctx.fillRect(0, 0, W, SCENE_H);
  panel(ctx, 252, 92, 776, 402, 24);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd98a";
  ctx.font = "bold 21px Georgia, serif";
  ctx.fillText("✦  A POINT-AND-CLICK HARBOUR TALE  ✦", W / 2, 152);
  ctx.fillStyle = "#fff6e6";
  ctx.font = "bold 63px Georgia, serif";
  ctx.fillText("Mira and the", W / 2, 222);
  ctx.fillText("Moonlit Mail", W / 2, 290);
  ctx.fillStyle = "#c9d4f2";
  ctx.font = "italic 22px Georgia, serif";
  ctx.fillText("Light the harbour lamp before moonrise.", W / 2, 338);
  ctx.fillText("Deliver the sealed Moon Letter by hand.", W / 2, 370);
  const pulse = 0.85 + Math.sin(t * 3.2) * 0.15;
  ctx.save();
  ctx.globalAlpha = pulse;
  roundRect(ctx, W / 2 - 168, 402, 336, 58, 28, "#c63d3d");
  ctx.strokeStyle = "#ffd98a";
  ctx.lineWidth = 2.4;
  roundRectPath(ctx, W / 2 - 168, 402, 336, 58, 28);
  ctx.stroke();
  ctx.fillStyle = "#fff6e6";
  ctx.font = "bold 26px Georgia, serif";
  ctx.fillText("▶  Begin the evening", W / 2, 440);
  ctx.restore();
  ctx.fillStyle = "#9fb2dd";
  ctx.font = "17px Georgia, serif";
  ctx.fillText("Click hotspots to walk, look, talk and use  ·  click an object, then a hotspot, to combine", W / 2, 518);
  ctx.fillText("H shows hotspots  ·  M mutes  ·  right-click looks  ·  Esc closes menus", W / 2, 544);
}

export function drawEnding(ctx, G, t) {
  ctx.fillStyle = "rgba(8,10,28,0.46)";
  ctx.fillRect(0, 0, W, SCENE_H);
  panel(ctx, 302, 108, 676, 372, 24);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd98a";
  ctx.font = "bold 22px Georgia, serif";
  ctx.fillText("✦  THE LETTER IS DELIVERED  ✦", W / 2, 168);
  ctx.fillStyle = "#fff6e6";
  ctx.font = "bold 52px Georgia, serif";
  ctx.fillText("The Harbour Sleeps Safe", W / 2, 232);
  ctx.fillStyle = "#c9d4f2";
  ctx.font = "italic 21px Georgia, serif";
  ctx.fillText("The lamp turns. The Moonpost rests. Pell is already", W / 2, 282);
  ctx.fillText("telling the gulls how the sardine saved the coast.", W / 2, 312);
  const mins = Math.floor(G.elapsed / 60);
  const secs = Math.floor(G.elapsed % 60);
  ctx.fillStyle = "#ffe9bd";
  ctx.font = "bold 21px Georgia, serif";
  ctx.fillText(`Evening completed in ${mins}:${String(secs).padStart(2, "0")}  ·  ${G.actions} actions`, W / 2, 362);
  const pulse = 0.85 + Math.sin(t * 3.2) * 0.15;
  ctx.save();
  ctx.globalAlpha = pulse;
  roundRect(ctx, W / 2 - 150, 392, 300, 56, 28, "#c63d3d");
  ctx.strokeStyle = "#ffd98a";
  ctx.lineWidth = 2.4;
  roundRectPath(ctx, W / 2 - 150, 392, 300, 56, 28);
  ctx.stroke();
  ctx.fillStyle = "#fff6e6";
  ctx.font = "bold 24px Georgia, serif";
  ctx.fillText("↺  Play again", W / 2, 429);
  ctx.restore();
}
