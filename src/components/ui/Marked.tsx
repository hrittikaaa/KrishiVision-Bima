/** Renders `text` with the phrase `hl` highlighted, so a farmer scanning the answer sees the number that matters. */
export function Marked({ text, hl }: { text: string; hl: string }) {
  const at = text.indexOf(hl);
  if (at < 0) return <>{text}</>;
  return <>{text.slice(0, at)}<mark className="faq-hl">{hl}</mark>{text.slice(at + hl.length)}</>;
}
