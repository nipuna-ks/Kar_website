import { exampleCurrency, exampleCurrencyScale } from "./example-currency.js";

const income = [
  ["Labour income", 1240000],
  ["Parts sales", 1860000],
];
const expenses = [
  ["Cost of parts sold", 1302000],
  ["Salaries", 690000],
  ["Rent and utilities", 285000],
  ["Other expenses", 113000],
];

export const sumStatement = rows => rows.reduce((sum, [, value]) => sum + value, 0);

export function iCounterExample(country) {
  const currency = exampleCurrency(country);
  const scale = exampleCurrencyScale(currency);
  const localise = rows => rows.map(([label, value]) => [label, Math.round(value * scale)]);
  const localIncome = localise(income);
  const localExpenses = localise(expenses);
  const revenue = sumStatement(localIncome);
  const profit = revenue - sumStatement(localExpenses);
  return { currency, income: localIncome, expenses: localExpenses, profit, margin: profit / revenue };
}
