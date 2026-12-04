"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

type Option = { value: string; label: string };

export function CustomSelect({ label, value, options, onChange }: { label: string; value: string; options: Option[]; onChange: (value: string) => void }) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(0);
  const selected = Math.max(0, options.findIndex((option) => option.value === value));
  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  useEffect(() => {
    if (open) root.current?.querySelector(`#${CSS.escape(`${id}-option-${highlighted}`)}`)?.scrollIntoView({ block: "nearest" });
  }, [open, highlighted, id]);
  function show() { setHighlighted(selected); setOpen(true); }
  function choose(index: number) { onChange(options[index].value); setOpen(false); trigger.current?.focus(); }
  function keydown(event: KeyboardEvent<HTMLButtonElement>) {
    if (["ArrowDown", "ArrowUp", "Home", "End", "Escape", "Enter", " "].includes(event.key)) {
      if (event.key === "Escape") {
        if (open) { event.preventDefault(); event.stopPropagation(); setOpen(false); }
        return;
      }
      event.preventDefault();
      if (!open) { show(); return; }
      if (event.key === "ArrowDown") setHighlighted((index) => (index + 1) % options.length);
      else if (event.key === "ArrowUp") setHighlighted((index) => (index - 1 + options.length) % options.length);
      else if (event.key === "Home") setHighlighted(0);
      else if (event.key === "End") setHighlighted(options.length - 1);
      else choose(highlighted);
    } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const index = options.findIndex((option, index) => index > highlighted && option.label.toLowerCase().startsWith(event.key.toLowerCase()));
      const match = index >= 0 ? index : options.findIndex((option) => option.label.toLowerCase().startsWith(event.key.toLowerCase()));
      if (match >= 0) { event.preventDefault(); setOpen(true); setHighlighted(match); }
    }
  }
  return <div className="custom-select-field" ref={root} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
    <span id={`${id}-label`} className="custom-select-label">{label}</span>
    <button ref={trigger} type="button" className="custom-select-trigger" role="combobox" aria-labelledby={`${id}-label ${id}-value`} aria-haspopup="listbox" aria-expanded={open} aria-controls={`${id}-list`} aria-activedescendant={open ? `${id}-option-${highlighted}` : undefined} onClick={() => open ? setOpen(false) : show()} onKeyDown={keydown}><span id={`${id}-value`}>{options[selected]?.label}</span><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg></button>
    {open && <div className="custom-select-options" role="listbox" id={`${id}-list`} aria-labelledby={`${id}-label`}>{options.map((option, index) => <div key={option.value} id={`${id}-option-${index}`} role="option" aria-selected={value === option.value} data-highlighted={highlighted === index || undefined} onPointerMove={() => setHighlighted(index)} onPointerDown={(event) => event.preventDefault()} onClick={() => choose(index)}>{option.label}<span aria-hidden="true">{value === option.value ? "✓" : ""}</span></div>)}</div>}
  </div>;
}
