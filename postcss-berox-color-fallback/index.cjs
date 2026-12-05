const CHANNELS = {
  "--primary": "var(--primary-rgb)",
  "--canvas": "var(--canvas-rgb)",
  "--surface": "var(--surface-rgb)",
  "--line": "var(--line-rgb)",
  "--on-primary": "var(--on-primary-rgb)",
  "--content": "var(--content-rgb)",
  "--muted": "var(--muted-rgb)",
  "--danger": "var(--danger-rgb)",
  "--color-black": "0 0 0",
  "--color-white": "255 255 255",
};

const PATTERN =
  /^color-mix\(in oklab, var\((--[a-z-]+)\) ([\d.]+)%, transparent\)$/;

function fallbackValue(decl) {
  const match = PATTERN.exec(decl.value);

  if (!match || !CHANNELS[match[1]]) {
    return null;
  }

  return "rgb(" + CHANNELS[match[1]] + " / " + match[2] + "%)";
}

function plugin() {
  return {
    postcssPlugin: "postcss-berox-color-fallback",
    Once(root) {
      root.walkAtRules("supports", function (atRule) {
        if (atRule.params.indexOf("color-mix") === -1) {
          return;
        }

        const owner = atRule.parent;

        if (owner && owner.type === "rule") {
          atRule.each(function (decl) {
            if (decl.type !== "decl") {
              return;
            }

            const value = fallbackValue(decl);

            if (value === null) {
              return;
            }

            let existing = null;

            owner.each(function (node) {
              if (node.type === "decl" && node.prop === decl.prop) {
                existing = node;
              }
            });

            if (existing) {
              existing.value = value;
            } else {
              atRule.before({ prop: decl.prop, value: value });
            }
          });

          return;
        }

        if (owner && (owner.type === "root" || owner.type === "atrule")) {
          atRule.each(function (rule) {
            if (rule.type !== "rule") {
              return;
            }

            const copy = rule.clone();

            copy.removeAll();

            rule.each(function (decl) {
              if (decl.type !== "decl") {
                return;
              }

              const value = fallbackValue(decl);

              if (value !== null) {
                copy.append({ prop: decl.prop, value: value });
              }
            });

            if (copy.nodes.length > 0) {
              atRule.before(copy);
            }
          });
        }
      });
    },
  };
}

plugin.postcss = true;

module.exports = plugin;
