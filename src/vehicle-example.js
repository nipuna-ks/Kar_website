import { exampleCurrency, exampleCurrencyScale } from "./example-currency.js";

// Prefer registered vehicles in use. Sales and used listings are proxies
// where a comparable national fleet count by model is unavailable.
const examples = {
  AU: { model: "Toyota HiLux", plate: "AB 12 ••", basis: "fleet" },
  BR: { model: "Volkswagen Gol", plate: "ABC1D••", basis: "fleet" },
  CA: { model: "Ford F-150", plate: "ABCD •••", basis: "popularity" },
  DE: { model: "Volkswagen Golf", plate: "B · AB 12••", basis: "popularity" },
  FR: { model: "Renault Clio", plate: "AB-12•-CD", basis: "popularity" },
  GB: { model: "Ford Fiesta", plate: "AB24 C••", basis: "fleet" },
  IN: { model: "Maruti Suzuki Alto", plate: "MH 01 AB 12••", basis: "popularity" },
  JP: { model: "Honda N-BOX", plate: "品川 580 あ 12-••", basis: "popularity" },
  LK: { model: "Toyota Vitz", plate: "WP CAB-48••", basis: "popularity" },
  NZ: { model: "Toyota Corolla", plate: "ABC 1••", basis: "fleet" },
  US: { model: "Ford F-150", plate: "8ABC1••", basis: "fleet" },
  ZA: { model: "Toyota HiLux", plate: "AB 12 •• GP", basis: "popularity" },
};

export function vehicleExample(country) {
  return Object.hasOwn(examples, country) ? examples[country] : null;
}

export function repairExample(country) {
  const currency = exampleCurrency(country);
  const scale = exampleCurrencyScale(currency);
  const price = Math.max(1, Math.round(48500 * scale));
  return { vehicle: vehicleExample(country), currency, price };
}
