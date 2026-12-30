import { parse } from "@babel/parser";
import path from "node:path";

const excludedTags = new Set(["svg", "script", "style", "TypewriterHeading"]);
const localizedAttributes = new Set(["alt", "aria-label", "placeholder", "title"]);
const excludedFiles = /\/(?:TypewriterHeading|SiteLanguage)\.jsx$/;

export default function localizeJsx() {
  return {
    name: "karstation-localize-jsx",
    enforce: "pre",
    transform(source, id) {
      if (!/\/src\/(?:pages\/|components\/|App\.jsx$)/.test(id) || !id.endsWith(".jsx") || excludedFiles.test(id)) return;
      const tree = parse(source, { sourceType: "module", plugins: ["jsx"] });
      const edits = [];
      let hasElement = false;

      function replace(node, replacement) {
        edits.push({ start: node.start, end: node.end, replacement });
      }

      function textMessage(value) {
        return /[A-Za-z]{2}/.test(value) && !/^KARSTATION$/i.test(value.trim());
      }

      function textChild(node) {
        if (node.type === "StringLiteral" && textMessage(node.value)) {
          replace(node, `<SiteLocalizedText message={${JSON.stringify(node.value)}} />`);
        } else if (node.type === "ConditionalExpression") {
          textChild(node.consequent);
          textChild(node.alternate);
        } else if (node.type === "LogicalExpression") {
          textChild(node.right);
        }
      }

      function walk(node) {
        if (node.type === "JSXElement" || node.type === "JSXFragment") {
          const tag = node.openingElement?.name?.name;
          if (excludedTags.has(tag)) return;
          const opening = node.openingElement;
          const hasLocalizedAttribute = opening?.attributes.some(attribute =>
            localizedAttributes.has(attribute.name?.name) ||
            (attribute.type === "JSXSpreadAttribute" && attribute.argument.type === "ObjectExpression" &&
             attribute.argument.properties.some(property =>
               localizedAttributes.has(property.key?.name || property.key?.value))));
          if (tag && /^[a-z]/.test(tag) && (hasLocalizedAttribute || tag === "option")) {
            hasElement = true;
            replace(opening.name, `SiteLocalizedElement as="${tag}"`);
            if (node.closingElement) replace(node.closingElement.name, "SiteLocalizedElement");
          }
          if (tag === "option") return;
          for (const child of node.children) {
            if (child.type === "JSXText") {
              const lines = child.value.split(/\r\n|[\n\r]/);
              const value = lines.map((line, index) => {
                const normalized = line.replaceAll("\t", " ");
                const start = index === 0 ? normalized : normalized.trimStart();
                return index === lines.length - 1 ? start : start.trimEnd();
              }).filter(Boolean).join(" ");
              if (textMessage(value)) replace(child, `<SiteLocalizedText message={${JSON.stringify(value)}} />`);
            } else if (child.type === "JSXExpressionContainer") {
              textChild(child.expression);
              walk(child.expression);
            } else {
              walk(child);
            }
          }
          return;
        }
        for (const [key, value] of Object.entries(node)) {
          if (key === "loc") continue;
          if (value?.type) walk(value);
          else if (Array.isArray(value)) value.forEach(item => { if (item?.type) walk(item); });
        }
      }

      walk(tree);
      if (!edits.length) return;
      let code = source;
      for (const { start, end, replacement } of edits.sort((a, b) => b.start - a.start)) {
        code = code.slice(0, start) + replacement + code.slice(end);
      }
      const specifier = "./" + path.relative(path.dirname(id), path.resolve("src/components/SiteLanguage.jsx"));
      return { code: `import { LocalizedText as SiteLocalizedText${hasElement ? ", SiteLocalizedElement" : ""} } from ${JSON.stringify(specifier)};\n${code}`, map: null };
    },
  };
}
