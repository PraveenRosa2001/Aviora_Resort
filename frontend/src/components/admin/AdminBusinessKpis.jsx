// import {
//   AlertTriangle,
//   ArrowLeftRight,
//   Calendar,
//   CalendarDays,
//   Clock,
//   RefreshCw,
//   TrendingUp,
//   DollarSign,
// } from "lucide-react";
// import { useGetDashboardKpisQuery } from "../../features/rooms/roomsApi";

// const moneyFormatter = new Intl.NumberFormat("en-LK", {
//   minimumFractionDigits: 2,
//   maximumFractionDigits: 2,
// });
// const countFormatter = new Intl.NumberFormat("en-LK", {
//   maximumFractionDigits: 0,
// });
// const dateFormatter = new Intl.DateTimeFormat("en-LK", {
//   timeZone: "Asia/Colombo",
//   weekday: "short",
//   day: "numeric",
//   month: "short",
//   year: "numeric",
// });
// const timeFormatter = new Intl.DateTimeFormat("en-LK", {
//   timeZone: "Asia/Colombo",
//   hour: "numeric",
//   minute: "2-digit",
//   second: "2-digit",
// });
// const money = (value) => `Rs. ${moneyFormatter.format(value)}`;
// const count = (value) => countFormatter.format(value);
// const metricFields = [
//   "recordedPaymentsToday", "recordedPaymentsTotal", "grossBookingValue",
//   "grossBookingValueToday", "grossBookingValue30Days", "newReservationsToday",
//   "activeReservations", "activeReservationsToday", "totalReservations",
//   "cancellationsToday", "outstandingBalance", "outstandingBookingCount",
//   "otherCurrencyBookingCount", "otherCurrencyPaymentCount", "confirmedCount",
//   "inHouseCount", "arrivalsToday", "departuresToday",
// ];

// function isCompleteSummary(data) {
//   return Boolean(
//     data && data.currency === "LKR" &&
//     typeof data.businessDate === "string" &&
//     /^\d{4}-\d{2}-\d{2}$/.test(data.businessDate) &&
//     Number.isFinite(Date.parse(`${data.businessDate}T00:00:00Z`)) &&
//     new Date(`${data.businessDate}T00:00:00Z`).toISOString().slice(0, 10) === data.businessDate &&
//     typeof data.asOfUtc === "string" &&
//     /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(data.asOfUtc) &&
//     Number.isFinite(Date.parse(data.asOfUtc)) &&
//     metricFields.every((field) => typeof data[field] === "number" && Number.isFinite(data[field]))
//   );
// }

// function MetricCard({ label, value, icon: Icon, tone, accent, children }) {
//   return (
//     <article className="min-w-0 flex flex-col rounded-2xl border border-outline-variant/30 bg-white p-4 sm:p-5 shadow-sm hover:shadow-md transition-shadow">
//       <div className="flex items-start justify-between gap-3 mb-4">
//         <h3 className="min-w-0 text-xs font-bold uppercase tracking-wider text-deep-wood/70 leading-relaxed">
//           {label}
//         </h3>
//         <span className={`shrink-0 w-9 h-9 rounded-xl flex items-center justify-center ${tone}`}>
//           <Icon size={18} aria-hidden="true" />
//         </span>
//       </div>
//       <div className={`font-heading font-bold text-2xl sm:text-3xl leading-tight tabular-nums [overflow-wrap:anywhere] ${accent || "text-deep-wood"}`}>
//         {value}
//       </div>
//       <div className="mt-auto pt-3 space-y-1 text-xs leading-relaxed text-deep-wood/70 [overflow-wrap:anywhere]">
//         {children}
//       </div>
//     </article>
//   );
// }

