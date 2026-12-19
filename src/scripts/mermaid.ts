const selector =
  '#article pre[data-language="mermaid"], #article .mermaid-diagram';
let generation = 0;

async function renderDiagrams() {
  const current = ++generation;
  const diagrams = document.querySelectorAll<HTMLElement>(selector);
  if (!diagrams.length) return;

  const { default: mermaid } = await import("mermaid");
  if (current !== generation) return;
  const dark = document.documentElement.dataset.theme === "dark";
  const surface = getComputedStyle(document.documentElement)
    .getPropertyValue("--background")
    .trim();
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: "strict",
    theme: "base",
    themeVariables: {
      darkMode: dark,
      background: surface,
      fontFamily: 'system-ui, "PingFang SC", "Microsoft YaHei", sans-serif',
      fontSize: "15px",
      primaryColor: dark ? "#2e394f" : "#f1f5fa",
      primaryBorderColor: dark ? "#657796" : "#adbed3",
      primaryTextColor: dark ? "#eef3fa" : "#24354c",
      lineColor: dark ? "#99a9c0" : "#73849b",
      clusterBkg: dark ? "#233d42" : "#eff9f6",
      clusterBorder: dark ? "#46877d" : "#91c9ba",
      edgeLabelBackground: surface,
    },
    flowchart: {
      curve: "basis",
      padding: 11,
      nodeSpacing: 32,
      rankSpacing: 52,
      diagramPadding: 12,
      subGraphTitleMargin: { top: 8, bottom: 8 },
    },
    themeCSS: `
      .node rect.basic { rx: 9px; ry: 9px; }
      .cluster rect { rx: 14px; ry: 14px; }
      .nodeLabel, .cluster-label { font-weight: 500; }
      .edgeLabel, .edgeLabel p {
        font-size: 13px;
        color: ${dark ? "#c4cfdf" : "#46576d"};
        background-color: ${surface};
      }
      .edgeLabel p { padding: 1px 5px; }
      .flowchart-link { stroke-width: 1.4px; }
      .node.info rect.basic {
        fill: ${dark ? "#263f60" : "#e9f2ff"};
        stroke: ${dark ? "#638fc4" : "#83ade0"};
      }
      .node.pending rect.basic {
        fill: ${dark ? "#493c2b" : "#fff5e2"};
        stroke: ${dark ? "#b28c52" : "#d7aa63"};
      }
      .node.success rect.basic {
        fill: ${dark ? "#204940" : "#e3f6ef"};
        stroke: ${dark ? "#5ca592" : "#78bba7"};
      }
    `,
    suppressErrorRendering: true,
  });

  for (const [index, diagram] of diagrams.entries()) {
    const source = diagram.dataset.source ?? diagram.textContent.trim();
    try {
      const { svg } = await mermaid.render(
        `diagram-${current}-${index}`,
        source
      );
      if (current !== generation) return;
      const container = document.createElement("div");
      container.className = "mermaid-diagram not-prose";
      container.tabIndex = 0;
      container.dataset.source = source;
      container.innerHTML = svg;
      diagram.replaceWith(container);
      const width = container.querySelector("svg")?.viewBox.baseVal.width;
      if (width) container.style.setProperty("--diagram-width", width + "px");
    } catch (error) {
      reportError(error);
    }
  }
}

const observer = new MutationObserver(() =>
  renderDiagrams().catch(reportError)
);
document.addEventListener("astro:page-load", () => {
  observer.disconnect();
  if (!document.querySelector(selector)) return;
  observer.observe(document.documentElement, {
    attributeFilter: ["data-theme"],
  });
  renderDiagrams().catch(reportError);
});
document.addEventListener("astro:before-swap", () => {
  generation++;
  observer.disconnect();
});
