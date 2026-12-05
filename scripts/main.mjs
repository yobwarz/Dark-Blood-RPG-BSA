import { MODULE_ID, PAGE_ID, SangueEscuroAdapter, installInventoryBridge } from "./adapter.mjs";
import { prepareKnowledge, migrateKnowledge } from "./knowledge.mjs";
import { styleCrafting, markCrafted } from "./presentation.mjs";

// O registro acontece antes do ready do Crafting, inclusive para seus editores V2.
Hooks.on("preCreateItem", prepareKnowledge);
for (const hook of ["renderApplication", "renderCraftingApp", "renderApplicationV2", "renderActorSheet", "renderItemSheet"]) Hooks.on(hook, styleCrafting);
Hooks.on("renderActorSheet", markCrafted);
Hooks.on("renderApplicationV2", markCrafted);

Hooks.once("beavers-system-interface.init", () => {
  if (game.system.id !== "sangue-escuro") return;
  const bsi = globalThis.beaversSystemInterface;
  bsi.register(new SangueEscuroAdapter());
  installInventoryBridge(bsi);
});

Hooks.once("sangueEscuro.api", (api) => {
  if (game.system.id !== "sangue-escuro") return;
  api.registrarPagina({
    id: PAGE_ID, nome: "Fabricação", ordem: 80,
    template: `modules/${MODULE_ID}/templates/crafting.hbs`,
    contexto: () => ({ craftingAtivo: !!game.modules.get("beavers-crafting")?.active })
  });
  api.registrarPainelItem({
    id: "bsa-ferramenta", tipos: ["equipamento"],
    template: `modules/${MODULE_ID}/templates/tool.hbs`,
    contexto: (item) => ({
      ferramentaFisica: item.getFlag("sangue-escuro", "virtual") !== true,
      periciaFerramenta: item.getFlag(MODULE_ID, "periciaFerramenta") ?? "",
      periciasBsa: Object.fromEntries(Object.entries(CONFIG.SE.PERICIAS).map(([id, data]) => [id, data.nome]))
    })
  });
});

Hooks.once("ready", async () => {
  if (game.system.id !== "sangue-escuro") return;
  game.modules.get(MODULE_ID).api = Object.freeze({ adapter: globalThis.beaversSystemInterface, version: game.modules.get(MODULE_ID).version });
  if (!globalThis.beaversSystemInterface) ui.notifications.error("BSA Sangue Escuro: ative Beaver's System Interface.");
  try {
    const actors = [...game.actors];
    for (const scene of game.scenes) for (const token of scene.tokens) if (!token.actorLink && token.actor) actors.push(token.actor);
    const count = await migrateKnowledge(actors);
    if (count) ui.notifications.info(`BSA: ${count} receita(s)/projeto(s) aprendidos agora são conhecimento, sem ocupar compartimentos.`);
  } catch (error) {
    console.error(MODULE_ID, error);
    ui.notifications.error("BSA: não foi possível organizar todos os conhecimentos. Os registros foram preservados; recarregue a mesa para tentar novamente.");
  }
});
