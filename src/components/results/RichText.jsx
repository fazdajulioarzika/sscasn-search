import { createElement, Fragment } from "react";

const ALLOWED_TAGS = new Set(["b", "strong", "i", "em", "u", "br", "p", "ul", "ol", "li"]);
const BLOCKED_TAGS = new Set(["script", "style"]);

// Ubah HTML dari API menjadi elemen React. Hanya tag di ALLOWED_TAGS yang dipakai,
// tanpa atribut apa pun, sehingga tidak perlu dangerouslySetInnerHTML.
function toElement(node, key) {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent;
  if (node.nodeType !== Node.ELEMENT_NODE) return null;

  const tag = node.localName;
  if (BLOCKED_TAGS.has(tag)) return null;
  if (tag === "br") return <br key={key} />;

  const children = Array.from(node.childNodes, toElement);
  return createElement(ALLOWED_TAGS.has(tag) ? tag : Fragment, { key }, ...children);
}

export default function RichText({ html }) {
  const { body } = new DOMParser().parseFromString(String(html), "text/html");
  return <div className="rich-text">{Array.from(body.childNodes, toElement)}</div>;
}
