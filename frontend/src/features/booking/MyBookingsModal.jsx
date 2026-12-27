// // import { useState } from "react";
// // import { useDispatch, useSelector } from "react-redux";
// // import { useNavigate } from "react-router-dom";
// // import { motion, AnimatePresence } from "framer-motion";
// // import {
// //   X,
// //   Calendar,
// //   Trash2,
// //   Sparkles,
// //   Loader2,
// //   AlertTriangle,
// //   Lock,
// //   Clock,
// //   CheckCircle2,
// //   Users,
// //   Ban,
// //   UtensilsCrossed,
// //   BedDouble,
// //   Leaf,
// // } from "lucide-react";
// // import {
// //   selectIsMyBookingsOpen,
// //   closeMyBookings,
// //   openCheckout,
// // } from "./bookingSlice";
// // import {
// //   useGetMyBookingsQuery,
// //   useCancelBookingMutation,
// //   useGetMyDiningReservationsQuery,
// //   useCancelDiningReservationMutation,
// // } from "../rooms/roomsApi";
// // import { useToast } from "../../components/common/Toast";
// // import {
// //   StayDocuments,
// //   TableDocuments,
// // } from "../../components/documents/ReservationDocuments";
// // import { mediaUrl } from '../../config/mediaUrl';

// // /* --------------------------------------------------------------------------
// //    Reservations now come from GET /api/bookings/my rather than localStorage.

// //    The old version read a per-browser list, which meant a guest who cleared
// //    their storage lost every reservation, and the same account opened on a
// //    phone showed none. These are rows in dbo.Bookings.
// //    -------------------------------------------------------------------------- */

// // const STATUS_STYLES = {
// //   Confirmed: "bg-emerald-100 text-emerald-800 border-emerald-200",
// //   "Checked-In": "bg-blue-100 text-blue-800 border-blue-200",
// //   "Checked-Out":
// //     "bg-surface-container-high text-deep-wood/70 border-outline-variant/40",
// //   Cancelled: "bg-red-100 text-red-800 border-red-200",
// //   "No-Show": "bg-amber-100 text-amber-900 border-amber-200",
// // };

// // /* Dining statuses run Confirmed -> Seated -> Completed, so they need their
// //    own palette rather than reusing the stay one. */
// // const DINING_STATUS_STYLES = {
// //   Confirmed: "bg-amber-100 text-amber-900 border-amber-200",
// //   Seated: "bg-blue-100 text-blue-800 border-blue-200",
// //   Completed: "bg-emerald-100 text-emerald-800 border-emerald-200",
// //   Cancelled: "bg-red-100 text-red-800 border-red-200",
// //   "No-Show":
// //     "bg-surface-container-high text-deep-wood/70 border-outline-variant/40",
// // };

// // const formatMoney = (value) => `Rs.${Number(value ?? 0).toLocaleString()}`;

// // const formatDeadline = (iso) => {
// //   if (!iso) return null;
// //   const d = new Date(iso);
// //   return d.toLocaleDateString("en-GB", {
// //     day: "numeric",
// //     month: "short",
// //     year: "numeric",
// //   });
// // };

// // /* A table deadline is hours away, not days, so it needs the time as well -
// //    "free cancellation until 12 Sep" is useless when the cut-off is 19:30. */
// // const formatDeadlineTime = (iso) => {
// //   if (!iso) return null;
// //   const d = new Date(iso);
// //   return d.toLocaleString("en-GB", {
// //     day: "numeric",
// //     month: "short",
// //     hour: "2-digit",
// //     minute: "2-digit",
// //   });
// // };

// // export default function MyBookingsModal() {
// //   const dispatch = useDispatch();
// //   const navigate = useNavigate();
// //   const { showSuccess, showError } = useToast();
// //   const isOpen = useSelector(selectIsMyBookingsOpen);

// //   const {
// //     data: bookings = [],
// //     isLoading,
// //     isFetching,
// //     isError,
// //     error,
// //     refetch,
// //   } = useGetMyBookingsQuery(true, { skip: !isOpen });

// //   const [cancelBooking, { isLoading: cancelling }] = useCancelBookingMutation();

// //   /* Table reservations. Skipped while the modal is closed for the same
// //      reason the stays query is - no point holding a socket open for a panel
// //      nobody is looking at. */
// //   const {
// //     data: tables = [],
// //     isLoading: tablesLoading,
// //     isError: tablesError,
// //   } = useGetMyDiningReservationsQuery(undefined, { skip: !isOpen });

// //   const [cancelTable, { isLoading: cancellingTable }] =
// //     useCancelDiningReservationMutation();

// //   const [tab, setTab] = useState("stays"); // 'stays' | 'tables'
// //   const [confirmTarget, setConfirmTarget] = useState(null);
// //   const [confirmTable, setConfirmTable] = useState(null);

// //   if (!isOpen) return null;

// //   const handleCancel = async (booking) => {
// //     try {
// //       const res = await cancelBooking({
// //         referenceId: booking.referenceId,
// //       }).unwrap();
// //       showSuccess(res?.message || "Reservation cancelled.", {
// //         title: "Reservation Cancelled",
// //       });
// //       setConfirmTarget(null);
// //     } catch (err) {
// //       // 409 covers a non-refundable rate and a passed deadline. The message
// //       // says which, so it is worth showing verbatim rather than replacing
// //       // with a generic failure.
// //       showError(
// //         err?.data?.message || "The reservation could not be cancelled.",
// //         { title: "Cancellation Refused" },
// //       );
// //       setConfirmTarget(null);
// //     }
// //   };

// //   const handleCancelTable = async (table) => {
// //     try {
// //       const res = await cancelTable(table.referenceId).unwrap();
// //       showSuccess(res?.message || "Table cancelled.", {
// //         title: "Table Cancelled",
// //       });
// //       setConfirmTable(null);
// //     } catch (err) {
// //       // 409 covers the notice period having passed and a table already
// //       // seated. The message says which, so show it verbatim.
// //       showError(err?.data?.message || "The table could not be cancelled.", {
// //         title: "Cancellation Refused",
// //       });
// //       setConfirmTable(null);
// //     }
// //   };

// //   return (
// //     <AnimatePresence>
// //       <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md overflow-y-auto">
// //         <motion.div
// //           initial={{ opacity: 0, scale: 0.95 }}
// //           animate={{ opacity: 1, scale: 1 }}
// //           exit={{ opacity: 0, scale: 0.95 }}
// //           className="relative w-full max-w-3xl bg-surface rounded-xl shadow-2xl overflow-hidden border-2 border-primary flex flex-col max-h-[85vh]"
// //           style={{ fontFamily: "var(--font-body)" }}
// //         >
// //           {/* Header */}
// //           <div className="px-6 py-4 bg-deep-wood text-sand flex items-center justify-between border-b border-primary/30 shrink-0">
// //             <div className="flex items-center gap-2">
// //               <Sparkles size={18} className="text-secondary" />
// //               <h2
// //                 className="text-lg font-bold italic tracking-wide text-sand"
// //                 style={{ fontFamily: "var(--font-heading)" }}
// //               >
// //                 My Reservations
// //               </h2>
// //               {isFetching && !isLoading && (
// //                 <Loader2 size={14} className="animate-spin text-sand/60" />
// //               )}
// //             </div>
// //             <button
// //               onClick={() => dispatch(closeMyBookings())}
// //               className="p-1.5 rounded-full hover:bg-white/10 text-white/70 hover:text-white transition-colors cursor-pointer"
// //               aria-label="Close"
// //             >
// //               <X size={20} />
// //             </button>
// //           </div>

// //           {/* Stays / Tables switcher. Two different things a guest can hold
// //               at this resort, and the table bookings had no home at all until
// //               now - GET /api/dining/reservations/my existed and nothing
// //               called it. */}
// //           <div className="px-6 pt-4 pb-3 bg-surface-container-low/50 border-b border-primary/20 flex items-center gap-2 shrink-0">
// //             {[
// //               {
// //                 id: "stays",
// //                 label: "Villa Stays",
// //                 icon: BedDouble,
// //                 count: bookings.length,
// //               },
// //               {
// //                 id: "tables",
// //                 label: "Dining Tables",
// //                 icon: UtensilsCrossed,
// //                 count: tables.length,
// //               },
// //             ].map((t) => {
// //               const Icon = t.icon;
// //               return (
// //                 <button
// //                   key={t.id}
// //                   type="button"
// //                   onClick={() => setTab(t.id)}
// //                   className={[
// //                     "px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all flex items-center gap-2 cursor-pointer",
// //                     tab === t.id
// //                       ? "bg-primary text-white shadow-xs"
// //                       : "text-deep-wood/70 hover:text-deep-wood hover:bg-primary/10",
// //                   ].join(" ")}
// //                 >
// //                   <Icon size={14} />
// //                   <span>
// //                     {t.label} ({t.count})
// //                   </span>
// //                 </button>
// //               );
// //             })}
// //           </div>

// //           {/* Body */}
// //           <div className="p-6 overflow-y-auto flex-1 space-y-4">
// //             {tab === "stays" && isLoading && (
// //               <div className="text-center py-12">
// //                 <Loader2
// //                   size={30}
// //                   className="mx-auto animate-spin text-primary/50 mb-3"
// //                 />
// //                 <p className="text-xs font-bold uppercase tracking-wider text-deep-wood/50">
// //                   Loading your reservations
// //                 </p>
// //               </div>
// //             )}

// //             {tab === "stays" && isError && !isLoading && (
// //               <div className="text-center py-12">
// //                 <AlertTriangle
// //                   size={40}
// //                   className="mx-auto text-amber-500 mb-3"
// //                 />
// //                 <h3 className="text-base font-bold text-deep-wood">
// //                   Your reservations could not be loaded.
// //                 </h3>
// //                 <p className="text-xs text-deep-wood/70 font-medium mt-1 mb-5">
// //                   {error?.data?.message ||
// //                     "The reservation system did not respond. Please try again."}
// //                 </p>
// //                 <button
// //                   onClick={refetch}
// //                   className="px-6 py-2.5 bg-primary text-white text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-primary-container transition-colors shadow-sm cursor-pointer"
// //                 >
// //                   Retry
// //                 </button>
// //               </div>
// //             )}

// //             {tab === "stays" &&
// //               !isLoading &&
// //               !isError &&
// //               bookings.length === 0 && (
// //                 <div className="text-center py-12">
// //                   <Calendar
// //                     size={48}
// //                     className="mx-auto text-primary/40 mb-3"
// //                   />
// //                   <h3 className="text-base font-bold text-deep-wood">
// //                     No Reservations Found
// //                   </h3>
// //                   <p className="text-xs text-deep-wood/70 font-medium mt-1 mb-6">
// //                     You haven&apos;t reserved any villas yet. Explore our
// //                     sanctuaries to book your stay.
// //                   </p>
// //                   <button
// //                     onClick={() => {
// //                       dispatch(closeMyBookings());
// //                       dispatch(openCheckout("canopy-villa-01"));
// //                     }}
// //                     className="px-6 py-2.5 bg-primary text-white text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-primary-container transition-colors shadow-sm cursor-pointer"
// //                   >
// //                     Book A Villa Now
// //                   </button>
// //                 </div>
// //               )}

// //             {tab === "stays" &&
// //               !isLoading &&
// //               !isError &&
// //               bookings.map((b) => (
// //                 <div
// //                   key={b.referenceId}
// //                   className={[
// //                     "p-5 bg-surface-container-low/50 border-2 rounded-lg shadow-xs flex flex-col sm:flex-row gap-4 justify-between items-start transition-all",
// //                     b.status === "Cancelled"
// //                       ? "border-outline-variant/30 opacity-65"
// //                       : "border-primary/30",
// //                   ].join(" ")}
// //                 >
// //                   <div className="flex gap-4 items-start">
// //                     <img
// //                       src={mediaUrl(b.villaImage)}
// //                       alt={b.villaName}
// //                       className="w-24 h-20 object-cover rounded-md flex-shrink-0"
// //                     />
// //                     <div>
// //                       <div className="flex flex-wrap items-center gap-2 mb-1">
// //                         <span className="text-xs font-mono font-bold text-primary">
// //                           Ref: {b.referenceId}
// //                         </span>
// //                         <span
// //                           className={[
// //                             "px-2 py-0.5 text-[10px] font-bold rounded-md border uppercase tracking-wider",
// //                             STATUS_STYLES[b.status] ??
// //                               "bg-surface-container-high text-deep-wood/70 border-outline-variant/40",
// //                           ].join(" ")}
// //                         >
// //                           {b.status}
// //                         </span>
// //                       </div>

// //                       <h4
// //                         className="text-base font-bold text-deep-wood italic"
// //                         style={{ fontFamily: "var(--font-heading)" }}
// //                       >
// //                         {b.villaName}
// //                       </h4>

