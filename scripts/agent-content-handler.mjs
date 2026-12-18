// Accept-header negotiation used by src/proxy.ts to route agents to the Markdown pages.
export function preferredRepresentation(accept = "*/*") {
  const ranges = accept.toLowerCase().split(",").map((value) => {
    const [type, ...params] = value.trim().split(";");
    const rawQuality = params.find(param => param.trim().startsWith("q="))?.trim().slice(2);
    const quality = rawQuality === undefined ? 1 : /^(?:0(?:\.\d{0,3})?|1(?:\.0{0,3})?)$/.test(rawQuality) ? Number(rawQuality) : 0;
    return { type: type.trim(), quality };
  });
  function preference(type) {
    const candidates = ranges.map(range => ({
      quality: range.quality,
      specificity: range.type === type ? 2 : range.type === "text/*" ? 1 : range.type === "*/*" ? 0 : -1,
    })).filter(range => range.specificity >= 0).sort((a, b) => b.specificity - a.specificity || b.quality - a.quality);
    return candidates[0] ?? { quality: 0, specificity: -1 };
  }
  const html = preference("text/html");
  const markdown = preference("text/markdown");
  if (!html.quality && !markdown.quality) return null;
  return markdown.quality > html.quality || (markdown.quality === html.quality && markdown.specificity > html.specificity) ? "markdown" : "html";
}
