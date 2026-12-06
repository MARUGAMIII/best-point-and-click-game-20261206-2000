// story.js — the tale itself: every hotspot, verb, dialogue tree and puzzle step.
// Puzzles are solved from the story: a ferryman paid in sardine, a cat bribed off a
// toolbox, and a lamp lit in the keeper's own order — clean, oil, wind, flame.

const MIRA = "Mira";
const PELL = "Pell";
const SORREL = "Captain Sorrel";
const NARRATOR = "";

function line(who, text) { return { who, text }; }

export const OBJECTIVES = {
  start: "Light the harbour lamp before moonrise, then deliver the Moon Letter.",
  key: "Unlock the lighthouse door with Pell's brass key.",
  lamp: "Prepare the lamp: clean the lens, fill the oil, fit and wind the crank, then light the wick.",
  lit: "The lamp is lit! Take the Moon Letter down to Captain Sorrel on the pier.",
  done: "Delivered. The harbour sleeps safe tonight.",
};

function lampProgress(G) {
  const f = G.flags;
  const steps = [
    [f.lensClean, "lens cleaned"],
    [f.oilFilled, "oil filled"],
    [f.crankFitted && f.wound, "crank wound"],
  ];
  return steps.filter(([done]) => done).length;
}

function tryLightLamp(G) {
  const f = G.flags;
  if (f.lampLit) { G.say([line(MIRA, "She's burning steady and proud. The whole harbour can read by her.")]); return; }
  if (!G.has("matches")) {
    G.say([line(MIRA, "No matches in my pockets. Keepers keep them somewhere sensible — a drawer, perhaps.")]);
    return;
  }
  const missing = [];
  if (!f.lensClean) missing.push("the lens is still fogged with salt");
  if (!f.oilFilled) missing.push("the oil tank is empty");
  if (!f.crankFitted) missing.push("the crank handle is missing");
  else if (!f.wound) missing.push("the crank is fitted but not wound");
  if (missing.length) {
    G.sfx("denied");
    G.say([
      line(MIRA, "Not yet. The chart is strict about the order, and so is the lamp."),
      line(MIRA, `Still to do: ${missing.join("; ")}.`),
    ]);
    return;
  }
  f.lampLit = true;
  G.remove("matches");
  G.sfx("match");
  setTimeout(() => G.sfx("lamp"), 260);
  G.objective(OBJECTIVES.lit);
  G.say([
    line(NARRATOR, "The match kisses the wick. For one held breath, nothing —"),
    line(NARRATOR, "— then the great lens catches, turns, and throws a road of light across the water."),
    line(MIRA, "There she is. Come home, Moonpost. I've a letter with your name on it, Captain."),
  ]);
}