// //                       <p className="text-xs text-deep-wood/80 font-medium mt-1 flex items-center gap-1.5">
// //                         <Calendar size={12} className="text-primary" />
// //                         {b.checkIn} &rarr; {b.checkOut} ({b.nights} night
// //                         {b.nights === 1 ? "" : "s"})
// //                       </p>

// //                       <p className="text-[11px] text-deep-wood/60 font-semibold mt-0.5 flex items-center gap-1.5">
// //                         <Users size={11} />
// //                         {b.adults} adult{b.adults === 1 ? "" : "s"}
// //                         {b.children > 0 &&
// //                           `, ${b.children} child${b.children === 1 ? "" : "ren"}`}
// //                         {" · "}
// //                         {b.ratePlanName}
// //                         {b.addonCount > 0 &&
// //                           ` · ${b.addonCount} extra${b.addonCount === 1 ? "" : "s"}`}
// //                       </p>

// //                       {/* The deadline was fixed onto the booking when it was
// //                           made, so editing the rate plan later does not change
// //                           what this guest agreed to. */}
// //                       {b.status === "Confirmed" &&
// //                         b.isRefundable &&
// //                         b.cancellationDeadline && (
// //                           <p className="text-[11px] text-deep-wood/55 font-medium mt-1 flex items-center gap-1.5">
// //                             <Clock size={11} />
// //                             Free cancellation until{" "}
// //                             {formatDeadline(b.cancellationDeadline)}
// //                           </p>
// //                         )}
// //                     </div>
// //                   </div>

// //                   <div className="flex sm:flex-col items-end justify-between w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-primary/20">
// //                     <div className="text-right">
// //                       <span className="text-xs text-deep-wood/60 font-semibold block">
// //                         Total paid
// //                       </span>
// //                       <span
// //                         className="text-xl font-bold text-primary"
// //                         style={{ fontFamily: "var(--font-heading)" }}
// //                       >
// //                         {formatMoney(b.finalTotal)}
// //                       </span>
// //                       <span className="text-[10px] text-deep-wood/50 block">
// //                         incl. taxes &amp; service charge
// //                       </span>
// //                     </div>

// //                     {/* Voucher. The Invoice button is not rendered for a
// //                         guest - isAdmin stays false here, and the folio data
// //                         behind it never reaches a guest session anyway. */}
// //                     <div className="mt-2">
// //                       <StayDocuments booking={b} isAdmin={false} compact />
// //                     </div>

// //                     {/* canCancel is computed in SQL from the status, the
// //                         refundability and the deadline stored on the booking.
// //                         Re-deriving it here from the current rate plan would
// //                         give the wrong answer once a plan is edited. */}
// //                     <div className="mt-2 text-right">
// //                       {b.canCancel ? (
// //                         <button
// //                           onClick={() => setConfirmTarget(b)}
// //                           disabled={cancelling}
// //                           className="text-xs text-red-600 hover:text-red-800 font-bold flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
// //                         >
// //                           <Trash2 size={13} /> Cancel Reservation
// //                         </button>
// //                       ) : b.status === "Cancelled" ? (
// //                         <span className="text-[11px] text-deep-wood/50 font-semibold flex items-center gap-1 justify-end">
// //                           <Ban size={12} /> Cancelled
// //                         </span>
// //                       ) : b.status === "Checked-Out" ? (
// //                         <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1 justify-end">
// //                           <CheckCircle2 size={12} /> Stay completed
// //                         </span>
// //                       ) : (
// //                         <span
// //                           className="text-[11px] text-deep-wood/50 font-semibold flex items-center gap-1 justify-end text-right"
// //                           title={
// //                             b.isRefundable
// //                               ? "The free cancellation window has passed"
// //                               : "This rate was booked as non-refundable"
// //                           }
// //                         >
// //                           <Lock size={12} />
// //                           {b.isRefundable
// //                             ? "Cancellation window passed"
// //                             : "Non-refundable rate"}
// //                         </span>
// //                       )}
// //                     </div>
// //                   </div>
// //                 </div>
// //               ))}

// //             {/* ---------------- dining tables ---------------- */}
// //             {tab === "tables" && tablesLoading && (
// //               <div className="text-center py-12">
// //                 <Loader2
// //                   size={30}
// //                   className="mx-auto animate-spin text-primary/50 mb-3"
// //                 />
// //                 <p className="text-xs font-bold uppercase tracking-wider text-deep-wood/50">
// //                   Loading your tables
// //                 </p>
// //               </div>
// //             )}

// //             {tab === "tables" && tablesError && !tablesLoading && (
// //               <div className="text-center py-12">
// //                 <AlertTriangle
// //                   size={40}
// //                   className="mx-auto text-amber-500 mb-3"
// //                 />
// //                 <h3 className="text-base font-bold text-deep-wood">
// //                   Your tables could not be loaded.
// //                 </h3>
// //               </div>
// //             )}

// //             {tab === "tables" &&
// //               !tablesLoading &&
// //               !tablesError &&
// //               tables.length === 0 && (
// //                 <div className="text-center py-12">
// //                   <UtensilsCrossed
// //                     size={48}
// //                     className="mx-auto text-primary/40 mb-3"
// //                   />
// //                   <h3 className="text-base font-bold text-deep-wood">
// //                     No Tables Booked
// //                   </h3>
// //                   <p className="text-xs text-deep-wood/70 font-medium mt-1 mb-6">
// //                     Reserve a table at one of our restaurants from the dining
// //                     page.
// //                   </p>
// //                   <button
// //                     onClick={() => {
// //                       dispatch(closeMyBookings());
// //                       navigate("/dining");
// //                     }}
// //                     className="px-6 py-2.5 bg-primary text-white text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-primary-container transition-colors shadow-sm cursor-pointer"
// //                   >
// //                     Browse Restaurants
// //                   </button>
// //                 </div>
// //               )}

// //             {tab === "tables" &&
// //               !tablesLoading &&
// //               !tablesError &&
// //               tables.map((t) => (
// //                 <div
// //                   key={t.referenceId}
// //                   className={[
// //                     "p-5 bg-surface-container-low/50 border-2 rounded-lg shadow-xs flex flex-col sm:flex-row gap-4 justify-between items-start transition-all",
// //                     t.status === "Cancelled"
// //                       ? "border-outline-variant/30 opacity-65"
// //                       : "border-primary/30",
// //                   ].join(" ")}
// //                 >
// //                   <div className="flex gap-4 items-start">
// //                     <img
// //                       src={mediaUrl(t.venueImage)}
// //                       alt={t.venueName}
// //                       className="w-24 h-20 object-cover rounded-md flex-shrink-0"
// //                     />
// //                     <div>
// //                       <div className="flex flex-wrap items-center gap-2 mb-1">
// //                         <span className="text-xs font-mono font-bold text-primary">
// //                           Ref: {t.referenceId}
// //                         </span>
// //                         <span
// //                           className={[
// //                             "px-2 py-0.5 text-[10px] font-bold rounded-md border uppercase tracking-wider",
// //                             DINING_STATUS_STYLES[t.status] ??
// //                               "bg-surface-container-high text-deep-wood/70 border-outline-variant/40",
// //                           ].join(" ")}
// //                         >
// //                           {t.status}
// //                         </span>
// //                       </div>

// //                       <h4
// //                         className="text-base font-bold text-deep-wood italic"
// //                         style={{ fontFamily: "var(--font-heading)" }}
// //                       >
// //                         {t.venueName}
// //                       </h4>

// //                       <p className="text-xs text-deep-wood/80 font-medium mt-1 flex items-center gap-1.5">
// //                         <Calendar size={12} className="text-primary" />
// //                         {t.date} at {t.time}
// //                       </p>

// //                       <p className="text-[11px] text-deep-wood/60 font-semibold mt-0.5 flex items-center gap-1.5">
// //                         <Users size={11} />
// //                         {t.partySize} guest{t.partySize === 1 ? "" : "s"}
// //                         {t.occasion && ` · ${t.occasion}`}
// //                         {t.dressCode && ` · ${t.dressCode}`}
// //                       </p>

// //                       {/* Repeated back so the guest can check the kitchen has
// //                           what they told it. */}
// //                       {t.dietaryNotes && (
// //                         <p className="text-[11px] text-emerald-800 font-semibold mt-1 flex items-start gap-1.5">
// //                           <Leaf size={11} className="shrink-0 mt-0.5" />
// //                           {t.dietaryNotes}
// //                         </p>
// //                       )}

// //                       {/* The deadline was fixed when the table was booked, so
// //                           a later change to the venue's policy cannot move it. */}
// //                       {t.canCancel && t.cancellationDeadline && (
// //                         <p className="text-[11px] text-deep-wood/55 font-medium mt-1 flex items-center gap-1.5">
// //                           <Clock size={11} />
// //                           Free cancellation until{" "}
// //                           {formatDeadlineTime(t.cancellationDeadline)}
// //                         </p>
// //                       )}

// //                       {t.stayReference && (
// //                         <p className="text-[10px] text-deep-wood/45 font-mono mt-1">
// //                           Linked to stay {t.stayReference}
// //                         </p>
// //                       )}
// //                     </div>
// //                   </div>

// //                   <div className="flex sm:flex-col items-end justify-between w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-primary/20 gap-2">
// //                     <div className="text-right">
// //                       <span className="text-xs text-deep-wood/60 font-semibold block">
// //                         Sitting
// //                       </span>
// //                       <span
// //                         className="text-xl font-bold text-primary"
// //                         style={{ fontFamily: "var(--font-heading)" }}
// //                       >
// //                         {t.time}
// //                       </span>
// //                     </div>

// //                     <div className="mt-1">
// //                       <TableDocuments table={t} isAdmin={false} compact />
// //                     </div>

// //                     {/* canCancel is computed in SQL from the status, the
// //                         sitting time and the stored deadline. Re-deriving it
// //                         here would be wrong the moment the venue's policy
// //                         changes. */}
// //                     <div className="text-right">
// //                       {t.canCancel ? (
// //                         <button
// //                           onClick={() => setConfirmTable(t)}
// //                           disabled={cancellingTable}
// //                           className="text-xs text-red-600 hover:text-red-800 font-bold flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
// //                         >
// //                           <Trash2 size={13} /> Cancel Table
// //                         </button>
// //                       ) : t.status === "Cancelled" ? (
// //                         <span className="text-[11px] text-deep-wood/50 font-semibold flex items-center gap-1 justify-end">
// //                           <Ban size={12} /> Cancelled
// //                         </span>
// //                       ) : t.status === "Completed" ? (
// //                         <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1 justify-end">
// //                           <CheckCircle2 size={12} /> Dined
// //                         </span>
// //                       ) : t.status === "Seated" ? (
// //                         <span className="text-[11px] text-blue-700 font-semibold flex items-center gap-1 justify-end">
// //                           <CheckCircle2 size={12} /> Seated
// //                         </span>
// //                       ) : (
// //                         <span
// //                           className="text-[11px] text-deep-wood/50 font-semibold flex items-center gap-1 justify-end text-right"
// //                           title={`This venue asks for ${t.noticeHours} hours' notice`}
// //                         >
// //                           <Lock size={12} />
// //                           {t.noticeHours}h notice has passed
// //                         </span>
// //                       )}
// //                     </div>
// //                   </div>
// //                 </div>
// //               ))}
// //           </div>
// //         </motion.div>

// //         {/* Cancellation confirmation */}
// //         <AnimatePresence>
// //           {confirmTarget && (
// //             <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
// //               <motion.div
// //                 initial={{ opacity: 0, scale: 0.95 }}
// //                 animate={{ opacity: 1, scale: 1 }}
// //                 exit={{ opacity: 0, scale: 0.95 }}
// //                 onClick={(e) => e.stopPropagation()}
// //                 className="w-full max-w-md bg-white rounded-2xl shadow-2xl border-2 border-primary overflow-hidden"
// //                 style={{ fontFamily: "var(--font-body)" }}
// //               >
// //                 <div className="px-6 py-5 bg-deep-wood text-sand flex items-center gap-3">
// //                   <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-300">
// //                     <AlertTriangle size={20} />
// //                   </div>
// //                   <h3
// //                     className="text-lg font-bold italic"
// //                     style={{ fontFamily: "var(--font-heading)" }}
// //                   >
// //                     Cancel {confirmTarget.referenceId}?
// //                   </h3>
// //                 </div>

// //                 <div className="p-6 text-xs text-deep-wood/75 leading-relaxed space-y-2">
// //                   <p>
// //                     <strong className="text-deep-wood">
// //                       {confirmTarget.villaName}
// //                     </strong>
// //                     , {confirmTarget.checkIn} to {confirmTarget.checkOut}.
// //                   </p>
// //                   <p>
// //                     The villa is released back to the calendar. Cancellation does not automatically refund any payment. Contact reception for refund reconciliation. This cannot be undone.
// //                   </p>
// //                 </div>

