import React, { useId } from "react";
import countries from "../data/phone-countries.json";
import { checkRequiredText, nationalPhonePattern } from "../form-validation.js";
import { inspectionCentreBusinessType, maxQuoteQuantity, usd } from "../data/subscription-plans.js";

const businessTypes = [
  "Independent workshop", "Authorised dealer", "Parts manufacturer",
  "Importer, supplier or distributor", inspectionCentreBusinessType, "Fleet operator", "Other automotive business",
];

export function DemoInvoice({ plan, country, teamSize, total, offer, basePlanCents, discountedBasePlanCents, fairTradeDiscountCents, additionalUserCount, additionalUserRateCents, additionalUserTotalCents }) {
  return (
    <aside className="demo-invoice" aria-label="Order summary">
      <div className="demo-invoice-compact" aria-live="polite">
        {offer && <>
          <span>Monthly subscription</span><span>{usd(offer.monthlyBaseCents)}</span>
          <span>Inspection centre discount</span><span className="demo-invoice-discount">−{usd(offer.monthlyDiscountCents)}</span>
        </>}
        {!offer && <>
          {fairTradeDiscountCents > 0 ? <>
            <span>Plan fee before discount</span><span>{usd(basePlanCents)}</span>
            <span>Fair Trade Auto discount · FTADC26</span><span className="demo-invoice-discount">−{usd(fairTradeDiscountCents)}</span>
            <span>Discounted plan fee</span><span>{usd(discountedBasePlanCents)}</span>
          </> : <><span>Plan fee</span><span>{usd(basePlanCents)}</span></>}
          {additionalUserCount > 0 && <>
            <span>Additional users ({additionalUserCount} × {usd(additionalUserRateCents)})</span>
            <span>{usd(additionalUserTotalCents)}</span>
          </>}
        </>}
        <strong>{offer ? "Monthly total" : <>{plan.name} · Monthly total</>}</strong>
        <strong>{teamSize > 0 ? total : "—"}</strong>
      </div>
      <h4>Order summary</h4>
      <p><strong>{plan.name}</strong>{country && <> · {country}</>}</p>
      <dl className="demo-summary" aria-live="polite">
        <div><dt>Requested users</dt><dd>{teamSize || "—"}</dd></div>
        <div><dt>Users included</dt><dd>{plan.includedTeamSize}</dd></div>
        {offer && <>
          <div><dt>Monthly subscription</dt><dd>{usd(offer.monthlyBaseCents)}</dd></div>
          <div><dt>Inspection centre discount</dt><dd className="demo-invoice-discount">−{usd(offer.monthlyDiscountCents)}</dd></div>
        </>}
        {!offer && <>
          {fairTradeDiscountCents > 0 ? <>
            <div><dt>Plan fee before discount</dt><dd>{usd(basePlanCents)}</dd></div>
            <div><dt>Fair Trade Auto discount · FTADC26</dt><dd className="demo-invoice-discount">−{usd(fairTradeDiscountCents)}</dd></div>
            <div><dt>Discounted plan fee</dt><dd>{usd(discountedBasePlanCents)}</dd></div>
          </> : <div><dt>Plan fee</dt><dd>{usd(basePlanCents)}</dd></div>}
          {additionalUserCount > 0 && <div>
            <dt>Additional users ({additionalUserCount} × {usd(additionalUserRateCents)})</dt>
            <dd>{usd(additionalUserTotalCents)}</dd>
          </div>}
        </>}
        <div className="demo-invoice-total"><dt>Estimated monthly total</dt><dd>{teamSize > 0 ? total : "—"}</dd></div>
      </dl>
      {offer && <>
        <h4>Included roles</h4>
        <ul>{offer.roles.map(role => <li key={role}>{role}</li>)}</ul>
      </>}
      <p className="fine">Demo invoice · no charge</p>
    </aside>
  );
}