// export default function AdminBusinessKpis() {
//   const { data, isLoading, isFetching, isError, refetch } = useGetDashboardKpisQuery(undefined, {
//     pollingInterval: 5000,
//     refetchOnMountOrArgChange: true,
//   });
//   const ready = !isError && isCompleteSummary(data);
//   const loading = !ready && !isError && (isLoading || isFetching);
//   const k = ready ? data : null;
//   const cards = [
//     {
//       label: "Today's Income",
//       value: k ? money(k.recordedPaymentsToday) : "—",
//       icon: DollarSign,
//       tone: "bg-emerald-50 text-emerald-700",
//       accent: "text-emerald-800",
//       detail: "Accommodation + dining receipts recorded today (LKR)",
//       note: k ? `All-time recorded payments: ${money(k.recordedPaymentsTotal)}` : null,
//     },
//     {
//       label: "Gross Booking Value",
//       value: k ? money(k.grossBookingValue) : "—",
//       icon: TrendingUp,
//       tone: "bg-amber-50 text-amber-800",
//       detail: k ? `Accommodation booked today: ${money(k.grossBookingValueToday)}` : "Accommodation booking value (LKR)",
//       note: k ? `Last 30 calendar days: ${money(k.grossBookingValue30Days)}` : null,
//     },
//     {
//       label: "New Reservations Today",
//       value: k ? count(k.newReservationsToday) : "—",
//       icon: CalendarDays,
//       tone: "bg-sky-50 text-sky-800",
//       detail: "Bookings created today, all statuses",
//       note: k ? `${count(k.cancellationsToday)} cancelled today (any booking date)` : null,
//     },
//     {
//       label: "Active Reservations",
//       value: k ? count(k.activeReservations) : "—",
//       icon: Calendar,
//       tone: "bg-primary/10 text-primary",
//       detail: k ? `${count(k.confirmedCount)} confirmed · ${count(k.inHouseCount)} checked in` : "Confirmed and checked-in bookings",
//       note: k ? `${count(k.activeReservationsToday)} active bookings created today · ${count(k.totalReservations)} all-time bookings` : null,
//     },
//     {
//       label: "Outstanding Balance",
//       value: k ? money(k.outstandingBalance) : "—",
//       icon: Clock,
//       tone: "bg-orange-50 text-orange-800",
//       accent: "text-orange-800",
//       detail: k ? `${count(k.outstandingBookingCount)} unpaid bookings / dining bills` : "Unpaid stays and finalized dining bills (LKR)",
//       note: "Excludes payments recorded with a receipt",
//     },
//     {
//       label: "Today's Arrivals & Departures",
//       value: k ? (
//         <span className="grid grid-cols-2 gap-3">
//           <span className="min-w-0">
//             <span className="block">{count(k.arrivalsToday)}</span>
//             <span className="block font-sans text-xs font-medium text-deep-wood/70 mt-1">Check-ins</span>
//           </span>
//           <span className="min-w-0 border-l border-outline-variant/30 pl-3">
//             <span className="block">{count(k.departuresToday)}</span>
//             <span className="block font-sans text-xs font-medium text-deep-wood/70 mt-1">Check-outs</span>
//           </span>
//         </span>
//       ) : "—",
//       icon: ArrowLeftRight,
//       tone: "bg-tertiary/10 text-tertiary",
//       detail: "Actual check-ins and check-outs completed today (Sri Lanka time)",
//       note: null,
//     },
//   ];