// //                 <div className="px-6 py-4 bg-surface-container-low/50 border-t border-primary/20 flex gap-2.5">
// //                   <button
// //                     onClick={() => setConfirmTarget(null)}
// //                     className="flex-1 py-2.5 rounded-xl bg-white border border-outline-variant/50 text-deep-wood text-xs font-bold uppercase tracking-wider hover:bg-surface-container-high transition-colors cursor-pointer"
// //                   >
// //                     Keep Reservation
// //                   </button>
// //                   <button
// //                     onClick={() => handleCancel(confirmTarget)}
// //                     disabled={cancelling}
// //                     className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
// //                   >
// //                     {cancelling ? (
// //                       <Loader2 size={13} className="animate-spin" />
// //                     ) : (
// //                       <Trash2 size={13} />
// //                     )}
// //                     Cancel It
// //                   </button>
// //                 </div>
// //               </motion.div>
// //             </div>
// //           )}
// //         </AnimatePresence>

// //         {/* Table cancellation. Separate from the stay dialog because the
// //             wording differs - no refund to explain, but a notice period that
// //             has to be stated before the guest commits. */}
// //         <AnimatePresence>
// //           {confirmTable && (
// //             <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
// //               <motion.div
// //                 initial={{ opacity: 0, scale: 0.95 }}
// //                 animate={{ opacity: 1, scale: 1 }}
// //                 exit={{ opacity: 0, scale: 0.95 }}
// //                 onClick={(e) => e.stopPropagation()}
// //                 className="w-full max-w-md bg-white rounded-2xl shadow-2xl border-2 border-primary overflow-hidden"
// //                 style={{ fontFamily: "var(--font-body)" }}
// //               >
// //                 <div className="px-6 py-5 bg-deep-wood text-sand flex items-center gap-3">
// //                   <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-300">
// //                     <UtensilsCrossed size={20} />
// //                   </div>
// //                   <h3
// //                     className="text-lg font-bold italic"
// //                     style={{ fontFamily: "var(--font-heading)" }}
// //                   >
// //                     Cancel {confirmTable.referenceId}?
// //                   </h3>
// //                 </div>

// //                 <div className="p-6 text-xs text-deep-wood/75 leading-relaxed space-y-2">
// //                   <p>
// //                     <strong className="text-deep-wood">
// //                       {confirmTable.venueName}
// //                     </strong>
// //                     , {confirmTable.date} at {confirmTable.time}, for{" "}
// //                     {confirmTable.partySize} guest
// //                     {confirmTable.partySize === 1 ? "" : "s"}.
// //                   </p>
// //                   <p>
// //                     The covers are released back to the restaurant immediately.
// //                     This cannot be undone — you would need to book again, and
// //                     the sitting may be full by then.
// //                   </p>
// //                   <p className="text-deep-wood/55">
// //                     {confirmTable.venueName} asks for {confirmTable.noticeHours}{" "}
// //                     hours&apos; notice.
// //                   </p>
// //                 </div>

// //                 <div className="px-6 py-4 bg-surface-container-low/50 border-t border-primary/20 flex gap-2.5">
// //                   <button
// //                     onClick={() => setConfirmTable(null)}
// //                     className="flex-1 py-2.5 rounded-xl bg-white border border-outline-variant/50 text-deep-wood text-xs font-bold uppercase tracking-wider hover:bg-surface-container-high transition-colors cursor-pointer"
// //                   >
// //                     Keep Table
// //                   </button>
// //                   <button
// //                     onClick={() => handleCancelTable(confirmTable)}
// //                     disabled={cancellingTable}
// //                     className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
// //                   >
// //                     {cancellingTable ? (
// //                       <Loader2 size={13} className="animate-spin" />
// //                     ) : (
// //                       <Trash2 size={13} />
// //                     )}
// //                     Cancel It
// //                   </button>
// //                 </div>
// //               </motion.div>
// //             </div>
// //           )}
// //         </AnimatePresence>
// //       </div>
// //     </AnimatePresence>
// //   );
// // }



// import { useEffect, useState } from "react";
// import { useDispatch, useSelector } from "react-redux";
// import { motion, AnimatePresence } from "framer-motion";
// import {
//   X,
//   Check,
//   Calendar,
//   Users,
//   ShieldCheck,
//   Sparkles,
//   CreditCard,
//   ArrowRight,
//   ArrowLeft,
//   CheckCircle2,
//   FileText,
//   Loader2,
//   AlertCircle,
// } from "lucide-react";
// import {
//   selectCheckIn,
//   selectCheckOut,
//   selectAdults,
//   selectChildren,
//   selectTotalGuests,
//   selectSelectedVillaId,
//   selectSelectedRatePlan,
//   selectSelectedAddons,
//   selectPromoCode,
//   selectBookingStep,
//   selectIsCheckoutOpen,
//   selectGuestInfo,
//   selectPaymentInfo,
//   selectActiveBooking,
//   setCheckIn,
//   setCheckOut,
//   setAdults,
//   setChildren,
//   setSelectedVillaId,
//   setSelectedRatePlan,
//   toggleAddon,
//   applyPromoCode,
//   setGuestInfoField,
//   setPaymentInfoField,
//   setStep,
//   nextStep,
//   prevStep,
//   closeCheckout,
//   completeBooking,
//   openMyBookings,
// } from "./bookingSlice";
// import {
//   useGetVillasQuery,
//   useGetAddonsQuery,
//   useGetBookingQuoteMutation,
//   useCreateBookingMutation,
// } from "../rooms/roomsApi";
// import { useToast } from "../../components/common/Toast";
// import { mediaUrl } from "../../config/mediaUrl";
// import {
//   StayVoucher,
//   usePrintDocument,
// } from "../../components/documents/ReservationDocuments";

// const money = (value) => `Rs.${Number(value ?? 0).toLocaleString()}`;

// export default function BookingCheckoutModal() {
//   const dispatch = useDispatch();
//   const { showSuccess, showError } = useToast();
//   const {
//     print: printVoucher,
//     printing: isPrintingVoucher,
//     portal: voucherPortal,
//   } = usePrintDocument();
//   const isOpen = useSelector(selectIsCheckoutOpen);
//   const step = useSelector(selectBookingStep);
//   const checkIn = useSelector(selectCheckIn);
//   const checkOut = useSelector(selectCheckOut);
//   const adults = useSelector(selectAdults);
//   const children = useSelector(selectChildren);
//   const totalGuests = useSelector(selectTotalGuests);
//   const selectedVillaId = useSelector(selectSelectedVillaId);
//   const selectedRatePlan = useSelector(selectSelectedRatePlan);
//   const selectedAddons = useSelector(selectSelectedAddons);
//   const promoCodeInput = useSelector(selectPromoCode);
//   const guestInfo = useSelector(selectGuestInfo);
//   const paymentInfo = useSelector(selectPaymentInfo);
//   const activeBooking = useSelector(selectActiveBooking);

//   const [promoText, setPromoText] = useState(promoCodeInput);

//   const [isProcessing, setIsProcessing] = useState(false);
//   const [formErrors, setFormErrors] = useState({});


//   /* ------------------------------------------------------------------
//      Villas, add-ons and the price all come from the API now.

//      The block that used to sit here computed roomSubtotal, discountAmount,
//      taxesAndFees and finalTotal in the browser. Three problems with that:
//      anyone could edit the numbers in DevTools before submitting, the tax was
//      a flat 7% rather than the Sri Lankan cascade of 34.38%, and multiplying
//      one nightly figure by the number of nights ignored every seasonal rate
//      held in dbo.VillaInventory.
//      ------------------------------------------------------------------ */

//   const { data: apiVillas = [] } = useGetVillasQuery({ checkIn, checkOut }, { skip: !isOpen });
//   const { data: apiAddons = [] } = useGetAddonsQuery(undefined, { skip: !isOpen });

//   const [getQuote, { isLoading: pricing }] = useGetBookingQuoteMutation();
//   const [createBooking, { isLoading: creating }] = useCreateBookingMutation();

//   const [quote, setQuote] = useState(null);
//   const [quoteError, setQuoteError] = useState("");
//   const [submitError, setSubmitError] = useState("");

//   const villa =
//     apiVillas.find((v) => v.id === selectedVillaId) || apiVillas[0] || null;

//   // Rate plans arrive priced FOR THIS VILLA - the modifier is already applied
//   // to its base rate, and to any per-villa override.
//   const ratePlans = villa?.ratePlans ?? [];

//   const validDates = Boolean(checkIn && checkOut && checkOut > checkIn);

//   /* Re-price whenever anything that affects the bill changes. The dependency
//      list is the request body: if it is in there, it changes the total. */
//   useEffect(() => {
//     if (!isOpen || !selectedVillaId || !validDates) return;

//     let cancelled = false;
//     setSubmitError("");

//     getQuote({
//       villaId: selectedVillaId,
//       ratePlan: selectedRatePlan,
//       checkIn,
//       checkOut,
//       adults,
//       children,
//       promoCode: promoCodeInput || undefined,
//       addons: selectedAddons,
//     })
//       .unwrap()
//       .then((result) => {
//         if (cancelled) return;
//         setQuote(result);
//         // priced:false is a normal answer - sold out, party too large, plan
//         // not offered. The message explains which.
//         setQuoteError(result.priced ? "" : result.message);
//       })
//       .catch((err) => {
//         if (cancelled) return;
//         setQuote(null);
//         setQuoteError(
//           err?.data?.message || "Pricing is unavailable right now.",
//         );
//       });

//     return () => {
//       cancelled = true;
//     };
//   }, [
//     isOpen,
//     selectedVillaId,
//     selectedRatePlan,
//     checkIn,
//     checkOut,
//     adults,
//     children,
//     promoCodeInput,
//     selectedAddons,
//   ]);

//   /* Names kept from the old block so the summary markup below is unchanged -
//      the figures are simply no longer computed here. */
//   const nights = quote?.nights ?? 0;
//   const effectiveNightPrice = quote?.averageNightlyRate ?? 0;
//   const roomSubtotal = quote?.roomSubtotal ?? 0;
//   const addonsTotal = quote?.addonsTotal ?? 0;
//   const discountAmount = quote?.discountAmount ?? 0;
//   const taxesAndFees = quote?.taxTotal ?? 0;
//   const finalTotal = quote?.finalTotal ?? 0;
//   const promoDiscount = quote?.promoApplied ? quote.promoDiscountPct : 0;
//   const taxLines = quote?.taxes ?? [];
//   const canProceed = Boolean(quote?.priced);

//   // Step 2 validation
//   const validateStep2 = () => {
//     const errors = {};
//     if (!guestInfo.firstName.trim())
//       errors.firstName = "First name is required";
//     if (!guestInfo.lastName.trim()) errors.lastName = "Last name is required";
//     if (!guestInfo.email.trim() || !guestInfo.email.includes("@"))
//       errors.email = "Valid email is required";
//     if (!guestInfo.phone.trim()) errors.phone = "Phone number is required";
//     setFormErrors(errors);
//     return Object.keys(errors).length === 0;
//   };

//   const handleNextFromStep2 = () => {
//     if (validateStep2()) {
//       dispatch(nextStep());
//     }
//   };

//   /* Step 3 submission.

//      No total is sent. CreateBookingRequestDto has no money fields at all -
//      usp_Booking_Create re-prices the stay from the dates, villa, plan,
//      add-ons and promo code, so an edited figure in the browser changes
//      nothing. No card data is collected because online processing is unavailable. */
//   const handleFinalSubmit = async () => {
//     if (isProcessing || creating || pricing || !canProceed || quote?.requiresPrepayment) return;
//     setSubmitError("");
//     setIsProcessing(true);

//     try {
//       const result = await createBooking({
//         villaId: selectedVillaId,
//         ratePlan: selectedRatePlan,
//         checkIn,
//         checkOut,
//         adults,
//         children,
//         promoCode: promoCodeInput || undefined,
//         addons: selectedAddons,

//         firstName: guestInfo.firstName,
//         lastName: guestInfo.lastName,
//         email: guestInfo.email,
//         phone: guestInfo.phone,
//         country: guestInfo.country,
//         bedPreference: guestInfo.bedPreference,
//         specialRequests: guestInfo.specialRequests,
//         arrivalTime: guestInfo.flightTime,

//         paymentMethod: paymentInfo.paymentMethod,
//       }).unwrap();

