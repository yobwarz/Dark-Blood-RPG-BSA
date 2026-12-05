const CRAFTING = "beavers-crafting";
export const craftingActive = () => game.system.id === "sangue-escuro" && !!game.modules.get(CRAFTING)?.active;

// Ler flags diretamente: Crafting é opcional e seu escopo pode estar inativo.
export function isRecipe(item) {
  const subtype = item?.flags?.[CRAFTING]?.subtype;
  return subtype === "Recipe" || subtype === "recipe" ||
    (item?.type === "equipamento" && item?.system?.source === "Recipe");
}

export function prepareKnowledge(item) {
  if (!craftingActive() || item.parent?.documentName !== "Actor" || !item.parent.isOwner || !isRecipe(item)) return;
  item.updateSource({ "flags.sangue-escuro.virtual": true });
}

export async function migrateKnowledge(actors) {
  if (!craftingActive() || !game.user.isGM || (game.users.activeGM && game.users.activeGM.id !== game.user.id)) return 0;
  let count = 0;
  const seen = new Set();
  for (const actor of actors) {
    if (!actor?.isOwner || seen.has(actor.uuid)) continue;
    seen.add(actor.uuid);
    const changes = actor.items.filter(item => isRecipe(item) && item.flags?.["sangue-escuro"]?.virtual !== true)
      .map(item => ({ _id: item.id, "flags.sangue-escuro.virtual": true }));
    if (!changes.length) continue;
    await actor.updateEmbeddedDocuments("Item", changes);
    count += changes.length;
  }
  return count;
}
