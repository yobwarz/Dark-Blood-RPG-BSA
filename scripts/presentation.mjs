/** Apenas apresentação: não substitui ouvintes, documentos ou controles do Beaver's. */
export function styleCrafting(app, html) {
  if (game.system.id !== "sangue-escuro") return;
  const roots = new Set([html?.jquery ? html[0] : html,
    app.element?.jquery ? app.element[0] : app.element]);
  for (const root of roots) {
    if (!root?.querySelectorAll) continue;
    const nodes = [...root.querySelectorAll(".beavers-crafting")];
    if (root.matches?.(".beavers-crafting")) nodes.unshift(root);
    if (nodes.length || app.options?.classes?.includes("beavers-crafting")) root.classList.add("bsa-interface");
    for (const node of nodes) node.classList.add("bsa-interface");
  }
}

// O Beaver's procura .item-name; as fichas nativas usam .se-item-info.
export function markCrafted(app, html) {
  if (game.system.id !== "sangue-escuro" || !game.modules.get("beavers-crafting")?.active || !app.actor) return;
  const root = html?.jquery ? html[0] : html;
  if (!root?.querySelectorAll) return;
  const enabled = game.settings.get("beavers-crafting", "separateCraftedItems") !== "none";
  for (const row of root.querySelectorAll(".se-linha-item[data-item-id]")) {
    row.querySelectorAll(".bsa-crafted").forEach(node => node.remove());
    const item = app.actor.items.get(row.dataset.itemId);
    if (!enabled || !item?.flags?.["beavers-crafting"]?.crafted) continue;
    const label = row.querySelector(".se-item-info strong");
    if (!label) continue;
    const badge = document.createElement("span");
    badge.className = "bsa-crafted";
    badge.textContent = " · Fabricado";
    label.append(badge);
  }
}
