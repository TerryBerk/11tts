export function chunkText(text: string, maxLength = 2500): string[] {
  if (text.length <= maxLength) {
    return [text];
  }

  const chunks: string[] = [];
  let currentChunk = "";

  // Split by sentences first to avoid cutting in the middle of a sentence
  const sentences = text.match(/[^.!?]+[.!?]+|[^\s]+$/g) || [text];

  for (const sentence of sentences) {
    if ((currentChunk + sentence).length > maxLength) {
      if (currentChunk) {
        chunks.push(currentChunk.trim());
        currentChunk = "";
      }

      // If a single sentence is too long, we must split it by words or arbitrary length
      if (sentence.length > maxLength) {
        let remaining = sentence;
        while (remaining.length > 0) {
          const splitIndex = remaining.lastIndexOf(" ", maxLength);
          if (splitIndex > 0) {
            chunks.push(remaining.substring(0, splitIndex).trim());
            remaining = remaining.substring(splitIndex).trim();
          } else {
            // No spaces found, hard split
            chunks.push(remaining.substring(0, maxLength));
            remaining = remaining.substring(maxLength);
          }
        }
      } else {
        currentChunk = sentence;
      }
    } else {
      currentChunk += sentence;
    }
  }

  if (currentChunk) {
    chunks.push(currentChunk.trim());
  }

  return chunks;
}