//       dispatch(completeBooking(result.booking));
//       showSuccess(
//         `Sanctuary reserved successfully. Confirmation ID: ${result.referenceId}`,
//         { title: "Reservation Confirmed" },
//       );
//     } catch (err) {
//       // 409 means the villa was taken while the guest was checking out, or
//       // the promo code hit its limit in between. Both messages are specific
//       // enough to show verbatim.
//       const message =
//         err?.data?.message || "Your reservation could not be completed.";
//       setSubmitError(message);
//       showError(message, { title: "Reservation Failed" });
//     } finally {
//       setIsProcessing(false);
//     }
//   };

//   /* The browser cannot know whether a code has expired, hit its usage limit
//      or requires a longer stay - usp_PromoCode_Validate checks all three. So
//      this only records what was typed; the next quote reports the outcome. */
//   const handleApplyPromo = (e) => {
//     e.preventDefault();
//     if (!promoText.trim()) {
//       showError("Please enter a promotional code.");
//       return;
//     }
//     dispatch(applyPromoCode(promoText));
//   };

//   const inputClass =
//     "w-full px-3 py-2 bg-white text-deep-wood font-semibold border-2 border-primary/40 text-xs rounded-xs focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none placeholder:text-deep-wood/40 transition-colors";
//   const labelClass = "text-xs font-bold text-deep-wood block mb-1";

//   if (!isOpen) return null;

//   return (
//     <AnimatePresence>
//       <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto bg-black/75 backdrop-blur-md">
//         <motion.div
//           initial={{ opacity: 0, scale: 0.95, y: 20 }}
//           animate={{ opacity: 1, scale: 1, y: 0 }}
//           exit={{ opacity: 0, scale: 0.95, y: 20 }}
//           transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
//           className="relative w-full max-w-5xl bg-surface rounded-xl shadow-2xl overflow-hidden border-2 border-primary flex flex-col max-h-[92vh]"
//           style={{ fontFamily: "var(--font-body)" }}
//         >
//           {/* Pricing state. A refusal is shown once, at the top, rather than
//               letting the guest walk three steps into a stay that cannot be
//               booked. */}
//           {quoteError && (
//             <div className="px-6 py-3 bg-amber-50 border-b border-amber-200 text-amber-900 text-xs font-bold flex items-start gap-2 shrink-0">
//               <AlertCircle size={15} className="shrink-0 mt-0.5" />
//               <span>{quoteError}</span>
//             </div>
//           )}

//           {/* ── Modal Header ── */}
//           <div className="px-6 py-4 bg-deep-wood text-resort-white flex items-center justify-between border-b border-primary/30 shrink-0">
//             <div className="flex items-center gap-3">
//               <img
//                 src="/assets/logo/Aviora Resort Logo - Without Background.png"
//                 alt="Aviora Resort"
//                 className="w-8 h-8 object-contain"
//               />
//               <div>
//                 <h2
//                   className="text-lg font-bold italic tracking-wide text-sand"
//                   style={{ fontFamily: "var(--font-heading)" }}
//                 >
//                   Aviora Resort Reservation
//                 </h2>
//                 <p className="text-xs text-resort-white/70">
//                   Instant Confirmation &amp; Best Price Guaranteed
//                 </p>
//               </div>
//             </div>

//             <button
//               onClick={() => dispatch(closeCheckout())}
//               className="p-2 rounded-full hover:bg-white/10 text-resort-white/70 hover:text-white transition-colors"
//               aria-label="Close booking modal"
//             >
//               <X size={20} />
//             </button>
//           </div>

//           {/* ── Progress Stepper Bar ── */}
//           <div className="px-6 py-3 bg-surface-container-low/50 border-b border-primary/20 shrink-0">
//             <div className="flex items-center justify-between max-w-3xl mx-auto">
//               {[
//                 { num: 1, title: "Villa & Rate" },
//                 { num: 2, title: "Guest Details & Extras" },
//                 { num: 3, title: "Payment & Confirm" },
//                 { num: 4, title: "Voucher" },
//               ].map((s, idx) => (
//                 <div key={s.num} className="flex items-center gap-2">
//                   <div
//                     className={[
//                       "w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center transition-colors",
//                       step > s.num
//                         ? "bg-primary text-white"
//                         : step === s.num
//                           ? "bg-secondary text-white ring-2 ring-secondary/30"
//                           : "bg-surface-container-high text-deep-wood/60",
//                     ].join(" ")}
//                   >
//                     {step > s.num ? <Check size={14} /> : s.num}
//                   </div>
//                   <span
//                     className={[
//                       "text-xs font-bold hidden sm:inline",
//                       step === s.num ? "text-deep-wood" : "text-deep-wood/60",
//                     ].join(" ")}
//                   >
//                     {s.title}
//                   </span>
//                   {idx < 3 && (
//                     <div className="w-6 sm:w-12 h-px bg-primary/30 mx-1" />
//                   )}
//                 </div>
//               ))}
//             </div>
//           </div>

//           {/* ── Main Modal Body (Scrollable) ── */}
//           <div className="p-6 overflow-y-auto flex-1">
//             {/* ========================================================================= */}
//             {/* STEP 1: Villa & Rate Selection */}
//             {/* ========================================================================= */}
//             {step === 1 && (
//               <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
//                 {/* Left Col: Villa Summary & Date Search Bar */}
//                 <div className="lg:col-span-7 flex flex-col gap-6">
//                   {/* Villa Selector Card */}
//                   <div className="p-5 bg-surface-container-low/50 border-2 border-primary/30 rounded-lg shadow-xs">
//                     <div className="flex gap-4 items-start">
//                       <img
//                         src={mediaUrl(villa?.image)}
//                         alt={villa?.name}
//                         className="w-28 h-24 object-cover rounded-md flex-shrink-0"
//                       />
//                       <div className="flex-1">
//                         <div className="flex items-center gap-2 mb-1">
//                           <span className="px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider bg-primary/10 text-primary rounded-xs">
//                             {villa?.category}
//                           </span>
//                           <span className="text-xs text-secondary font-bold flex items-center gap-1">
//                             ★ {villa?.rating} ({villa?.reviewCount} reviews)
//                           </span>
//                         </div>
//                         <h3
//                           className="text-xl font-bold text-deep-wood italic"
//                           style={{ fontFamily: "var(--font-heading)" }}
//                         >
//                           {villa?.name}
//                         </h3>
//                         <p className="text-xs text-deep-wood/80 mt-1 line-clamp-2">
//                           {villa?.tagline}
//                         </p>
//                         <div className="mt-2 text-xs font-bold text-error flex items-center gap-1">
//                           {villa?.popularBadge}
//                         </div>
//                       </div>
//                     </div>

//                     {/* Change Villa dropdown */}
//                     <div className="mt-4 pt-3 border-t border-primary/20 flex items-center justify-between">
//                       <span className="text-xs text-deep-wood font-bold">
//                         Select Villa:
//                       </span>
//                       <select
//                         value={selectedVillaId}
//                         onChange={(e) =>
//                           dispatch(setSelectedVillaId(e.target.value))
//                         }
//                         className="px-3 py-1.5 bg-white border-2 border-primary/40 text-xs font-bold text-deep-wood rounded-xs focus:outline-none focus:border-primary"
//                       >
//                         {apiVillas.map((v) => (
//                           <option
//                             key={v.id}
//                             value={v.id}
//                             disabled={v.isDateFiltered && !v.isAvailable}
//                           >
//                             {v.name} — {money(v.fromPricePerNight)}/night
//                             {v.isDateFiltered
//                               ? v.isAvailable
//                                 ? ` (${v.availableSlots} left)`
//                                 : " (sold out)"
//                               : ""}
//                           </option>
//                         ))}
//                       </select>
//                     </div>
//                   </div>

//                   {/* Dates & Guests Search Widget */}
//                   <div className="p-5 bg-surface-container-low/50 border-2 border-primary/30 rounded-lg">
//                     <h4 className="text-sm font-bold text-deep-wood uppercase tracking-wider mb-3 flex items-center gap-2">
//                       <Calendar size={16} className="text-primary" /> Stay
//                       Parameters
//                     </h4>
//                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//                       <div>
//                         <label className={labelClass}>Check-in Date</label>
//                         <input
//                           type="date"
//                           value={checkIn}
//                           min={new Date().toISOString().split("T")[0]}
//                           onChange={(e) => dispatch(setCheckIn(e.target.value))}
//                           className={inputClass}
//                         />
//                       </div>
//                       <div>
//                         <label className={labelClass}>Check-out Date</label>
//                         <input
//                           type="date"
//                           value={checkOut}
//                           min={checkIn}
//                           onChange={(e) =>
//                             dispatch(setCheckOut(e.target.value))
//                           }
//                           className={inputClass}
//                         />
//                       </div>
//                     </div>

//                     <div className="mt-4 flex items-center justify-between bg-white p-3 border-2 border-primary/30 rounded-xs">
//                       <div className="flex items-center gap-2">
//                         <Users size={16} className="text-primary" />
//                         <span className="text-xs font-bold text-deep-wood">
//                           Guests:
//                         </span>
//                         <span className="text-xs text-deep-wood font-semibold">
//                           {adults} Adult{adults > 1 ? "s" : ""}, {children}{" "}
//                           Child{children !== 1 ? "ren" : ""}
//                         </span>
//                       </div>
//                       <div className="flex items-center gap-2">
//                         <button
//                           onClick={() =>
//                             dispatch(setAdults(Math.max(1, adults - 1)))
//                           }
//                           className="w-6 h-6 border-2 border-primary/40 rounded-xs flex items-center justify-center text-sm font-bold text-deep-wood hover:bg-primary/10"
//                         >
//                           -
//                         </button>
//                         <span className="text-xs font-bold text-deep-wood">
//                           {adults}
//                         </span>
//                         <button
//                           onClick={() => dispatch(setAdults(adults + 1))}
//                           className="w-6 h-6 border-2 border-primary/40 rounded-xs flex items-center justify-center text-sm font-bold text-deep-wood hover:bg-primary/10"
//                         >
//                           +
//                         </button>
//                       </div>
//                     </div>
//                   </div>

//                   {/* Rate Plan Selector */}
//                   <div>
//                     <h4 className="text-sm font-bold text-deep-wood uppercase tracking-wider mb-3">
//                       Choose Your Rate Plan
//                     </h4>
//                     <div className="flex flex-col gap-3">
//                       {ratePlans.map((rate) => {
//                         const isSelected = selectedRatePlan === rate.id;
//                         // Already priced for this villa by the API, including
//                         // any per-villa modifier override.
//                         const calcPrice = Number(rate.pricePerNight ?? 0);

//                         return (
//                           <div
//                             key={rate.id}
//                             onClick={() =>
//                               dispatch(setSelectedRatePlan(rate.id))
//                             }
//                             className={[
//                               "p-4 rounded-lg border-2 cursor-pointer transition-all duration-300 relative",
//                               isSelected
//                                 ? "bg-white border-primary shadow-md ring-2 ring-primary/40"
//                                 : "bg-surface-container-low/50 border-primary/30 hover:border-primary",
//                             ].join(" ")}
//                           >
//                             <div className="flex items-start justify-between">
//                               <div className="flex items-center gap-3">
//                                 <div
//                                   className={[
//                                     "w-5 h-5 rounded-full border-2 flex items-center justify-center",
//                                     isSelected
//                                       ? "border-primary bg-primary"
//                                       : "border-primary/50",
//                                   ].join(" ")}
//                                 >
//                                   {isSelected && (
//                                     <div className="w-2 h-2 rounded-full bg-white" />
//                                   )}
//                                 </div>
//                                 <div>
//                                   <div className="flex items-center gap-2">
//                                     <h5 className="font-bold text-deep-wood text-sm">
//                                       {rate.name}
//                                     </h5>
//                                     <span className="px-2 py-0.5 text-[10px] font-bold bg-secondary/20 text-secondary rounded-xs">
//                                       {rate.badge}
//                                     </span>
//                                   </div>
//                                 </div>
//                               </div>

//                               <div className="text-right">
//                                 <span className="text-base font-bold text-primary">
//                                   {money(calcPrice)}
//                                 </span>
//                                 <span className="text-[10px] text-deep-wood/60 block font-semibold">
//                                   / night
//                                 </span>
//                               </div>
//                             </div>

//                             <ul className="mt-3 pl-8 grid grid-cols-1 sm:grid-cols-2 gap-1">
//                               {rate.features.map((feat, fIdx) => (
//                                 <li
//                                   key={fIdx}
//                                   className="text-[11px] text-deep-wood/80 font-medium flex items-center gap-1.5"
//                                 >
//                                   <CheckCircle2
//                                     size={12}
//                                     className="text-lush-canopy shrink-0"
//                                   />
//                                   {feat}
//                                 </li>
//                               ))}
//                             </ul>
//                           </div>
//                         );
//                       })}
//                     </div>
//                   </div>
//                 </div>

