"use client";

import { Children, isValidElement, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ChangeEvent, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Search, X } from "lucide-react";

type Option = { value: string; label: string; disabled?: boolean; icon?: ReactNode; meta?: ReactNode };

/** Like <option>, but can carry an icon and a small right-hand badge (e.g. a count). Use inside <Dropdown>. */
export function DropdownOption(_props: { value: string | number; children: ReactNode; icon?: ReactNode; meta?: ReactNode; disabled?: boolean }) {
  return null;
}

function readOptions(children: ReactNode): Option[] {
  const out: Option[] = [];
  Children.toArray(children).forEach((node) => {
    if (!isValidElement(node) || (node.type !== "option" && node.type !== DropdownOption)) return;
    const props = node.props as { value?: string | number; children?: ReactNode; disabled?: boolean; icon?: ReactNode; meta?: ReactNode };
    const text = Children.toArray(props.children).join("");
    // shown with a capital first letter; the value sent with the form is left exactly as written
    const label = text.charAt(0).toUpperCase() + text.slice(1);
    out.push({ value: String(props.value ?? text), label, disabled: props.disabled, icon: props.icon, meta: props.meta });
  });
  return out;
}

export type DropdownProps = {
  value?: string | number;
  defaultValue?: string | number;
  onChange?: (event: ChangeEvent<HTMLSelectElement>) => void;
  children: ReactNode;
  className?: string;
  buttonClassName?: string;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  /** Larger rounded style used in the customer forms. */
  tall?: boolean;
  /** Shows a search box at the top of the list to filter long lists. */
  searchable?: boolean;
  searchPlaceholder?: string;
  /** Futuristic glass style for the customer site (implied by `tall`). */
  site?: boolean;
  /** Borderless trigger for use inside a bar (search bar, filters). */
  bare?: boolean;
  "aria-label"?: string;
};