const pierHotspots = [
  {
    id: "boathouse", name: "Boathouse door", x: 132, y: 348, w: 112, h: 162, walkX: 300,
    verbs: ["Open", "Look"],
    act(verb, G) {
      if (verb === "Look") G.say([line(MIRA, "The boathouse: lamp oil, tools, one cat, and every parcel the tide ever delayed.")]);
      else { G.sfx("door"); G.go("boathouse", 1040); }
    },
  },
  {
    id: "crate", name: "Sardine crate", x: 416, y: 484, w: 124, h: 80, walkX: 478,
    verbs: ["Take sardine", "Look"],
    act(verb, G) {
      if (verb === "Look") {
        G.say([line(MIRA, G.flags.sardinesLeft > 0
          ? "Silver sardines on crushed ice, shining like loose change. The harbour's hardest currency."
          : "Just ice now. The harbour's economy has been thoroughly spent.")]);
        return;
      }
      if (G.has("sardine")) { G.say([line(MIRA, "One sardine at a time. I am a postkeeper, not a fishmonger.")]); return; }
      if (G.flags.sardinesLeft <= 0) { G.say([line(MIRA, "Empty. Every last sardine has gone to a good cause.")]); return; }
      G.flags.sardinesLeft -= 1;
      G.give("sardine");
      G.say([line(MIRA, "One silver sardine, cold as a coin. Somebody on this pier will trade almost anything for it.")]);
    },
  },
  {
    id: "telescope", name: "Brass telescope", x: 548, y: 352, w: 122, h: 196, walkX: 606,
    verbs: ["Look through", "Look"],
    act(verb, G) {
      if (verb === "Look") { G.say([line(MIRA, "Old Tomas's telescope. He swore he once saw tomorrow through it, and it was raining.")]); return; }
      G.say(G.flags.lampLit
        ? [line(MIRA, "Through the glass: the Moonpost, riding my light straight into harbour. Beautiful.")]
        : [
            line(MIRA, "Through the glass... there. The Moonpost, standing off the reef, waiting for a light that isn't lit."),
            line(MIRA, "No light, no landing. No landing, no letter delivered. Right. To work."),
          ]);
    },
  },
  {
    id: "bell", name: "Tide bell", x: 688, y: 330, w: 118, h: 196, walkX: 712,
    verbs: ["Ring", "Look"],
    act(verb, G) {
      if (verb === "Look") { G.say([line(MIRA, "The tide bell. Ring it, and the ferryman answers. He has never once been late, or dry.")]); return; }
      G.ringBell();
      G.say(G.flags.pellFed
        ? [line(PELL, "Aye, aye! Bell heard, ferryman present, sardine remembered fondly!")]
        : [
            line(NARRATOR, "The bell rolls out over the water, and something large and orange heaves itself onto the pier."),
            line(PELL, "Evening, postkeeper. Mind the claw. It's ceremonial."),
          ]);
    },
  },
  {
    id: "pell", name: "Pell, the crab ferryman", x: 766, y: 432, w: 196, h: 140, walkX: 726,
    verbs: ["Talk", "Look"],
    act(verb, G) {
      if (verb === "Look") {
        G.say([line(MIRA, G.flags.pellFed
          ? "Pell, ferryman of the harbour, now officially the best-fed crab on the coast."
          : "Pell. Ferryman, key-keeper, and — judging by that claw — very proud of the lighthouse key.")]);
        return;
      }
      if (G.flags.lampLit) {
        G.say([
          line(PELL, "Look at that light! I ferried three gulls home by it already. Business is booming."),
          line(MIRA, "You earned your sardine, Pell."),
          line(PELL, "And I'd earn another, if the economy allowed. Take the letter to Sorrel, postkeeper. She's waiting."),
        ]);
        return;
      }
      if (G.flags.pellFed) {
        G.say([
          line(PELL, "Key's yours, lamp's yours, harbour's yours. Anything else is above my pay grade."),
          line(MIRA, "Your pay grade is one sardine."),
          line(PELL, "And worth every scale. Now go and light my harbour."),
        ]);
        return;
      }
      if (!G.flags.metPell) {
        G.flags.metPell = true;
        G.say([
          line(MIRA, "Evening, Pell. I need the lighthouse key. The lamp's dark and the Moonpost is standing off the reef."),
          line(PELL, "The key? This key? The one in my ceremonial claw?"),
          line(PELL, "Postkeeper, I have guarded this key through storm, fog and one very rude octopus. It does not simply... hand over."),
          line(MIRA, "What does it hand over for?"),
          line(PELL, "A silver sardine. Fresh. Shining. The harbour's hardest currency — and I am a crab of principle."),
        ], [
          { text: "\"A sardine. Of course.\"", reply: [line(PELL, "Principle, postkeeper. Principle and appetite, in that order. Mostly.")] },
          { text: "\"And if I just take it?\"", reply: [line(PELL, "Then the claw closes, the key sleeps, and we both watch the Moonpost wait. Your move.")] },
        ]);
        return;
      }
      G.say([
        line(PELL, "Sardine first, key second. The ancient order of the harbour."),
        line(MIRA, "I'm working on it, Pell."),
        line(PELL, "Work faster. The moon is not known for its patience."),
      ]);
    },
    use(item, G) {
      if (item === "sardine" && !G.flags.pellFed) {
        G.remove("sardine");
        G.flags.pellFed = true;
        G.give("brassKey");
        G.objective(OBJECTIVES.key);
        G.sfx("pickup");
        G.say([
          line(MIRA, "One silver sardine, Pell. Fresh, shining, principled."),
          line(PELL, "Oh. Oh, that's the good stuff. Postkeeper, you drive a hard bargain and I respect it enormously."),
          line(NARRATOR, "The great claw opens. The brass key drops into Mira's hand, warm as a coin from a pocket."),
          line(PELL, "Lighthouse door, big lock, mind the third stair. It squeaks in B-flat."),
        ]);
        return true;
      }
      if (item === "sardine") {
        G.say([line(PELL, "Another? Postkeeper, I am but one crab. Save it for a smaller, furrier negotiator.")]);
        return true;
      }
      if (item === "letter") {
        G.say([line(PELL, "That letter's for Sorrel, and Sorrel only. I don't read the post. Principle.")]);
        return true;
      }
      return false;
    },
  },
  {
    id: "lighthouseDoor", name: "Lighthouse door", x: 1058, y: 356, w: 102, h: 160, walkX: 1046,
    verbs: ["Open", "Look"],
    act(verb, G) {
      if (verb === "Look") {
        G.say([line(MIRA, G.flags.doorUnlocked
          ? "Unlocked and waiting. The third stair squeaks in B-flat, apparently."
          : "A stout door with a brass moon knocker and a lock the size of a plum. It wants its key.")]);
        return;
      }
      if (!G.flags.doorUnlocked) {
        G.sfx("denied");
        G.say([line(MIRA, "Locked fast. Pell guards the key like it owes him money. Which, in sardines, it does.")]);
        return;
      }
      G.sfx("door");
      G.go("lamp", 1046);
    },
    use(item, G) {
      if (item === "brassKey" && !G.flags.doorUnlocked) {
        G.flags.doorUnlocked = true;
        G.sfx("unlock");
        G.objective(OBJECTIVES.lamp);
        G.say([
          line(NARRATOR, "The key turns like it was oiled yesterday. Somebody has been caring for this lock."),
          line(MIRA, "Thank you, Pell. Right — up we go. Clean, oil, wind, flame."),
        ]);
        return true;
      }
      return false;
    },
  },
  {
    id: "boat", name: "The Moonpost", x: 330, y: 300, w: 290, h: 170, walkX: 560,
    verbs: ["Look"],
    act(verb, G) {
      G.say([line(MIRA, G.flags.lampLit
        ? "The Moonpost, safe alongside, smelling of tar, oranges and other people's news."
        : "The Moonpost, standing off the reef. Captain Sorrel won't risk the rocks without the lamp.")]);
    },
  },
  {
    id: "sorrel", name: "Captain Sorrel", x: 612, y: 356, w: 118, h: 202, walkX: 606,
    visible: (G) => G.flags.lampLit,
    verbs: ["Talk", "Look"],
    act(verb, G) {
      if (verb === "Look") { G.say([line(MIRA, "Captain Sorrel: forty years on this route, and she still waves at the lamp like an old friend.")]); return; }
      if (G.flags.letterDelivered) {
        G.say([line(SORREL, "Read it twice already. Some letters you keep by heart, postkeeper.")]);
        return;
      }
      G.say([
        line(SORREL, "Mira! That light of yours reached out and took my hand. Nearly wept, and I don't weep before supper."),
        line(MIRA, "Captain. I've something for you — carried all day, sealed in silver."),
        line(SORREL, "Then hand it over, love. Some of us have been waiting a whole tide."),
      ]);
    },
    use(item, G) {
      if (item === "letter" && G.flags.lampLit && !G.flags.letterDelivered) {
        G.remove("letter");
        G.flags.letterDelivered = true;
        G.objective(OBJECTIVES.done);
        G.sfx("lamp");
        G.say([
          line(NARRATOR, "Mira holds out the Moon Letter. Sorrel takes it with both hands, the way you take something alive."),
          line(SORREL, "\"For Sorrel, who always comes home.\" ...She remembered the harbour. She remembered me."),
          line(MIRA, "The post always gets through, Captain. It just needed a light to read the address by."),
          line(PELL, "And a sardine! History will record the sardine!"),
          line(NARRATOR, "Above them the lamp turns, steady and proud, and the whole harbour glows like a held breath let go."),
        ], null, () => G.endGame());
        return true;
      }
      return false;
    },
  },
];

