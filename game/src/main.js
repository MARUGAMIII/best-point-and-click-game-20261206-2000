// main.js — the engine: game state, walking, clicking, dialogue flow and the frame loop.
// The story lives in story.js, the painting in scenes.js, the reading in ui.js.

import { W, H, SCENE_H, clamp } from "./paint.js";
import { paintPier, paintBoathouse, paintLampRoom } from "./scenes.js";
import { drawMira } from "./characters.js";
import { SCENES, OBJECTIVES, fallbackUse } from "./story.js";
import { ITEMS } from "./items.js";
import { drawInventory, drawDialogue, drawVerbMenu, drawCursor, drawToast, drawTitle, drawEnding, drawHotspotMarkers, dialogueChoiceAt, verbAt, BUTTONS, SLOT, SLOT_X0, INV_Y } from "./ui.js";
import { sfx, unlockAudio, toggleMute } from "./audio.js";
import { applyShot } from "./shots.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status");

function freshFlags() {
  return {
    metPell: false, pellFed: false, doorUnlocked: false,
    sardinesLeft: 2, hookTaken: false, oilTaken: false,
    catAwake: false, catFed: false, crankTaken: false,
    clothTaken: false, drawerOpen: false, matchesTaken: false,
    chartRead: false, lensClean: false, oilFilled: false,
    crankFitted: false, wound: false, lampLit: false,
    letterDelivered: false,
  };
}

const G = {
  scene: "pier",
  flags: freshFlags(),
  inventory: ["letter"],
  selected: null,
  player: { x: 452, facing: 1, walkPhase: 0, targetX: null, pending: null },
  mouse: { x: -100, y: -100 },
  hover: null,
  hoverItem: null,
  cursorLabel: "",
  menu: null,
  dialogue: null,
  title: true,
  ended: false,
  showHotspots: false,
  objectiveText: OBJECTIVES.start,
  toast: null,
  bellSwing: 0,
  actions: 0,
  elapsed: 0,
  started: false,

  has(id) { return this.inventory.includes(id); },
  give(id) {
    if (!this.inventory.includes(id)) this.inventory.push(id);
    this.toast = { text: `✦ Got the ${ITEMS[id].name}`, until: performance.now() / 1000 + 2.6 };
    sfx("pickup");
    statusEl.textContent = `Got the ${ITEMS[id].name}. ${ITEMS[id].hint}`;
  },
  remove(id) {
    this.inventory = this.inventory.filter((i) => i !== id);
    if (this.selected === id) this.selected = null;
  },
  objective(text) {
    this.objectiveText = text;
    this.toast = { text: "✦ New objective", until: performance.now() / 1000 + 2.2 };
  },
  say(lines, choices = null, onDone = null) {
    this.dialogue = { lines, index: 0, choices, choiceMade: false, onDone };
    this.menu = null;
    const first = lines[0];
    statusEl.textContent = first.who ? `${first.who}: ${first.text}` : first.text;
  },
  go(scene, x) {
    this.scene = scene;
    this.player.x = x;
    this.player.targetX = null;
    this.player.pending = null;
    this.menu = null;
    this.selected = null;
    statusEl.textContent = SCENES[scene].name;
  },
  ringBell() {
    this.bellSwing = 1;
    sfx("bell");
  },
  sfx(name) { sfx(name); },
  endGame() {
    this.ended = true;
    statusEl.textContent = "The letter is delivered. The harbour sleeps safe tonight.";
  },
};

function resetGame() {
  G.scene = "pier";
  G.flags = freshFlags();
  G.inventory = ["letter"];
  G.selected = null;
  G.player = { x: 452, facing: 1, walkPhase: 0, targetX: null, pending: null };
  G.menu = null;
  G.dialogue = null;
  G.title = false;
  G.ended = false;
  G.objectiveText = OBJECTIVES.start;
  G.actions = 0;
  G.elapsed = 0;
  G.started = true;
  intro();
}

function intro() {
  G.say([
    { who: "", text: "Dusk on the harbour pier. The moon is climbing, the lamp is dark, and the mail boat waits beyond the reef." },
    { who: "Mira", text: "One sealed letter for Captain Sorrel, one unlit lamp, and one ferryman who guards the key. Evening, harbour. Let's get you lit." },
  ]);
}

