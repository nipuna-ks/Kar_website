import React, { useContext, useEffect, useRef, useState } from "react";
import { VisitorCountry } from "../visitor-country.js";
import { repairExample } from "../vehicle-example.js";
import { exampleCurrencyFormat } from "../example-currency.js";
import { LocalizedText, useSiteCopy } from "./SiteLanguage.jsx";
import TypewriterHeading from "./TypewriterHeading.jsx";

const stageDuration = 3400;

const stages = [
  {
    key: "approval", label: "Booking and approval", short: "Approval",
    rows: [["Estimate sent", "price"], ["Customer approval", "Approved"]],
  },
  {
    key: "handover", label: "Technician handover", short: "Handover",
    rows: [["Assigned to", "Service technician"], ["Job instructions", "Ready to start"]],
  },
  {
    key: "stock", label: "Stock use", short: "Stock",
    rows: [["Brake pads (front)", "1 set issued"], ["Brake cleaner", "1 can issued"]],
  },
  {
    key: "payment", label: "Invoicing and payment", short: "Payment",
    rows: [["Invoice", "price"], ["Payment", "Received"]],
  },
];

export default function ConnectedOperations() {
  const { vehicle, currency, price } = repairExample(useContext(VisitorCountry));
  const { locale } = useSiteCopy();
  const amount = exampleCurrencyFormat(locale, currency).format(price);
  const section = useRef(null);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [manual, setManual] = useState(false);
  const current = stages[step];
  const running = playing && inView && pageVisible;

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = event => {
      if (event.matches) setPlaying(false);
    };
    motion.addEventListener("change", updateMotion);
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(section.current);

    function updateVisibility() {
      setPageVisible(!document.hidden);
    }
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setStep(index => (index + 1) % stages.length), stageDuration);
    return () => window.clearTimeout(timer);
  }, [running, step]);

  function choose(index) {
    setPlaying(false);
    setManual(true);
    setStep(index);
  }

  function togglePlayback() {
    setManual(playing);
    setPlaying(!playing);
  }

  return (
    <section ref={section} className="section operations operations-intro" id="repair-example" aria-labelledby="operations-title">
      <div className="wrap">
        <div className="operations-panel">
          <div className="operations-copy">
            <span className="operations-eyebrow">How it works</span>
            <TypewriterHeading id="operations-title">From the first estimate to payment.</TypewriterHeading>
            <p>Use the vehicle data already in KARSTATION to prepare the job, coordinate the team and carry the work through to billing.</p>
            <a className="button outline" href="#estimate">Start with the estimate</a>
            <div className="operations-controls" role="group" aria-label="Job stages">
              {stages.map((stage, index) => (
                <button key={stage.key} type="button" aria-pressed={step === index} aria-controls="operations-demo" onClick={() => choose(index)}>
                  <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                  <LocalizedText message={stage.label} />
                </button>
              ))}
            </div>
          </div>
          <article id="operations-demo" className="operations-demo" aria-label="Example job card">
            <div className="operations-caption">
              <span>Job card · Example</span>
              <span className="operations-status"><LocalizedText message={current.short} /></span>
            </div>
            <div className="operations-vehicle">
              <strong>{vehicle ? <bdi>{vehicle.model}</bdi> : <LocalizedText message="Demo vehicle" />}</strong>
              {vehicle && <bdi className="operations-plate" title="Illustrative registration">{vehicle.plate}</bdi>}
            </div>
            <ol className="operations-timeline" aria-label="Job progress">
              {stages.map((stage, index) => (
                <li key={stage.key} aria-current={step === index ? "step" : undefined} data-complete={index < step}>
                  <LocalizedText message={stage.short} />
                </li>
              ))}
            </ol>
            <div aria-live={manual ? "polite" : "off"}>
              <dl key={current.key} className="operations-details">
                {current.rows.map(([label, value]) => (
                  <div key={label}>
                    <dt><LocalizedText message={label} /></dt>
                    <dd>{value === "price" ? <bdi>{amount}</bdi> : <LocalizedText message={value} />}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="operations-playback">
              <div className="operations-timer" aria-hidden="true">
                <span key={`${current.key}-${running}`} data-running={running} />
              </div>
              <button type="button" onClick={togglePlayback}>
                <LocalizedText message={playing ? "Pause demo" : "Play demo"} />
              </button>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
