// pure utility for parsing mentions from HTML
export function extractMentionedUserIds(html: string): string[] {
  // Matches <span data-type="mention" data-id="..."> OR <span data-id="..." data-type="mention">
  // We use a broader regex that specifically picks out data-id from spans that have data-type="mention"
  const regex = /<span [^>]*data-type="mention"[^>]*data-id="([^"]+)"/g;
  const regexAlternative = /<span [^>]*data-id="([^"]+)"[^>]*data-type="mention"/g;
  
  const ids: string[] = [];
  let match;
  
  // Try both orders (common in different TipTap versions or browser sanitizers)
  while ((match = regex.exec(html)) !== null) {
    if (!ids.includes(match[1])) ids.push(match[1]);
  }
  
  // Reset index before running alternative order
  while ((match = regexAlternative.exec(html)) !== null) {
    if (!ids.includes(match[1])) ids.push(match[1]);
  }
  
  return ids;
}