//                 {/* Right Col: Price Summary Card & Next CTA */}
//                 <div className="lg:col-span-5 flex flex-col justify-between">
//                   <div className="p-6 bg-surface-container-low/50 border-2 border-primary/30 rounded-lg shadow-sm sticky top-0">
//                     <h4
//                       className="text-base font-bold text-deep-wood italic mb-4 border-b border-primary/20 pb-3"
//                       style={{ fontFamily: "var(--font-heading)" }}
//                     >
//                       Booking Summary
//                     </h4>

//                     <div className="space-y-3 text-xs text-deep-wood font-medium">
//                       <div className="flex justify-between">
//                         <span>Duration of Stay:</span>
//                         <span className="font-bold text-deep-wood">
//                           {nights} Night{nights > 1 ? "s" : ""}
//                         </span>
//                       </div>
//                       <div className="flex justify-between">
//                         <span>Dates:</span>
//                         <span className="font-bold text-deep-wood">
//                           {checkIn} &rarr; {checkOut}
//                         </span>
//                       </div>
//                       <div className="flex justify-between">
//                         <span>Guests:</span>
//                         <span className="font-bold text-deep-wood">
//                           {totalGuests} Guest{totalGuests > 1 ? "s" : ""}
//                         </span>
//                       </div>
//                       <div className="flex justify-between">
//                         <span>Rate Plan:</span>
//                         <span className="font-bold text-secondary">
//                           {quote?.priced
//                             ? (ratePlans.find((r) => r.id === selectedRatePlan)
//                                 ?.name ?? selectedRatePlan)
//                             : selectedRatePlan}
//                         </span>
//                       </div>

//                       <div className="pt-3 border-t border-primary/20 flex justify-between">
//                         <span>
//                           {nights} nights x {money(effectiveNightPrice)}
//                         </span>
//                         <span className="font-bold">{money(roomSubtotal)}</span>
//                       </div>

//                       <div className="flex justify-between text-deep-wood/70">
//                         <span>Taxes &amp; service charge</span>
//                         <span>{money(taxesAndFees)}</span>
//                       </div>

//                       <div className="pt-3 border-t border-primary/30 flex justify-between items-baseline">
//                         <span className="text-sm font-bold text-deep-wood">
//                           Total Price:
//                         </span>
//                         <span
//                           className="text-2xl font-bold text-primary"
//                           style={{ fontFamily: "var(--font-heading)" }}
//                         >
//                           {money(finalTotal)}
//                         </span>
//                       </div>
//                       <p className="text-[10px] text-deep-wood/60 text-right font-medium">
//                         Includes all taxes and fees
//                       </p>
//                     </div>

//                     <div className="mt-6 space-y-3">
//                       <button
//                         onClick={() => dispatch(nextStep())}
//                         className="w-full py-3 bg-primary text-white text-xs font-bold uppercase tracking-wider hover:bg-primary-container transition-colors duration-300 rounded-xs flex items-center justify-center gap-2 shadow-sm"
//                       >
//                         Continue to Guest Details <ArrowRight size={16} />
//                       </button>

//                       <div className="p-3 bg-surface-container-low/50 rounded-xs border-2 border-primary/30 flex items-center gap-2 text-[11px] text-deep-wood font-medium">
//                         <ShieldCheck
//                           size={16}
//                           className="text-secondary shrink-0"
//                         />
//                         <span>Instant confirmation. Zero booking fees.</span>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             )}

//             {/* ========================================================================= */}
//             {/* STEP 2: Guest Details & Add-ons */}
//             {/* ========================================================================= */}
//             {step === 2 && (
//               <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
//                 <div className="lg:col-span-7 flex flex-col gap-6">
//                   {/* Guest Information Form */}
//                   <div className="p-6 bg-surface-container-low/50 border-2 border-primary/30 rounded-lg shadow-xs">
//                     <h3
//                       className="text-lg font-bold text-deep-wood italic mb-4"
//                       style={{ fontFamily: "var(--font-heading)" }}
//                     >
//                       Main Guest Details
//                     </h3>

//                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//                       <div>
//                         <label className={labelClass}>First Name *</label>
//                         <input
//                           type="text"
//                           value={guestInfo.firstName}
//                           onChange={(e) =>
//                             dispatch(
//                               setGuestInfoField({
//                                 field: "firstName",
//                                 value: e.target.value,
//                               }),
//                             )
//                           }
//                           placeholder="e.g. Eleanor"
//                           className={inputClass}
//                         />
//                         {formErrors.firstName && (
//                           <p className="text-[10px] text-red-600 font-bold mt-1">
//                             {formErrors.firstName}
//                           </p>
//                         )}
//                       </div>

//                       <div>
//                         <label className={labelClass}>Last Name *</label>
//                         <input
//                           type="text"
//                           value={guestInfo.lastName}
//                           onChange={(e) =>
//                             dispatch(
//                               setGuestInfoField({
//                                 field: "lastName",
//                                 value: e.target.value,
//                               }),
//                             )
//                           }
//                           placeholder="e.g. Vance"
//                           className={inputClass}
//                         />
//                         {formErrors.lastName && (
//                           <p className="text-[10px] text-red-600 font-bold mt-1">
//                             {formErrors.lastName}
//                           </p>
//                         )}
//                       </div>

//                       <div>
//                         <label className={labelClass}>Email Address *</label>
//                         <input
//                           type="email"
//                           value={guestInfo.email}
//                           onChange={(e) =>
//                             dispatch(
//                               setGuestInfoField({
//                                 field: "email",
//                                 value: e.target.value,
//                               }),
//                             )
//                           }
//                           placeholder="eleanor@example.com"
//                           className={inputClass}
//                         />
//                         {formErrors.email && (
//                           <p className="text-[10px] text-red-600 font-bold mt-1">
//                             {formErrors.email}
//                           </p>
//                         )}
//                       </div>

//                       <div>
//                         <label className={labelClass}>Phone Number *</label>
//                         <input
//                           type="tel"
//                           value={guestInfo.phone}
//                           onChange={(e) =>
//                             dispatch(
//                               setGuestInfoField({
//                                 field: "phone",
//                                 value: e.target.value,
//                               }),
//                             )
//                           }
//                           placeholder="+1 (555) 234-5678"
//                           className={inputClass}
//                         />
//                         {formErrors.phone && (
//                           <p className="text-[10px] text-red-600 font-bold mt-1">
//                             {formErrors.phone}
//                           </p>
//                         )}
//                       </div>
//                     </div>

//                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
//                       <div>
//                         <label className={labelClass}>Bed Configuration</label>
//                         <select
//                           value={guestInfo.bedPreference}
//                           onChange={(e) =>
//                             dispatch(
//                               setGuestInfoField({
//                                 field: "bedPreference",
//                                 value: e.target.value,
//                               }),
//                             )
//                           }
//                           className={inputClass}
//                         >
//                           <option value="1 King Bed">1 King Bed</option>
//                           <option value="2 Twin Beds">2 Twin Beds</option>
//                         </select>
//                       </div>

//                       <div>
//                         <label className={labelClass}>
//                           Estimated Arrival Time
//                         </label>
//                         <select
//                           value={guestInfo.flightTime}
//                           onChange={(e) =>
//                             dispatch(
//                               setGuestInfoField({
//                                 field: "flightTime",
//                                 value: e.target.value,
//                               }),
//                             )
//                           }
//                           className={inputClass}
//                         >
//                           <option value="">I don't know yet</option>
//                           <option value="12:00 - 14:00">
//                             12:00 - 14:00 (Early Arrival)
//                           </option>
//                           <option value="14:00 - 18:00">
//                             14:00 - 18:00 (Standard Check-in)
//                           </option>
//                           <option value="18:00 - 22:00">
//                             18:00 - 22:00 (Evening)
//                           </option>
//                         </select>
//                       </div>
//                     </div>

//                     <div className="mt-4">
//                       <label className={labelClass}>
//                         Special Requests (Optional)
//                       </label>
//                       <textarea
//                         rows={2}
//                         value={guestInfo.specialRequests}
//                         onChange={(e) =>
//                           dispatch(
//                             setGuestInfoField({
//                               field: "specialRequests",
//                               value: e.target.value,
//                             }),
//                           )
//                         }
//                         placeholder="Dietary requirements, anniversary celebration, airport pick-up notes..."
//                         className={inputClass}
//                       />
//                     </div>
//                   </div>

//                   {/* Add-ons & Extras */}
//                   <div className="p-6 bg-surface-container-low/50 border-2 border-primary/30 rounded-lg shadow-xs">
//                     <h3
//                       className="text-lg font-bold text-deep-wood italic mb-1"
//                       style={{ fontFamily: "var(--font-heading)" }}
//                     >
//                       Enhance Your Stay
//                     </h3>
//                     <p className="text-xs text-deep-wood/70 font-medium mb-4">
//                       Select bespoke luxury add-ons to customize your
//                       experience.
//                     </p>

//                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
//                       {apiAddons.map((addon) => {
//                         const isChecked = selectedAddons.includes(addon.id);
//                         return (
//                           <div
//                             key={addon.id}
//                             onClick={() => dispatch(toggleAddon(addon.id))}
//                             className={[
//                               "p-3.5 border-2 rounded-md cursor-pointer transition-all duration-300 flex items-start gap-3",
//                               isChecked
//                                 ? "bg-primary/5 border-primary shadow-xs ring-1 ring-primary/30"
//                                 : "bg-white border-primary/30 hover:border-primary",
//                             ].join(" ")}
//                           >
//                             <div
//                               className={[
//                                 "w-4 h-4 rounded-xs border-2 mt-0.5 flex items-center justify-center shrink-0",
//                                 isChecked
//                                   ? "bg-primary border-primary text-white"
//                                   : "border-primary/50",
//                               ].join(" ")}
//                             >
//                               {isChecked && <Check size={12} />}
//                             </div>
//                             <div className="flex-1">
//                               <div className="flex items-center justify-between">
//                                 <span className="text-xs font-bold text-deep-wood">
//                                   {addon.icon} {addon.name}
//                                 </span>
//                                 <span className="text-xs font-bold text-primary">
//                                   +{money(addon.price)}
//                                 </span>
//                               </div>
//                               <p className="text-[10px] text-deep-wood/70 font-medium mt-1 leading-snug">
//                                 {addon.description}
//                               </p>
//                             </div>
//                           </div>
//                         );
//                       })}
//                     </div>
//                   </div>
//                 </div>

//                 {/* Right Col: Summary & Navigation */}
//                 <div className="lg:col-span-5 flex flex-col justify-between">
//                   <div className="p-6 bg-surface-container-low/50 border-2 border-primary/30 rounded-lg shadow-sm sticky top-0">
//                     <h4
//                       className="text-base font-bold text-deep-wood italic mb-4 border-b border-primary/20 pb-3"
//                       style={{ fontFamily: "var(--font-heading)" }}
//                     >
//                       Reservation Summary
//                     </h4>

//                     <div className="space-y-2 text-xs text-deep-wood font-medium">
//                       <div className="flex justify-between">
//                         <span className="font-bold text-deep-wood">
//                           {villa?.name}
//                         </span>
//                         <span>{money(roomSubtotal)}</span>
//                       </div>
//                       <div className="text-[11px] text-deep-wood/70">
//                         {nights} Nights ({checkIn} – {checkOut})
//                       </div>

//                       {selectedAddons.length > 0 && (
//                         <div className="pt-2 border-t border-primary/20 space-y-1">
//                           <span className="font-bold text-deep-wood block">
//                             Add-ons:
//                           </span>
//                           {/* Priced by the quote, which applies each add-on's
//                               charge basis - per stay, per night or per guest. */}
//                           {(quote?.addons ?? []).map((line) => (
//                             <div
//                               key={line.id}
//                               className="flex justify-between text-[11px] text-deep-wood/80 font-medium pl-2"
//                             >
//                               <span>{line.name}</span>
//                               <span>+{money(line.lineTotal)}</span>
//                             </div>
//                           ))}
//                         </div>
//                       )}

//                       <div className="pt-3 border-t border-primary/20 flex justify-between">
//                         <span>Taxes &amp; service charge</span>
//                         <span>{money(taxesAndFees)}</span>
//                       </div>

//                       <div className="pt-3 border-t border-primary/30 flex justify-between items-baseline">
//                         <span className="text-sm font-bold text-deep-wood">
//                           Total:
//                         </span>
//                         <span
//                           className="text-2xl font-bold text-primary"
//                           style={{ fontFamily: "var(--font-heading)" }}
//                         >
//                           {money(finalTotal)}
//                         </span>
//                       </div>
//                     </div>