/** Themed replacement for a native <select>. Takes <option> children and an onChange that receives event.target.value. */
export function Dropdown({ value, defaultValue, onChange, children, className = "", buttonClassName = "", name, required, disabled, placeholder = "Select", tall = false, searchable: searchableProp, searchPlaceholder = "Search…", site: siteProp, bare = false, ...rest }: DropdownProps) {
  const site = !!(siteProp || tall || bare);
  const options = useMemo(() => readOptions(children), [children]);
  const [inner, setInner] = useState(String(defaultValue ?? ""));
  const current = value !== undefined ? String(value) : inner;
  const searchable = searchableProp ?? (site && options.length > 8);
  const selected = options.find((option) => option.value === current);
  const [sheet, setSheet] = useState(false);
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState("");
  const [active, setActive] = useState(-1);
  const [box, setBox] = useState<{ left: number; top?: number; bottom?: number; width: number; maxH: number } | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const items = useRef<HTMLUListElement>(null);
  const search = useRef<HTMLInputElement>(null);

  // options that match the search text (the empty placeholder option is hidden while searching)
  const visible = useMemo(() => {
    const text = term.trim().toLowerCase();
    if (!text) return options;
    return options.filter((option) => option.value !== "" && option.label.toLowerCase().includes(text));
  }, [options, term]);

  const place = useCallback(() => {
    const el = trigger.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const mobile = site && window.innerWidth < 640;
    setSheet(mobile);
    if (mobile) {
      setBox({ left: 0, bottom: 0, width: window.innerWidth, maxH: Math.round(window.innerHeight * 0.75) });
      return;
    }
    const extra = searchable ? 52 : 0;
    const below = window.innerHeight - rect.bottom - 12;
    const above = rect.top - 12;
    const wanted = Math.min(300, options.length * 36 + 12 + extra);
    const up = below < Math.min(wanted, 180) && above > below;
    const rich = options.some((o) => o.icon || o.meta !== undefined);
    const width = Math.min(Math.max(rect.width, rich ? 300 : 180), window.innerWidth - 16);
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
    setBox(up ? { left, bottom: window.innerHeight - rect.top + 6, width, maxH: Math.min(320, above) } : { left, top: rect.bottom + 6, width, maxH: Math.min(320, below) });
  }, [options.length, searchable, site]);

  useLayoutEffect(() => {
    if (open) place();
  }, [open, place]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;
      if (trigger.current?.contains(target) || panel.current?.contains(target)) return;
      setOpen(false);
    };
    const onScroll = (event: Event) => {
      if (sheet || panel.current?.contains(event.target as Node)) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("touchstart", onPointer);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("touchstart", onPointer);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [open, place, sheet]);

  // when opening: clear the search, highlight the selected row, and focus the search box if there is one
  useEffect(() => {
    if (!open) return;
    setTerm("");
    const index = options.findIndex((option) => option.value === current);
    setActive(Math.max(0, index));
    if (searchable) setTimeout(() => search.current?.focus(), 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // while typing in the search box, highlight the first match
  useEffect(() => {
    if (open && term) setActive(0);
  }, [term, open]);

  useEffect(() => {
    if (open && active >= 0) items.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  function choose(option: Option) {
    if (option.disabled) return;
    setInner(option.value);
    setOpen(false);
    onChange?.({ target: { value: option.value, name }, currentTarget: { value: option.value, name } } as unknown as ChangeEvent<HTMLSelectElement>);
    trigger.current?.focus();
  }

  function onKey(event: KeyboardEvent, fromSearch = false) {
    if (disabled) return;
    if (!open && (event.key === "ArrowDown" || event.key === "ArrowUp" || event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      setOpen(true);
      return;
    }
    if (!open) return;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      trigger.current?.focus();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => Math.min(visible.length - 1, index + 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => Math.max(0, index - 1));
    } else if (event.key === "Enter" || (event.key === " " && !fromSearch)) {
      event.preventDefault();
      if (visible[active]) choose(visible[active]);
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  }

  return (
    <div className={`relative ${className}`}>
      {name && <input type="hidden" name={name} value={current} />}
      {required && <input tabIndex={-1} aria-hidden required value={current} onChange={() => {}} className="pointer-events-none absolute inset-0 h-full w-full opacity-0" />}
      <button
        ref={trigger}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={rest["aria-label"]}
        onClick={() => setOpen((state) => !state)}
        onKeyDown={(event) => onKey(event)}
        className={`group flex w-full items-center justify-between gap-2 text-left outline-none transition-all duration-200 ${
          bare
            ? "bg-transparent py-2 pl-2 pr-1 text-sm font-medium"
            : site
              ? `min-h-[46px] rounded-xl border bg-card/80 px-3.5 py-2.5 text-sm shadow-sm backdrop-blur ${open ? "border-primary shadow-[0_0_0_4px_hsl(var(--primary)/0.15),0_8px_24px_-10px_hsl(var(--primary)/0.5)]" : "border-border hover:border-primary/50 hover:shadow-md focus-visible:border-primary"}`
              : `h-9 rounded-lg border bg-surface px-3 text-[13.5px] text-inkstone ${open ? "border-harbor-600 shadow-[0_0_0_3px_rgba(79,70,229,0.18)]" : "border-harbor-200 hover:border-harbor-300 focus-visible:border-harbor-600"}`
        } disabled:cursor-not-allowed disabled:opacity-60 ${buttonClassName}`}
      >
        <span className={`flex min-w-0 items-center gap-2 truncate ${selected && selected.value !== "" ? "" : site ? "text-muted-foreground" : "text-inkmute"}`}>{selected && selected.value !== "" && selected.icon}<span className="truncate">{selected && selected.value !== "" ? selected.label : placeholder}</span></span>
        <ChevronDown className={`h-4 w-4 shrink-0 transition-transform duration-300 ${site ? "text-muted-foreground group-hover:text-primary" : "text-inkmute"} ${open ? (site ? "rotate-180 text-primary" : "rotate-180 text-brand") : ""}`} />
      </button>
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && box && (
              <>
                {sheet && <motion.div key="veil" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={() => setOpen(false)} className="fixed inset-0 z-[69] bg-slate-950/50 backdrop-blur-sm" />}
                <motion.div
                  key="panel"
                  ref={panel}
                  initial={sheet ? { y: "100%" } : { opacity: 0, y: box.bottom !== undefined ? 8 : -8, scale: 0.96 }}
                  animate={sheet ? { y: 0 } : { opacity: 1, y: 0, scale: 1 }}
                  exit={sheet ? { y: "100%" } : { opacity: 0, scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  style={{ position: "fixed", left: box.left, top: box.top, bottom: box.bottom, width: box.width, maxHeight: box.maxH }}
                  className={`z-[70] flex flex-col overflow-hidden ${
                    site
                      ? `border border-primary/25 bg-card/95 backdrop-blur-2xl shadow-[0_28px_70px_-18px_hsl(var(--primary)/0.55)] ${sheet ? "rounded-t-3xl pb-[env(safe-area-inset-bottom)]" : "rounded-2xl"}`
                      : "rounded-xl border border-harbor-200 bg-surface shadow-[0_18px_40px_-14px_rgba(30,27,75,0.45)]"
                  }`}
                >
                  {site && <span className="pointer-events-none h-0.5 w-full shrink-0 bg-gradient-to-r from-indigo-500 via-fuchsia-500 to-cyan-400" />}
                  {sheet && (
                    <div className="flex shrink-0 items-center justify-between px-4 pb-1 pt-3">
                      <span className="text-sm font-bold">{rest["aria-label"] || placeholder}</span>
                      <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="grid h-8 w-8 place-items-center rounded-full bg-muted text-muted-foreground"><X className="h-4 w-4" /></button>
                    </div>
                  )}
                  {searchable && (
                    <div className={`relative shrink-0 p-2 ${site ? "border-b border-border/60" : "border-b border-harbor-100"}`}>
                      <Search className={`pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 ${site ? "text-muted-foreground" : "text-inkmute"}`} />
                      <input
                        ref={search}
                        value={term}
                        onChange={(event) => setTerm(event.target.value)}
                        onKeyDown={(event) => onKey(event, true)}
                        placeholder={searchPlaceholder}
                        autoComplete="off"
                        className={site ? "h-10 w-full rounded-xl border bg-background pl-9 pr-3 text-sm outline-none placeholder:text-muted-foreground focus:border-primary" : "h-9 w-full rounded-lg border border-harbor-200 bg-surface pl-9 pr-3 text-[13.5px] text-inkstone outline-none placeholder:text-inkmute focus:border-harbor-600"}
                      />
                    </div>
                  )}
                  <ul ref={items} role="listbox" className="admin-scroll min-h-0 flex-1 overflow-y-auto p-1.5">
                    {visible.map((option, index) => {
                      const isSelected = option.value === current;
                      const tone = site
                        ? option.disabled ? "cursor-not-allowed opacity-40" : isSelected ? "bg-primary/10 font-bold text-primary" : index === active ? "bg-muted text-foreground" : "text-foreground/90"
                        : option.disabled ? "cursor-not-allowed opacity-40" : isSelected ? "bg-harbor-100 font-semibold text-brand" : index === active ? "bg-harbor-50 text-brand" : "text-inkstone";
                      return (
                        <li
                          key={`${option.value}-${index}`}
                          role="option"
                          aria-selected={isSelected}
                          aria-disabled={option.disabled}
                          onMouseEnter={() => setActive(index)}
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => choose(option)}
                          className={`flex cursor-pointer items-center justify-between gap-2 transition-colors ${site ? "rounded-xl px-3.5 py-2.5 text-sm" : "rounded-lg px-3 py-2 text-[13px]"} ${tone}`}
                        >
                          <span className={`flex min-w-0 flex-1 items-center gap-2.5 ${site ? "" : "truncate"}`}>{option.icon}<span className="min-w-0 truncate whitespace-nowrap">{option.label}</span></span>
                          {option.meta !== undefined && option.meta !== null && <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[11px] font-bold text-muted-foreground">{option.meta}</span>}
                          {isSelected && (site ? <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="h-3 w-3" /></span> : <Check className="h-4 w-4 shrink-0" />)}
                        </li>
                      );
                    })}
                    {visible.length === 0 && <li className="px-3 py-3 text-center text-[13px] text-muted-foreground">No matches for “{term}”</li>}
                  </ul>
                </motion.div>
              </>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}
