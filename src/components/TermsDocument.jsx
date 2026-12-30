import React, { useContext, useMemo } from "react";
import { VisitorCountry } from "../visitor-country.js";
import { withCopyrightNotice } from "../data/copyright-notices.js";
import LegalDocument from "./LegalDocument.jsx";
import SubscriptionUsageSchedule from "./SubscriptionUsageSchedule.jsx";
import original from "../data/terms-document.json";
import translated from "../data/terms-document.si.json";

export const termsVersion = "4.4";

export default function TermsDocument({ scheduleId = "usage-allowances" }) {
  const country = useContext(VisitorCountry);
  const englishSections = useMemo(() => withCopyrightNotice(original, country, "en"), [country]);
  const sinhalaSections = useMemo(() => withCopyrightNotice(translated, country, "si"), [country]);
  const scheduleLink = <p><a className="text-link" href={`#${scheduleId}`} onClick={event => {
    if (scheduleId === "usage-allowances") return;
    event.preventDefault();
    document.getElementById(scheduleId)?.scrollIntoView({ block: "start" });
  }}>Jump to the usage allowances and charges in Schedule 5</a></p>;
  return (
    <LegalDocument path="/terms/" original={englishSections} sinhala={sinhalaSections} before={scheduleLink}>
      <SubscriptionUsageSchedule id={scheduleId} />
    </LegalDocument>
  );
}
