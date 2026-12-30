import React, { useContext, useEffect, useState } from "react";
import SubscriptionSignup, { hasOnlineSignup } from "../components/SubscriptionSignup.jsx";
import TypewriterHeading from "../components/TypewriterHeading.jsx";
import { SubscriptionConnection } from "../visitor-country.js";

export default function AccountSignupPage({ privacyReady }) {
  const [openOnArrival, setOpenOnArrival] = useState(false);
  const [demo, setDemo] = useState(false);
  const { status } = useContext(SubscriptionConnection);

  useEffect(() => {
    const { pathname, search } = window.location;
    const params = new URLSearchParams(search);
    const preview = params.get("demo") === "1";
    setDemo(preview);
    setOpenOnArrival(preview || params.get("open") === "1" || /^\/start(?:\.html)?$/.test(pathname));
  }, []);

  return (
    <main id="main">
      <section className="page-intro">
        <div className="wrap">
          <TypewriterHeading>Subscribe to KARSTATION</TypewriterHeading>
          <p className="intro">
            {hasOnlineSignup && !demo
              ? "Create your account, choose a plan and pay securely. Set up your company once payment is confirmed."
              : "Preview signup, the person and company form, and checkout in demo mode."}
          </p>
          {!demo && hasOnlineSignup && status === "vpn" && <p role="status">Turn off your VPN and reload the page to subscribe.</p>}
          {!demo && hasOnlineSignup && status === "unavailable" && <p role="status">We couldn’t verify your connection. Reload the page to try again.</p>}
          <div className="actions" id="subscribe">
            <SubscriptionSignup ready={privacyReady} openOnArrival={openOnArrival} demo={demo} />
            <a className="button outline" href="/pricing/">Compare plans</a>
          </div>
        </div>
      </section>
    </main>
  );
}
