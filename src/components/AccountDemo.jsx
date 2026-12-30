import React, { useContext, useEffect, useId, useRef, useState } from "react";
import GoogleSignInButton from "./GoogleSignInButton.jsx";
import PasswordField from "./PasswordField.jsx";
import { LocalizedText, useSiteCopy } from "./SiteLanguage.jsx";
import { legalDocumentUrl } from "../legal-translation.js";
import { termsVersion } from "./TermsDocument.jsx";
import countries from "../data/phone-countries.json";
import DemoSubscriptionDetails, { DemoInvoice } from "./DemoSubscriptionDetails.jsx";
import { extraUserCents, fairTradeOfferCents, inspectionCentreBusinessType, inspectionCentreOffer, monthlyPrice, quoteQuantity, subscriptionPlans, usd } from "../data/subscription-plans.js";
import { VisitorCountry, countryName, pricingRegion } from "../visitor-country.js";

const stages = ["Account", "Plan", "Details", "Payment"];
const screens = {
  account: ["Account details", 0],
  created: ["Congratulations!", 0],
  later: ["Checkout paused", 0],
  plan: ["Choose a plan", 1],
  company: ["Company details", 2],
  person: ["Contact details", 2],
  phone: ["Mobile number", 2],
  users: ["Number of users", 2],
  review: ["Review your subscription", 3],
  checkout: ["Card details", 3],
  paid: ["Demo payment confirmed", 3],
  activated: ["Free subscription confirmed", 3],
  "signed-in": ["Demo account", 0],
};
const previousDetail = { company: "plan", person: "company", phone: "person", users: "phone" };
const nextDetail = { company: "person", person: "phone", phone: "users", users: "review" };
const sampleDetails = {
  business: "Demo Auto Care",
  type: "Independent workshop",
  registrationCountry: null,
  firstName: "Alex",
  lastName: "Taylor",
  email: "demo@example.com",
  phoneCountry: "LK",
  phone: "",
};
const plans = Object.entries(subscriptionPlans);
const samplePassword = "Sample-passphrase-2026";

