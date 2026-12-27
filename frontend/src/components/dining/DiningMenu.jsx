import { useEffect, useRef, useState } from "react";
import {
  useGetDiningMenuDayQuery,
  useUpdateDiningMenuPriceMutation,
  useSetDiningDayAvailabilityMutation,
} from "../../features/rooms/roomsApi";

const money = (cents) =>
  "Rs. " +
  (cents / 100).toLocaleString("en-LK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
export const lineCents = (items) =>
  items.reduce((sum, i) => sum + Math.round(i.unitPrice * 100) * i.quantity, 0);
export function diningToday() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Asia/Colombo",
  }).formatToParts(new Date());
  const get = (key) => parts.find((x) => x.type === key).value;
  return [get("year"), get("month"), get("day")].join("-");
}

const panel =
  "min-w-0 rounded-2xl bg-white border border-primary/20 shadow-sm p-4 sm:p-7 text-deep-wood";
const action =
  "min-h-11 rounded-xl px-3 py-2 text-xs font-bold bg-primary text-white hover:bg-primary-container disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-primary";
const input =
  "min-h-11 w-full min-w-0 rounded-xl border border-outline-variant px-3 py-2 text-base text-deep-wood bg-white";
const getGroups = (list) => {
  const groups = new Map();
  for (const item of list) {
    if (!groups.has(item.section)) groups.set(item.section, []);
    groups.get(item.section).push(item);
  }
  return [...groups];
};

// Only an anonymous pre-selection is carried across the in-app login redirect.
// Keep it out of URLs, browser storage and the guest's saved profile.
let handoff;
export function useDiningOrder(active, reserveSlug) {
  const [draft, setDraft] = useState(() => {
    if (
      reserveSlug &&
      handoff?.slug === reserveSlug &&
      handoff.until > Date.now() &&
      handoff.date >= diningToday()
    )
      return { date: handoff.date, lines: handoff.lines };
    return { date: diningToday(), lines: [] };
  });
  useEffect(() => {
    if (reserveSlug) handoff = undefined;
  }, [reserveSlug]);
  const { date, lines } = draft;
  const query = useGetDiningMenuDayQuery(date, {
    skip: !active || !date,
    refetchOnMountOrArgChange: true,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  });
  const available = (query.currentData || []).filter((i) => i.available);
  const stale =
    !query.isFetching &&
    lines.some(
      (line) =>
        !available.some(
          (i) => i.itemId === line.itemId && i.price === line.unitPrice,
        ),
    );
  const total = lineCents(lines);
  const issue =
    lines.length > 60 || total > 1000000000
      ? "Reduce the order to 60 dishes and Rs. 10,000,000 or less."
      : lines.length && (query.isError || stale)
        ? "An item or price has changed. Review the menu and reselect the affected items."
        : "";
  function setDate(value) {
    // Every chosen price and dish is rechecked against the new date before submission.
    setDraft((old) => ({ ...old, date: value }));
  }
  function pick(item, quantity) {
    setDraft((old) => {
      const others = old.lines.filter((x) => x.itemId !== item.itemId);
      const next = {
        itemId: item.itemId,
        name: item.name,
        unitPrice: item.price,
        quantity,
      };
      if (!quantity) return { ...old, lines: others };
      const lines =
        others.length === old.lines.length
          ? [...old.lines, next]
          : old.lines.map((x) => (x.itemId === item.itemId ? next : x));
      return { ...old, lines };
    });
  }
  return {
    lines,
    date,
    available,
    total,
    issue,
    query,
    setDate,
    pick,
    busy: !!lines.length && query.isFetching,
    payload: lines.map((i) => ({
      itemId: i.itemId,
      quantity: i.quantity,
      quotedPrice: i.unitPrice,
    })),
    reset: () => {
      handoff = undefined;
      setDraft({ date: diningToday(), lines: [] });
    },
    remember: (slug) => {
      handoff = { ...draft, slug, until: Date.now() + 10 * 60000 };
    },
  };
}