function visibleHotspots() {
  return SCENES[G.scene].hotspots.filter((hs) => !hs.visible || hs.visible(G));
}

function hotspotAt(x, y) {
  if (y > SCENE_H) return null;
  const list = visibleHotspots();
  for (let i = list.length - 1; i >= 0; i--) {
    const hs = list[i];
    if (x >= hs.x && x <= hs.x + hs.w && y >= hs.y && y <= hs.y + hs.h) return hs;
  }
  return null;
}

function itemAt(x, y) {
  if (y < INV_Y + 14 || y > INV_Y + 110) return null;
  for (let i = 0; i < G.inventory.length; i++) {
    const sx = SLOT_X0 + i * (SLOT + 8);
    if (x >= sx && x <= sx + SLOT) return G.inventory[i];
  }
  return null;
}

function walkTo(x, pending = null) {
  const scene = SCENES[G.scene];
  G.player.targetX = clamp(x, scene.minX, scene.maxX);
  G.player.pending = pending;
  if (Math.abs(G.player.targetX - G.player.x) < 6) {
    G.player.targetX = null;
    if (pending) { G.player.pending = null; pending(); }
  }
}

function actOn(hotspot, verb) {
  G.actions += 1;
  walkTo(hotspot.walkX, () => hotspot.act(verb, G));
}

function useOn(item, hotspot) {
  G.actions += 1;
  walkTo(hotspot.walkX, () => {
    const handled = hotspot.use ? hotspot.use(item, G) : false;
    if (!handled) fallbackUse(item, hotspot, G);
    if (G.selected === item && G.has(item)) G.selected = null;
  });
}

function advanceDialogue(choiceIndex = -1) {
  const d = G.dialogue;
  if (!d) return;
  sfx("click");
  if (choiceIndex >= 0 && d.choices && !d.choiceMade) {
    d.choiceMade = true;
    const reply = d.choices[choiceIndex].reply;
    d.lines = [...d.lines.slice(0, d.index + 1), ...reply];
    d.index += 1;
    return;
  }
  if (d.index < d.lines.length - 1) {
    d.index += 1;
    const current = d.lines[d.index];
    statusEl.textContent = current.who ? `${current.who}: ${current.text}` : current.text;
  } else {
    const onDone = d.onDone;
    G.dialogue = null;
    if (onDone) onDone();
  }
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

canvas.addEventListener("pointermove", (event) => {
  G.mouse = canvasPoint(event);
});

canvas.addEventListener("pointerleave", () => {
  G.mouse = { x: -100, y: -100 };
});

canvas.addEventListener("contextmenu", (event) => {
  event.preventDefault();
  if (G.title || G.ended || G.dialogue) return;
  const p = canvasPoint(event);
  const hs = hotspotAt(p.x, p.y);
  if (hs && hs.verbs.includes("Look")) { G.menu = null; actOn(hs, "Look"); }
});

canvas.addEventListener("pointerdown", (event) => {
  unlockAudio();
  const p = canvasPoint(event);
  G.mouse = p;
  if (event.button === 2) return;

  if (G.title) {
    G.title = false;
    G.started = true;
    sfx("bell");
    intro();
    return;
  }
  if (G.ended) {
    if (p.x >= W / 2 - 150 && p.x <= W / 2 + 150 && p.y >= 392 && p.y <= 448) resetGame();
    return;
  }

  for (const b of BUTTONS) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      if (b.id === "hotspots") G.showHotspots = !G.showHotspots;
      if (b.id === "sound") toggleMute();
      sfx("click");
      return;
    }
  }

  if (G.dialogue) {
    const choice = dialogueChoiceAt(G, p.x, p.y);
    advanceDialogue(choice);
    return;
  }

  if (G.menu) {
    const verb = verbAt(G, p.x, p.y);
    const hotspot = G.menu.hotspot;
    G.menu = null;
    if (verb) actOn(hotspot, verb);
    return;
  }

  const item = itemAt(p.x, p.y);
  if (item) {
    sfx("click");
    if (G.selected && G.selected !== item) {
      const other = G.selected;
      G.selected = null;
      G.say([{ who: "Mira", text: `The ${ITEMS[other].name} and the ${ITEMS[item].name} regard each other. Nothing in the story asks them to combine.` }]);
    } else if (G.selected === item) {
      G.selected = null;
      G.say([{ who: "Mira", text: ITEMS[item].hint }]);
    } else {
      G.selected = item;
      statusEl.textContent = `${ITEMS[item].name} selected. ${ITEMS[item].hint}`;
    }
    return;
  }
  if (p.y > SCENE_H) return;

  const hs = hotspotAt(p.x, p.y);
  if (hs) {
    if (G.selected) {
      const itemId = G.selected;
      useOn(itemId, hs);
    } else {
      sfx("click");
      G.menu = { hotspot: hs, x: p.x, y: p.y, box: null };
    }
    return;
  }

  // open ground: walk there
  G.selected = null;
  walkTo(p.x);
});

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key === "h") G.showHotspots = !G.showHotspots;
  else if (key === "m") { unlockAudio(); toggleMute(); }
  else if (key === "escape") { G.menu = null; G.selected = null; }
  else if (key === " " || key === "enter") {
    event.preventDefault();
    unlockAudio();
    if (G.title) { G.title = false; G.started = true; intro(); }
    else if (G.dialogue) advanceDialogue();
  } else if (key === "arrowleft" || key === "a") {
    if (!G.title && !G.dialogue) walkTo(G.player.x - 180);
  } else if (key === "arrowright" || key === "d") {
    if (!G.title && !G.dialogue) walkTo(G.player.x + 180);
  }
});