export default function DemoSubscriptionDetails({ step, details, setDetails, team, setTeam, includedUsers, registrationCountry, offer, discountCode, setDiscountCode, discountMessage, onApplyDiscountCode, editing, onNext, onBack }) {
  const id = useId();
  function update(field) {
    return event => setDetails(current => ({ ...current, [field]: event.target.value }));
  }

  return (
    <form className="demo-details-form" autoComplete="off"
      onInput={event => checkRequiredText(event.target, "Enter more than spaces.")}
      onSubmit={event => { event.preventDefault(); onNext(); }}>
      {step === "company" && (
        <>
          <label>Business name
            <input value={details.business} onChange={update("business")} maxLength={120} required />
          </label>
          <label>Business type
            <select value={details.type} onChange={update("type")} required>
              {businessTypes.map(type => <option key={type}>{type}</option>)}
            </select>
          </label>
          {details.type === inspectionCentreBusinessType && (
            <label>Country of business registration
              <select value={registrationCountry} onChange={update("registrationCountry")} required>
                <option value="">Select a country</option>
                {countries.map(({ iso, name }) => <option key={iso} value={iso}>{name}</option>)}
              </select>
            </label>
          )}
          {offer && <p className="fine">Sri Lanka inspection centre offer. Two users included: Admin Plus and Technician.</p>}
        </>
      )}
      {step === "person" && (
        <>
          <div className="demo-person-row">
            <label>First name
              <input value={details.firstName} onChange={update("firstName")} maxLength={120} required />
            </label>
            <label>Last name
              <input value={details.lastName} onChange={update("lastName")} maxLength={120} />
            </label>
          </div>
          <label>Work email
            <input type="email" inputMode="email" value={details.email} onChange={update("email")} maxLength={254} required />
          </label>
        </>
      )}
      {step === "phone" && (
          <div className="demo-person-row">
            <label>Dialling code
              <select value={details.phoneCountry} onChange={update("phoneCountry")}>
                {countries.map(({ iso, name, dial }) => <option key={iso} value={iso}>{name} ({dial})</option>)}
              </select>
            </label>
            <label>Mobile (optional)
              <input type="tel" inputMode="tel" value={details.phone} onChange={update("phone")}
                pattern={nationalPhonePattern} maxLength={25} />
            </label>
          </div>
      )}
      {step === "users" && (offer ? (
        <dl className="demo-summary">
          {offer.roles.map((role, index) => <div key={role}><dt>User {index + 1}</dt><dd>{role}</dd></div>)}
        </dl>
      ) : (
        <>
          <label>Number of users
            <input type="number" inputMode="numeric" min="1" max={maxQuoteQuantity} step="1"
              value={team} onChange={event => setTeam(event.target.value)} aria-describedby={id} required />
          </label>
          <small id={id}>Your plan includes {includedUsers} {includedUsers === 1 ? "user" : "users"}.</small>
          <div className="demo-discount-entry">
            <label htmlFor={id + "-fair-trade-code"}>Fair Trade Auto discount code
              <input id={id + "-fair-trade-code"} type="text" name="discountCode" value={discountCode}
                onChange={event => setDiscountCode(event.target.value)} maxLength={32}
                autoCapitalize="characters" autoComplete="off" placeholder="Enter code (sample: FTADC26)" />
            </label>
            <button className="button outline" type="button" onClick={onApplyDiscountCode}>Apply code</button>
            {discountMessage && <p className="demo-discount-message" role="status">{discountMessage}</p>}
            <small>For eligible Sri Lanka subscriptions. The discount is applied to the plan fee; additional-user charges remain separate.</small>
          </div>
        </>
      ))}
      <div className="actions">
        <button className="button outline" type="button" onClick={onBack}>{editing ? "Cancel edit" : "Back"}</button>
        <button className="button" type="submit">
          {editing && step !== "person" ? "Save and return to review" :
            step === "users" ? "Review details" :
            step === "phone" && !details.phone.trim() ? "Continue without mobile" : "Continue"}
        </button>
      </div>
    </form>
  );
}
