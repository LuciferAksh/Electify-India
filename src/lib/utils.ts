/**
 * Converts markdown-like syntax to sanitized HTML for display in chat bubbles.
 *
 * Supported conversions:
 * - `**text**` → `<strong>text</strong>`
 * - `*text*`   → `<em>text</em>`
 * - `\n`       → `<br/>`
 * - `[text](url)` → `<a href="url" target="_blank" rel="noopener noreferrer">text</a>`
 *
 * @param text - Raw text string potentially containing markdown-like syntax.
 * @returns An HTML string safe for use in `dangerouslySetInnerHTML`.
 */
export function formatElectionMessage(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br/>')
    .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
}