const PAINTERS = { pier: paintPier, boathouse: paintBoathouse, lamp: paintLampRoom };
let lastTime = performance.now() / 1000;
let stepClock = 0;

function frame() {
  const now = performance.now() / 1000;
  const dt = Math.min(0.05, now - lastTime);
  lastTime = now;
  const t = now;

  if (G.started && !G.ended && !G.title) G.elapsed += dt;
  if (G.bellSwing > 0) G.bellSwing = Math.max(0, G.bellSwing - dt * 0.45);

  // walking: brisk, with a leg swing and soft steps, so using things answers at once
  const player = G.player;
  if (player.targetX !== null && !G.dialogue) {
    const dx = player.targetX - player.x;
    const step = 360 * dt;
    if (Math.abs(dx) <= step) {
      player.x = player.targetX;
      player.targetX = null;
      player.walkPhase = 0;
      const pending = player.pending;
      player.pending = null;
      if (pending) pending();
    } else {
      player.x += Math.sign(dx) * step;
      player.facing = Math.sign(dx) || player.facing;
      player.walkPhase += dt * 11;
      stepClock += dt;
      if (stepClock > 0.34) { stepClock = 0; sfx("step"); }
    }
  } else {
    player.walkPhase = 0;
  }

  // hover + cursor label
  G.hover = G.title || G.ended ? null : hotspotAt(G.mouse.x, G.mouse.y);
  G.hoverItem = itemAt(G.mouse.x, G.mouse.y);
  if (G.hoverItem) G.cursorLabel = ITEMS[G.hoverItem].name;
  else if (G.hover && G.selected) G.cursorLabel = `Use ${ITEMS[G.selected].name} on ${G.hover.name}`;
  else if (G.hover) G.cursorLabel = G.hover.name;
  else G.cursorLabel = "";

  PAINTERS[G.scene](ctx, G, t);
  const scene = SCENES[G.scene];
  drawMira(ctx, player.x, scene.walkY, 1.1, player.facing, player.walkPhase, t, G.selected);
  drawHotspotMarkers(ctx, G, visibleHotspots(), t);
  drawInventory(ctx, G, t);
  drawDialogue(ctx, G, t);
  drawVerbMenu(ctx, G);
  drawToast(ctx, G, t);
  if (G.title) drawTitle(ctx, G, t);
  if (G.ended) drawEnding(ctx, G, t);
  drawCursor(ctx, G, t);

  requestAnimationFrame(frame);
}

const shotName = new URLSearchParams(window.location.search).get("shot");
if (shotName) applyShot(G, shotName);
window.__game = G;
requestAnimationFrame(frame);
