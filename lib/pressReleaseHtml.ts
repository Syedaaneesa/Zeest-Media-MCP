const ALLOWED_TAGS = new Set([
  "p", "br", "strong", "b", "em", "i", "u", "s", "h1", "h2", "h3",
  "blockquote", "ul", "ol", "li", "a",
]);

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function inlineMarkup(value: string) {
  return value
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/__(.+?)__/g, "<strong>$1</strong>")
    .replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, "<em>$1</em>")
    .replace(/(?<!_)_([^_\n]+)_(?!_)/g, "<em>$1</em>");
}

function stripUnsafeHtml(value: string) {
  return value
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<\/?([a-z0-9-]+)(?:\s[^>]*)?>/gi, (full, rawTag: string) => {
      const tag = rawTag.toLowerCase();
      if (!ALLOWED_TAGS.has(tag)) return "";
      if (full.startsWith("</")) return `</${tag}>`;
      if (tag === "a") {
        const href = full.match(/href\s*=\s*["']([^"']+)["']/i)?.[1] || "";
        if (!/^(https?:|mailto:)/i.test(href)) return "<a>";
        return `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">`;
      }
      return tag === "br" ? "<br>" : `<${tag}>`;
    })
    .replace(/\son\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript\s*:/gi, "");
}

function looksLikeHtml(value: string) {
  return /<\/?(?:p|h[1-3]|ul|ol|li|strong|em|blockquote|a|br)\b/i.test(value);
}

function textToHtml(value: string) {
  const lines = value.replace(/\r\n?/g, "\n").split("\n");
  const blocks: string[] = [];
  let paragraph: string[] = [];
  let list: "ul" | "ol" | null = null;
  let items: string[] = [];

  const flushParagraph = () => {
    if (!paragraph.length) return;
    blocks.push(`<p>${inlineMarkup(paragraph.join(" ").trim())}</p>`);
    paragraph = [];
  };

  const flushList = () => {
    if (!list || !items.length) return;
    blocks.push(`<${list}>${items.map((item) => `<li>${inlineMarkup(item)}</li>`).join("")}</${list}>`);
    list = null;
    items = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushParagraph();
      flushList();
      continue;
    }

    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      flushParagraph();
      flushList();
      blocks.push(`<h${heading[1].length}>${inlineMarkup(escapeHtml(heading[2]))}</h${heading[1].length}>`);
      continue;
    }

    const bullet = line.match(/^[-*•]\s+(.+)$/);
    const numbered = line.match(/^\d+[.)]\s+(.+)$/);
    if (bullet || numbered) {
      flushParagraph();
      const nextList = bullet ? "ul" : "ol";
      if (list && list !== nextList) flushList();
      list = nextList;
      items.push(inlineMarkup(escapeHtml((bullet || numbered)![1])));
      continue;
    }

    flushList();
    paragraph.push(escapeHtml(line));
  }

  flushParagraph();
  flushList();
  return blocks.join("") || "<p><br></p>";
}

/** Convert MCP content into the HTML fragment used by the site's Quill editor. */
export function toPressReleaseHtml(value: string) {
  const source = value.trim().replace(/^```(?:html)?\s*/i, "").replace(/\s*```$/i, "");
  if (!source) return "<p><br></p>";
  return looksLikeHtml(source) ? stripUnsafeHtml(source) : textToHtml(source);
}
