// Both libraries are pinned and served locally. No request to the old blog is needed.
window.MathJax = {
  tex: {
    inlineMath: [['$', '$']],
    displayMath: [['$$', '$$'], ['\\[', '\\]']],
    processEscapes: true,
    packages: { '[+]': ['noerrors'] }
  },
  svg: { fontCache: 'local' },
  options: { processHtmlClass: 'imported-handout', ignoreHtmlClass: 'mermaid' }
};

document.addEventListener('DOMContentLoaded', async () => {
  if (!document.querySelector('.mermaid') || !window.mermaid) return;
  window.mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: 'neutral',
    fontFamily: getComputedStyle(document.body).fontFamily,
    flowchart: { useMaxWidth: false, htmlLabels: false } });
  for (const node of document.querySelectorAll('.imported-handout .mermaid')) {
    const original = node.textContent;
    try {
      await window.mermaid.run({ nodes: [node] });
      const svg = node.querySelector('svg');
      if (svg) {
        svg.style.maxWidth = 'none';
        svg.setAttribute('aria-label', document.documentElement.lang.startsWith('zh') ? '文章图表' : 'Article diagram');
        node.tabIndex = 0;
      }
    } catch (error) {
      node.textContent = original;
      console.error('Handout diagram could not be rendered.', error);
    }
  }
});
