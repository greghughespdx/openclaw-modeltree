/**
 * Model Tree Plugin
 * 
 * Provides /modeltree command that displays all available models
 * in a tree format grouped by provider, with aliases shown.
 */

export default function register(api) {
  api.registerCommand({
    name: "modeltree",
    description: "Show all models in tree format with aliases",
    acceptsArgs: false,
    requireAuth: false,
    handler: (ctx) => {
      const modelsConfig = ctx.config?.agents?.defaults?.models ?? {};
      
      // Build a map: provider -> array of { model, alias? }
      const byProvider = new Map();
      
      for (const [key, entry] of Object.entries(modelsConfig)) {
        const slashIndex = key.indexOf("/");
        let provider;
        let model;
        
        if (slashIndex === -1) {
          provider = "default";
          model = key;
        } else {
          provider = key.slice(0, slashIndex).toLowerCase();
          model = key.slice(slashIndex + 1);
        }
        
        const list = byProvider.get(provider) ?? [];
        list.push({
          model,
          alias: entry?.alias?.trim() || undefined,
        });
        byProvider.set(provider, list);
      }
      
      // Sort providers and models
      const providers = [...byProvider.keys()].sort();
      
      if (providers.length === 0) {
        return { text: "No models configured.\n\nAdd models under agents.defaults.models in your config." };
      }
      
      // Build tree output - monospace code block for alignment
      const lines = ["Models:"];
      
      for (const provider of providers) {
        const models = byProvider.get(provider) ?? [];
        models.sort((a, b) => a.model.localeCompare(b.model));
        
        lines.push("");
        lines.push(`${provider}`);
        
        for (let i = 0; i < models.length; i++) {
          const { model, alias } = models[i];
          const isLast = i === models.length - 1;
          const branch = isLast ? "└─" : "├─";
          
          if (alias) {
            lines.push(`  ${branch} ${model} (${alias})`);
          } else {
            lines.push(`  ${branch} ${model}`);
          }
        }
      }
      
      lines.push("");
      lines.push("Switch: /model <alias> or /model <provider/model>");
      
      // Wrap in code block for monospace rendering
      return { text: "```\n" + lines.join("\n") + "\n```" };
    },
  });
}
