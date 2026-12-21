"use client";

import { useRef } from "react";
import type { ReactNode } from "react";
import { Bold, Italic, List, Underline } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type InlinePart = { type: "text" | "bold" | "italic" | "underline"; value: string };

function parseInline(text: string): InlinePart[] {
  const parts: InlinePart[] = [];
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|__[^_]+__)/g;
  let cursor = 0;
  for (const match of text.matchAll(pattern)) {
    const index = match.index ?? 0;
    if (index > cursor) parts.push({ type: "text", value: text.slice(cursor, index) });
    const token = match[0];
    if (token.startsWith("**")) parts.push({ type: "bold", value: token.slice(2, -2) });
    else if (token.startsWith("__")) parts.push({ type: "underline", value: token.slice(2, -2) });
    else parts.push({ type: "italic", value: token.slice(1, -1) });
    cursor = index + token.length;
  }
  if (cursor < text.length) parts.push({ type: "text", value: text.slice(cursor) });
  return parts;
}

function InlineText({ text }: { text: string }) {
  return <>{parseInline(text).map((part, index) => {
    if (part.type === "bold") return <strong key={index}>{part.value}</strong>;
    if (part.type === "italic") return <em key={index}>{part.value}</em>;
    if (part.type === "underline") return <u key={index}>{part.value}</u>;
    return <span key={index}>{part.value}</span>;
  })}</>;
}

export function AnnouncementText({ text }: { text: string }) {
  const lines = text.split(/\r?\n/);
  const blocks: ReactNode[] = [];
  let list: string[] = [];
  function flushList() {
    if (!list.length) return;
    blocks.push(<ul key={`list-${blocks.length}`}>{list.map((line, index) => <li key={index}><InlineText text={line} /></li>)}</ul>);
    list = [];
  }
  lines.forEach((line, index) => {
    if (line.startsWith("- ")) {
      list.push(line.slice(2));
      return;
    }
    flushList();
    if (line) blocks.push(<p key={`line-${index}`}><InlineText text={line} /></p>);
  });
  flushList();
  return <div className="rich-text-preview">{blocks}</div>;
}

export function RichTextEditor({ value, onChange, label, rows = 4 }: {
  value: string;
  onChange: (value: string) => void;
  label: string;
  rows?: number;
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  function wrapSelection(before: string, after = before) {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = value.slice(start, end);
    const replacement = selected || "text";
    const nextValue = `${value.slice(0, start)}${before}${replacement}${after}${value.slice(end)}`;
    onChange(nextValue);
    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(start + before.length, start + before.length + replacement.length);
    });
  }

  function makeList() {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const lineStart = value.lastIndexOf("\n", start - 1) + 1;
    const nextBreak = value.indexOf("\n", end);
    const lineEnd = nextBreak === -1 ? value.length : nextBreak;
    const selected = value.slice(lineStart, lineEnd);
    const formatted = selected.split("\n").map((line) => line.startsWith("- ") ? line : `- ${line}`).join("\n");
    const nextValue = `${value.slice(0, lineStart)}${formatted}${value.slice(lineEnd)}`;
    onChange(nextValue);
    requestAnimationFrame(() => {
      textarea.focus();
      textarea.setSelectionRange(lineStart, lineStart + formatted.length);
    });
  }

  return <div className="rich-text-editor">
    <div className="rich-text-toolbar" role="group" aria-label={`${label} formatting`}>
      <Button type="button" size="sm" variant="outline" aria-label="Bold" onMouseDown={(event) => event.preventDefault()} onClick={() => wrapSelection("**")}><Bold /></Button>
      <Button type="button" size="sm" variant="outline" aria-label="Italic" onMouseDown={(event) => event.preventDefault()} onClick={() => wrapSelection("*")}><Italic /></Button>
      <Button type="button" size="sm" variant="outline" aria-label="Underline" onMouseDown={(event) => event.preventDefault()} onClick={() => wrapSelection("__")}><Underline /></Button>
      <Button type="button" size="sm" variant="outline" aria-label="Bulleted list" onMouseDown={(event) => event.preventDefault()} onClick={makeList}><List /></Button>
    </div>
    <Textarea ref={textareaRef} aria-label={label} rows={rows} value={value} onChange={(event) => onChange(event.target.value)} />
    <p className="sample-caption">Select text, then use the formatting buttons. Lists use one bullet per line.</p>
  </div>;
}
