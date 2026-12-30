import TypewriterHeading from "./TypewriterHeading.jsx";
import React, { useContext, useState, useRef } from "react";
import { LocalizedText, useSiteCopy } from "./SiteLanguage.jsx";
import { VisitorCountry } from "../visitor-country.js";
import { repairExample } from "../vehicle-example.js";

const flows = [
  {
    name: "Stock to cash",
    title: "Track stock from purchase to payment",
    copy: "Follow the investment through movement and use, then keep the commercial outcome in view.",
    steps: [
      "Purchase & receipt",
      "Storage & allocation",
      "Sale or job use",
      "Invoice & payment",
    ],
    details: ["Brake pads received against a purchase order", "One set reserved for the repair", "Parts issued to the job card", "Parts billed on the repair invoice"],
    result: "Visibility, traceability and a commercial purpose for inventory.",
  },
  {
    name: "Repeat business",
    title: "Give customers a reason to return",
    copy: "Connect the service experience with the next opportunity for repeat business.",
    steps: [
      "Customer enquiry",
      "Vehicle & work",
      "Service experience",
      "Follow-up & return",
    ],
    details: ["Customer asks about a brake noise", "Vehicle and repair history confirmed", "Customer receives a completion update", "Service reminder linked to the vehicle"],
    result: "Less manual follow-up. A continuing customer relationship.",
  },
];
export default function Workflow() {
  const { copy } = useSiteCopy();
  const { vehicle } = repairExample(useContext(VisitorCountry));
  const [selected, setSelected] = useState(0);
  const tabs = useRef([]);
  const flow = flows[selected];
  const tabCount = flows.length;
  function key(e, i) {
    let next;
    if (["ArrowRight", "ArrowDown"].includes(e.key)) next = (i + 1) % tabCount;
    else if (["ArrowLeft", "ArrowUp"].includes(e.key)) next = (i + tabCount - 1) % tabCount;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = tabCount - 1;
    else return;
    e.preventDefault();
    setSelected(next);
    tabs.current[next].focus();
  }
  return (
    <div className="workflow">
      <div
        className="workflow-tabs"
        role="tablist"
        aria-label="Explore the operating model"
      >
        {flows.map((f, i) => (
          <button
            key={f.name}
            ref={(el) => { tabs.current[i] = el; }}
            id={"flow-tab-" + i}
            type="button"
            role="tab"
            aria-selected={selected === i}
            aria-controls="workflow-panel"
            tabIndex={selected === i ? 0 : -1}
            onClick={() => setSelected(i)}
            onKeyDown={(e) => key(e, i)}
          >
            {copy(f.name)}
          </button>
        ))}
      </div>
      <div
        id="workflow-panel"
        role="tabpanel"
        tabIndex={0}
        aria-labelledby={"flow-tab-" + selected}
      >
        <div className="workflow-heading">
          <span className="pill">CONNECTED OPERATIONS</span>
          <TypewriterHeading as="h3" id="flow-title">{flow.title}</TypewriterHeading>
          <p id="flow-copy">{copy(flow.copy)}</p>
        </div>
        <div className="workflow-example">
          <span className="pill">Example</span>
          <strong>{vehicle ? <bdi>{vehicle.model}</bdi> : <LocalizedText message="Demo vehicle" />}</strong>
          {vehicle && <bdi className="operations-plate" title="Illustrative registration">{vehicle.plate}</bdi>}
          <ol className="workflow-example-steps" id="flow-steps">
            {flow.steps.map((label, index) => (
              <li key={label}>
                <strong><LocalizedText message={label} /></strong>
                <p><LocalizedText message={flow.details[index]} /></p>
              </li>
            ))}
          </ol>
        </div>
        <p className="flow-footer" id="flow-result">
          {copy(flow.result)}
        </p>
      </div>
    </div>
  );
}