const boathouseHotspots = [
  {
    id: "hook", name: "Boat hook", x: 356, y: 238, w: 104, h: 286, walkX: 430,
    visible: (G) => !G.flags.hookTaken,
    verbs: ["Take", "Look"],
    act(verb, G) {
      if (verb === "Look") { G.say([line(MIRA, "A boat hook: for reaching things that are high, far, or pretending not to hear you.")]); return; }
      G.flags.hookTaken = true;
      G.give("boatHook");
      G.say([line(MIRA, "Mine now. High shelves, beware.")]);
    },
  },
  {
    id: "shelf", name: "High shelf", x: 846, y: 120, w: 366, h: 96, walkX: 952,
    verbs: ["Reach", "Look"],
    act(verb, G) {
      if (G.flags.oilTaken) { G.say([line(MIRA, "Jars, wicks, and a label in Tomas's handwriting: \"DO NOT SHAKE.\" Noted.")]); return; }
      if (verb === "Look") { G.say([line(MIRA, "Lamp oil, up on the high shelf, exactly where a keeper with longer arms would put it.")]); return; }
      G.sfx("denied");
      G.say([
        line(MIRA, "Too high. I could climb the barrels, but the last keeper who did that is a cautionary tale."),
        line(MIRA, "Something long would do it. A hook, say."),
      ]);
    },
    use(item, G) {
      if (item === "boatHook" && !G.flags.oilTaken) {
        G.flags.oilTaken = true;
        G.give("oilFlask");
        G.sfx("pickup");
        G.say([
          line(NARRATOR, "The hook slides under the flask, coaxes it to the edge, and lowers it like a moon on a string."),
          line(MIRA, "Lamp oil, full to the brim. One step closer to a lit harbour."),
        ]);
        return true;
      }
      return false;
    },
  },
  {
    id: "biscuit", name: "Biscuit, the cat", x: 856, y: 366, w: 190, h: 96, walkX: 884,
    verbs: ["Talk", "Look"],
    act(verb, G) {
      if (G.flags.catFed) {
        G.say([line(MIRA, "Biscuit, post-sardine, is washing a paw with the air of a cat who has won.")]);
        return;
      }
      if (verb === "Look") { G.say([line(MIRA, "Biscuit. Asleep on the lamp-tools box, which is, of course, exactly where I need to be.")]); return; }
      G.flags.catAwake = true;
      G.sfx("meow");
      G.say([
        line(MIRA, "Biscuit. Biscuit. I need the crank handle, and you're lying on it like it owes you rent."),
        line(NARRATOR, "Biscuit opens one eye. The eye says: bribe me."),
        line(MIRA, "Right. Every negotiator on this pier takes the same currency."),
      ]);
    },
    use(item, G) {
      if (item === "sardine" && !G.flags.catFed) {
        G.remove("sardine");
        G.flags.catFed = true;
        G.flags.catAwake = true;
        G.sfx("meow");
        G.say([
          line(NARRATOR, "The sardine lands. Biscuit descends from the toolbox with the dignity of a queen leaving a throne."),
          line(MIRA, "Pleasure doing business. The toolbox is mine, the harbour is Pell's, the sardines are history."),
        ]);
        return true;
      }
      if (item === "boatHook") {
        G.say([line(MIRA, "Absolutely not. We do not hook the cat. We negotiate with the cat.")]);
        return true;
      }
      return false;
    },
  },
  {
    id: "toolbox", name: "Lamp-tools box", x: 836, y: 446, w: 210, h: 104, walkX: 940,
    verbs: ["Open", "Look"],
    act(verb, G) {
      if (verb === "Look") { G.say([line(MIRA, "\"LAMP TOOLS\", in Tomas's capitals. Inside: the crank handle, if a certain cat allows it.")]); return; }
      if (!G.flags.catFed) {
        G.flags.catAwake = true;
        G.sfx("meow");
        G.say([
          line(NARRATOR, "Mira lifts the lid a crack. A paw, unhurried and absolute, presses it shut again."),
          line(MIRA, "Understood. The toll is one sardine. It is always one sardine."),
        ]);
        return;
      }
      if (G.flags.crankTaken) { G.say([line(MIRA, "Screws, spare wicks, and a note: \"wind her gently.\" Noted, Tomas.")]); return; }
      G.flags.crankTaken = true;
      G.give("crank");
      G.say([line(MIRA, "The crank handle! Heavy, honest iron. The lamp will turn again tonight.")]);
    },
  },
  {
    id: "patience", name: "Boat Patience", x: 366, y: 340, w: 392, h: 150, walkX: 560,
    verbs: ["Look"],
    act(verb, G) {
      G.say([line(MIRA, "Patience, mid-repair since spring. Tomas paints her name fresh every year and sails her never. We all have our letters we don't send.")]);
    },
  },
  {
    id: "window", name: "Boathouse window", x: 84, y: 66, w: 268, h: 346, walkX: 300,
    verbs: ["Look"],
    act(verb, G) {
      G.say([line(MIRA, G.flags.lampLit
        ? "Through the glass, my light sweeping the water. I did that. Well — Pell, Biscuit and I did that."
        : "Through the glass: dusk, the reef, and the Moonpost waiting. The moon is climbing, Mira. Hurry kindly.")]);
    },
  },
  {
    id: "boathouseExit", name: "Door to the pier", x: 1142, y: 322, w: 116, h: 238, walkX: 1120,
    verbs: ["Open"],
    act(verb, G) { G.sfx("door"); G.go("pier", 300); },
  },
];

