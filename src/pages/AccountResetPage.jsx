import React, { useEffect, useRef, useState } from "react";
import { useSiteCopy } from "../components/SiteLanguage.jsx";
import destinations from "../../account-links.json";
import {
  confirmPasswordReset,
  recoveryChannels,
  requestPasswordReset,
  verifyResetCode,
} from "../password-reset.js";

const resetEnabled = import.meta.env.VITE_ENABLE_PASSWORD_RESET === "true";
const minimumLength = 12;
const maximumLength = 128;

const stepCopy = {
  request: ["Forgot your password?", "Enter your sign-in email and choose how to receive your six-digit code."],
  choose: ["Choose a new password", "Use between {minimum} and {maximum} characters."],
  expired: ["Start a new reset request", "Your verification has expired. Request a new code to continue."],
  done: ["Password updated", "You can now log in with your new password."],
};

const errors = {
  "unavailable": "We couldn’t process your request. Please try again.",
  "timeout": "The request took too long. Please try again.",
  "rate-limited": "Too many attempts. Wait a few minutes and try again.",
  "invalid-code": "That code didn’t match. Enter the latest code and try again.",
  "password-rejected": "That password didn’t meet the account requirements. Try a different password.",
  "mismatch": "The two passwords must match.",
};

export default function AccountResetPage() {
  const { copy } = useSiteCopy();
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState("request");
  const [email, setEmail] = useState("");
  const [channel, setChannel] = useState("");
  const [challengeId, setChallengeId] = useState("");
  const [grant, setGrant] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [canResend, setCanResend] = useState(false);
  const submitting = useRef(false);
  const heading = useRef(null);
  const formKey = step === "verify" ? `verify:${challengeId}` : step;
  const previousFormKey = useRef(formKey);

  useEffect(() => setReady(true), []);

  useEffect(() => {
    if (previousFormKey.current !== formKey) {
      previousFormKey.current = formKey;
      heading.current?.focus();
    }
  }, [formKey]);

  useEffect(() => {
    if (step !== "verify" || !challengeId) return;
    const timer = window.setTimeout(() => setCanResend(true), 30_000);
    return () => window.clearTimeout(timer);
  }, [step, challengeId]);

  function startAgain() {
    setChallengeId("");
    setGrant("");
    setShowPasswords(false);
    setCanResend(false);
    setError("");
    setNotice("");
    setStep("request");
  }

  async function performRequest(action, onSuccess) {
    if (!resetEnabled || submitting.current) return;
    submitting.current = true;
    setPending(true);
    setError("");
    setNotice("");
    try {
      const result = await action();
      if (result.status === "ok") onSuccess(result.data);
      else if (result.status === "expired") {
        setChallengeId("");
        setGrant("");
        setShowPasswords(false);
        setStep("expired");
      } else setError(result.status);
    } catch {
      setError("unavailable");
    } finally {
      submitting.current = false;
      setPending(false);
    }
  }

  function requestCode() {
    const resending = step === "verify";
    return performRequest(() => requestPasswordReset(email.trim(), channel), ({ challengeId: nextChallengeId }) => {
      if (nextChallengeId === challengeId) {
        setError("unavailable");
        return;
      }
      setCanResend(false);
      setChallengeId(nextChallengeId);
      setStep("verify");
      if (resending) setNotice("If the account is eligible, a new code is on its way.");
    });
  }

  async function submit(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);

    if (step === "request") return requestCode();

    if (step === "verify") {
      return performRequest(() => verifyResetCode(challengeId, values.get("code")), ({ resetGrant }) => {
        setGrant(resetGrant);
        setChallengeId("");
        setStep("choose");
      });
    }

    const password = values.get("password");
    if (password !== values.get("confirmation")) {
      setError("mismatch");
      return;
    }
    return performRequest(() => confirmPasswordReset(grant, password), () => {
      setGrant("");
      setShowPasswords(false);
      setStep("done");
    });
  }

  const channelLabel = recoveryChannels[channel] ? copy(recoveryChannels[channel]) : "";
  const destination = copy(channel === "email" ? "email address" : "mobile number");
  const [title, description] = step === "verify"
    ? [
        copy("Enter your {channel} code", { channel: channelLabel }),
        copy("If your account is eligible, we’ll send the code by {channel} to the verified {destination} on record. Enter the latest code below.", { channel: channelLabel, destination }),
      ]
    : stepCopy[step].map(message => copy(message, { minimum: minimumLength, maximum: maximumLength }));
  const formStep = ["request", "verify", "choose"].includes(step);
  const passwordType = showPasswords ? "text" : "password";
  const labels = {
    request: ["Send recovery code", "Requesting code…"],
    verify: ["Verify code", "Verifying…"],
    choose: ["Update password", "Updating password…"],
  };

  return (
    <main id="main">
      <section className="page-intro">
        <div className="wrap account-panel">
          <div className="contact-form password-reset">
            <h1 ref={heading} tabIndex={-1}>{title}</h1>
            <p className="reset-description">
              {resetEnabled ? description : copy("Code delivery is currently unavailable. Contact customer service for help with your account.")}
            </p>
            {resetEnabled && formStep && (
              <form key={formKey} method="post" onSubmit={submit} aria-busy={pending}>
                <fieldset disabled={!ready || pending}>
                  {step === "request" && (
                    <>
                      <label>
                        Account email address
                        <input type="email" name="email" inputMode="email" autoComplete="email" maxLength={254} required
                          value={email} onChange={event => setEmail(event.target.value)} />
                      </label>
                      <fieldset className="reset-channels">
                        <legend>Send the code by</legend>
                        {Object.entries(recoveryChannels).map(([value, label]) => (
                          <label key={value}>
                            <input type="radio" name="channel" value={value} checked={channel === value}
                              onChange={() => setChannel(value)} required />
                            {copy(label)}
                          </label>
                        ))}
                      </fieldset>
                    </>
                  )}
                  {step === "verify" && (
                    <label>
                      Six-digit code
                      <input type="text" name="code" inputMode="numeric" autoComplete="one-time-code"
                        pattern="[0-9]{6}" maxLength={6} title="Enter six digits" required />
                    </label>
                  )}
                  {step === "choose" && (
                    <>
                      <label>
                        New password
                        <input type={passwordType} name="password" autoComplete="new-password"
                          minLength={minimumLength} maxLength={maximumLength} required />
                      </label>
                      <label>
                        Confirm new password
                        <input type={passwordType} name="confirmation" autoComplete="new-password"
                          minLength={minimumLength} maxLength={maximumLength} required />
                      </label>
                      <label className="reset-password-toggle">
                        <input type="checkbox" checked={showPasswords}
                          onChange={event => setShowPasswords(event.target.checked)} />
                        Show passwords
                      </label>
                    </>
                  )}
                  {error && <p role="alert" className="reset-notice">{copy(errors[error])}</p>}
                  {notice && <p role="status" className="reset-notice">{copy(notice)}</p>}
                  <button type="submit" className="button">{copy(labels[step][Number(pending)])}</button>
                  {step === "verify" && (
                    <button type="button" className="button outline reset-restart" onClick={requestCode} disabled={!canResend}>
                      {canResend ? "Resend code" : "Resend available after 30 seconds"}
                    </button>
                  )}
                </fieldset>
              </form>
            )}
            {(step === "verify" || step === "choose" || step === "expired") && (
              <button type="button" className="button outline reset-restart" onClick={startAgain} disabled={pending}>
                {step === "verify" ? "Change recovery method" : "Request a new code"}
              </button>
            )}
            <div className="reset-links">
              <a className="text-link" href={destinations.login || "/account/login/"}>Back to log in</a>
              <a className={resetEnabled ? "text-link" : "button"} href="/contact/?type=support">Contact support</a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