//                     <div className="mt-6 space-y-3">
//                       <button
//                         onClick={handleNextFromStep2}
//                         className="w-full py-3 bg-primary text-white text-xs font-bold uppercase tracking-wider hover:bg-primary-container transition-colors duration-300 rounded-xs flex items-center justify-center gap-2"
//                       >
//                         Proceed to Payment <ArrowRight size={16} />
//                       </button>

//                       <button
//                         onClick={() => dispatch(prevStep())}
//                         className="w-full py-2 bg-transparent text-deep-wood/80 hover:text-deep-wood text-xs font-bold flex items-center justify-center gap-1 transition-colors"
//                       >
//                         <ArrowLeft size={14} /> Back to Villa Selection
//                       </button>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             )}

//             {/* ========================================================================= */}
//             {/* STEP 3: Payment & Guarantee */}
//             {/* ========================================================================= */}
//             {step === 3 && (
//               <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
//                 <div className="lg:col-span-7 flex flex-col gap-6">
//                   {/* Payment Method Selector */}
//                   <div className="p-6 bg-surface-container-low/50 border-2 border-primary/30 rounded-lg shadow-xs">
//                     <h3
//                       className="text-lg font-bold text-deep-wood italic mb-4"
//                       style={{ fontFamily: "var(--font-heading)" }}
//                     >
//                       Select Payment Method
//                     </h3>

//                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
//                       <div
//                         onClick={() =>
//                           dispatch(
//                             setPaymentInfoField({
//                               field: "paymentMethod",
//                               value: "card",
//                             }),
//                           )
//                         }
//                         className={[
//                           "p-4 border-2 rounded-md cursor-pointer flex items-center gap-3 transition-all",
//                           paymentInfo.paymentMethod === "card"
//                             ? "border-primary bg-primary/5 ring-1 ring-primary/40"
//                             : "border-primary/30 hover:border-primary",
//                         ].join(" ")}
//                       >
//                         <CreditCard
//                           className="text-primary shrink-0"
//                           size={20}
//                         />
//                         <div>
//                           <span className="text-xs font-bold text-deep-wood block">
//                             Credit / Debit Card
//                           </span>
//                           <span className="text-[10px] text-deep-wood/70 font-medium">
//                             Card payment arranged with reception
//                           </span>
//                         </div>
//                       </div>

//                       <div
//                         onClick={() =>
//                           dispatch(
//                             setPaymentInfoField({
//                               field: "paymentMethod",
//                               value: "resort",
//                             }),
//                           )
//                         }
//                         className={[
//                           "p-4 border-2 rounded-md cursor-pointer flex items-center gap-3 transition-all",
//                           paymentInfo.paymentMethod === "resort"
//                             ? "border-primary bg-primary/5 ring-1 ring-primary/40"
//                             : "border-primary/30 hover:border-primary",
//                         ].join(" ")}
//                       >
//                         <ShieldCheck
//                           className="text-secondary shrink-0"
//                           size={20}
//                         />
//                         <div>
//                           <span className="text-xs font-bold text-deep-wood block">
//                             Pay at Resort
//                           </span>
//                           <span className="text-[10px] text-deep-wood/70 font-medium">
//                             Settle at reception
//                           </span>
//                         </div>
//                       </div>
//                     </div>

//                     <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
//                       Online card processing is not available. No payment is collected on this page. Your selected payment method will be recorded as pending until reception confirms receipt.
//                     </div>
//                   </div>

//                   {/* Promo Code Card */}
//                   <div className="p-5 bg-surface-container-low/50 border-2 border-primary/30 rounded-lg">
//                     <h4 className="text-xs font-bold text-deep-wood uppercase tracking-wider mb-2">
//                       Have a Promo Code?
//                     </h4>
//                     <form onSubmit={handleApplyPromo} className="flex gap-2">
//                       <input
//                         type="text"
//                         value={promoText}
//                         onChange={(e) => setPromoText(e.target.value)}
//                         placeholder="Try 'AVIORA2026' or 'VIP20'"
//                         className="flex-1 px-3 py-2 bg-white border-2 border-primary/40 text-xs uppercase font-bold text-deep-wood rounded-xs focus:outline-none focus:border-primary"
//                       />
//                       <button
//                         type="submit"
//                         className="px-4 py-2 bg-secondary text-white text-xs font-bold uppercase rounded-xs hover:bg-secondary/90 transition-colors"
//                       >
//                         Apply
//                       </button>
//                     </form>
//                     {/* The server validated the code - date range, usage
//                         limit and minimum stay included - so the outcome comes
//                         from the quote rather than a guess in the browser. */}
//                     {quote?.promoApplied && (
//                       <p className="text-xs text-primary font-bold mt-2">
//                         ✓ Code applied. {quote.promoDiscountPct}% off the gross
//                         subtotal.
//                       </p>
//                     )}
//                     {promoCodeInput &&
//                       quote &&
//                       !quote.promoApplied &&
//                       quote.promoMessage && (
//                         <p className="text-xs text-amber-700 font-bold mt-2 flex items-start gap-1.5">
//                           <AlertCircle size={13} className="shrink-0 mt-0.5" />
//                           {quote.promoMessage}
//                         </p>
//                       )}
//                   </div>
//                 </div>

//                 {/* Right Col: Final Checkout Card */}
//                 <div className="lg:col-span-5 flex flex-col justify-between">
//                   <div className="p-6 bg-surface-container-low/50 border-2 border-primary/30 rounded-lg shadow-sm sticky top-0">
//                     <h4
//                       className="text-base font-bold text-deep-wood italic mb-4 border-b border-primary/20 pb-3"
//                       style={{ fontFamily: "var(--font-heading)" }}
//                     >
//                       Final Price Breakdown
//                     </h4>

//                     <div className="space-y-2 text-xs text-deep-wood font-medium">
//                       <div className="flex justify-between">
//                         <span>Room Rate ({nights} nights)</span>
//                         <span>{money(roomSubtotal)}</span>
//                       </div>

//                       {addonsTotal > 0 && (
//                         <div className="flex justify-between">
//                           <span>Luxury Extras ({selectedAddons.length})</span>
//                           <span>+{money(addonsTotal)}</span>
//                         </div>
//                       )}

//                       {discountAmount > 0 && (
//                         <div className="flex justify-between text-primary font-bold">
//                           <span>Promo Discount ({promoDiscount}%)</span>
//                           <span>−{money(discountAmount)}</span>
//                         </div>
//                       )}

//                       {/* The Sri Lankan folio: service charge 10%, TDL 1%,
//                           SSCL 2.5%, VAT 18%, each applied to the running
//                           total. Itemised from the quote rather than printed
//                           as one figure - and the old 7% was never right. */}
//                       {taxLines.map((line) => (
//                         <div
//                           key={line.code}
//                           className="flex justify-between text-deep-wood/70"
//                         >
//                           <span>
//                             {line.displayName} ({line.percentage}%)
//                           </span>
//                           <span>{money(line.taxAmount)}</span>
//                         </div>
//                       ))}

//                       <div className="pt-3 border-t border-primary/30 flex justify-between items-baseline">
//                         <span className="text-base font-bold text-deep-wood">
//                           Total Due:
//                         </span>
//                         <span
//                           className="text-3xl font-bold text-primary"
//                           style={{ fontFamily: "var(--font-heading)" }}
//                         >
//                           {money(finalTotal)}
//                         </span>
//                       </div>
//                     </div>

//                     <div className="mt-6 space-y-3">
//                       {quote?.requiresPrepayment && (
//                         <p role="alert" className="rounded-lg bg-amber-50 p-3 text-xs text-amber-900">This rate requires online prepayment, which is unavailable. Choose a flexible rate or contact the resort.</p>
//                       )}
//                       {submitError && (
//                         <div className="p-3 rounded-xs bg-red-50 border border-red-200 text-red-800 text-xs font-bold flex items-start gap-2">
//                           <AlertCircle size={14} className="shrink-0 mt-0.5" />
//                           <span>{submitError}</span>
//                         </div>
//                       )}

//                       {/* Blocked when the stay cannot be priced - sold out,
//                           party too large, plan not offered. Without this a
//                           guest reaches step 3 and only finds out at submit. */}
//                       <button
//                         disabled={
//                           isProcessing || creating || pricing || !canProceed || quote?.requiresPrepayment
//                         }
//                         onClick={handleFinalSubmit}
//                         className="w-full py-3.5 bg-primary text-white text-xs font-bold uppercase tracking-wider hover:bg-primary-container transition-colors duration-300 rounded-xs flex items-center justify-center gap-2 shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
//                       >
//                         {isProcessing || creating ? (
//                           <>
//                             <Loader2 size={16} className="animate-spin" />
//                             <span>Processing Reservation…</span>
//                           </>
//                         ) : !canProceed ? (
//                           <span>Unavailable for These Dates</span>
//                         ) : (
//                           <>
//                             <Sparkles size={16} /> Complete &amp; Lock
//                             Reservation
//                           </>
//                         )}
//                       </button>

//                       <button
//                         onClick={() => dispatch(prevStep())}
//                         className="w-full py-2 bg-transparent text-deep-wood/80 hover:text-deep-wood text-xs font-bold flex items-center justify-center gap-1 transition-colors"
//                       >
//                         <ArrowLeft size={14} /> Back to Guest Details
//                       </button>
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             )}

//             {/* ========================================================================= */}
//             {/* STEP 4: Instant Confirmation & Digital Voucher */}
//             {/* ========================================================================= */}
//             {step === 4 && activeBooking && (
//               <div className="max-w-2xl mx-auto py-4">
//                 <div className="text-center mb-6">
//                   <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-3">
//                     <CheckCircle2 size={36} />
//                   </div>
//                   <h3
//                     className="text-2xl font-bold text-deep-wood italic"
//                     style={{ fontFamily: "var(--font-heading)" }}
//                   >
//                     Reservation Confirmed!
//                   </h3>
//                   <p className="text-xs text-deep-wood/80 font-medium mt-1">
//                     Thank you,{" "}
//                     {activeBooking.guest?.firstName ||
//                       activeBooking.guestInfo?.firstName ||
//                       "Guest"}
//                     . Your luxury stay is officially booked.
//                   </p>
//                 </div>

//                 {/* Voucher Card */}
//                 <div className="p-6 bg-white border-2 border-primary rounded-xl shadow-lg relative overflow-hidden">
//                   <div className="flex items-center justify-between border-b border-primary/20 pb-4 mb-4">
//                     <div>
//                       <span className="text-[10px] uppercase font-bold tracking-widest text-primary block">
//                         Booking Reference
//                       </span>
//                       <span className="text-xl font-bold text-deep-wood font-mono">
//                         {activeBooking.referenceId}
//                       </span>
//                     </div>
//                     <span className="px-3 py-1 bg-lush-canopy/15 text-lush-canopy text-xs font-bold rounded-xs">
//                       Payment pending
//                     </span>
//                   </div>

//                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs mb-4">
//                     <div>
//                       <span className="text-deep-wood/60 block font-semibold">
//                         Villa Reserved:
//                       </span>
//                       <span className="font-bold text-deep-wood text-sm">
//                         {activeBooking.villaName}
//                       </span>
//                     </div>
//                     <div>
//                       <span className="text-deep-wood/60 block font-semibold">
//                         Guests:
//                       </span>
//                       <span className="font-bold text-deep-wood">
//                         {activeBooking.adults} Adults, {activeBooking.children}{" "}
//                         Children
//                       </span>
//                     </div>
//                     <div>
//                       <span className="text-deep-wood/60 block font-semibold">
//                         Check-in:
//                       </span>
//                       <span className="font-bold text-deep-wood">
//                         {activeBooking.checkIn} (From 14:00)
//                       </span>
//                     </div>
//                     <div>
//                       <span className="text-deep-wood/60 block font-semibold">
//                         Check-out:
//                       </span>
//                       <span className="font-bold text-deep-wood">
//                         {activeBooking.checkOut} (Until 12:00)
//                       </span>
//                     </div>
//                   </div>

//                   {(activeBooking.addons?.length > 0 ||
//                     activeBooking.selectedAddons?.length > 0) && (
//                     <div className="pt-3 border-t border-primary/20 mb-4">
//                       <span className="text-[11px] font-bold text-deep-wood block mb-1">
//                         Included Luxury Enhancements:
//                       </span>
//                       <div className="flex flex-wrap gap-2">
//                         {(
//                           activeBooking.addons ||
//                           activeBooking.selectedAddons ||
//                           []
//                         ).map((addon, idx) => (
//                           <span
//                             key={addon.id || addon.code || idx}
//                             className="px-2 py-1 bg-surface-container text-[11px] font-bold text-deep-wood rounded-xs"
//                           >
//                             {addon.icon ? `${addon.icon} ` : ""}
//                             {addon.name ||
//                               addon.addonName ||
//                               (typeof addon === "string" ? addon : "Add-on")}
//                           </span>
//                         ))}
//                       </div>
//                     </div>
//                   )}