const lampHotspots = [
  {
    id: "lens", name: "Great lens", x: 560, y: 86, w: 364, h: 364, walkX: 700,
    verbs: ["Look", "Light the wick"],
    act(verb, G) {
      if (verb === "Light the wick") { tryLightLamp(G); return; }
      const f = G.flags;
      G.say([line(MIRA, f.lampLit
        ? "The great lens, turning slow and sure, throwing my light to every boat that needs it."
        : f.lensClean
          ? "Clean as a held breath. Now she just needs oil, a wound crank, and a flame."
          : "A hundred fogs have written on this glass. Salt, soot and seagull. She needs a proper clean before she can shine.")]);
    },
    use(item, G) {
      if (item === "cloth" && !G.flags.lensClean) {
        G.flags.lensClean = true;
        G.remove("cloth");
        G.sfx("pickup");
        G.say([
          line(NARRATOR, "Round and round, prism by prism, until the glass holds the moon like a cup holds water."),
          line(MIRA, `Clean. (${lampProgress(G)} of 3 preparations done.) Now: oil, crank, flame.`),
        ]);
        return true;
      }
      if (item === "matches") { tryLightLamp(G); return true; }
      if (item === "oilFlask") {
        G.say([line(MIRA, "Oil goes in the tank below, not on the glass. Even I know that, and I once polished a window with butter.")]);
        return true;
      }
      return false;
    },
  },
  {
    id: "tank", name: "Oil tank", x: 644, y: 386, w: 200, h: 74, walkX: 700,
    verbs: ["Look"],
    act(verb, G) {
      G.say([line(MIRA, G.flags.oilFilled
        ? "Full of lamp oil, smelling of storms and oranges. Ready to burn all night."
        : "Bone dry. A lamp without oil is just a very tall candleholder. The boathouse shelf should have a flask.")]);
    },
    use(item, G) {
      if (item === "oilFlask" && !G.flags.oilFilled) {
        G.flags.oilFilled = true;
        G.remove("oilFlask");
        G.sfx("pickup");
        G.say([
          line(NARRATOR, "The oil pours in a slow amber ribbon. Somewhere below, the harbour holds its breath."),
          line(MIRA, `Filled. (${lampProgress(G)} of 3 preparations done.)`),
        ]);
        return true;
      }
      return false;
    },
  },
  {
    id: "crankSocket", name: "Crank socket", x: 846, y: 396, w: 76, h: 64, walkX: 820,
    verbs: ["Wind", "Look"],
    act(verb, G) {
      if (verb === "Look") {
        G.say([line(MIRA, G.flags.crankFitted
          ? "The crank, fitted and ready. Wind her gently, the note said. Gently it is."
          : "An empty socket where the crank handle should be. The lamp can't turn without it — the tools box in the boathouse, perhaps.")]);
        return;
      }
      if (!G.flags.crankFitted) { G.sfx("denied"); G.say([line(MIRA, "Nothing to wind with. I need the crank handle first.")]); return; }
      if (G.flags.wound) { G.say([line(MIRA, "Wound tight and ticking softly, like a heart that knows its job.")]); return; }
      G.flags.wound = true;
      G.sfx("unlock");
      G.say([
        line(NARRATOR, "Click. Click. Click — the great lens shivers, and begins, very slowly, to turn."),
        line(MIRA, `Wound. (${lampProgress(G)} of 3 preparations done.) Now all she needs is a flame.`),
      ]);
    },
    use(item, G) {
      if (item === "crank" && !G.flags.crankFitted) {
        G.flags.crankFitted = true;
        G.remove("crank");
        G.sfx("unlock");
        G.say([line(MIRA, "Fitted. Now wind her — gently, as Tomas insists from beyond the toolbox.")]);
        return true;
      }
      return false;
    },
  },
  {
    id: "chart", name: "Keeper's chart", x: 322, y: 338, w: 206, h: 104, walkX: 425,
    verbs: ["Read", "Look"],
    act(verb, G) {
      G.flags.chartRead = true;
      G.say([
        line(NARRATOR, "Tomas's hand, firm as rope: \"To light her true — CLEAN the lens, OIL the tank, WIND the crank, then FLAME. In that order, every time.\""),
        line(MIRA, "Clean, oil, wind, flame. Even the lamp has a way it likes to be asked."),
      ]);
    },
  },
  {
    id: "drawer", name: "Chart-table drawer", x: 350, y: 446, w: 150, h: 56, walkX: 425,
    verbs: ["Open", "Look"],
    act(verb, G) {
      if (verb === "Look") { G.say([line(MIRA, "A drawer that sticks in damp weather, which is all weather, here.")]); return; }
      if (G.flags.matchesTaken) { G.say([line(MIRA, "String, sealing wax, and a button. The matches are already mine.")]); return; }
      G.flags.drawerOpen = true;
      G.flags.matchesTaken = true;
      G.give("matches");
      G.say([line(MIRA, "Matches! Dry, rattling, and exactly where a keeper would keep them. Tomas, you beautiful filing system.")]);
    },
  },
  {
    id: "clothRail", name: "Lens cloth", x: 962, y: 348, w: 128, h: 110, walkX: 1000,
    visible: (G) => !G.flags.clothTaken,
    verbs: ["Take", "Look"],
    act(verb, G) {
      if (verb === "Look") { G.say([line(MIRA, "The lens cloth, soft as a secret, embroidered with a tiny moon. Somebody loved this lamp.")]); return; }
      G.flags.clothTaken = true;
      G.give("cloth");
      G.say([line(MIRA, "Mine. Let's make that glass remember the moon.")]);
    },
  },
  {
    id: "lampWindow", name: "Lamp-room window", x: 58, y: 58, w: 254, h: 372, walkX: 300,
    verbs: ["Look"],
    act(verb, G) {
      G.say([line(MIRA, G.flags.lampLit
        ? "The whole harbour below, lit like a page I'm proud to have written."
        : "The harbour below, the reef, the waiting Moonpost. Everything depends on one flame, Mira. No pressure.")]);
    },
  },
  {
    id: "lampExit", name: "Stairs down", x: 1130, y: 308, w: 124, h: 240, walkX: 1100,
    verbs: ["Go down"],
    act(verb, G) { G.sfx("door"); G.go("pier", 1046); },
  },
];

