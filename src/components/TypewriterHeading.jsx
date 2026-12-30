import React, {
  Children, cloneElement, isValidElement, useEffect, useImperativeHandle, useRef, useState,
} from "react";
import { useLocalizedMessage, useSiteCopy } from "./SiteLanguage.jsx";

function headingText(children) {
  return Children.toArray(children).map((part) => {
    if (!isValidElement(part)) return String(part);
    return part.type === "br" ? " " : headingText(part.props.children);
  }).join("");
}

const graphemeSegmenter = typeof Intl.Segmenter === "function" ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;
const graphemes = text => graphemeSegmenter ? Array.from(graphemeSegmenter.segment(text), ({ segment }) => segment) : Array.from(text);

function revealHeading(children, remaining) {
  return Children.map(children, (part) => {
    if (part == null) return part;
    if (isValidElement(part)) {
      if (part.type === "br") {
        remaining.count -= 1;
        return part;
      }
      return cloneElement(part, null, revealHeading(part.props.children, remaining));
    }

    const characters = graphemes(String(part));
    const visible = Math.max(0, remaining.count);
    remaining.count -= characters.length;
    return <>
      {characters.slice(0, visible).join("")}
      <span className="heading-untyped" aria-hidden="true">
        {characters.slice(visible).join("")}
      </span>
    </>;
  });
}

export default function TypewriterHeading({ as: Heading = "h1", children, ref, ...props }) {
  const element = useRef(null);
  useImperativeHandle(ref, () => element.current, []);
  const { copy: localize, language } = useSiteCopy();
  const originalTitle = headingText(children);
  const canTranslate = Children.toArray(children).every(part => typeof part === "string");
  const copy = useLocalizedMessage(canTranslate ? originalTitle : "", props.id !== "flow-title");
  if (language === "si") {
    function translateParts(parts) {
      return Children.map(parts, part => {
        if (typeof part === "string") return localize(part);
        if (isValidElement(part) && part.props.children) {
          return cloneElement(part, null, translateParts(part.props.children));
        }
        return part;
      });
    }
    children = canTranslate ? localize(originalTitle) : translateParts(children);
  } else if (canTranslate && copy.text !== originalTitle) children = copy.text;
  const title = headingText(children);
  const languageProps = language === "si" ? { lang: "si" } : language !== "en" && canTranslate ? { lang: copy.lang, dir: copy.dir } : {};
  const label = props["aria-label"] ? localize(props["aria-label"]) : undefined;
  if (label) props["aria-label"] = label;
  const length = graphemes(title).length;
  const [animation, setAnimation] = useState(null);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (length === 0 || !window.IntersectionObserver) return;

    const heading = element.current;
    let frame;
    let observer;
    let started = false;

    function observe() {
      if (started || motion.matches) return;
      observer?.disconnect();
      let root = heading.parentElement;
      while (root && root !== document.body) {
        if (["auto", "scroll"].includes(getComputedStyle(root).overflowY) && root.scrollHeight > root.clientHeight) break;
        root = root.parentElement;
      }
      if (root === document.body) root = null;
      const height = root ? root.clientHeight : document.documentElement.clientHeight;
      // Trigger in the upper third of the pane that scrolls this heading.
      observer = new IntersectionObserver(([entry]) => {
        if (started || motion.matches || !entry.isIntersecting) return;
        started = true;
        observer.disconnect();
        const duration = Math.min(1300, Math.max(240, length * 27));
        const start = performance.now();

        function type(now) {
          const count = Math.floor(((now - start) / duration) * length);
          if (count >= length) {
            setAnimation(null);
            return;
          }
          setAnimation({ title, count });
          frame = requestAnimationFrame(type);
        }

        setAnimation({ title, count: 0 });
        frame = requestAnimationFrame(type);
      }, { root, rootMargin: `0px 0px -${Math.floor(height * 0.65)}px 0px` });
      observer.observe(heading);
    }

    function updateMotion(event) {
      if (!event.matches) {
        observe();
        return;
      }
      observer?.disconnect();
      cancelAnimationFrame(frame);
      setAnimation(null);
    }

    observe();
    window.addEventListener("resize", observe);
    motion.addEventListener("change", updateMotion);
    return () => {
      observer?.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", observe);
      motion.removeEventListener("change", updateMotion);
    };
  }, [title, length]);

  if (animation?.title !== title) {
    return <Heading {...props} {...languageProps} ref={element}>{children}</Heading>;
  }

  return (
    <Heading {...props} {...languageProps} ref={element} aria-label={props["aria-label"] || title}>
      {revealHeading(children, { count: animation.count })}
    </Heading>
  );
}
