// shots.js — screenshot presets (?shot=cover|lamp|boathouse|ending). Each one puts the
// real game into a genuine mid-story state — same code, same painting, same dialogue —
// so the maker's screenshots are honest renders of play, taken in a browser.

export function applyShot(G, name) {
  G.title = false;
  G.showHotspots = true;
  if (name === "cover") {
    G.scene = "pier";
    G.inventory = ["letter", "sardine"];
    G.flags.metPell = true;
    G.flags.sardinesLeft = 1;
    G.player.x = 566;
    G.player.facing = 1;
    G.mouse = { x: 856, y: 470 };
    G.objectiveText = "Light the harbour lamp before moonrise, then deliver the Moon Letter.";
    G.say([
      { who: "Pell", text: "One silver sardine for the lighthouse key, postkeeper. Principle, mostly." },
    ]);
  } else if (name === "lamp") {
    G.scene = "lamp";
    G.inventory = ["letter", "oilFlask", "crank", "cloth"];
    G.flags.doorUnlocked = true;
    G.flags.pellFed = true;
    G.flags.catFed = true;
    G.flags.oilTaken = true;
    G.flags.crankTaken = true;
    G.flags.clothTaken = true;
    G.flags.hookTaken = true;
    G.player.x = 512;
    G.player.facing = 1;
    G.mouse = { x: 742, y: 268 };
    G.objectiveText = "Prepare the lamp: clean the lens, fill the oil, fit and wind the crank, then light the wick.";
    G.say([
      { who: "Mira", text: "Clean, oil, wind, flame — in that order. Let's make you shine, old girl." },
    ]);
  } else if (name === "boathouse") {
    G.scene = "boathouse";
    G.inventory = ["letter", "sardine", "boatHook"];
    G.flags.hookTaken = true;
    G.flags.catAwake = true;
    G.player.x = 724;
    G.player.facing = 1;
    G.mouse = { x: 940, y: 412 };
    G.objectiveText = "Light the harbour lamp before moonrise, then deliver the Moon Letter.";
    G.say([
      { who: "Mira", text: "Biscuit, you're lying on the crank handle. …One sardine, then?" },
    ]);
  } else if (name === "ending") {
    G.scene = "pier";
    G.inventory = ["letter", "brassKey"];
    G.flags.lampLit = true;
    G.flags.pellFed = true;
    G.flags.doorUnlocked = true;
    G.flags.lensClean = true;
    G.flags.oilFilled = true;
    G.flags.crankFitted = true;
    G.flags.wound = true;
    G.flags.sardinesLeft = 0;
    G.player.x = 548;
    G.player.facing = 1;
    G.mouse = { x: 668, y: 452 };
    G.objectiveText = "The lamp is lit! Take the Moon Letter down to Captain Sorrel on the pier.";
    G.say([
      { who: "Captain Sorrel", text: "Mira! That light took my hand. Now — you had a letter for me?" },
    ]);
  }
}