//   return (
//     <section aria-labelledby="business-kpis-heading" className="mb-8">
//       <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-4">
//         <div>
//           <h2 id="business-kpis-heading" className="text-xl sm:text-2xl font-heading font-bold text-deep-wood">
//             Business Overview
//           </h2>
//           <p className="mt-1 text-xs sm:text-sm text-deep-wood/70">Accommodation and dining payments · accommodation reservation activity</p>
//         </div>
//         <div className="flex flex-wrap items-center gap-3">
//           <div className="text-xs text-deep-wood/70" role="status" aria-live="polite">
//             {k ? (
//               <>
//                 <span className="block font-semibold">{dateFormatter.format(new Date(`${k.businessDate}T00:00:00+05:30`))} · Sri Lanka</span>
//                 <span>{isFetching ? "Updating…" : `Updated ${timeFormatter.format(new Date(k.asOfUtc))}`}</span>
//               </>
//             ) : loading ? "Loading business metrics…" : "Business metrics unavailable"}
//           </div>
//           <button type="button" onClick={() => refetch()} disabled={isFetching || isLoading}
//             className="inline-flex items-center gap-2 rounded-xl border border-outline-variant/40 bg-white px-3 py-2 text-xs font-semibold text-deep-wood hover:bg-surface-container-high focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
//             <RefreshCw size={14} className={isFetching ? "motion-safe:animate-spin" : ""} aria-hidden="true" />
//             Refresh
//           </button>
//         </div>
//       </div>
//       {!ready && !loading && (
//         <div role="alert" className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 mb-4 text-sm text-amber-900">
//           <AlertTriangle size={18} className="shrink-0 mt-0.5" aria-hidden="true" />
//           <p>{isError ? "Business metrics could not be loaded. Please refresh or contact the administrator if the issue continues." : "Business metrics are incomplete. Confirm that the dashboard API and database update have been deployed."}</p>
//         </div>
//       )}
//       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" aria-busy={loading || isFetching}>
//         {cards.map(({ detail, note, ...card }) => (
//           <MetricCard key={card.label} {...card}>
//             <p>{detail}</p>
//             {note && <p className="text-deep-wood/60">{note}</p>}
//           </MetricCard>
//         ))}
//       </div>
//       {/* <div className="mt-3 rounded-xl border border-outline-variant/30 bg-white/70 p-3 text-xs leading-relaxed text-deep-wood/70">
//         <p><strong className="text-deep-wood">Payment basis:</strong> Income includes full payments recorded with a receipt reference, not online bank settlement. Card selection alone is not payment. Legacy paid records without a receipt reference require reconciliation. Today refers to the date the receipt was recorded. Cancellation does not process a refund. Dining receipts and finalized unpaid dining bills are included in income and outstanding balance. Gross booking value and reservation counts remain accommodation-only.</p>
//         {k && (k.otherCurrencyBookingCount > 0 || k.otherCurrencyPaymentCount > 0) && (
//           <p className="mt-2 font-semibold text-amber-900">Non-LKR records are excluded from monetary totals. No currency conversion is applied.</p>
//         )}
//       </div> */}
//     </section>
//   );
// }


import {
  AlertTriangle,
  ArrowLeftRight,
  Calendar,
  CalendarDays,
  Clock,
  RefreshCw,
  TrendingUp,
  DollarSign,
} from "lucide-react";
import { useGetDashboardKpisQuery } from "../../features/rooms/roomsApi";