export default function AccountDemo({ signIn = false, initialPlan = "", termsConsent, termsAccepted = false, onRestart }) {
  const [step, setStep] = useState("account");
  const [planId, setPlanId] = useState(initialPlan);
  const [declined, setDeclined] = useState(false);
  const [editFromReview, setEditFromReview] = useState(null);
  const [cardReady, setCardReady] = useState(false);
  const [showCredentials, setShowCredentials] = useState(false);
  const [details, setDetails] = useState(sampleDetails);
  const [requestedTeam, setRequestedTeam] = useState(null);
  const [discountCode, setDiscountCode] = useState("");
  const [appliedDiscountCode, setAppliedDiscountCode] = useState("");
  const [discountMessage, setDiscountMessage] = useState("");
  const title = useRef(null);
  const paymentAction = useRef(null);
  const pauseKey = `karstation-demo-checkout-paused:${termsVersion}:${initialPlan || "signup"}`;
  const groupId = useId();
  const canContinue = signIn || termsAccepted;
  const country = useContext(VisitorCountry);
  const { language } = useSiteCopy();
  const region = pricingRegion(country);
  const plan = subscriptionPlans[planId];
  const isInspectionCentre = details.type === inspectionCentreBusinessType;
  const registrationCountry = details.registrationCountry ?? country;
  const offer = inspectionCentreOffer(registrationCountry, details.type);
  const billingPlan = offer ?? plan;
  const team = requestedTeam ?? String(plan?.includedTeamSize ?? "");
  const teamSize = offer?.includedTeamSize ?? quoteQuantity(team);
  const basePlanCents = plan ? Math.round(plan.prices[region] * 100) : 0;
  const fairTradeDiscountCents = !offer && plan && appliedDiscountCode === "FTADC26" && region === "lk"
    ? fairTradeOfferCents(plan, region)
    : 0;
  const discountedBasePlanCents = Math.max(0, basePlanCents - fairTradeDiscountCents);
  const additionalUserCount = !offer && plan ? Math.max(0, teamSize - plan.includedTeamSize) : 0;
  const additionalUserRateCents = !offer && plan ? extraUserCents(plan, region) : 0;
  const additionalUserTotalCents = additionalUserCount * additionalUserRateCents;
  const priceCents = offer
    ? offer.monthlyBaseCents - offer.monthlyDiscountCents
    : discountedBasePlanCents + additionalUserTotalCents;
  const price = plan || offer ? usd(priceCents) : "";
  const diallingCode = countries.find(({ iso }) => iso === details.phoneCountry)?.dial;
  const isDetails = Object.hasOwn(nextDetail, step);
  const invoiceVisible = isDetails || step === "review" || step === "checkout";
  const [currentTitle, stageIndex] = screens[step];
  const isOutcome = ["created", "later", "paid", "activated"].includes(step);
  const contact = [details.firstName, details.lastName].map(value => value.trim()).filter(Boolean).join(" ");

  useEffect(() => {
    try {
      if (!signIn && sessionStorage.getItem(pauseKey) === "1") setStep("later");
    } catch {
      // The demo can still run when browser storage is blocked.
    }
  }, [pauseKey, signIn]);

  useEffect(() => {
    if (!offer || appliedDiscountCode !== "FTADC26") return;
    setAppliedDiscountCode("");
    setDiscountMessage("This code cannot be combined with the Inspection Centre offer.");
  }, [offer, appliedDiscountCode]);

  useEffect(() => {
    if (step !== "account") title.current?.focus();
  }, [step]);

  useEffect(() => {
    if (step === "checkout" && cardReady) paymentAction.current?.focus();
  }, [cardReady, declined]);

  function startAgain() {
    onRestart?.();
    setPlanId(initialPlan);
    setDeclined(false);
    setEditFromReview(null);
    setCardReady(false);
    setShowCredentials(false);
    setDetails(sampleDetails);
    setRequestedTeam(null);
    setDiscountCode("");
    setAppliedDiscountCode("");
    setDiscountMessage("");
    setStep("account");
    requestAnimationFrame(() => title.current?.focus());
  }

  function useSampleAccount() {
    if (!canContinue) return;
    setStep(signIn ? "signed-in" : "created");
  }

  function continueCheckout() {
    try { sessionStorage.removeItem(pauseKey); } catch { /* Storage is optional. */ }
    setStep(plan ? "company" : "plan");
  }

  function pauseCheckout() {
    try { sessionStorage.setItem(pauseKey, "1"); } catch { /* Storage is optional. */ }
    setStep("later");
  }

  function openReviewEdit(destination) {
    setEditFromReview({ planId, details, requestedTeam });
    setStep(destination);
  }

  function cancelReviewEdit() {
    setPlanId(editFromReview.planId);
    setDetails(editFromReview.details);
    setRequestedTeam(editFromReview.requestedTeam);
    finishReviewEdit();
  }

  function toggleCredentials(show) {
    setShowCredentials(show);
    title.current?.focus();
  }

  function finishReviewEdit() {
    setEditFromReview(null);
    setStep("review");
  }

  function applyDiscountCode() {
    const code = discountCode.trim().toUpperCase();
    if (!code) {
      setAppliedDiscountCode("");
      setDiscountMessage("Enter your Fair Trade Auto discount code.");
    } else if (code !== "FTADC26") {
      setAppliedDiscountCode("");
      setDiscountMessage("That discount code isn’t recognised.");
    } else if (region !== "lk") {
      setAppliedDiscountCode("");
      setDiscountMessage("FTADC26 is available for Sri Lanka subscriptions.");
    } else if (offer) {
      setAppliedDiscountCode("");
      setDiscountMessage("This code cannot be combined with the Inspection Centre offer.");
    } else {
      setAppliedDiscountCode("FTADC26");
      setDiscountMessage("Fair Trade Auto discount applied to your monthly subscription.");
    }
  }

  return (
    <section className={invoiceVisible ? "account-demo demo-with-invoice" : "account-demo"} aria-label="KARSTATION account demo">
      <div className="demo-heading-line">
        <p className="demo-label">Demo mode</p>
        {!signIn && !isOutcome && (
          <div className="demo-progress">
            <p aria-current="step">{offer && stageIndex === 3 ? "Review" : stages[stageIndex]} · {stageIndex + 1} of {stages.length}</p>
            <div className="demo-progress-track" aria-hidden="true">
              {stages.map((stage, index) => <span key={stage} data-reached={index <= stageIndex} />)}
            </div>
          </div>
        )}
      </div>
      <div className={isOutcome ? "demo-title demo-title-outcome" : "demo-title"}>
        {isOutcome && <span aria-hidden="true">{step === "later" ? "Ⅱ" : "✓"}</span>}
        <h3 ref={title} tabIndex={-1}><LocalizedText message={step === "account" && signIn ? "Sign in with credentials" : currentTitle} /></h3>
      </div>
      {step === "account" && <p className="fine">
        {showCredentials ? "The demo uses preset credentials. Continue with the values shown." : "Sample only. No account or payment."}
      </p>}

      {step === "account" && (
        <div className="account-fields demo-credentials">
          {!signIn && termsConsent}
          {showCredentials ? (
            <>
              <label htmlFor={groupId + "-email"}>Email address</label>
              <input id={groupId + "-email"} type="email" value="demo@example.com" readOnly autoComplete="off" />
              <PasswordField label="Password" sample={samplePassword} />
              {!signIn && <PasswordField label="Confirm password" sample={samplePassword} />}
              <div className="actions">
                <button type="button" className="button outline" onClick={() => toggleCredentials(false)}>Back</button>
                <button type="button" className="button" disabled={!canContinue} onClick={useSampleAccount}>
                  {signIn ? "Sign in to demo account" : "Create demo account"}
                </button>
              </div>
            </>
          ) : (
            <>
              <GoogleSignInButton onClick={canContinue ? useSampleAccount : undefined} label="Continue with Google (demo)" />
              <button type="button" className="button outline" onClick={() => toggleCredentials(true)}>Use sample credentials</button>
            </>
          )}
        </div>
      )}

      {step === "signed-in" && (
        <>
          <p>Signed in as demo@example.com. This sample account has an active Growth subscription.</p>
          <dl className="demo-summary">
            <div><dt>Company</dt><dd>{sampleDetails.business}</dd></div>
            <div><dt>Subscription</dt><dd>Growth · Active (demo)</dd></div>
          </dl>
          <div className="actions">
            <a className="button" href="/account/signup/?demo=1">Preview a new subscription</a>
            <button className="button outline" type="button" onClick={startAgain}>Sign out of demo</button>
          </div>
        </>
      )}

      {step === "created" && (
        <>
          <p>Demo signup complete. You can review your subscription and monthly total before payment.</p>
          <div className="actions">
            <button className="button" type="button" onClick={continueCheckout}>Continue to checkout</button>
            <button className="button outline" type="button" onClick={pauseCheckout}>Checkout later</button>
          </div>
        </>
      )}

      {step === "later" && (
        <>
          <p>Resume in this tab when you’re ready.</p>
          <button className="button" type="button" onClick={continueCheckout}>Resume checkout</button>
        </>
      )}

      {step === "plan" && (
        <>
          <fieldset className="demo-plan-list">
            <legend>Monthly subscription</legend>
            {plans.map(([id, item]) => (
              <label className="demo-plan-option" key={id}>
                <input type="radio" name={groupId + "-plan"} value={id} checked={planId === id}
                  onChange={() => setPlanId(id)} />
                <span><strong>{item.name}</strong><br />{item.includedTeamSize} {item.includedTeamSize === 1 ? "user" : "users"} included</span>
                <span>{usd(Math.round(monthlyPrice(item, region) * 100))} / month</span>
              </label>
            ))}
          </fieldset>
          <div className="actions">
            {editFromReview ? (
              <>
                <button className="button outline" type="button" onClick={cancelReviewEdit}>Cancel edit</button>
                <button className="button" type="button" onClick={finishReviewEdit}>Save and return to review</button>
              </>
            ) : (
              <>
                <button className="button outline" type="button" onClick={() => setStep("created")}>Back</button>
                <button className="button" type="button" disabled={!plan} onClick={() => setStep("company")}>Continue to your details</button>
              </>
            )}
          </div>
        </>
      )}

      {invoiceVisible && (
        <div className="demo-order-layout">
          <DemoInvoice plan={billingPlan}
            country={countryName(isInspectionCentre ? registrationCountry : country)} teamSize={teamSize} total={price}
            offer={offer} basePlanCents={basePlanCents} discountedBasePlanCents={discountedBasePlanCents}
            fairTradeDiscountCents={fairTradeDiscountCents} additionalUserCount={additionalUserCount}
            additionalUserRateCents={additionalUserRateCents} additionalUserTotalCents={additionalUserTotalCents} />
          <div className="demo-order-content">
            {isDetails && (
              <DemoSubscriptionDetails key={step} step={step} details={details} setDetails={setDetails}
                team={team} setTeam={setRequestedTeam} includedUsers={billingPlan.includedTeamSize}
                registrationCountry={registrationCountry} offer={offer} discountCode={discountCode}
                setDiscountCode={value => { setDiscountCode(value); setAppliedDiscountCode(""); setDiscountMessage(""); }}
                discountMessage={discountMessage} onApplyDiscountCode={applyDiscountCode}
                editing={Boolean(editFromReview)} onBack={editFromReview ? cancelReviewEdit : () => setStep(previousDetail[step])}
                onNext={() => editFromReview && step !== "person" ? finishReviewEdit() : setStep(nextDetail[step])} />
            )}

            {step === "review" && (
              <>
                <dl className="demo-review">
                  <div>
                    <dt>Plan and users</dt>
                    <dd>{billingPlan.name} · {teamSize} {teamSize === 1 ? "user" : "users"}
                      {offer && <small>{offer.roles.join(" · ")}</small>}
                    </dd>
                    {!offer && <dd className="demo-review-edits">
                      <button type="button" className="demo-text-action" onClick={() => openReviewEdit("plan")}>Change plan</button>
                      <button type="button" className="demo-text-action" onClick={() => openReviewEdit("users")}>Edit users</button>
                    </dd>}
                  </div>
                  <div>
                    <dt>Company</dt>
                    <dd>{details.business.trim()}<small>{details.type}</small>
                      {isInspectionCentre && <small>{countryName(registrationCountry)}</small>}
                    </dd>
                    <dd className="demo-review-edits">
                      <button type="button" className="demo-text-action" onClick={() => openReviewEdit("company")}>Edit company</button>
                    </dd>
                  </div>
                  <div>
                    <dt>Contact</dt>
                    <dd>{contact}<small>{details.email.trim()}</small>{details.phone.trim() && <small>{diallingCode} {details.phone.trim()}</small>}</dd>
                    <dd className="demo-review-edits">
                      <button type="button" className="demo-text-action" onClick={() => openReviewEdit("person")}>Edit contact</button>
                    </dd>
                  </div>
                </dl>
                <p className="fine"><a className="text-link" href={legalDocumentUrl("/terms/?section=usage#usage-allowances", language)} target="_blank" rel="noopener noreferrer">Usage allowances and charges in the Terms and Conditions (opens in a new tab)</a></p>
                <div className="actions">
                  {offer ? (
                    <button className="button" type="button" onClick={() => setStep("activated")}>Confirm free subscription</button>
                  ) : (
                    <button className="button" type="button" onClick={() => setStep("checkout")}>Continue to payment</button>
                  )}
                </div>
              </>
            )}

            {step === "checkout" && (
              <>
                <div className="demo-card-fields" aria-label="Sample credit card details" role="group">
                  <div>
                    {declined ? <p className="fine" role="alert">Demo payment declined. You can retry.</p> :
                      <p className="fine">Use the sample card to test payment.</p>}
                  </div>
                  <label>Cardholder name<input value={cardReady ? "Demo Customer" : ""} placeholder="Sample cardholder" readOnly /></label>
                  <label>Card number<input value={cardReady ? "4242 4242 4242 4242" : ""} placeholder="•••• •••• •••• ••••" readOnly /></label>
                  <div className="demo-card-row">
                    <label>Expiry date<input value={cardReady ? "12/30" : ""} placeholder="MM/YY" readOnly /></label>
                    <label>Security code<input value={cardReady ? "123" : ""} placeholder="•••" readOnly /></label>
                  </div>
                </div>
                <div className="actions demo-payment-actions">
                  <button className="button outline" type="button" onClick={() => { setDeclined(false); setStep("review"); }}>Back</button>
                  {!cardReady ? (
                    <button className="button" type="button" onClick={() => setCardReady(true)}>Use sample card</button>
                  ) : (
                    <>
                      <button ref={paymentAction} className="button" type="button" onClick={() => { setDeclined(false); setStep("paid"); }}>
                        {declined ? "Retry demo payment" : "Simulate payment"}
                      </button>
                      {!declined && <button className="button outline demo-decline" type="button" onClick={() => setDeclined(true)}>Simulate decline</button>}
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {(step === "paid" || step === "activated") && (
        <>
          {step === "activated"
            ? <p>The demo subscription was confirmed without a card or payment.</p>
            : <p>The simulated {price} payment for {plan.name} succeeded.</p>}
          <dl className="demo-summary">
            <div><dt>Business</dt><dd>{details.business.trim()}</dd></div>
            <div><dt>Users</dt><dd>{teamSize}</dd></div>
            {offer && <div><dt>Included roles</dt><dd>{offer.roles.join(" · ")}</dd></div>}
            <div><dt>Monthly amount</dt><dd>{price}</dd></div>
          </dl>
          <div className="actions">
            <button className="button" type="button" onClick={startAgain}>Restart demo</button>
            <a className="button outline" href="/pricing/">Back to plans</a>
          </div>
        </>
      )}
    </section>
  );
}
