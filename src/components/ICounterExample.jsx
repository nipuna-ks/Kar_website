import React, { useContext } from "react";
import { LocalizedText, useSiteCopy } from "./SiteLanguage.jsx";
import TypewriterHeading from "./TypewriterHeading.jsx";
import { VisitorCountry } from "../visitor-country.js";
import { exampleCurrencyFormat } from "../example-currency.js";
import { iCounterExample, sumStatement } from "../icounter-example.js";

const productName = "iCounter";
function StatementGroup({ label, totalLabel, rows, amount }) {
  const { copy } = useSiteCopy();
  return (
    <table className="icounter-statement-group" aria-label={copy(label)}>
      <thead>
        <tr>
          <th scope="col"><LocalizedText message={label} /></th>
          <th scope="col"><span className="icounter-visually-hidden">Amount</span></th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([name, value]) => (
          <tr key={name}>
            <th scope="row"><LocalizedText message={name} /></th>
            <td><bdi>{amount(value)}</bdi></td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row"><LocalizedText message={totalLabel} /></th>
          <td><bdi>{amount(sumStatement(rows))}</bdi></td>
        </tr>
      </tfoot>
    </table>
  );
}

export default function ICounterExample() {
  const { locale } = useSiteCopy();
  const example = iCounterExample(useContext(VisitorCountry));
  const formatter = exampleCurrencyFormat(locale, example.currency);
  const margin = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 });

  return (
    <section className="icounter-example" id="icounter-example" aria-labelledby="icounter-heading">
      <div className="icounter-copy">
        <span className="icounter-eyebrow" translate="no">{productName}</span>
        <TypewriterHeading as="h2" id="icounter-heading">See how your workshop is performing</TypewriterHeading>
        <p>Enter your expenses and iCounter updates your accounts from your invoices and expense records. Use your profit and loss statement to see how much you earned and what it cost to run the workshop.</p>
      </div>
      <figure className="icounter-report">
        <figcaption>
          <div>
            <strong><span translate="no">{productName}</span>{" · "}<LocalizedText message="Profit and loss" /></strong>
            <span>November · From invoices and recorded expenses</span>
          </div>
          <span className="icounter-badge"><LocalizedText message="Example" /> {example.currency}</span>
        </figcaption>
        <div className="icounter-statement">
          <StatementGroup label="Income" totalLabel="Total income" rows={example.income} amount={formatter.format} />
          <StatementGroup label="Expenses" totalLabel="Total expenses" rows={example.expenses} amount={formatter.format} />
        </div>
        <dl className="icounter-results">
          <div>
            <dt>Profit before tax</dt>
            <dd><bdi>{formatter.format(example.profit)}</bdi></dd>
          </div>
          <div>
            <dt>Pre-tax profit margin</dt>
            <dd><bdi>{margin.format(example.margin)}</bdi></dd>
          </div>
        </dl>
      </figure>
    </section>
  );
}