const moneyFormatter = new Intl.NumberFormat("en-LK", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const countFormatter = new Intl.NumberFormat("en-LK", {
  maximumFractionDigits: 0,
});
const dateFormatter = new Intl.DateTimeFormat("en-LK", {
  timeZone: "Asia/Colombo",
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
});
const timeFormatter = new Intl.DateTimeFormat("en-LK", {
  timeZone: "Asia/Colombo",
  hour: "numeric",
  minute: "2-digit",
  second: "2-digit",
});
const money = (value) => `Rs. ${moneyFormatter.format(value)}`;
const count = (value) => countFormatter.format(value);
const metricFields = [
  "recordedPaymentsToday", "recordedPaymentsTotal", "grossBookingValue",
  "grossBookingValueToday", "grossBookingValue30Days", "newReservationsToday",
  "activeReservations", "activeReservationsToday", "totalReservations",
  "cancellationsToday", "outstandingBalance", "outstandingBookingCount",
  "otherCurrencyBookingCount", "otherCurrencyPaymentCount", "confirmedCount",
  "inHouseCount", "arrivalsToday", "departuresToday",
];

function isCompleteSummary(data) {
  return Boolean(
    data && data.currency === "LKR" &&
    typeof data.businessDate === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(data.businessDate) &&
    Number.isFinite(Date.parse(`${data.businessDate}T00:00:00Z`)) &&
    new Date(`${data.businessDate}T00:00:00Z`).toISOString().slice(0, 10) === data.businessDate &&
    typeof data.asOfUtc === "string" &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(data.asOfUtc) &&
    Number.isFinite(Date.parse(data.asOfUtc)) &&
    metricFields.every((field) => typeof data[field] === "number" && Number.isFinite(data[field]))
  );
}

function MetricCard({ label, value, icon: Icon, tone, accent, children }) {
  return (
    <article className="min-w-0 flex flex-col rounded-2xl border border-outline-variant/30 bg-white p-4 sm:p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-3 mb-4">
        <h3 className="min-w-0 text-xs font-bold uppercase tracking-wider text-deep-wood/70 leading-relaxed">
          {label}
        </h3>
        <span className={`shrink-0 w-9 h-9 rounded-xl flex items-center justify-center ${tone}`}>
          <Icon size={18} aria-hidden="true" />
        </span>
      </div>
      <div className={`font-heading font-bold text-2xl sm:text-3xl leading-tight tabular-nums [overflow-wrap:anywhere] ${accent || "text-deep-wood"}`}>
        {value}
      </div>
      <div className="mt-auto pt-3 space-y-1 text-xs leading-relaxed text-deep-wood/70 [overflow-wrap:anywhere]">
        {children}
      </div>
    </article>
  );
}

export default function AdminBusinessKpis() {
  const { data, isLoading, isFetching, isError, refetch } = useGetDashboardKpisQuery(undefined, {
    skipPollingIfUnfocused: true, pollingInterval: 30000, refetchOnFocus: true,
    refetchOnMountOrArgChange: true,
  });
  const ready = !isError && isCompleteSummary(data);
  const loading = !ready && !isError && (isLoading || isFetching);
  const k = ready ? data : null;
  const cards = [
    {
      label: "Today's Income",
      value: k ? money(k.recordedPaymentsToday) : "—",
      icon: DollarSign,
      tone: "bg-emerald-50 text-emerald-700",
      accent: "text-emerald-800",
      detail: "Accommodation + dining receipts recorded today (LKR)",
      note: k ? `All-time recorded payments: ${money(k.recordedPaymentsTotal)}` : null,
    },
    {
      label: "Gross Booking Value",
      value: k ? money(k.grossBookingValue) : "—",
      icon: TrendingUp,
      tone: "bg-amber-50 text-amber-800",
      detail: k ? `Accommodation booked today: ${money(k.grossBookingValueToday)}` : "Accommodation booking value (LKR)",
      note: k ? `Last 30 calendar days: ${money(k.grossBookingValue30Days)}` : null,
    },
    {
      label: "New Reservations Today",
      value: k ? count(k.newReservationsToday) : "—",
      icon: CalendarDays,
      tone: "bg-sky-50 text-sky-800",
      detail: "Bookings created today, all statuses",
      note: k ? `${count(k.cancellationsToday)} cancelled today (any booking date)` : null,
    },
    {
      label: "Active Reservations",
      value: k ? count(k.activeReservations) : "—",
      icon: Calendar,
      tone: "bg-primary/10 text-primary",
      detail: k ? `${count(k.confirmedCount)} confirmed · ${count(k.inHouseCount)} checked in` : "Confirmed and checked-in bookings",
      note: k ? `${count(k.activeReservationsToday)} active bookings created today · ${count(k.totalReservations)} all-time bookings` : null,
    },
    {
      label: "Outstanding Balance",
      value: k ? money(k.outstandingBalance) : "—",
      icon: Clock,
      tone: "bg-orange-50 text-orange-800",
      accent: "text-orange-800",
      detail: k ? `${count(k.outstandingBookingCount)} unpaid bookings / dining bills` : "Unpaid stays and finalized dining bills (LKR)",
      note: "Excludes payments recorded with a receipt",
    },
    {
      label: "Today's Arrivals & Departures",
      value: k ? (
        <span className="grid grid-cols-2 gap-3">
          <span className="min-w-0">
            <span className="block">{count(k.arrivalsToday)}</span>
            <span className="block font-sans text-xs font-medium text-deep-wood/70 mt-1">Check-ins</span>
          </span>
          <span className="min-w-0 border-l border-outline-variant/30 pl-3">
            <span className="block">{count(k.departuresToday)}</span>
            <span className="block font-sans text-xs font-medium text-deep-wood/70 mt-1">Check-outs</span>
          </span>
        </span>
      ) : "—",
      icon: ArrowLeftRight,
      tone: "bg-tertiary/10 text-tertiary",
      detail: "Actual check-ins and check-outs completed today (Sri Lanka time)",
      note: null,
    },
  ];

  return (
    <section aria-labelledby="business-kpis-heading" className="mb-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-4">
        <div>
          <h2 id="business-kpis-heading" className="text-xl sm:text-2xl font-heading font-bold text-deep-wood">
            Business Overview
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-deep-wood/70">Accommodation and dining payments · accommodation reservation activity</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="text-xs text-deep-wood/70" role="status" aria-live="polite">
            {k ? (
              <>
                <span className="block font-semibold">{dateFormatter.format(new Date(`${k.businessDate}T00:00:00+05:30`))} · Sri Lanka</span>
                <span>{isFetching ? "Updating…" : `Updated ${timeFormatter.format(new Date(k.asOfUtc))}`}</span>
              </>
            ) : loading ? "Loading business metrics…" : "Business metrics unavailable"}
          </div>
          <button type="button" onClick={() => refetch()} disabled={isFetching || isLoading}
            className="inline-flex items-center gap-2 rounded-xl border border-outline-variant/40 bg-white px-3 py-2 text-xs font-semibold text-deep-wood hover:bg-surface-container-high focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
            <RefreshCw size={14} className={isFetching ? "motion-safe:animate-spin" : ""} aria-hidden="true" />
            Refresh
          </button>
        </div>
      </div>
      {!ready && !loading && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 mb-4 text-sm text-amber-900">
          <AlertTriangle size={18} className="shrink-0 mt-0.5" aria-hidden="true" />
          <p>{isError ? "Business metrics could not be loaded. Please refresh or contact the administrator if the issue continues." : "Business metrics are incomplete. Confirm that the dashboard API and database update have been deployed."}</p>
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" aria-busy={loading || isFetching}>
        {cards.map(({ detail, note, ...card }) => (
          <MetricCard key={card.label} {...card}>
            <p>{detail}</p>
            {note && <p className="text-deep-wood/60">{note}</p>}
          </MetricCard>
        ))}
      </div>
      <div className="mt-3 rounded-xl border border-outline-variant/30 bg-white/70 p-3 text-xs leading-relaxed text-deep-wood/70">
        <p><strong className="text-deep-wood">Payment basis:</strong> Income includes full payments recorded with a receipt reference, not online bank settlement. Card selection alone is not payment. Legacy paid records without a receipt reference require reconciliation. Today refers to the date the receipt was recorded. Cancellation does not process a refund. Dining receipts and finalized unpaid dining bills are included in income and outstanding balance. Gross booking value and reservation counts remain accommodation-only.</p>
        {k && (k.otherCurrencyBookingCount > 0 || k.otherCurrencyPaymentCount > 0) && (
          <p className="mt-2 font-semibold text-amber-900">Non-LKR records are excluded from monetary totals. No currency conversion is applied.</p>
        )}
      </div>
    </section>
  );
}