export const SCENES = {
  pier: { name: "Harbour Pier", hotspots: pierHotspots, walkY: 556, minX: 120, maxX: 1160 },
  boathouse: { name: "The Boathouse", hotspots: boathouseHotspots, walkY: 560, minX: 110, maxX: 1160 },
  lamp: { name: "The Lamp Room", hotspots: lampHotspots, walkY: 560, minX: 130, maxX: 1140 },
};

/** Witty refusals for combinations the story does not want, so experimenting is rewarded. */
export function fallbackUse(item, hotspot, G) {
  const combos = {
    "letter+biscuit": "Biscuit does not read the post. Biscuit is the post's natural predator.",
    "letter+pell": "Pell salutes the letter and refuses it. Principle.",
    "sardine+lighthouseDoor": "The lock is not hungry. The lock is a lock.",
    "boatHook+pell": "We do not hook the ferryman. He has a claw and a long memory.",
    "matches+crate": "Absolutely not. The sardines have suffered enough.",
    "brassKey+biscuit": "Biscuit is not locked. Biscuit is merely closed for sardines.",
    "oilFlask+biscuit": "Oil on a cat is a story nobody wants to tell twice.",
    "crank+telescope": "The telescope does not wind. It merely judges, silently, from afar.",
  };
  const key = `${item}+${hotspot.id}`;
  G.sfx("denied");
  G.say([line(MIRA, combos[key] || "That won't help. The story wants something else here — and the story usually leaves clues.")]);
}