export function OrderSummary({
  items,
  title = "Your pre-order",
  compact = false,
}) {
  if (!items?.length) return null;
  const content = (
    <div className="mt-2 min-w-0 space-y-1.5 text-xs [overflow-wrap:anywhere]">
      {items.map((line, index) => (
        <div
          key={index}
          className="flex min-w-0 flex-wrap justify-between gap-x-2 gap-y-1"
        >
          <span className="min-w-0">
            {line.quantity} × {line.name}
            {line.source === "Staff" && (
              <span className="text-primary"> · Added</span>
            )}
          </span>
          <span className="ml-auto tabular-nums">
            {money(lineCents([line]))}
          </span>
        </div>
      ))}
      <div className="flex flex-wrap justify-between gap-1 border-t border-primary/15 pt-2 font-bold">
        <span>Subtotal</span>
        <span className="tabular-nums">{money(lineCents(items))}</span>
      </div>
    </div>
  );
  return compact ? (
    <details className="mt-2 text-xs">
      <summary className="cursor-pointer font-bold text-primary py-1">
        Order ({items.length})
      </summary>
      {content}
    </details>
  ) : (
    <div className="min-w-0 text-left">
      <h4 className="font-bold text-sm">{title}</h4>
      {content}
    </div>
  );
}

export function DiningMenu({ order, showDate = false, disabled = false }) {
  const { date, setDate, query, available, lines, issue, total, pick } = order;
  const [category, setCategory] = useState("");
  const groups = getGroups(available);
  const filter = groups.some(([key]) => key === category) ? category : "";
  return (
    <fieldset
      aria-label="Dining menu"
      className={panel + " space-y-4"}
      disabled={disabled}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-primary/15 pb-4">
        <div className="min-w-0">
          <p className="text-[10px] uppercase font-bold tracking-widest text-primary">
            All venues · {date || "Select a date"}
          </p>
          <h3
            className="text-xl sm:text-2xl font-bold italic mt-1"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Sri Lankan food &amp; drinks
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-deep-wood/75">
            Pre-order for your table or choose at the restaurant. Pay at the
            resort.
          </p>
        </div>
        {showDate && (
          <label className="block w-full min-w-0 sm:w-auto text-xs font-bold">
            Dining date
            <input
              className={input + " mt-1"}
              type="date"
              min={diningToday()}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
        )}
      </div>
      {!date ? (
        <p>Select a date to see available items.</p>
      ) : query.isError ? (
        <div
          className="flex flex-wrap items-center justify-between gap-2 text-sm"
          role="alert"
        >
          Menu unavailable. You can still reserve a table without a pre-order.
          <button type="button" className={action} onClick={query.refetch}>
            Retry menu
          </button>
        </div>
      ) : query.isFetching ? (
        <p role="status" className="text-sm">
          Checking the menu for {date}…
        </p>
      ) : !available.length ? (
        <p className="text-sm">
          No advance orders for this date. You can still book the table.
        </p>
      ) : (
        <>
          <div
            className="flex flex-wrap gap-1.5"
            role="group"
            aria-label="Menu categories"
          >
            {["", ...groups.map(([key]) => key)].map((key) => (
              <button
                type="button"
                key={key}
                aria-pressed={key === filter}
                onClick={() => setCategory(key)}
                className={
                  "px-3 py-2 min-h-10 text-xs font-semibold rounded-full break-words max-w-full " +
                  (filter === key
                    ? "bg-primary text-white"
                    : "bg-stone-100 hover:bg-primary/10")
                }
              >
                {key || "All items"}
              </button>
            ))}
          </div>
          {groups
            .filter(([key]) => !filter || filter === key)
            .map(([title, dishes]) => (
              <section
                key={title}
                className="min-w-0 space-y-2.5 [overflow-wrap:anywhere]"
              >
                <h4 className="font-serif font-bold italic text-lg">{title}</h4>
                {dishes[0].subtitle && (
                  <p className="text-xs">{dishes[0].subtitle}</p>
                )}
                {dishes.map((item) => {
                  const chosen = lines.find(
                    (x) =>
                      x.itemId === item.itemId && x.unitPrice === item.price,
                  );
                  const tag = item.isVegan
                    ? "Vegan"
                    : item.isVegetarian
                      ? "Vegetarian"
                      : item.isSignature
                        ? "Signature"
                        : "";
                  return (
                    <div
                      key={item.itemId}
                      className={
                        "rounded-xl border transition-colors " +
                        (chosen
                          ? "border-primary/60 bg-amber-50/50"
                          : "border-stone-200 hover:border-primary/40 bg-stone-50/60")
                      }
                    >
                      <label className="flex cursor-pointer items-start gap-3 px-3 py-3.5 sm:px-4">
                        <input
                          type="checkbox"
                          className="w-5 h-5 mt-0.5 shrink-0 accent-primary"
                          aria-label={item.name}
                          checked={!!chosen}
                          onChange={(e) => pick(item, e.target.checked ? 1 : 0)}
                        />
                        <span className="min-w-0 grow block space-y-1">
                          <span className="flex flex-wrap gap-x-3 gap-y-1 justify-between items-start">
                            <span className="font-bold text-sm">
                              {item.name}
                            </span>
                            <span className="font-bold text-primary text-sm tabular-nums">
                              {money(Math.round(item.price * 100))}
                            </span>
                          </span>
                          {item.description && (
                            <span className="block text-xs leading-relaxed text-deep-wood/75">
                              {item.description}
                            </span>
                          )}
                          <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
                            {tag && (
                              <span className="font-semibold text-emerald-800">
                                {tag}
                              </span>
                            )}
                            {item.allergens && (
                              <span className="text-amber-900">
                                Contains {item.allergens}
                              </span>
                            )}
                          </span>
                        </span>
                      </label>
                      {chosen && (
                        <div className="flex flex-wrap items-center justify-between gap-2 px-3 pb-3 sm:pl-12">
                          <div className="inline-flex items-center bg-white border border-primary/20 rounded-lg">
                            <button
                              type="button"
                              disabled={chosen.quantity <= 1}
                              aria-label={"Decrease " + item.name}
                              className="w-11 h-11 text-lg disabled:opacity-35"
                              onClick={() => pick(item, chosen.quantity - 1)}
                            >
                              −
                            </button>
                            <span className="w-8 text-sm text-center font-bold tabular-nums">
                              {chosen.quantity}
                            </span>
                            <button
                              type="button"
                              disabled={chosen.quantity >= 99}
                              aria-label={"Increase " + item.name}
                              className="w-11 h-11 text-lg disabled:opacity-35"
                              onClick={() => pick(item, chosen.quantity + 1)}
                            >
                              +
                            </button>
                          </div>
                          <span className="font-bold text-sm tabular-nums">
                            {money(lineCents([chosen]))}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </section>
            ))}
        </>
      )}
      {issue && (
        <p role="alert" className="text-red-800 text-sm">
          {issue}
        </p>
      )}
      {!!lines.length && (
        <div className="rounded-xl bg-[#f6f3ec] p-4 space-y-3">
          <OrderSummary items={lines} />
          <div className="flex flex-wrap gap-2">
            {lines.map((x) => (
              <button
                key={x.itemId}
                type="button"
                onClick={() => pick(x, 0)}
                className="text-xs font-semibold underline text-primary text-left min-h-9 [overflow-wrap:anywhere]"
              >
                Remove {x.name}
              </button>
            ))}
          </div>
        </div>
      )}
      <p aria-live="polite" className="text-sm font-bold text-primary">
        {lines.length
          ? "Pay at the resort · " + money(total)
          : "No dishes selected"}
      </p>
      <p className="text-xs leading-relaxed text-deep-wood/70">
        Please tell us about allergies in the dietary notes and confirm
        ingredients with staff.
      </p>
    </fieldset>
  );
}

function parsePrice(text) {
  const value = text.trim();
  if (!/^\d{1,8}(?:\.\d{1,2})?$/.test(value)) return null;
  const [whole, fraction = ""] = value.split(".");
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  return cents <= 1000000000 ? cents : null;
}

export function DailyMenuManager({ today }) {
  const [date, setDate] = useState(today);
  const [notice, setNotice] = useState("");
  const [draft, setDraft] = useState(null);
  const submitting = useRef(false);
  const query = useGetDiningMenuDayQuery(date, {
    skip: !date,
    refetchOnMountOrArgChange: true,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  });
  const [change, availability] = useSetDiningDayAvailabilityMutation();
  const [updatePrice, pricing] = useUpdateDiningMenuPriceMutation();
  const saving = availability.isLoading || pricing.isLoading;
  const busy = query.isFetching || saving;
  const items = query.currentData || [];
  const current = draft && items.find((i) => i.itemId === draft.itemId);
  const newCents = draft ? parsePrice(draft.text) : null;
  const stale = draft && (!current || current.price !== draft.expectedPrice);
  const error = !draft
    ? ""
    : stale
      ? "The menu changed. Cancel and check the latest price."
      : newCents === null
        ? "Enter 0 to 10,000,000 with up to two decimal places."
        : newCents === Math.round(draft.expectedPrice * 100)
          ? "Enter a different price to save."
          : "";

  async function toggle(i) {
    if (busy || submitting.current || draft) return;
    submitting.current = true;
    setNotice("");
    try {
      await change({
        date,
        itemId: i.itemId,
        available: !i.available,
      }).unwrap();
      setNotice(
        i.name +
          (i.available ? " marked sold out for " : " available for ") +
          date +
          ".",
      );
    } catch (err) {
      setNotice(
        err?.data?.message ||
          "Could not save availability. Refresh the menu and try again.",
      );
    } finally {
      submitting.current = false;
    }
  }

  async function savePrice(event) {
    event.preventDefault();
    if (!current || error || busy || submitting.current || query.isError)
      return;
    submitting.current = true;
    setNotice("");
    try {
      await updatePrice({
        itemId: current.itemId,
        expectedPrice: draft.expectedPrice,
        newPrice: newCents / 100,
      }).unwrap();
      setDraft(null);
      setNotice(
        current.name + " updated to " + money(newCents) + " for all venues.",
      );
    } catch (err) {
      if (err?.status === 409) setDraft(null);
      setNotice(
        err?.data?.message ||
          "Could not confirm the new price. Check the current price before retrying.",
      );
    } finally {
      submitting.current = false;
    }
  }

  return (
    <section className={panel + " space-y-4"}>
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="max-w-xl min-w-0">
          <h3 className="font-serif font-bold text-xl">
            Menu prices &amp; availability
          </h3>
          <p className="text-xs mt-1 leading-relaxed">
            Prices apply to new orders at all venues on all dates. Existing
            orders keep their original prices. Availability applies only to the
            selected date.
          </p>
        </div>
        <label className="text-xs font-bold min-w-0 w-full sm:w-auto">
          Dining date
          <input
            type="date"
            value={date}
            className={input + " mt-1"}
            disabled={saving || !!draft}
            onChange={(e) => {
              setDate(e.target.value);
              setNotice("");
            }}
          />
        </label>
      </div>
      <p role="status" className="text-sm font-medium [overflow-wrap:anywhere]">
        {notice || (busy ? "Updating menu…" : !date ? "Select a date." : "")}
      </p>
      {date && query.isError && (
        <div role="alert" className="space-y-2">
          <p className="text-sm">The current menu could not be loaded.</p>
          <button
            type="button"
            disabled={busy}
            className={action}
            onClick={() => query.refetch()}
          >
            Retry loading menu
          </button>
          {draft && (
            <button
              type="button"
              disabled={saving}
              className="min-h-11 px-3 text-xs font-bold"
              onClick={() => setDraft(null)}
            >
              Cancel edit
            </button>
          )}
        </div>
      )}
      {date && !query.isError && (
        <>
          {!items.length && !busy && (
            <p className="text-sm">
              There are no active items on the shared menu.
            </p>
          )}
          {draft && !current && (
            <button
              type="button"
              className={action}
              disabled={saving}
              onClick={() => setDraft(null)}
            >
              Item unavailable · Cancel edit
            </button>
          )}
          {getGroups(items).map(([title, dishes]) => (
            <section key={title} className="min-w-0 space-y-2">
              <h4 className="font-serif text-lg font-bold italic [overflow-wrap:anywhere]">
                {title}
              </h4>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {dishes.map((i) => {
                  const editing = draft?.itemId === i.itemId;
                  return (
                    <div
                      key={i.itemId}
                      className={
                        "min-w-0 rounded-xl border p-3 sm:p-4 " +
                        (editing
                          ? "border-primary/50 bg-amber-50/50"
                          : "border-black/10 bg-stone-50/50")
                      }
                    >
                      <div className="flex flex-wrap justify-between gap-x-3 gap-y-1 text-sm font-bold">
                        <span className="min-w-0 [overflow-wrap:anywhere]">
                          {i.name}
                        </span>
                        <span className="text-primary tabular-nums">
                          {money(Math.round(i.price * 100))}
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                        <label
                          className={
                            "min-h-11 flex items-center gap-2 text-xs font-semibold " +
                            (i.available ? "text-emerald-800" : "text-red-800")
                          }
                        >
                          <input
                            type="checkbox"
                            className="w-5 h-5 accent-primary"
                            checked={i.available}
                            disabled={busy || !!draft}
                            aria-label={"Available on " + date + " · " + i.name}
                            onChange={() => toggle(i)}
                          />
                          {i.available ? "Available" : "Sold out"}
                        </label>
                        {!editing && (
                          <button
                            type="button"
                            className="min-h-11 rounded-xl border border-primary/30 px-3 py-2 text-xs font-bold text-primary hover:bg-primary/10 disabled:opacity-50"
                            disabled={busy || !!draft}
                            aria-label={"Update price for " + i.name}
                            onClick={() => {
                              setNotice("");
                              setDraft({
                                itemId: i.itemId,
                                expectedPrice: i.price,
                                text: i.price.toFixed(2),
                              });
                            }}
                          >
                            Update price
                          </button>
                        )}
                      </div>
                      {editing && (
                        <form
                          onSubmit={savePrice}
                          className="mt-2 space-y-2 border-t border-primary/15 pt-3"
                        >
                          <label className="block text-xs font-semibold">
                            New price (LKR)
                            <input
                              type="text"
                              autoFocus
                              inputMode="decimal"
                              autoComplete="off"
                              maxLength={11}
                              className={input + " mt-1 tabular-nums"}
                              value={draft.text}
                              disabled={busy || !!stale}
                              onFocus={(e) => e.target.select()}
                              aria-describedby={"price-help-" + i.itemId}
                              aria-invalid={newCents === null}
                              onChange={(e) => {
                                setDraft({ ...draft, text: e.target.value });
                                setNotice("");
                              }}
                              onKeyDown={(e) => {
                                if (e.key === "Escape" && !saving)
                                  setDraft(null);
                              }}
                            />
                          </label>
                          <p
                            id={"price-help-" + i.itemId}
                            className="text-xs leading-relaxed"
                            aria-live="polite"
                          >
                            {error ||
                              "New orders at every venue will cost " +
                                money(newCents) +
                                " per item."}
                          </p>
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="submit"
                              className={action}
                              disabled={busy || !!error}
                            >
                              {pricing.isLoading ? "Saving…" : "Save price"}
                            </button>
                            <button
                              type="button"
                              disabled={saving}
                              className="min-h-11 px-3 text-xs font-bold"
                              onClick={() => {
                                setDraft(null);
                                setNotice("");
                              }}
                            >
                              Cancel
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </>
      )}
    </section>
  );
}
