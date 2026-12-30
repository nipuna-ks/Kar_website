import React, { useContext, useEffect, useId, useRef, useState } from "react";
import destinations from "../../account-links.json";
import { SubscriptionConnection } from "../visitor-country.js";
import { useSiteCopy } from "./SiteLanguage.jsx";
import GoogleSignInButton from "./GoogleSignInButton.jsx";
import PasswordField from "./PasswordField.jsx";
import AccountDemo from "./AccountDemo.jsx";
import TermsDocument, { termsVersion } from "./TermsDocument.jsx";

export const hasOnlineSignup = Boolean(destinations.signup || destinations.signupGoogle);

export default function SubscriptionSignup({ ready = false, openOnArrival = false, planHeadingId, planId, featured = false, demo = false }) {
  const dialog = useRef(null);
  const trigger = useRef(null);
  const termsDialog = useRef(null);
  const termsTrigger = useRef(null);
  const openedOnArrival = useRef(false);
  const heading = useId();
  const dialogId = useId();
  const [formVersion, setFormVersion] = useState(0);
  const [error, setError] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const formId = dialogId + "-email-form";
  const termsId = dialogId + "-terms";
  const checkboxId = termsId + "-accept";
  const { status } = useContext(SubscriptionConnection);
  const { copy } = useSiteCopy();
  const blocked = !demo && hasOnlineSignup && (status === "vpn" || status === "unavailable");
  const emailAvailable = !demo && Boolean(destinations.signup) && !blocked;
  const googleAvailable = !demo && Boolean(destinations.signupGoogle) && !blocked;

  useEffect(() => {
    if (!ready || blocked || !openOnArrival || openedOnArrival.current) return;
    openedOnArrival.current = true;
    dialog.current?.showModal();
  }, [ready, blocked, openOnArrival]);

  useEffect(() => {
    const viewport = window.visualViewport;
    const modal = dialog.current;
    if (!viewport || !modal) return;

    function fitVisibleViewport() {
      if (!modal.open) return;
      const keyboardReducedViewport = viewport.scale === 1 && window.innerHeight - viewport.height > 100;
      modal.toggleAttribute("data-compact-viewport", keyboardReducedViewport);
      if (!keyboardReducedViewport) return;

      modal.style.setProperty("--signup-visible-height", `${viewport.height}px`);
      modal.style.setProperty("--signup-visible-top", `${viewport.offsetTop}px`);
    }

    viewport.addEventListener("resize", fitVisibleViewport);
    viewport.addEventListener("scroll", fitVisibleViewport);
    return () => {
      viewport.removeEventListener("resize", fitVisibleViewport);
      viewport.removeEventListener("scroll", fitVisibleViewport);
      modal.removeAttribute("data-compact-viewport");
    };
  }, []);

  function submit(event) {
    if (!emailAvailable || !accepted || !event.currentTarget.elements.termsAccepted?.checked) {
      event.preventDefault();
      return;
    }
    const { password, confirmation } = event.currentTarget.elements;
    if (password.value === confirmation.value) {
      setError("");
      return;
    }
    event.preventDefault();
    setError("Passwords do not match. Enter the same password in both fields.");
    confirmation.focus();
  }

  function close() {
    dialog.current?.removeAttribute("data-compact-viewport");
    setError("");
    setAccepted(false);
    setFormVersion(version => version + 1);
    trigger.current?.focus();
  }

  const termsConsent = (
    <div className="signup-terms-consent">
      <div>
        <input id={checkboxId} form={emailAvailable ? formId : undefined}
          type="checkbox" name="termsAccepted" value="yes" required checked={accepted}
          onChange={event => setAccepted(event.target.checked)} />
        <label htmlFor={checkboxId}>{copy("I agree to the KARSTATION Terms and Conditions.")}</label>
      </div>
      <button className="signup-terms-link" type="button" ref={termsTrigger}
        aria-haspopup="dialog" aria-controls={termsId} onClick={() => {
          termsDialog.current?.showModal();
          setTermsOpen(true);
        }}>
        Read the Terms and Conditions
      </button>
    </div>
  );

  return (
    <>
      <button className={featured || (!planHeadingId && hasOnlineSignup) ? "button" : "button outline"}
        ref={trigger} type="button" disabled={blocked} aria-haspopup="dialog" aria-controls={dialogId}
        aria-describedby={planHeadingId} onClick={() => dialog.current?.showModal()}>
        Sign Up
      </button>
      <dialog className="connection-dialog subscription-signup" id={dialogId} ref={dialog}
        aria-labelledby={heading} onClose={close}>
        <div className="subscription-signup-heading">
          <h2 id={heading}>Create your KARSTATION account</h2>
          <button type="button" className="subscription-signup-close" aria-label={copy("Close signup")}
            onClick={() => dialog.current?.close()}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        {emailAvailable || googleAvailable ? (
          <div className="account-fields" tabIndex={0} role="region" aria-label={copy("Signup methods")}>
            {termsConsent}
            {googleAvailable && <GoogleSignInButton href={accepted ? destinations.signupGoogle : undefined} />}
            {googleAvailable && emailAvailable && <div className="account-divider">or use email</div>}
            {emailAvailable && (
              <form key={formVersion} id={formId} method="post" action={destinations.signup}
                onSubmit={submit} onInput={() => error && setError("")}>
                <fieldset>
                  <input type="hidden" name="termsVersion" value={termsVersion} />
                  <label htmlFor={dialogId + "-email"}>Email address</label>
                  <input id={dialogId + "-email"} type="email" name="email" inputMode="email"
                    autoComplete="email" maxLength={254} required />
                  <PasswordField label="Password" name="password" />
                  <p className="fine">Use at least 15 characters. A passphrase works well.</p>
                  <PasswordField label="Confirm password" name="confirmation" />
                  {error && <p role="alert">{copy(error)}</p>}
                  <button className="button" type="submit" disabled={!accepted}>Create account</button>
                </fieldset>
              </form>
            )}
          </div>
        ) : (
          <div className="account-fields">
            <AccountDemo key={formVersion} initialPlan={planId}
              termsConsent={termsConsent} termsAccepted={accepted} onRestart={() => setAccepted(false)} />
          </div>
        )}
      </dialog>
      <dialog id={termsId} className="connection-dialog signup-terms-dialog"
        aria-labelledby={termsId + "-heading"} ref={termsDialog} onClose={() => {
          setTermsOpen(false);
          termsTrigger.current?.focus();
        }}>
        <div className="signup-terms-heading">
          <h2 id={termsId + "-heading"}>KARSTATION Terms and Conditions</h2>
          <button type="button" className="signup-terms-close button outline"
            onClick={() => termsDialog.current?.close()}>Close</button>
        </div>
        {termsOpen && <div className="signup-terms-body" role="region" aria-label={copy("Terms and Conditions")} tabIndex={0}>
          <TermsDocument scheduleId={termsId + "-usage"} />
        </div>}
      </dialog>
    </>
  );
}
