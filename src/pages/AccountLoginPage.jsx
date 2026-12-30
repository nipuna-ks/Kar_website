import React, { useEffect, useState } from "react";
import AccountDemo from "../components/AccountDemo.jsx";
import GoogleSignInButton from "../components/GoogleSignInButton.jsx";
import TypewriterHeading from "../components/TypewriterHeading.jsx";
import destinations from "../../account-links.json";

export default function AccountLoginPage() {
  const [demo, setDemo] = useState(false);
  useEffect(() => {
    setDemo(new URLSearchParams(window.location.search).get("demo") === "1");
  }, []);
  const signInAvailable = Boolean(destinations.google || destinations.login);
  const recoveryAvailable = Boolean(destinations.reset || import.meta.env.VITE_ENABLE_PASSWORD_RESET === "true");

  return (
    <main id="main">
      <section className="page-intro">
        <div className="wrap">
          <TypewriterHeading>Sign in to KARSTATION</TypewriterHeading>
          {signInAvailable && !demo ? (
            <div className="actions">
              {destinations.google && <GoogleSignInButton href={destinations.google} />}
              {destinations.login && (
                <a className="button outline other-credentials" href={destinations.login}>
                  {destinations.google ? "Other sign-in options" : "Sign in"}
                </a>
              )}
            </div>
          ) : (
            <AccountDemo signIn />
          )}
          {recoveryAvailable && (
            <p><a className="text-link" href={destinations.reset || "/account/reset/"}>Forgot password?</a></p>
          )}
          <p className="account-join">
            New to KARSTATION?{" "}
            <a className="text-link" href="/account/signup/?open=1">Sign up</a>
          </p>
        </div>
      </section>
    </main>
  );
}
