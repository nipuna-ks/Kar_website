export const subscriptionPlans = {
  starter: {
    name: "Starter",
    includedTeamSize: 1,
    prices: { lk: 25, international: 35, premium: 65 },
    extraUserRates: { lk: 1500, international: 3500, premium: 6500 },
    lkFairTradeDiscountCents: 1000,
    audience: "For one person handling estimates, jobs and invoices.",
    focus: ["Customer and vehicle records", "Estimates and customer approvals", "Job cards, invoices and vehicle history"],
  },
  growth: {
    name: "Growth",
    includedTeamSize: 10,
    prices: { lk: 60, international: 65, premium: 130 },
    extraUserRates: { lk: 350, international: 650, premium: 1300 },
    lkFairTradeDiscountCents: 2500,
    audience: "For service teams sharing jobs, stock and customer updates.",
    focus: ["Technician assignments and progress updates", "Parts stock and job-level inventory", "Customer communication and business reporting"],
  },
  enterprise: {
    name: "Enterprise",
    includedTeamSize: 20,
    prices: { lk: 100, international: 95, premium: 290 },
    extraUserRates: { lk: 217, international: 317, premium: 967 },
    lkFairTradeDiscountCents: 3500,
    audience: "For businesses running large-scale operations.",
    focus: ["Role-based access across teams", "HRM and monthly payroll", "Procurement approvals up to purchase order"],
  },
};

export const inspectionCentreBusinessType = "Inspection and certification centre";

const sriLankaInspectionOffer = {
  name: "Inspection centre",
  includedTeamSize: 2,
  roles: ["Admin Plus", "Technician"],
  monthlyBaseCents: 2000,
  monthlyDiscountCents: 2000,
};

export function inspectionCentreOffer(registrationCountry, businessType) {
  if (registrationCountry !== "LK" || businessType !== inspectionCentreBusinessType) return null;
  return sriLankaInspectionOffer;
}

export const maxQuoteQuantity = 1_000_000;

export const usageItems = [
  ["estimates", "Estimates", [[50, 3], [100, 2], [200, 2]]],
  ["jobs", "Job cards", [[50, 5], [100, 4], [200, 4]]],
  ["proforma", "Pro forma invoices", [[50, 5], [100, 4], [200, 4]]],
  ["taxInvoices", "Tax / VAT invoices", [[50, 5], [100, 4], [200, 4]]],
  ["trialBalance", "Trial balance reports", [[0, 2000], [0, 3000], [0, 6000]]],
  ["profitLoss", "Profit and loss reports", [null, [0, 5000], [0, 9000]]],
  ["vatReturns", "Quarterly VAT return reports", [null, [0, 5000], [0, 9000]]],
  ["procurement", "Procurement approvals up to purchase order", [null, [600, 4], [1200, 3]]],
  ["goodsReceipts", "Goods received notes (GRNs)", [[200, 8], [600, 7], [1200, 6]]],
  ["vehicleVerification", "Vehicle verifications", [[0, 150], [0, 150], [0, 150]]],
  ["userVerification", "User verifications", [[0, 15], [0, 15], [0, 15]]],
  ["customerVerification", "Customer verifications", [[0, 15], [0, 15], [0, 15]]],
].map(([id, label, rates]) => ({ id, label, rates }));

export const includedFeatures = [
  ["Technician incentives", [true, true, true]],
  ["Customer relationship management (CRM)", [true, true, true]],
  ["Vehicle photos at check-in and check-out", [true, true, true]],
];

// Subscription amounts are stored and calculated in USD cents in every market.
export const subscriptionCurrency = "USD";

export function usd(cents) {
  return `${subscriptionCurrency} ${(cents / 100).toFixed(2)}`;
}

export function extraUserCents(plan, region) {
  return plan.extraUserRates[region];
}

export function fairTradeOfferCents(plan, region) {
  return region === "lk" ? plan.lkFairTradeDiscountCents : 0;
}

export function monthlyPrice(plan, region, teamSize = plan.includedTeamSize) {
  const users = quoteQuantity(teamSize);
  const extraUsers = Math.max(0, users - plan.includedTeamSize);
  return (plan.prices[region] * 100 + extraUsers * extraUserCents(plan, region)) / 100;
}

export function quoteQuantity(value) {
  const quantity = Number(value);
  return Number.isSafeInteger(quantity) && quantity >= 0 && quantity <= maxQuoteQuantity ? quantity : 0;
}