//                   <div className="pt-4 border-t border-primary/20 flex items-center justify-between bg-surface-container-low/50 p-4 rounded-lg">
//                     <div>
//                       <span className="text-[10px] text-deep-wood/70 block font-semibold">
//                         Total Reservation Amount Due:
//                       </span>
//                       <span
//                         className="text-2xl font-bold text-primary"
//                         style={{ fontFamily: "var(--font-heading)" }}
//                       >
//                         {money(activeBooking?.finalTotal)}
//                       </span>
//                     </div>
//                     <span className="text-xs text-deep-wood font-medium">
//                       Reservation contact:{" "}
//                       <strong>
//                         {activeBooking.guest?.email ||
//                           activeBooking.guestInfo?.email}
//                       </strong>
//                     </span>
//                   </div>
//                 </div>

//                 <div className="mt-6 flex flex-wrap gap-3 justify-center">
//                   <button
//                     type="button"
//                     onClick={() => printVoucher(<StayVoucher booking={activeBooking} />)}
//                     disabled={isPrintingVoucher}
//                     className="px-6 py-2.5 bg-surface-container-high text-deep-wood text-xs font-bold uppercase tracking-wider rounded-xs hover:bg-surface-container-highest transition-colors flex items-center gap-2 border-2 border-primary/30 disabled:opacity-50 cursor-pointer"
//                   >
//                     {isPrintingVoucher ? (
//                       <Loader2 size={14} className="animate-spin" />
//                     ) : (
//                       <FileText size={14} />
//                     )}
//                     Print Booking Voucher
//                   </button>

//                   <button
//                     onClick={() => {
//                       dispatch(closeCheckout());
//                       dispatch(openMyBookings());
//                     }}
//                     className="px-6 py-2.5 bg-primary text-white text-xs font-bold uppercase tracking-wider rounded-xs hover:bg-primary-container transition-colors"
//                   >
//                     View My Saved Bookings
//                   </button>
//                 </div>
//               </div>
//             )}
//           </div>
//         </motion.div>
//       </div>
//       {voucherPortal}
//     </AnimatePresence>
//   );
// }


import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Calendar,
  Trash2,
  Sparkles,
  Loader2,
  AlertTriangle,
  Lock,
  Clock,
  CheckCircle2,
  Users,
  Ban,
  UtensilsCrossed,
  BedDouble,
  Leaf,
} from "lucide-react";
import {
  selectIsMyBookingsOpen,
  closeMyBookings,
  openCheckout,
} from "./bookingSlice";
import {
  useGetMyBookingsQuery,
  useCancelBookingMutation,
  useGetMyDiningReservationsQuery,
  useCancelDiningReservationMutation,
} from "../rooms/roomsApi";
import { useToast } from "../../components/common/Toast";
import {
  StayDocuments,
  TableDocuments,
} from "../../components/documents/ReservationDocuments";
import { mediaUrl } from '../../config/mediaUrl';

/* --------------------------------------------------------------------------
   Reservations now come from GET /api/bookings/my rather than localStorage.

   The old version read a per-browser list, which meant a guest who cleared
   their storage lost every reservation, and the same account opened on a
   phone showed none. These are rows in dbo.Bookings.
   -------------------------------------------------------------------------- */

const STATUS_STYLES = {
  Confirmed: "bg-emerald-100 text-emerald-800 border-emerald-200",
  "Checked-In": "bg-blue-100 text-blue-800 border-blue-200",
  "Checked-Out":
    "bg-surface-container-high text-deep-wood/70 border-outline-variant/40",
  Cancelled: "bg-red-100 text-red-800 border-red-200",
  "No-Show": "bg-amber-100 text-amber-900 border-amber-200",
};

/* Dining statuses run Confirmed -> Seated -> Completed, so they need their
   own palette rather than reusing the stay one. */
const DINING_STATUS_STYLES = {
  Confirmed: "bg-amber-100 text-amber-900 border-amber-200",
  Seated: "bg-blue-100 text-blue-800 border-blue-200",
  Completed: "bg-emerald-100 text-emerald-800 border-emerald-200",
  Cancelled: "bg-red-100 text-red-800 border-red-200",
  "No-Show":
    "bg-surface-container-high text-deep-wood/70 border-outline-variant/40",
};

const formatMoney = (value) => `Rs.${Number(value ?? 0).toLocaleString()}`;

