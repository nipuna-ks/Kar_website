import React from "react";
import TypewriterHeading from "./TypewriterHeading.jsx";
import CommunityLinks from "./CommunityLinks.jsx";
import BrandWordmark from "./BrandWordmark.jsx";
import GoogleSignInButton from "./GoogleSignInButton.jsx";
import destinations from "../../account-links.json";

export default function LoginRail({ ref, mobileOpen }) {
  return (
    <aside
      className="account-rail"
      id="account-login"
      ref={ref}
      tabIndex={-1}
      data-mobile-open={mobileOpen}
      aria-label="KARSTATION sign-in options"
    >
      <section className="account-card" aria-labelledby="account-options-title">
        <TypewriterHeading as="h2" id="account-options-title" className="login-brand-heading" aria-label="Log in to KARSTATION">
          <span>Log in to</span>
          <BrandWordmark className="login-wordmark" decorative />
        </TypewriterHeading>
        <div className="account-fields">
          <GoogleSignInButton href={destinations.google} />
          <div className="account-divider">or</div>
          <a className="button outline other-credentials" href={destinations.login || "/account/login/"}>
            Sign in with credentials
          </a>
        </div>
        <a className="text-link account-reset" href={destinations.reset || "/account/reset/"}>
          Forgot password?
        </a>
        <p className="account-join">
          New to KARSTATION?{" "}
          <a className="text-link" href="/account/signup/?open=1">Sign up</a>
        </p>
      </section>
      <CommunityLinks location="rail" />
    </aside>
  );
}
