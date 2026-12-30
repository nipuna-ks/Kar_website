import TypewriterHeading from "../components/TypewriterHeading.jsx";
import React from "react";
export default function NotFoundPage() {
  return (
    <main {...{ id: "main" }}>
      <div {...{ className: "wrap page-intro" }}>
        <TypewriterHeading>{"Page not found"}</TypewriterHeading>
        <a {...{ className: "button", href: "/" }}>{"Back to home"}</a>
      </div>
    </main>
  );
}
