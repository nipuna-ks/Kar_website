const chunkLength = 1200;

export function legalTranslationChunks(text) {
  const chunks = [];
  let remaining = text;
  while (remaining.length > chunkLength) {
    const window = remaining.slice(0, chunkLength);
    const punctuation = [...window.matchAll(/[.!?](?=\s)|\n\n/g)].at(-1);
    const sentenceEnd = punctuation ? punctuation.index + punctuation[0].length : 0;
    const whitespace = [...window.matchAll(/\s/g)].at(-1);
    const boundary = sentenceEnd >= chunkLength / 2
      ? sentenceEnd
      : whitespace?.index || chunkLength;
    chunks.push(remaining.slice(0, boundary).trim());
    remaining = remaining.slice(boundary).trimStart();
  }
  if (remaining) chunks.push(remaining);
  return chunks;
}

export async function translateLegalSections(sections, translate, signal) {
  const result = [];
  for (const section of sections) {
    const translated = [];
    for (const chunk of legalTranslationChunks(section)) {
      signal.throwIfAborted();
      const value = (await translate(chunk)).trim();
      signal.throwIfAborted();
      if (!value) return null;
      translated.push(value);
    }
    result.push(translated.join("\n"));
  }
  return result;
}

export function legalDocumentUrl(path, language) {
  if (!isLocalLanguage(language)) return path;
  const [target, fragment] = path.split("#", 2);
  return `${target}${target.includes("?") ? "&" : "?"}siteLanguage=${language}${fragment ? "#" + fragment : ""}`;
}

export function isLocalLanguage(language) {
  return /^[a-z]{2,3}(?:-Hant)?$/.test(language || "") && language !== "en";
}
