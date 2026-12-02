import { isValidElement, type ReactNode } from "react";

const MAX_HEADING_LENGTH = 25;

function truncateWithEllipsis(
  text: string,
  maxLength: number = MAX_HEADING_LENGTH
): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + "…";
}

// Anchor id for a heading. Rendered MDX headings and the TOC must both use this.
export function headingId(text: string) {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");
}

export function nodeText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(nodeText).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return nodeText(node.props.children);
  return "";
}

// ~220 words per minute; inline JSX tags in the MDX don't count as words.
export function readingMinutes(content: string) {
  const words = content
    .replace(/<[^>]+>/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export function extractHeadings(content: string) {
  const headingRegex = /^(#{1,3})\s+(.+)$/gm;
  const headings = [];
  let match;

  while ((match = headingRegex.exec(content)) !== null) {
    const level = match[1].length;
    const rawTitle = match[2].trim();

    headings.push({
      id: headingId(rawTitle),
      title: truncateWithEllipsis(rawTitle),
      level,
    });
  }

  return headings;
}
