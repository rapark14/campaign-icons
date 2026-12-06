/**
 * Campaign Icons: puts the module's spell icons and species portraits on matching items, and can put the old icons back.
 *
 * A spell matches by its Content Porter id (flags.content-porter.id) or else by its name. A species (type "race")
 * matches by id and name together (one book id can cover several variants, e.g. the WoW elves), then by id, then name. Each changed item remembers
 * its previous icon in flags.campaign-icons.prevImg, which Restore uses.
 * Covers world items, items on world actors, and Item compendiums (locked ones are unlocked for the change and locked
 * again). GM only. Also available as game.modules.get("campaign-icons").api.apply() / .restore().
 */
const ID = "campaign-icons";
const ROOT = `modules/${ID}/icons/`;
let MAP = null;
let SPECIES = null;

async function loadMap() {
  MAP ??= await (await fetch(`modules/${ID}/data/spells.json`)).json();
  SPECIES ??= await (await fetch(`modules/${ID}/data/species.json`)).json();
  return MAP;
}

function iconFor(it) {
  const pid = it.flags?.["content-porter"]?.id;
  const name = (it.name ?? "").trim().toLowerCase();
  if (it.type === "spell") {
    const key = MAP.byId[pid] ?? MAP.byName[name];
    return key ? `${ROOT}spells/${key}.png` : null;
  }
  if (it.type === "race") {
    const key = SPECIES.byKey[`${pid}|${name}`] ?? SPECIES.byId[pid] ?? SPECIES.byName[name];
    return key ? `${ROOT}species/${key}.png` : null;
  }
  return null;
}

/** The change for one item, or null. mode "apply" or "restore". */
function change(it, mode) {
  const prev = it.flags?.[ID]?.prevImg;
  if (mode === "restore") {
    if (prev === undefined) return null;
    return { _id: it._id ?? it.id, img: prev, [`flags.-=${ID}`]: null };
  }
  const img = iconFor(it);
  if (!img || it.img === img) return null;
  const u = { _id: it._id ?? it.id, img };
  if (prev === undefined) u[`flags.${ID}.prevImg`] = it.img ?? null;
  return u;
}

async function run(mode) {
  if (!game.user.isGM) return ui.notifications.warn("Campaign Icons: only a GM can change icons.");
  await loadMap();
  const out = { world: 0, actors: 0, packs: 0 };
  const note = ui.notifications.info(`Campaign Icons: ${mode === "apply" ? "updating" : "restoring"} icons...`, { permanent: true });
  try {
    const wu = game.items.contents.map(i => change(i.toObject(), mode)).filter(Boolean);
    if (wu.length) await Item.implementation.updateDocuments(wu);
    out.world = wu.length;
    for (const a of game.actors) {
      const au = a.items.contents.map(i => change(i.toObject(), mode)).filter(Boolean);
      if (au.length) { await a.updateEmbeddedDocuments("Item", au); out.actors += au.length; }
    }
    for (const pk of game.packs.filter(p => p.documentName === "Item")) {
      const idx = await pk.getIndex({ fields: ["type", "img", "flags.content-porter.id", `flags.${ID}.prevImg`] });
      const pu = idx.contents.map(e => change(e, mode)).filter(Boolean);
      if (!pu.length) continue;
      const wasLocked = pk.locked;
      if (wasLocked) await pk.configure({ locked: false });
      try {
        for (let i = 0; i < pu.length; i += 200) await Item.implementation.updateDocuments(pu.slice(i, i + 200), { pack: pk.collection });
      } finally {
        if (wasLocked) await pk.configure({ locked: true });
      }
      out.packs += pu.length;
    }
  } finally {
    note?.remove?.();
  }
  const n = out.world + out.actors + out.packs;
  ui.notifications.info(`Campaign Icons: ${n} item${n === 1 ? "" : "s"} ${mode === "apply" ? "updated" : "restored"} (world ${out.world}, on actors ${out.actors}, compendiums ${out.packs}).`);
  return out;
}

async function ask(mode) {
  const apply = mode === "apply";
  const ok = await foundry.applications.api.DialogV2.confirm({
    window: { title: "Campaign Icons" },
    content: apply
      ? "<p>Put the Campaign Icons spell icons and species portraits on every matching item: world items, items on actors, and Item compendiums.</p><p>Each item's current icon is saved, so <b>Restore</b> can put it back.</p>"
      : "<p>Put back the icons that items had before Campaign Icons changed them.</p>",
    yes: { label: apply ? "Apply icons" : "Restore icons" }, no: { label: "Cancel" }, rejectClose: false
  });
  if (ok) return run(mode);
}

/** Settings-menu entries: opening one asks, then runs. */
const menu = mode => class extends foundry.applications.api.ApplicationV2 {
  render() { ask(mode); return this; }
};

Hooks.once("init", () => {
  game.settings.registerMenu(ID, "apply", {
    name: "Spell and species icons", label: "Apply icons", icon: "fa-solid fa-wand-sparkles", restricted: true, type: menu("apply"),
    hint: "Puts this module's icons on every matching spell and species in the world and its compendiums. Old icons are saved."
  });
  game.settings.registerMenu(ID, "restore", {
    name: "Restore icons", label: "Restore icons", icon: "fa-solid fa-rotate-left", restricted: true, type: menu("restore"),
    hint: "Puts back the icons items had before Apply icons changed them."
  });
  game.modules.get(ID).api = { apply: () => run("apply"), restore: () => run("restore"), iconFor: it => (MAP ? iconFor(it) : null), loadMap };
});
