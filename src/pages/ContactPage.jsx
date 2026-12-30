import TypewriterHeading from "../components/TypewriterHeading.jsx";
import React, { useContext, useEffect, useRef, useState } from "react";
import { useSiteCopy } from "../components/SiteLanguage.jsx";
import { VisitorCountry } from "../visitor-country.js";
import phoneCountries from "../data/phone-countries.json";
import { checkRequiredText, nationalPhonePattern, reportFormValidity } from "../form-validation.js";

const enquiryTypes = {
  general: {
    title: "General enquiries",
    action: "Make an enquiry",
    email: "info@karstation.com",
    description:
      "Ask about subscriptions, joining the ecosystem or using KARSTATION in your business.",
  },
  support: {
    title: "Customer service",
    action: "Get support",
    email: "support@karstation.com",
    description:
      "Get help with account access, subscriptions, billing or using the platform.",
  },
};

export default function ContactPage() {
  const { copy, region } = useSiteCopy();
  const visitorCountry = useContext(VisitorCountry);
  const requiredTextMessage = copy("Enter more than spaces.");
  const [category, setCategory] = useState(null);
  const [status, setStatus] = useState("");
  const [chosenPhoneCountry, setPhoneCountry] = useState("");
  const phoneCountry = chosenPhoneCountry || phoneCountries.find(({ iso }) => iso === visitorCountry)?.iso || "LK";
  const heading = useRef(null);
  const panel = useRef(null);
  const selected = enquiryTypes[category];

  useEffect(() => {
    const type = new URLSearchParams(window.location.search).get("type");
    if (Object.hasOwn(enquiryTypes, type)) setCategory(type);
  }, []);

  useEffect(() => {
    if (category) {
      heading.current?.focus({ preventScroll: true });
      panel.current?.scrollIntoView({ behavior: "auto", block: "start" });
      setStatus("");
    }
  }, [category]);

  function prepareEmail(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!reportFormValidity(form, requiredTextMessage)) return;
    const data = new FormData(form);
    const value = (key) => String(data.get(key) || "").trim();
    const country = phoneCountries.find((item) => item.iso === phoneCountry);
    const phone = value("phone") ? `${country.dial} ${value("phone")} (${country.name})` : "Not provided";
    const body = [
      `Enquiry type: ${selected.title}`,
      `Name: ${value("firstName")} ${value("lastName")}`,
      `Email: ${value("email")}`,
      `Phone: ${phone}`,
      ...(value("company") ? [`Company: ${value("company")}`] : []),
      ...(value("role") ? [`Role: ${value("role")}`] : []),
      "",
      value("message"),
    ].join("\n");
    const subject = `[KARSTATION ${selected.title}] ${value("subject")}`;
    window.location.href = `mailto:${selected.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setStatus(selected.email);
  }

  return (
    <main id="main">
      <section className="page-intro">
        <div className="wrap">
          <span className="eyebrow">KARSTATION</span>
          <TypewriterHeading>Contact Us</TypewriterHeading>
          <p className="intro">
            Ask about KARSTATION or get help with your account.
          </p>
        </div>
      </section>
      <section className="section" id="contact-options">
        <div className="wrap">
          <div className="section-top">
            <span className="eyebrow">Enquiries and support</span>
            <TypewriterHeading as="h2">How can we help?</TypewriterHeading>
          </div>
          <div className="grid contact-options">
            {Object.entries(enquiryTypes).map(([key, type]) => (
              <article key={key} className={`card contact-option${category === key ? " selected" : ""}`}>
                <h3 className="contact-option-title">{copy(type.title)}</h3>
                <p className="contact-option-copy">{copy(type.description)}</p>
                <button
                  type="button"
                  className="button outline"
                  onClick={() => setCategory(current => current === key ? null : key)}
                  aria-expanded={category === key}
                  aria-controls="contact-message-panel"
                >
                  {copy(type.action)}
                </button>
              </article>
            ))}
          </div>
          <section
            id="contact-message-panel"
            ref={panel}
            className="contact-message-panel"
            hidden={!selected}
            aria-labelledby={selected ? "contact-form-heading" : undefined}
          >
            {selected && (
              <>
                <div className="contact-form-intro">
                  <TypewriterHeading as="h2" id="contact-form-heading" tabIndex={-1} ref={heading}>
                    {selected.title}
                  </TypewriterHeading>
                </div>
                <form
                  className="contact-form"
                  onSubmit={prepareEmail}
                  onInput={(event) => checkRequiredText(event.target, requiredTextMessage)}
                  method="post"
                >
                  <TypewriterHeading as="h3">Send us a message</TypewriterHeading>
                  <p className="contact-form-note">
                    {copy(selected.title)} · <a className="text-link" href={`mailto:${selected.email}`}>{selected.email}</a>
                  </p>
                  <div className="form-row">
                    <label htmlFor="contact-first-name">
                      First name
                      <input
                        id="contact-first-name"
                        name="firstName"
                        autoComplete="given-name"
                        placeholder="John"
                        maxLength={60}
                        required
                      />
                    </label>
                    <label htmlFor="contact-last-name">
                      Last name
                      <input
                        id="contact-last-name"
                        name="lastName"
                        autoComplete="family-name"
                        placeholder="Doe"
                        maxLength={60}
                        required
                      />
                    </label>
                  </div>
                  <div className="form-row">
                    <label htmlFor="contact-email">
                      Email address
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        placeholder="john@company.com"
                        maxLength={254}
                        required
                      />
                    </label>
                  </div>
                  <div className="form-row">
                    <label htmlFor="contact-phone-country">
                      Country / dialling code
                      <select
                        id="contact-phone-country"
                        name="phoneCountry"
                        autoComplete="country"
                        value={phoneCountry}
                        onChange={(event) => setPhoneCountry(event.target.value)}
                      >
                        {phoneCountries.map((country) => (
                          <option key={country.iso} value={country.iso}>
                            {region(country.iso, country.name)} ({country.dial})
                          </option>
                        ))}
                      </select>
                    </label>
                    <div className="form-field">
                      <label htmlFor="contact-phone">Mobile number <span className="optional">(optional)</span></label>
                      <p id="contact-phone-help" className="field-hint">Enter your mobile number without the country code.</p>
                      <input
                        id="contact-phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel-national"
                        inputMode="tel"
                        placeholder="77 123 4567"
                        aria-describedby="contact-phone-help"
                        pattern={nationalPhonePattern}
                        maxLength={25}
                      />
                    </div>
                  </div>
                  {category === "general" && (
                    <div className="form-row">
                      <label htmlFor="contact-company">
                        Company
                        <input
                          id="contact-company"
                          name="company"
                          autoComplete="organization"
                          placeholder="Your business name"
                          maxLength={120}
                          required
                        />
                      </label>
                      <label htmlFor="contact-role">
                        Your role
                        <select
                          id="contact-role"
                          name="role"
                          defaultValue=""
                          required
                        >
                          <option value="" disabled>
                            Select your role
                          </option>
                          <option>Business owner / Director</option>
                          <option>Manager</option>
                          <option>Service advisor</option>
                          <option>Technician</option>
                          <option>Manufacturer / Supplier</option>
                          <option>Other</option>
                        </select>
                      </label>
                    </div>
                  )}
                  <label htmlFor="contact-subject">
                    Subject
                    <input
                      id="contact-subject"
                      name="subject"
                      placeholder="How can we help?"
                      maxLength={160}
                      required
                    />
                  </label>
                  <label htmlFor="contact-message">
                    Message
                    <textarea
                      id="contact-message"
                      name="message"
                      placeholder="Tell us about your business and what you need help with…"
                      rows={6}
                      maxLength={2000}
                      required
                    />
                  </label>
                  <p className="contact-form-note">
                    This opens a draft in your email app. Leave out passwords, card details and other sensitive information.
                  </p>
                  <div className="actions">
                    <button className="button" type="submit">
                      Open email draft
                    </button>
                    <a className="button outline" href="#contact-options">
                      Contact options
                    </a>
                  </div>
                  {status && (
                    <p className="contact-form-status" role="status">
                      {copy("Your email app should open with your message addressed to {email}. Send it there to complete your enquiry. If it does not open, email {email} directly.", { email: status })}
                    </p>
                  )}
                </form>
              </>
            )}
          </section>
        </div>
      </section>
    </main>
  );
}
