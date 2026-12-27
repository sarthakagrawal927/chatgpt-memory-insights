import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { expect, it } from "vitest";

it("keeps SVG style matching scoped to the selected child when Astro optimizes artwork", async () => {
  // Exercise Astro's actual SVGO dependency and its selector adapter.
  const fromAstro = createRequire(createRequire(import.meta.url).resolve("astro/package.json"));
  // The CommonJS entry bundles its own selectors. Astro uses the ESM implementation.
  const entry = new URL("../lib/svgo-node.js", pathToFileURL(fromAstro.resolve("svgo")));
  const { optimize } = await import(entry.href);
  const { data } = optimize(
    `<svg xmlns="http://www.w3.org/2000/svg">
      <style>.series > circle[data-kind="hot"] { fill: red }</style>
      <g class="series">
        <circle data-kind="hot" r="4"/>
        <circle data-kind="cold" r="3"/>
        <g><circle data-kind="hot" r="2"/></g>
      </g>
    </svg>`,
    { plugins: ["inlineStyles"] }
  );
  const circles = data.match(/<circle\b[^>]*>/g);
  expect(circles).toHaveLength(3);
  expect(circles[0]).toContain("fill:red");
  expect(circles[1]).not.toContain("fill:");
  expect(circles[2]).not.toContain("fill:");
});
