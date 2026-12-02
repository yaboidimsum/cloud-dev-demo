const MAX_HEADING_LENGTH = 25;

function truncateWithEllipsis(
  text: string,
  maxLength: number = MAX_HEADING_LENGTH
): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + "…";
}

export function extractHeadings(content: string) {
  const headingRegex = /^(#{1,3})\s+(.+)$/gm;
  const headings = [];
  let match;

  while ((match = headingRegex.exec(content)) !== null) {
    const level = match[1].length;
    const rawTitle = match[2].trim();

    const id = rawTitle
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-");

    headings.push({
      id,
      title: truncateWithEllipsis(rawTitle),
      level,
    });
  }

  return headings;
}