const formatDeadline = (iso) => {
  if (!iso) return null;
  const d = new Date(iso);
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

/* A table deadline is hours away, not days, so it needs the time as well -
   "free cancellation until 12 Sep" is useless when the cut-off is 19:30. */
const formatDeadlineTime = (iso) => {
  if (!iso) return null;
  const d = new Date(iso);
  return d.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function MyBookingsModal() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();
  const isOpen = useSelector(selectIsMyBookingsOpen);

  const {
    data: bookings = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetMyBookingsQuery(true, {
    skip: !isOpen, refetchOnMountOrArgChange: true, refetchOnFocus: true, refetchOnReconnect: true,
  });

  const [cancelBooking, { isLoading: cancelling }] = useCancelBookingMutation();

  /* Table reservations. Skipped while the modal is closed for the same
     reason the stays query is - no point holding a socket open for a panel
     nobody is looking at. */
  const {
    data: tables = [],
    isLoading: tablesLoading,
    isError: tablesError,
  } = useGetMyDiningReservationsQuery(undefined, {
    skip: !isOpen, refetchOnMountOrArgChange: true, refetchOnFocus: true, refetchOnReconnect: true,
  });

  const [cancelTable, { isLoading: cancellingTable }] =
    useCancelDiningReservationMutation();

  const [tab, setTab] = useState("stays"); // 'stays' | 'tables'
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [confirmTable, setConfirmTable] = useState(null);

  if (!isOpen) return null;

  const handleCancel = async (booking) => {
    try {
      const res = await cancelBooking({
        referenceId: booking.referenceId,
      }).unwrap();
      showSuccess(res?.message || "Reservation cancelled.", {
        title: "Reservation Cancelled",
      });
      setConfirmTarget(null);
    } catch (err) {
      // 409 covers a non-refundable rate and a passed deadline. The message
      // says which, so it is worth showing verbatim rather than replacing
      // with a generic failure.
      showError(
        err?.data?.message || "The reservation could not be cancelled.",
        { title: "Cancellation Refused" },
      );
      setConfirmTarget(null);
    }
  };

  const handleCancelTable = async (table) => {
    try {
      const res = await cancelTable(table.referenceId).unwrap();
      showSuccess(res?.message || "Table cancelled.", {
        title: "Table Cancelled",
      });
      setConfirmTable(null);
    } catch (err) {
      // 409 covers the notice period having passed and a table already
      // seated. The message says which, so show it verbatim.
      showError(err?.data?.message || "The table could not be cancelled.", {
        title: "Cancellation Refused",
      });
      setConfirmTable(null);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative w-full max-w-3xl bg-surface rounded-xl shadow-2xl overflow-hidden border-2 border-primary flex flex-col max-h-[85vh]"
          style={{ fontFamily: "var(--font-body)" }}
        >
          {/* Header */}
          <div className="px-6 py-4 bg-deep-wood text-sand flex items-center justify-between border-b border-primary/30 shrink-0">
            <div className="flex items-center gap-2">
              <Sparkles size={18} className="text-secondary" />
              <h2
                className="text-lg font-bold italic tracking-wide text-sand"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                My Reservations
              </h2>
              {isFetching && !isLoading && (
                <Loader2 size={14} className="animate-spin text-sand/60" />
              )}
            </div>
            <button
              onClick={() => dispatch(closeMyBookings())}
              className="p-1.5 rounded-full hover:bg-white/10 text-white/70 hover:text-white transition-colors cursor-pointer"
              aria-label="Close"
            >
              <X size={20} />
            </button>
          </div>

          {/* Stays / Tables switcher. Two different things a guest can hold
              at this resort, and the table bookings had no home at all until
              now - GET /api/dining/reservations/my existed and nothing
              called it. */}
          <div className="px-6 pt-4 pb-3 bg-surface-container-low/50 border-b border-primary/20 flex items-center gap-2 shrink-0">
            {[
              {
                id: "stays",
                label: "Villa Stays",
                icon: BedDouble,
                count: bookings.length,
              },
              {
                id: "tables",
                label: "Dining Tables",
                icon: UtensilsCrossed,
                count: tables.length,
              },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={[
                    "px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all flex items-center gap-2 cursor-pointer",
                    tab === t.id
                      ? "bg-primary text-white shadow-xs"
                      : "text-deep-wood/70 hover:text-deep-wood hover:bg-primary/10",
                  ].join(" ")}
                >
                  <Icon size={14} />
                  <span>
                    {t.label} ({t.count})
                  </span>
                </button>
              );
            })}
          </div>

          {/* Body */}
          <div className="p-6 overflow-y-auto flex-1 space-y-4">
            {tab === "stays" && isLoading && (
              <div className="text-center py-12">
                <Loader2
                  size={30}
                  className="mx-auto animate-spin text-primary/50 mb-3"
                />
                <p className="text-xs font-bold uppercase tracking-wider text-deep-wood/50">
                  Loading your reservations
                </p>
              </div>
            )}

            {tab === "stays" && isError && !isLoading && (
              <div className="text-center py-12">
                <AlertTriangle
                  size={40}
                  className="mx-auto text-amber-500 mb-3"
                />
                <h3 className="text-base font-bold text-deep-wood">
                  Your reservations could not be loaded.
                </h3>
                <p className="text-xs text-deep-wood/70 font-medium mt-1 mb-5">
                  {error?.data?.message ||
                    "The reservation system did not respond. Please try again."}
                </p>
                <button
                  onClick={refetch}
                  className="px-6 py-2.5 bg-primary text-white text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-primary-container transition-colors shadow-sm cursor-pointer"
                >
                  Retry
                </button>
              </div>
            )}

            {tab === "stays" &&
              !isLoading &&
              !isError &&
              bookings.length === 0 && (
                <div className="text-center py-12">
                  <Calendar
                    size={48}
                    className="mx-auto text-primary/40 mb-3"
                  />
                  <h3 className="text-base font-bold text-deep-wood">
                    No Reservations Found
                  </h3>
                  <p className="text-xs text-deep-wood/70 font-medium mt-1 mb-6">
                    You haven&apos;t reserved any villas yet. Explore our
                    sanctuaries to book your stay.
                  </p>
                  <button
                    onClick={() => {
                      dispatch(closeMyBookings());
                      dispatch(openCheckout("canopy-villa-01"));
                    }}
                    className="px-6 py-2.5 bg-primary text-white text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-primary-container transition-colors shadow-sm cursor-pointer"
                  >
                    Book A Villa Now
                  </button>
                </div>
              )}

            {tab === "stays" &&
              !isLoading &&
              !isError &&
              bookings.map((b) => (
                <div
                  key={b.referenceId}
                  className={[
                    "p-5 bg-surface-container-low/50 border-2 rounded-lg shadow-xs flex flex-col sm:flex-row gap-4 justify-between items-start transition-all",
                    b.status === "Cancelled"
                      ? "border-outline-variant/30 opacity-65"
                      : "border-primary/30",
                  ].join(" ")}
                >
                  <div className="flex gap-4 items-start">
                    <img
                      src={mediaUrl(b.villaImage)}
                      alt={b.villaName}
                      className="w-24 h-20 object-cover rounded-md flex-shrink-0"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-xs font-mono font-bold text-primary">
                          Ref: {b.referenceId}
                        </span>
                        <span
                          className={[
                            "px-2 py-0.5 text-[10px] font-bold rounded-md border uppercase tracking-wider",
                            STATUS_STYLES[b.status] ??
                              "bg-surface-container-high text-deep-wood/70 border-outline-variant/40",
                          ].join(" ")}
                        >
                          {b.status}
                        </span>
                      </div>

                      <h4
                        className="text-base font-bold text-deep-wood italic"
                        style={{ fontFamily: "var(--font-heading)" }}
                      >
                        {b.villaName}
                      </h4>

                      <p className="text-xs text-deep-wood/80 font-medium mt-1 flex items-center gap-1.5">
                        <Calendar size={12} className="text-primary" />
                        {b.checkIn} &rarr; {b.checkOut} ({b.nights} night
                        {b.nights === 1 ? "" : "s"})
                      </p>

                      <p className="text-[11px] text-deep-wood/60 font-semibold mt-0.5 flex items-center gap-1.5">
                        <Users size={11} />
                        {b.adults} adult{b.adults === 1 ? "" : "s"}
                        {b.children > 0 &&
                          `, ${b.children} child${b.children === 1 ? "" : "ren"}`}
                        {" · "}
                        {b.ratePlanName}
                        {b.addonCount > 0 &&
                          ` · ${b.addonCount} extra${b.addonCount === 1 ? "" : "s"}`}
                      </p>

                      {/* The deadline was fixed onto the booking when it was
                          made, so editing the rate plan later does not change
                          what this guest agreed to. */}
                      {b.status === "Confirmed" &&
                        b.isRefundable &&
                        b.cancellationDeadline && (
                          <p className="text-[11px] text-deep-wood/55 font-medium mt-1 flex items-center gap-1.5">
                            <Clock size={11} />
                            Free cancellation until{" "}
                            {formatDeadline(b.cancellationDeadline)}
                          </p>
                        )}
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-end justify-between w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-primary/20">
                    <div className="text-right">
                      <span className="text-xs text-deep-wood/60 font-semibold block">
                        Total paid
                      </span>
                      <span
                        className="text-xl font-bold text-primary"
                        style={{ fontFamily: "var(--font-heading)" }}
                      >
                        {formatMoney(b.finalTotal)}
                      </span>
                      <span className="text-[10px] text-deep-wood/50 block">
                        incl. taxes &amp; service charge
                      </span>
                    </div>

                    
                    <div className="mt-2">
                      <StayDocuments booking={b} isAdmin={false} compact />
                    </div>

                    {/* canCancel is computed in SQL from the status, the
                        refundability and the deadline stored on the booking.
                        Re-deriving it here from the current rate plan would
                        give the wrong answer once a plan is edited. */}
                    <div className="mt-2 text-right">
                      {b.canCancel ? (
                        <button
                          onClick={() => setConfirmTarget(b)}
                          disabled={cancelling}
                          className="text-xs text-red-600 hover:text-red-800 font-bold flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <Trash2 size={13} /> Cancel Reservation
                        </button>
                      ) : b.status === "Cancelled" ? (
                        <span className="text-[11px] text-deep-wood/50 font-semibold flex items-center gap-1 justify-end">
                          <Ban size={12} /> Cancelled
                        </span>
                      ) : b.status === "Checked-Out" ? (
                        <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1 justify-end">
                          <CheckCircle2 size={12} /> Stay completed
                        </span>
                      ) : (
                        <span
                          className="text-[11px] text-deep-wood/50 font-semibold flex items-center gap-1 justify-end text-right"
                          title={
                            b.isRefundable
                              ? "The free cancellation window has passed"
                              : "This rate was booked as non-refundable"
                          }
                        >
                          <Lock size={12} />
                          {b.isRefundable
                            ? "Cancellation window passed"
                            : "Non-refundable rate"}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}

            {/* ---------------- dining tables ---------------- */}
            {tab === "tables" && tablesLoading && (
              <div className="text-center py-12">
                <Loader2
                  size={30}
                  className="mx-auto animate-spin text-primary/50 mb-3"
                />
                <p className="text-xs font-bold uppercase tracking-wider text-deep-wood/50">
                  Loading your tables
                </p>
              </div>
            )}

            {tab === "tables" && tablesError && !tablesLoading && (
              <div className="text-center py-12">
                <AlertTriangle
                  size={40}
                  className="mx-auto text-amber-500 mb-3"
                />
                <h3 className="text-base font-bold text-deep-wood">
                  Your tables could not be loaded.
                </h3>
              </div>
            )}

            {tab === "tables" &&
              !tablesLoading &&
              !tablesError &&
              tables.length === 0 && (
                <div className="text-center py-12">
                  <UtensilsCrossed
                    size={48}
                    className="mx-auto text-primary/40 mb-3"
                  />
                  <h3 className="text-base font-bold text-deep-wood">
                    No Tables Booked
                  </h3>
                  <p className="text-xs text-deep-wood/70 font-medium mt-1 mb-6">
                    Reserve a table at one of our restaurants from the dining
                    page.
                  </p>
                  <button
                    onClick={() => {
                      dispatch(closeMyBookings());
                      navigate("/dining");
                    }}
                    className="px-6 py-2.5 bg-primary text-white text-xs font-bold uppercase tracking-wider rounded-xl hover:bg-primary-container transition-colors shadow-sm cursor-pointer"
                  >
                    Browse Restaurants
                  </button>
                </div>
              )}

            {tab === "tables" &&
              !tablesLoading &&
              !tablesError &&
              tables.map((t) => (
                <div
                  key={t.referenceId}
                  className={[
                    "p-5 bg-surface-container-low/50 border-2 rounded-lg shadow-xs flex flex-col sm:flex-row gap-4 justify-between items-start transition-all",
                    t.status === "Cancelled"
                      ? "border-outline-variant/30 opacity-65"
                      : "border-primary/30",
                  ].join(" ")}
                >
                  <div className="flex gap-4 items-start">
                    <img
                      src={mediaUrl(t.venueImage)}
                      alt={t.venueName}
                      className="w-24 h-20 object-cover rounded-md flex-shrink-0"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-xs font-mono font-bold text-primary">
                          Ref: {t.referenceId}
                        </span>
                        <span
                          className={[
                            "px-2 py-0.5 text-[10px] font-bold rounded-md border uppercase tracking-wider",
                            DINING_STATUS_STYLES[t.status] ??
                              "bg-surface-container-high text-deep-wood/70 border-outline-variant/40",
                          ].join(" ")}
                        >
                          {t.status}
                        </span>
                      </div>

                      <h4
                        className="text-base font-bold text-deep-wood italic"
                        style={{ fontFamily: "var(--font-heading)" }}
                      >
                        {t.venueName}
                      </h4>

                      <p className="text-xs text-deep-wood/80 font-medium mt-1 flex items-center gap-1.5">
                        <Calendar size={12} className="text-primary" />
                        {t.date} at {t.time}
                      </p>

                      <p className="text-[11px] text-deep-wood/60 font-semibold mt-0.5 flex items-center gap-1.5">
                        <Users size={11} />
                        {t.partySize} guest{t.partySize === 1 ? "" : "s"}
                        {t.occasion && ` · ${t.occasion}`}
                        {t.dressCode && ` · ${t.dressCode}`}
                      </p>

                      {/* Repeated back so the guest can check the kitchen has
                          what they told it. */}
                      {t.dietaryNotes && (
                        <p className="text-[11px] text-emerald-800 font-semibold mt-1 flex items-start gap-1.5">
                          <Leaf size={11} className="shrink-0 mt-0.5" />
                          {t.dietaryNotes}
                        </p>
                      )}

                      {/* The deadline was fixed when the table was booked, so
                          a later change to the venue's policy cannot move it. */}
                      {t.canCancel && t.cancellationDeadline && (
                        <p className="text-[11px] text-deep-wood/55 font-medium mt-1 flex items-center gap-1.5">
                          <Clock size={11} />
                          Free cancellation until{" "}
                          {formatDeadlineTime(t.cancellationDeadline)}
                        </p>
                      )}

                      {t.stayReference && (
                        <p className="text-[10px] text-deep-wood/45 font-mono mt-1">
                          Linked to stay {t.stayReference}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap sm:flex-col items-end justify-between w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-primary/20 gap-2">
                    <div className="text-right">
                      <span className="text-xs text-deep-wood/60 font-semibold block">
                        Sitting
                      </span>
                      <span
                        className="text-xl font-bold text-primary"
                        style={{ fontFamily: "var(--font-heading)" }}
                      >
                        {t.time}
                      </span>
                    </div>

                    <div className="mt-1 min-w-0 max-w-full">
                      <TableDocuments table={t} isAdmin={false} compact />
                    </div>

                    {/* canCancel is computed in SQL from the status, the
                        sitting time and the stored deadline. Re-deriving it
                        here would be wrong the moment the venue's policy
                        changes. */}
                    <div className="text-right">
                      {t.canCancel ? (
                        <button
                          onClick={() => setConfirmTable(t)}
                          disabled={cancellingTable}
                          className="text-xs text-red-600 hover:text-red-800 font-bold flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <Trash2 size={13} /> Cancel Table
                        </button>
                      ) : t.status === "Cancelled" ? (
                        <span className="text-[11px] text-deep-wood/50 font-semibold flex items-center gap-1 justify-end">
                          <Ban size={12} /> Cancelled
                        </span>
                      ) : t.status === "Completed" ? (
                        <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1 justify-end">
                          <CheckCircle2 size={12} /> Dined
                        </span>
                      ) : t.status === "Seated" ? (
                        <span className="text-[11px] text-blue-700 font-semibold flex items-center gap-1 justify-end">
                          <CheckCircle2 size={12} /> Seated
                        </span>
                      ) : (
                        <span
                          className="text-[11px] text-deep-wood/50 font-semibold flex items-center gap-1 justify-end text-right"
                          title={`This venue asks for ${t.noticeHours} hours' notice`}
                        >
                          <Lock size={12} />
                          {t.noticeHours}h notice has passed
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </motion.div>

        {/* Cancellation confirmation */}
        <AnimatePresence>
          {confirmTarget && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md bg-white rounded-2xl shadow-2xl border-2 border-primary overflow-hidden"
                style={{ fontFamily: "var(--font-body)" }}
              >
                <div className="px-6 py-5 bg-deep-wood text-sand flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-300">
                    <AlertTriangle size={20} />
                  </div>
                  <h3
                    className="text-lg font-bold italic"
                    style={{ fontFamily: "var(--font-heading)" }}
                  >
                    Cancel {confirmTarget.referenceId}?
                  </h3>
                </div>

                <div className="p-6 text-xs text-deep-wood/75 leading-relaxed space-y-2">
                  <p>
                    <strong className="text-deep-wood">
                      {confirmTarget.villaName}
                    </strong>
                    , {confirmTarget.checkIn} to {confirmTarget.checkOut}.
                  </p>
                  <p>
                    The villa is released back to the calendar. Cancellation does not automatically refund any payment. Contact reception for refund reconciliation. This cannot be undone.
                  </p>
                </div>

                <div className="px-6 py-4 bg-surface-container-low/50 border-t border-primary/20 flex gap-2.5">
                  <button
                    onClick={() => setConfirmTarget(null)}
                    className="flex-1 py-2.5 rounded-xl bg-white border border-outline-variant/50 text-deep-wood text-xs font-bold uppercase tracking-wider hover:bg-surface-container-high transition-colors cursor-pointer"
                  >
                    Keep Reservation
                  </button>
                  <button
                    onClick={() => handleCancel(confirmTarget)}
                    disabled={cancelling}
                    className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {cancelling ? (
                      <Loader2 size={13} className="animate-spin" />
                    ) : (
                      <Trash2 size={13} />
                    )}
                    Cancel It
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Table cancellation. Separate from the stay dialog because the
            wording differs - no refund to explain, but a notice period that
            has to be stated before the guest commits. */}
        <AnimatePresence>
          {confirmTable && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md bg-white rounded-2xl shadow-2xl border-2 border-primary overflow-hidden"
                style={{ fontFamily: "var(--font-body)" }}
              >
                <div className="px-6 py-5 bg-deep-wood text-sand flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-300">
                    <UtensilsCrossed size={20} />
                  </div>
                  <h3
                    className="text-lg font-bold italic"
                    style={{ fontFamily: "var(--font-heading)" }}
                  >
                    Cancel {confirmTable.referenceId}?
                  </h3>
                </div>

                <div className="p-6 text-xs text-deep-wood/75 leading-relaxed space-y-2">
                  <p>
                    <strong className="text-deep-wood">
                      {confirmTable.venueName}
                    </strong>
                    , {confirmTable.date} at {confirmTable.time}, for{" "}
                    {confirmTable.partySize} guest
                    {confirmTable.partySize === 1 ? "" : "s"}.
                  </p>
                  <p>
                    The covers are released back to the restaurant immediately.
                    This cannot be undone — you would need to book again, and
                    the sitting may be full by then.
                  </p>
                  <p className="text-deep-wood/55">
                    {confirmTable.venueName} asks for {confirmTable.noticeHours}{" "}
                    hours&apos; notice.
                  </p>
                </div>

                <div className="px-6 py-4 bg-surface-container-low/50 border-t border-primary/20 flex gap-2.5">
                  <button
                    onClick={() => setConfirmTable(null)}
                    className="flex-1 py-2.5 rounded-xl bg-white border border-outline-variant/50 text-deep-wood text-xs font-bold uppercase tracking-wider hover:bg-surface-container-high transition-colors cursor-pointer"
                  >
                    Keep Table
                  </button>
                  <button
                    onClick={() => handleCancelTable(confirmTable)}
                    disabled={cancellingTable}
                    className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {cancellingTable ? (
                      <Loader2 size={13} className="animate-spin" />
                    ) : (
                      <Trash2 size={13} />
                    )}
                    Cancel It
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </AnimatePresence>
  );
}
