import sinhalaMessages from "./data/sinhala.json" with { type: "json" };

export function sinhalaCopy(message) {
  const key = message.trim();
  if (!Object.hasOwn(sinhalaMessages, key)) return message;
  return message.replace(key, () => sinhalaMessages[key]);
}
