import React, { useId, useState } from "react";
import { useSiteCopy } from "./SiteLanguage.jsx";

const passwordMinimum = 15;
const passwordMaximum = 128;

export default function PasswordField({ label, name, sample }) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const { copy } = useSiteCopy();
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <div className="account-password-field">
        <input id={id} name={name} type={visible ? "text" : "password"} autoComplete={sample ? "off" : "new-password"}
          value={sample} readOnly={Boolean(sample)} minLength={passwordMinimum} maxLength={passwordMaximum} required={!sample} />
        <button className="password-toggle" type="button" aria-controls={id}
          aria-label={copy(visible ? "Hide {field}" : "Show {field}", { field: label })}
          onClick={() => setVisible(value => !value)}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6Z" />
            <circle cx="12" cy="12" r="2.5" />
            {visible && <path d="m3 3 18 18" />}
          </svg>
        </button>
      </div>
    </div>
  );
}
