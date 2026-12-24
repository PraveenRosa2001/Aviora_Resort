// import { useState } from "react";
// import { useSelector, useDispatch } from "react-redux";
// import { Link, useNavigate } from "react-router-dom";
// import { motion, AnimatePresence } from "framer-motion";
// import {
//   ShieldCheck,
//   Bed,
//   CalendarDays,
//   UtensilsCrossed,
//   Clock,
//   Search,
//   Filter,
//   Eye,
//   FileText,
//   ArrowUpRight,
//   ChevronLeft,
//   ChevronRight,
//   Plane,
//   Utensils,
//   LogOut,
//   SlidersHorizontal,
//   X,
//   Phone,
//   Mail,
//   Home,
//   Check,
// } from "lucide-react";
// import { selectCurrentUser, logout } from "../features/auth/authSlice";
// import {
//   useGetAdminBookingsQuery,
//   useSetBookingStatusMutation,
//   useGetInquiryCountsQuery,
// } from "../features/rooms/roomsApi";
// import AdminVillasTab from "../pages/AdminVillasTab";
// import AdminInventoryTab from "../pages/AdminInventoryTab";
// import AdminDiningTab from "../pages/AdminDiningTab";
// import { useSettlementLookup, SettlementPaymentCell, SettlementInvoiceActions, SettlementDialog, useSettlementOperations, SettlementProgress } from "../components/admin/AdminSettlement";
// import AdminConciergeTab from "../pages/AdminConciergeTab";
// import { StayDocuments } from "../components/documents/ReservationDocuments";
// import ToastAlert from "../components/common/Toast";
// import AdminBusinessKpis from "../components/admin/AdminBusinessKpis";

// // Initial baseline mock reservations for administration view
// /* INITIAL_STAFF_RESERVATIONS removed - the reservations table is real now. */

// const CLICKED_ROWS_STORAGE_KEY = "aviora_admin_clicked_reservations";
// const ROWS_PER_PAGE = 10;

// const loadClickedRowIds = () => {
//   try {
//     const raw = localStorage.getItem(CLICKED_ROWS_STORAGE_KEY);
//     if (!raw) return new Set();
//     const parsed = JSON.parse(raw);
//     return Array.isArray(parsed) ? new Set(parsed) : new Set();
//   } catch {
//     return new Set();
//   }
// };

// const buildPageList = (current, total) => {
//   if (total <= 7) {
//     return Array.from({ length: total }, (_, i) => i + 1);
//   }
//   const pages = [1];
//   const start = Math.max(2, current - 1);
//   const end = Math.min(total - 1, current + 1);
//   if (start > 2) pages.push("...");
//   for (let p = start; p <= end; p++) pages.push(p);
//   if (end < total - 1) pages.push("...");
//   pages.push(total);
//   return pages;
// };

// export default function AdminDashboard() {
//   const dispatch = useDispatch();
//   const navigate = useNavigate();
//   const currentUser = useSelector(selectCurrentUser);

//   const [searchQuery, setSearchQuery] = useState("");
//   const [statusFilter, setStatusFilter] = useState("all");
//   const [currentPage, setCurrentPage] = useState(1);
//   /* Reservations come from GET /api/admin/bookings - every guest's, not just
//      the signed-in one, which is what selectMyBookings gave. Searching and
//      filtering happen in SQL, so the whole table is never pulled down. */
//   const {
//     data: bookingPage,
//     isLoading: bookingsLoading,
//     isFetching: bookingsFetching,
//     isError: bookingsError,
//     refetch: refetchBookings,
//   } = useGetAdminBookingsQuery({
//     search: searchQuery.trim() || undefined,
//     status: statusFilter === "all" ? undefined : statusFilter,
//     page: currentPage,
//     pageSize: ROWS_PER_PAGE,
//   }, { pollingInterval: 5000, refetchOnMountOrArgChange: true });

//   const [setBookingStatus, { isLoading: statusSaving }] =
//     useSetBookingStatusMutation();
//   const [settlementTarget, setSettlementTarget] = useState(null);

//   /* The badge. This is the notification an email provider used to be - the
//      desk learns a message arrived by looking at the console, not by watching
//      an inbox. Polled so it stays fresh without a reload. */
//   const { data: inquiryCounts } = useGetInquiryCountsQuery(undefined, {
//     pollingInterval: 60000,
//   });

//   const [activeTab, setActiveTab] = useState("reservations"); // 'reservations' | 'villas' | 'inventory' | 'concierge'
//   const [selectedVoucher, setSelectedVoucher] = useState(null);
//   const [selectedRowId, setSelectedRowId] = useState(null);
//   const [clickedRowIds, setClickedRowIds] = useState(loadClickedRowIds);
//   const [toast, setToast] = useState(null);

//   const handleRowClick = (refId, event) => {
//     const clickedAction = Boolean(event.target.closest("button, a"));
//     setClickedRowIds((prev) => {
//       if (prev.has(refId)) return prev;
//       const next = new Set(prev);
//       next.add(refId);
//       try {
//         localStorage.setItem(
//           CLICKED_ROWS_STORAGE_KEY,
//           JSON.stringify(Array.from(next)),
//         );
//       } catch {
//         // Ignore storage quota / private mode failures
//       }
//       return next;
//     });
//     setSelectedRowId((prev) => {
//       if (clickedAction) return refId;
//       return prev === refId ? null : refId;
//     });
//   };

//   const showToast = (message, type = "success") => {
//     setToast(typeof message === "string" ? { message, type } : message);
//   };

//   const settlementOperations = useSettlementOperations((message, error) => showToast(message, error ? "error" : "success"));

//   /* INITIAL_STAFF_RESERVATIONS was a hard-coded array merged with whatever
//      the signed-in guest had booked in this browser. Both are gone - these are
//      real rows, and BookingDto nests the guest under `guest` rather than
//      `guestInfo`, so the shape is normalised once here. */
//   const allReservations = (bookingPage?.items ?? []).map((b) => ({
//     ...b,
//     guestInfo: b.guest ?? {
//       firstName: "Guest",
//       lastName: "Reservation",
//       email: "",
//       phone: "",
//       country: "",
//     },
//   }));

//   /* usp_Admin_Booking_Search already filtered on the reference, guest name,
//      email and villa name, so there is nothing left to do here. */
//   const filteredReservations = allReservations;
//   const settlements = useSettlementLookup("stay", allReservations);

//   const totalReservationCount = bookingPage?.totalCount ?? 0;

//   /* Setting Cancelled here runs the same procedure a guest cancellation does,
//      so the villa's nights are released either way - a desk cancellation
//      cannot leave inventory locked. */
//   const handleUpdateStatus = async (refId, newStatus) => {
//     if (settlementOperations.isPending("stay", refId)) return;
//     try {
//       const res = await setBookingStatus({
//         referenceId: refId,
//         status: newStatus,
//       }).unwrap();
//       showToast(
//         res?.message || `Reservation ${refId} moved to ${newStatus}.`,
//         "success",
//       );
//     } catch (err) {
//       showToast(
//         err?.data?.message || `Reservation ${refId} could not be updated.`,
//         "error",
//       );
//     }
//   };

//   const openSettlement = (reservation, action) => {
//     if (settlementOperations.isPending("stay", reservation.referenceId)) return;
//     const state = settlements.byReference[reservation.referenceId];
//     if (!state || settlements.isError) { showToast("Payment data unavailable. Refresh before continuing.", "error"); return; }
//     setSettlementTarget({ reservation, state, action });
//   };

//   const handleLogout = () => {
//     navigate("/", { replace: true });
//     dispatch(logout());
//   };

//   return (
//     <div className="pt-28 pb-24 min-h-screen bg-surface text-on-surface">
//       {settlementTarget && <SettlementDialog kind="stay" target={settlementTarget} onClose={() => setSettlementTarget(null)} operations={settlementOperations} />}
//       {/* ── Background Subtle Sketch ── */}
//       <div
//         aria-hidden="true"
//         className="pointer-events-none fixed inset-0 z-0 opacity-10"
//         style={{
//           backgroundImage: "url('/assets/images/loading-sketch.png')",
//           backgroundSize: "cover",
//           backgroundPosition: "center",
//         }}
//       />

//       <div className="container-resort max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
//         {/* ── Top Header Banner: Staff Portal Identity ── */}
//         <div className="bg-gradient-to-r from-deep-wood via-[#272019] to-deep-wood rounded-3xl p-6 sm:p-8 text-white mb-8 shadow-xl border border-white/10 relative overflow-hidden">
//           {/* Subtle Ambient Glow */}
//           <div
//             className="absolute -right-10 -bottom-10 w-64 h-64 rounded-full bg-primary/30 blur-3xl pointer-events-none"
//             aria-hidden="true"
//           />

//           <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 relative z-10">
//             <div className="flex items-center gap-4">
//               <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-amber-300 shadow-md backdrop-blur-md">
//                 <ShieldCheck size={32} />
//               </div>
//               <div>
//                 <div className="flex items-center gap-2 mb-1">
//                   <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-widest bg-amber-400/20 text-amber-300 border border-amber-400/30">
//                     Staff Portal
//                   </span>
//                   <span className="text-white/40 text-xs">•</span>
//                   <span className="text-white/70 text-xs font-mono">
//                     {new Date().toLocaleDateString("en-US", {
//                       weekday: "long",
//                       month: "short",
//                       day: "numeric",
//                       year: "numeric",
//                       timeZone: "Asia/Colombo",
//                     })}
//                   </span>
//                 </div>
//                 <h1
//                   className="text-2xl sm:text-3xl font-bold tracking-tight text-white"
//                   style={{
//                     fontFamily: "var(--font-heading)",
//                     fontStyle: "italic",
//                   }}
//                 >
//                   Resort Administration & Concierge Desk
//                 </h1>
//                 <p className="text-xs text-white/70 mt-1">
//                   Logged in as{" "}
//                   <strong className="text-white">
//                     {currentUser?.name || "Alexander Vance"}
//                   </strong>{" "}
//                   ({currentUser?.title || "General Manager"})
//                 </p>
//               </div>
//             </div>

//             {/* Quick Action Buttons */}
//             <div className="flex items-center gap-3">
//               {/* <Link
//                 to="/booking"
//                 className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all"
//               >
//                 <Bed size={15} />
//                 <span>Guest Booking View</span>
//               </Link> */}
//               {/* <button
//                 type="button"
//                 onClick={handleLogout}
//                 className="px-4 py-2.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-200 text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer"
//               >
//                 <LogOut size={15} />
//                 <span>Sign Out</span>
//               </button> */}
//             </div>
//           </div>
//         </div>

//         <AdminBusinessKpis />
//         <SettlementProgress operations={settlementOperations} />

//         {/* ── Main Operations Section ── */}
//         <div className="bg-white rounded-3xl border border-outline-variant/30 shadow-xl overflow-hidden mb-12">
//           {/* Navigation Bar inside card */}
//           <div className="p-4 sm:p-6 border-b border-outline-variant/20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-surface-container-low/50/40">
//             {/* View Tabs */}
//             <div className="flex flex-wrap sm:flex-nowrap gap-1.5 p-1 bg-surface-container-high rounded-2xl border border-outline-variant/30 w-full sm:w-auto">
//               <button
//                 type="button"
//                 onClick={() => setActiveTab("reservations")}
//                 className={[
//                   "flex-1 sm:flex-initial px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5",
//                   activeTab === "reservations"
//                     ? "bg-primary text-white shadow-sm"
//                     : "text-deep-wood/70 hover:text-deep-wood",
//                 ].join(" ")}
//               >
//                 <FileText size={14} />
//                 <span>Reservations ({totalReservationCount})</span>
//               </button>

//               <button
//                 type="button"
//                 onClick={() => setActiveTab("villas")}
//                 className={[
//                   "flex-1 sm:flex-initial px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5",
//                   activeTab === "villas"
//                     ? "bg-primary text-white shadow-sm"
//                     : "text-deep-wood/70 hover:text-deep-wood",
//                 ].join(" ")}
//               >
//                 <Bed size={14} />
//                 <span>Villas</span>
//               </button>

//               <button
//                 type="button"
//                 onClick={() => setActiveTab("inventory")}
//                 className={[
//                   "flex-1 sm:flex-initial px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5",
//                   activeTab === "inventory"
//                     ? "bg-primary text-white shadow-sm"
//                     : "text-deep-wood/70 hover:text-deep-wood",
//                 ].join(" ")}
//               >
//                 <CalendarDays size={14} />
//                 <span>Inventory</span>
//               </button>

//               <button
//                 type="button"
//                 onClick={() => setActiveTab("dining")}
//                 className={[
//                   "flex-1 sm:flex-initial px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5",
//                   activeTab === "dining"
//                     ? "bg-primary text-white shadow-sm"
//                     : "text-deep-wood/70 hover:text-deep-wood",
//                 ].join(" ")}
//               >
//                 <UtensilsCrossed size={14} />
//                 <span>Dining</span>
//               </button>

//               <button
//                 type="button"
//                 onClick={() => setActiveTab("concierge")}
//                 className={[
//                   "flex-1 sm:flex-initial px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5",
//                   activeTab === "concierge"
//                     ? "bg-primary text-white shadow-sm"
//                     : "text-deep-wood/70 hover:text-deep-wood",
//                 ].join(" ")}
//               >
//                 <Plane size={14} />
//                 <span>Concierge</span>

//                 {inquiryCounts?.unread > 0 && (
//                   <span
//                     className={[
//                       "ml-0.5 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-extrabold",
//                       "flex items-center justify-center tabular-nums",
//                       activeTab === "concierge"
//                         ? "bg-white text-primary"
//                         : "bg-red-600 text-white",
//                     ].join(" ")}
//                     title={`${inquiryCounts.unread} inquiry(s) nobody has opened`}
//                   >
//                     {inquiryCounts.unread > 99 ? "99+" : inquiryCounts.unread}
//                   </span>
//                 )}
//               </button>
//             </div>

//             {/* Search & Filter (if on reservations tab) */}
//             {activeTab === "reservations" && (
//               <div className="flex items-center gap-3">
//                 <div className="relative">
//                   <Search
//                     size={15}
//                     className="absolute left-3 top-1/2 -translate-y-1/2 text-deep-wood/40"
//                   />
//                   <input
//                     type="text"
//                     value={searchQuery}
//                     onChange={(e) => {
//                       setSearchQuery(e.target.value);
//                       setCurrentPage(1);
//                     }}
//                     placeholder="Search name, ref ID, villa..."
//                     className="pl-9 pr-4 py-1.5 rounded-xl bg-white border border-outline-variant/60 text-deep-wood text-xs focus:ring-1 focus:ring-primary focus:border-primary w-56 sm:w-64"
//                   />
//                 </div>

//                 <select
//                   value={statusFilter}
//                   onChange={(e) => {
//                     setStatusFilter(e.target.value);
//                     setCurrentPage(1);
//                   }}
//                   className="px-3 py-1.5 rounded-xl bg-white border border-outline-variant/60 text-deep-wood text-xs font-bold focus:ring-1 focus:ring-primary focus:border-primary"
//                 >
//                   <option value="all">All Statuses</option>
//                   <option value="confirmed">Confirmed</option>
//                   <option value="checked-in">Checked-In</option>
//                   <option value="checked-out">Checked-Out</option>
//                 </select>
//               </div>
//             )}
//           </div>

//           {/* ── TAB 1: RESERVATIONS MANAGER ── */}
//           {activeTab === "reservations" && (
//             <>
//               <div className="overflow-x-auto">
//                 <table className="w-full text-left border-collapse text-sm">
//                   <thead>
//                     <tr className="border-b border-outline-variant/55 bg-surface-container-low text-deep-wood/70 font-bold uppercase tracking-wider text-[11px] xl:text-[12px]">
//                       <th className="py-3.5 px-3.5 xl:px-4 whitespace-nowrap">
//                         Ref Code
//                       </th>
//                       <th className="py-3.5 px-3.5 xl:px-4 whitespace-nowrap">
//                         Guest Name & Details
//                       </th>
//                       <th className="py-3.5 px-3.5 xl:px-4 whitespace-nowrap">
//                         Villa Reserved
//                       </th>
//                       <th className="py-3.5 px-3.5 xl:px-4 whitespace-nowrap">
//                         Stay Dates
//                       </th>
//                       <th className="py-3.5 px-3.5 xl:px-4 whitespace-nowrap">
//                         Amount
//                       </th>
//                       <th className="py-3.5 px-3.5 xl:px-4 whitespace-nowrap">
//                         Status
//                       </th>
//                       <th className="py-3.5 px-3.5 xl:px-4 text-right whitespace-nowrap">
//                         Staff Operations
//                       </th>
//                     </tr>
//                   </thead>
//                   <tbody className="divide-y divide-outline-variant/55 text-deep-wood">
//                     {filteredReservations.length === 0 ? (
//                       <tr>
//                         <td
//                           colSpan={7}
//                           className="py-12 text-center text-deep-wood/50"
//                         >
//                           No reservations match the specified search or filter
//                           criteria.
//                         </td>
//                       </tr>
//                     ) : (
//                       filteredReservations.map((res) => {
//                         const isSelected = selectedRowId === res.referenceId;
//                         const isClicked = clickedRowIds.has(res.referenceId);

//                         return (
//                           <tr
//                             key={res.referenceId}
//                             onClick={(e) => handleRowClick(res.referenceId, e)}
//                             className={[
//                               "cursor-pointer transition-colors",
//                               isSelected
//                                 ? "bg-primary/10 hover:bg-primary/15"
//                                 : isClicked
//                                   ? "bg-white hover:bg-gray-50"
//                                   : "bg-gray-100 hover:bg-gray-200/70",
//                             ].join(" ")}
//                           >
//                         {/* Ref Code */}
//                         <td
//                           className={[
//                             "py-4 px-3.5 xl:px-4 border-l-4 transition-colors whitespace-nowrap",
//                             isSelected
//                               ? "border-l-primary"
//                               : "border-l-transparent",
//                           ].join(" ")}
//                         >
//                           <span className="inline-flex items-center whitespace-nowrap font-mono font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-md text-[12px]">
//                             {res.referenceId}
//                           </span>
//                           {res.isLiveGuestBooking && (
//                             <span className="block mt-1 text-[9px] font-bold uppercase text-emerald-700 tracking-wider whitespace-nowrap">
//                               ● Live Booking
//                             </span>
//                           )}
//                         </td>

//                         {/* Guest Name & Details */}
//                         <td className="py-4 px-3.5 xl:px-4 min-w-[190px]">
//                           <div className="font-bold text-deep-wood text-sm">
//                             {res.guestInfo?.firstName} {res.guestInfo?.lastName}
//                           </div>
//                           <div className="text-[12px] text-deep-wood/60 flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
//                             <span className="break-all sm:break-normal">{res.guestInfo?.email}</span>
//                             {res.guestInfo?.phone && (
//                               <>
//                                 <span>•</span>
//                                 <span className="whitespace-nowrap">{res.guestInfo.phone}</span>
//                               </>
//                             )}
//                           </div>
//                         </td>

//                         {/* Villa */}
//                         <td className="py-4 px-3.5 xl:px-4 min-w-[140px]">
//                           <div className="font-semibold text-deep-wood">
//                             {res.villaName}
//                           </div>
//                           <div className="text-[11px] text-deep-wood/60 whitespace-nowrap">
//                             {res.adults} Adults
//                             {res.children > 0
//                               ? `, ${res.children} Children`
//                               : ""}
//                           </div>
//                         </td>

//                         {/* Stay Dates */}
//                         <td className="py-4 px-3.5 xl:px-4 whitespace-nowrap">
//                           <div className="font-mono text-[12px] font-medium text-deep-wood whitespace-nowrap">
//                             {res.checkIn} <span className="text-deep-wood/40 mx-0.5">→</span> {res.checkOut}
//                           </div>
//                           <div className="text-[11px] text-deep-wood/60 font-medium mt-0.5">
//                             {res.nights} {res.nights === 1 ? "Night" : "Nights"}
//                           </div>
//                         </td>

//                         {/* Amount */}
//                         <td className="py-4 px-3.5 xl:px-4 min-w-[170px]">
//                           <div className="font-sans tabular-nums font-bold text-deep-wood text-[13px] sm:text-sm tracking-tight whitespace-nowrap">
//                             {res.currency === "LKR" ? "Rs. " : `${res.currency || ""} `}
//                             {Number.isFinite(res.finalTotal)
//                               ? res.finalTotal.toLocaleString("en-LK", {
//                                   minimumFractionDigits: 2,
//                                   maximumFractionDigits: 2,
//                                 })
//                               : "Unavailable"}
//                           </div>
//                           <div className="text-[11px] text-deep-wood/60 font-medium mt-0.5 whitespace-nowrap">
//                             {res.payment?.method === "card"
//                               ? "Credit / Debit Card"
//                               : res.payment?.method === "resort"
//                                 ? "Pay at Resort"
//                                 : "Payment method unavailable"}
//                           </div>
//                           <SettlementPaymentCell kind="stay" reservation={res} state={settlements.byReference[res.referenceId]} unavailable={settlements.isError} disabled={statusSaving || !!settlementTarget || settlementOperations.isPending("stay", res.referenceId)} onOpen={openSettlement} />
//                         </td>

//                         {/* Status */}
//                         <td className="py-4 px-3.5 xl:px-4 whitespace-nowrap">
//                           <span
//                             className={[
//                               "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider whitespace-nowrap border",
//                               res.status === "Checked-In"
//                                 ? "bg-emerald-50 text-emerald-700 border-emerald-200"
//                                 : res.status === "Checked-Out"
//                                   ? "bg-sky-50 text-sky-800 border-sky-200"
//                                   : res.status === "Cancelled"
//                                     ? "bg-rose-50 text-rose-700 border-rose-200"
//                                     : "bg-amber-50 text-amber-800 border-amber-200",
//                             ].join(" ")}
//                           >
//                             <span
//                               className={[
//                                 "w-1.5 h-1.5 rounded-full shrink-0",
//                                 res.status === "Checked-In"
//                                   ? "bg-emerald-500"
//                                   : res.status === "Checked-Out"
//                                     ? "bg-sky-500"
//                                     : res.status === "Cancelled"
//                                       ? "bg-rose-500"
//                                       : "bg-amber-500",
//                               ].join(" ")}
//                             />
//                             <span>{res.status}</span>
//                           </span>
//                         </td>

//                         {/* Staff Actions */}
//                         <td className="py-4 px-3.5 xl:px-4 text-right min-w-[190px]">
//                           <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
//                             {/* View Voucher */}
//                             <button
//                               type="button"
//                               onClick={() => setSelectedVoucher(res)}
//                               className="p-1.5 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-deep-wood/80 hover:text-deep-wood transition-colors"
//                               title="View Full Guest Voucher"
//                             >
//                               <Eye size={15} />
//                             </button>

//                             {/* Voucher and the accounting copy. isAdmin is
//                                 true here, so the Invoice button renders - it
//                                 prints the tax lines SNAPSHOTTED onto the
//                                 booking, which is why a reprint after a VAT
//                                 change still shows what was charged. */}
//                             <StayDocuments booking={res} isAdmin compact />
//                             <SettlementInvoiceActions kind="stay" reservation={res} state={settlements.isError ? null : settlements.byReference[res.referenceId]} settlementPending={settlementOperations.isPending("stay", res.referenceId)} onNotice={(message, error) => showToast(message, error ? "error" : "success")} />

//                             {/* Check-In / Check-Out Toggle */}
//                             {res.status === "Confirmed" && (
//                               <button
//                                 type="button"
//                                 disabled={statusSaving || !!settlementTarget || settlementOperations.isPending("stay", res.referenceId)}
//                                 onClick={() =>
//                                   handleUpdateStatus(
//                                     res.referenceId,
//                                     "Checked-In",
//                                   )
//                                 }
//                                 className="inline-flex items-center whitespace-nowrap px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold uppercase tracking-wider shadow-xs transition-colors cursor-pointer disabled:opacity-50"
//                               >
//                                 Check In
//                               </button>
//                             )}

//                             {res.status === "Checked-In" && (
//                               <button
//                                 type="button"
//                                 disabled={statusSaving || !!settlementTarget || settlementOperations.isPending("stay", res.referenceId)}
//                                 onClick={() => openSettlement(res, "complete")}
//                                 className="inline-flex items-center whitespace-nowrap px-3 py-1.5 rounded-lg bg-tertiary hover:bg-tertiary-container text-white text-[10px] font-bold uppercase tracking-wider shadow-xs transition-colors cursor-pointer disabled:opacity-50"
//                               >
//                                 Check Out
//                               </button>
//                             )}
//                           </div>
//                         </td>
//                       </tr>
//                       );
//                     })
//                   )}
//                   </tbody>
//                 </table>
//               </div>

//               {/* Pagination Footer (10 rows per sheet) */}
//               {totalReservationCount > 0 && (() => {
//                 const totalPages = Math.max(
//                   1,
//                   Math.ceil(totalReservationCount / ROWS_PER_PAGE),
//                 );
//                 const startRow = (currentPage - 1) * ROWS_PER_PAGE + 1;
//                 const endRow = Math.min(
//                   currentPage * ROWS_PER_PAGE,
//                   totalReservationCount,
//                 );
//                 const pageList = buildPageList(currentPage, totalPages);

//                 return (
//                   <div className="px-5 py-3.5 border-t border-outline-variant/20 bg-surface-container-low/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
//                     <span className="text-xs font-medium text-deep-wood/65">
//                       Showing{" "}
//                       <strong className="text-deep-wood">
//                         {startRow}–{endRow}
//                       </strong>{" "}
//                       of{" "}
//                       <strong className="text-deep-wood">
//                         {totalReservationCount}
//                       </strong>{" "}
//                       reservations
//                     </span>

//                     <div
//                       className="flex items-center justify-end gap-1.5"
//                       role="navigation"
//                       aria-label="Reservations pages"
//                     >
//                       <button
//                         type="button"
//                         onClick={() =>
//                           setCurrentPage((p) => Math.max(1, p - 1))
//                         }
//                         disabled={currentPage <= 1}
//                         aria-label="Previous sheet"
//                         className="w-8 h-8 rounded-lg border border-outline-variant/40 bg-white text-deep-wood/75 hover:border-primary/50 hover:text-primary flex items-center justify-center transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
//                       >
//                         <ChevronLeft size={15} />
//                       </button>

//                       {pageList.map((entry, idx) =>
//                         entry === "..." ? (
//                           <span
//                             key={`ellipsis-${idx}`}
//                             className="px-1.5 text-xs text-deep-wood/50 select-none"
//                           >
//                             ...
//                           </span>
//                         ) : (
//                           <button
//                             key={entry}
//                             type="button"
//                             onClick={() => setCurrentPage(entry)}
//                             aria-current={
//                               currentPage === entry ? "page" : undefined
//                             }
//                             className={[
//                               "min-w-[32px] h-8 px-2.5 rounded-lg border text-xs font-bold transition-all cursor-pointer tabular-nums",
//                               currentPage === entry
//                                 ? "bg-primary text-white border-primary shadow-xs"
//                                 : "bg-white text-deep-wood/75 border-outline-variant/40 hover:border-primary/50 hover:text-primary",
//                             ].join(" ")}
//                           >
//                             {entry}
//                           </button>
//                         ),
//                       )}

//                       <button
//                         type="button"
//                         onClick={() =>
//                           setCurrentPage((p) => Math.min(totalPages, p + 1))
//                         }
//                         disabled={currentPage >= totalPages}
//                         aria-label="Next sheet"
//                         className="w-8 h-8 rounded-lg border border-outline-variant/40 bg-white text-deep-wood/75 hover:border-primary/50 hover:text-primary flex items-center justify-center transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
//                       >
//                         <ChevronRight size={15} />
//                       </button>
//                     </div>
//                   </div>
//                 );
//               })()}
//             </>
//           )}

//           {/* ── TAB 2: VILLA INVENTORY MATRIX ── */}
//           {activeTab === "villas" && <AdminVillasTab />}

//           {activeTab === "inventory" && <AdminInventoryTab />}

//           {activeTab === "dining" && <AdminDiningTab settlementOperations={settlementOperations} />}

//           {/* ── TAB 3: CONCIERGE & SPECIAL REQUESTS ── */}
//           {/* The concierge desk. Was a hard-coded panel of sample guest
//               requests; now it reads dbo.ContactInquiries, which is where the
//               contact form writes before anything else happens. */}
//           {activeTab === "concierge" && <AdminConciergeTab />}
//         </div>
//       </div>

//       {/* ── Full Voucher Details Modal ── */}
//       <AnimatePresence>
//         {selectedVoucher && (
//           <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-deep-wood/80 backdrop-blur-md">
//             <motion.div
//               initial={{ opacity: 0, scale: 0.95, y: 15 }}
//               animate={{ opacity: 1, scale: 1, y: 0 }}
//               exit={{ opacity: 0, scale: 0.95, y: 15 }}
//               className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-outline-variant/40 relative max-h-[90vh] overflow-y-auto"
//             >
//               <button
//                 onClick={() => setSelectedVoucher(null)}
//                 className="absolute top-4 right-4 p-1.5 rounded-full text-deep-wood/50 hover:text-deep-wood hover:bg-surface-container-high"
//               >
//                 <X size={18} />
//               </button>

//               <div className="text-center pb-4 border-b border-outline-variant/20 mb-4">
//                 <span className="text-[10px] font-mono uppercase tracking-widest text-primary font-bold">
//                   Official Guest Reservation Voucher
//                 </span>
//                 <h3
//                   className="text-xl font-bold text-deep-wood mt-1"
//                   style={{
//                     fontFamily: "var(--font-heading)",
//                     fontStyle: "italic",
//                   }}
//                 >
//                   {selectedVoucher.referenceId}
//                 </h3>
//               </div>

//               <div className="space-y-3.5 text-xs text-deep-wood">
//                 <div className="flex justify-between py-1.5 border-b border-outline-variant/10">
//                   <span className="font-semibold text-deep-wood/60">
//                     Primary Guest:
//                   </span>
//                   <span className="font-bold">
//                     {selectedVoucher.guestInfo?.firstName}{" "}
//                     {selectedVoucher.guestInfo?.lastName}
//                   </span>
//                 </div>
//                 <div className="flex justify-between py-1.5 border-b border-outline-variant/10">
//                   <span className="font-semibold text-deep-wood/60">
//                     Contact:
//                   </span>
//                   <span>
//                     {selectedVoucher.guestInfo?.email} •{" "}
//                     {selectedVoucher.guestInfo?.phone}
//                   </span>
//                 </div>
//                 <div className="flex justify-between py-1.5 border-b border-outline-variant/10">
//                   <span className="font-semibold text-deep-wood/60">
//                     Reserved Villa:
//                   </span>
//                   <span className="font-bold">{selectedVoucher.villaName}</span>
//                 </div>
//                 <div className="flex justify-between py-1.5 border-b border-outline-variant/10">
//                   <span className="font-semibold text-deep-wood/60">
//                     Stay Dates:
//                   </span>
//                   <span>
//                     {selectedVoucher.checkIn} to {selectedVoucher.checkOut} (
//                     {selectedVoucher.nights} Nights)
//                   </span>
//                 </div>
//                 <div className="flex justify-between py-1.5 border-b border-outline-variant/10">
//                   <span className="font-semibold text-deep-wood/60">
//                     Occupancy:
//                   </span>
//                   <span>
//                     {selectedVoucher.adults} Adults,{" "}
//                     {selectedVoucher.children || 0} Children
//                   </span>
//                 </div>
//                 <div className="flex justify-between py-1.5 border-b border-outline-variant/10">
//                   <span className="font-semibold text-deep-wood/60">
//                     Total Valuation:
//                   </span>
//                   <span className="font-bold text-primary text-sm font-heading">
//                     Rs.{(selectedVoucher.finalTotal || 0).toLocaleString()} LKR
//                   </span>
//                 </div>
//                 {selectedVoucher.guestInfo?.specialRequests && (
//                   <div className="p-3 rounded-xl bg-surface-container-high/70 border border-outline-variant/20 mt-2">
//                     <span className="font-bold block mb-1">
//                       Special Guest Notes:
//                     </span>
//                     <p className="text-deep-wood/80">
//                       {selectedVoucher.guestInfo.specialRequests}
//                     </p>
//                   </div>
//                 )}
//               </div>

//               <div className="mt-6 flex justify-end">
//                 <button
//                   type="button"
//                   onClick={() => setSelectedVoucher(null)}
//                   className="px-5 py-2 rounded-xl bg-deep-wood text-white text-xs font-bold uppercase tracking-wider hover:bg-black transition-colors"
//                 >
//                   Close Voucher
//                 </button>
//               </div>
//             </motion.div>
//           </div>
//         )}
//       </AnimatePresence>

//       {/* Top-Right Animated Toast Notification with Reducing Progress Bar */}
//       <ToastAlert toast={toast} onClose={() => setToast(null)} />
//     </div>
//   );
// }



// frontend/src/pages/AdminDashboard.jsx
import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  Bed,
  CalendarDays,
  UtensilsCrossed,
  Clock,
  Search,
  Filter,
  Eye,
  FileText,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Plane,
  Utensils,
  LogOut,
  SlidersHorizontal,
  X,
  Phone,
  Mail,
  Home,
  Check,
} from "lucide-react";
import { selectCurrentUser, logout } from "../features/auth/authSlice";
import {
  useGetAdminBookingsQuery,
  useGetAdminBookingQuery,
  useMarkBookingViewedMutation,
  useSetBookingStatusMutation,
  useGetInquiryCountsQuery,
} from "../features/rooms/roomsApi";
import AdminVillasTab from "../pages/AdminVillasTab";
import AdminInventoryTab from "../pages/AdminInventoryTab";
import AdminDiningTab from "../pages/AdminDiningTab";
import { useSettlementLookup, SettlementPaymentCell, SettlementInvoiceActions, SettlementDialog, useSettlementOperations, SettlementProgress } from "../components/admin/AdminSettlement";
import AdminConciergeTab from "../pages/AdminConciergeTab";
import { StayDocuments } from "../components/documents/ReservationDocuments";
import ToastAlert from "../components/common/Toast";
import AdminBusinessKpis from "../components/admin/AdminBusinessKpis";

// Initial baseline mock reservations for administration view
/* INITIAL_STAFF_RESERVATIONS removed - the reservations table is real now. */

const ROWS_PER_PAGE = 10;

const buildPageList = (current, total) => {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) pages.push("...");
  for (let p = start; p <= end; p++) pages.push(p);
  if (end < total - 1) pages.push("...");
  pages.push(total);
  return pages;
};

export default function AdminDashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const currentUser = useSelector(selectCurrentUser);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [activeTab, setActiveTab] = useState("reservations");
  const [currentPage, setCurrentPage] = useState(1);
  /* Reservations come from POST /api/admin/bookings/search - every guest's, not just
     the signed-in one, which is what selectMyBookings gave. Searching and
     filtering happen in SQL, so the whole table is never pulled down. */
  const {
    data: bookingPage,
    isLoading: bookingsLoading,
    isFetching: bookingsFetching,
    isError: bookingsError,
    refetch: refetchBookings,
  } = useGetAdminBookingsQuery({
    search: searchQuery.trim() || undefined,
    status: statusFilter === "all" ? undefined : statusFilter,
    page: currentPage,
    pageSize: ROWS_PER_PAGE,
  }, { skip: activeTab !== "reservations", skipPollingIfUnfocused: true, pollingInterval: 30000, refetchOnFocus: true, refetchOnMountOrArgChange: true });

  const [setBookingStatus, { isLoading: statusSaving }] =
    useSetBookingStatusMutation();
  const [settlementTarget, setSettlementTarget] = useState(null);

  /* The badge. This is the notification an email provider used to be - the
     desk learns a message arrived by looking at the console, not by watching
     an inbox. Polled so it stays fresh without a reload. */
  const { data: inquiryCounts } = useGetInquiryCountsQuery(undefined, {
    skipPollingIfUnfocused: true, pollingInterval: 60000,
  });

  const [selectedVoucher, setSelectedVoucher] = useState(null);
  const { currentData: openStay, isError: detailsFailed } =
    useGetAdminBookingQuery(selectedVoucher?.referenceId, { skip: !selectedVoucher });
  const [selectedRowId, setSelectedRowId] = useState(null);
  const [clickedRowIds, setClickedRowIds] = useState(() => new Set());
  const [markBookingViewed] = useMarkBookingViewedMutation();
  const [toast, setToast] = useState(null);

  const handleRowClick = (row, event) => {
    const refId = row.referenceId;
    if (!row.viewed && !clickedRowIds.has(refId)) {
      // This independent marker must never delay a voucher, payment or checkout.
      void markBookingViewed(refId).unwrap().catch(() => {
        setClickedRowIds((prev) => {
          const next = new Set(prev);
          next.delete(refId);
          return next;
        });
      });
    }
    const clickedAction = Boolean(event.target.closest("button, a"));
    setClickedRowIds((prev) => {
      if (prev.has(refId)) return prev;
      const next = new Set(prev);
      next.add(refId);
      return next;
    });
    setSelectedRowId((prev) => {
      if (clickedAction) return refId;
      return prev === refId ? null : refId;
    });
  };

  const showToast = (message, type = "success") => {
    setToast(typeof message === "string" ? { message, type } : message);
  };

  const settlementOperations = useSettlementOperations((message, error) => showToast(message, error ? "error" : "success"));

  /* INITIAL_STAFF_RESERVATIONS was a hard-coded array merged with whatever
     the signed-in guest had booked in this browser. Both are gone - these are
     real rows, and BookingDto nests the guest under `guest` rather than
     `guestInfo`, so the shape is normalised once here. */
  const allReservations = (bookingPage?.items ?? []).map((b) => ({
    ...b,
    guestInfo: b.guest ?? {
      firstName: "Guest",
      lastName: "Reservation",
      email: "",
      phone: "",
      country: "",
    },
  }));

  /* usp_Admin_Booking_Search already filtered on the reference, guest name,
     email and villa name, so there is nothing left to do here. */
  const filteredReservations = allReservations;
  const settlements = useSettlementLookup("stay", activeTab === "reservations" ? allReservations : []);

  const totalReservationCount = bookingPage?.totalCount ?? 0;

  /* Setting Cancelled here runs the same procedure a guest cancellation does,
     so the villa's nights are released either way - a desk cancellation
     cannot leave inventory locked. */
  const handleUpdateStatus = async (refId, newStatus) => {
    if (settlementOperations.isPending("stay", refId)) return;
    try {
      const res = await setBookingStatus({
        referenceId: refId,
        status: newStatus,
      }).unwrap();
      showToast(
        res?.message || `Reservation ${refId} moved to ${newStatus}.`,
        "success",
      );
    } catch (err) {
      showToast(
        err?.data?.message || `Reservation ${refId} could not be updated.`,
        "error",
      );
    }
  };

  const openSettlement = (reservation, action) => {
    if (settlementOperations.isPending("stay", reservation.referenceId)) return;
    const state = settlements.byReference[reservation.referenceId];
    if (!state || settlements.isError) { showToast("Payment data unavailable. Refresh before continuing.", "error"); return; }
    setSettlementTarget({ reservation, state, action });
  };

  const handleLogout = () => {
    navigate("/", { replace: true });
    dispatch(logout());
  };

  return (
    <div className="pt-28 pb-24 min-h-screen bg-surface text-on-surface">
      {settlementTarget && <SettlementDialog kind="stay" target={settlementTarget} onClose={() => setSettlementTarget(null)} operations={settlementOperations} />}
      {/* ── Background Subtle Sketch ── */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-10"
        style={{
          backgroundImage: "url('/assets/images/loading-sketch.png')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />

      <div className="container-resort max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* ── Top Header Banner: Staff Portal Identity ── */}
        <div className="bg-gradient-to-r from-deep-wood via-[#272019] to-deep-wood rounded-3xl p-6 sm:p-8 text-white mb-8 shadow-xl border border-white/10 relative overflow-hidden">
          {/* Subtle Ambient Glow */}
          <div
            className="absolute -right-10 -bottom-10 w-64 h-64 rounded-full bg-primary/30 blur-3xl pointer-events-none"
            aria-hidden="true"
          />

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 relative z-10">
            <div className="flex min-w-0 items-center gap-3 [overflow-wrap:anywhere]">
              <div className="hidden sm:flex shrink-0 w-14 h-14 rounded-2xl bg-white/10 border border-white/20 items-center justify-center text-amber-300 shadow-md backdrop-blur-md">
                <ShieldCheck size={32} />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-widest bg-amber-400/20 text-amber-300 border border-amber-400/30">
                    Staff Portal
                  </span>
                  <span className="text-white/40 text-xs">•</span>
                  <span className="text-white/70 text-xs font-mono">
                    {new Date().toLocaleDateString("en-US", {
                      weekday: "long",
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                      timeZone: "Asia/Colombo",
                    })}
                  </span>
                </div>
                <h1
                  className="text-2xl sm:text-3xl font-bold tracking-tight text-white"
                  style={{
                    fontFamily: "var(--font-heading)",
                    fontStyle: "italic",
                  }}
                >
                  Resort Administration & Concierge Desk
                </h1>
                <p className="text-xs text-white/70 mt-1">
                  Logged in as{" "}
                  <strong className="text-white">
                    {currentUser?.name || "Alexander Vance"}
                  </strong>{" "}
                  ({currentUser?.title || "General Manager"})
                </p>
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex items-center gap-3">
              {/* <Link
                to="/booking"
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all"
              >
                <Bed size={15} />
                <span>Guest Booking View</span>
              </Link> */}
              {/* <button
                type="button"
                onClick={handleLogout}
                className="px-4 py-2.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-200 text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer"
              >
                <LogOut size={15} />
                <span>Sign Out</span>
              </button> */}
            </div>
          </div>
        </div>

        <AdminBusinessKpis />
        <SettlementProgress operations={settlementOperations} />

        {/* ── Main Operations Section ── */}
        <div className="bg-white rounded-3xl border border-outline-variant/30 shadow-xl overflow-hidden mb-12">
          {/* Navigation Bar inside card */}
          <div className="p-3 sm:p-5 border-b border-outline-variant/20 flex flex-wrap items-center justify-between gap-3 bg-surface-container-low/50">
            {/* View Tabs */}
            <div className="flex min-w-0 max-w-full flex-wrap gap-1.5 p-1 bg-surface-container-high rounded-2xl border border-outline-variant/30 w-full xl:w-auto">
              <button
                type="button"
                onClick={() => setActiveTab("reservations")}
                className={[
                  "min-h-[44px] min-w-0 grow basis-[134px] sm:flex-initial px-2.5 sm:px-3 py-2 rounded-xl text-[11px] sm:text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5",
                  activeTab === "reservations"
                    ? "bg-primary text-white shadow-sm"
                    : "text-deep-wood/70 hover:text-deep-wood",
                ].join(" ")}
              >
                <FileText size={14} />
                <span>Reservations{activeTab === "reservations" ? ` (${totalReservationCount})` : ""}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("villas")}
                className={[
                  "min-h-[44px] min-w-0 grow basis-[134px] sm:flex-initial px-2.5 sm:px-3 py-2 rounded-xl text-[11px] sm:text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5",
                  activeTab === "villas"
                    ? "bg-primary text-white shadow-sm"
                    : "text-deep-wood/70 hover:text-deep-wood",
                ].join(" ")}
              >
                <Bed size={14} />
                <span>Villas</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("inventory")}
                className={[
                  "min-h-[44px] min-w-0 grow basis-[134px] sm:flex-initial px-2.5 sm:px-3 py-2 rounded-xl text-[11px] sm:text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5",
                  activeTab === "inventory"
                    ? "bg-primary text-white shadow-sm"
                    : "text-deep-wood/70 hover:text-deep-wood",
                ].join(" ")}
              >
                <CalendarDays size={14} />
                <span>Inventory</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("dining")}
                className={[
                  "min-h-[44px] min-w-0 grow basis-[134px] sm:flex-initial px-2.5 sm:px-3 py-2 rounded-xl text-[11px] sm:text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5",
                  activeTab === "dining"
                    ? "bg-primary text-white shadow-sm"
                    : "text-deep-wood/70 hover:text-deep-wood",
                ].join(" ")}
              >
                <UtensilsCrossed size={14} />
                <span>Dining</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("concierge")}
                className={[
                  "min-h-[44px] min-w-0 grow basis-[134px] sm:flex-initial px-2.5 sm:px-3 py-2 rounded-xl text-[11px] sm:text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5",
                  activeTab === "concierge"
                    ? "bg-primary text-white shadow-sm"
                    : "text-deep-wood/70 hover:text-deep-wood",
                ].join(" ")}
              >
                <Plane size={14} />
                <span>Concierge</span>

                {inquiryCounts?.unread > 0 && (
                  <span
                    className={[
                      "ml-0.5 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-extrabold",
                      "flex items-center justify-center tabular-nums",
                      activeTab === "concierge"
                        ? "bg-white text-primary"
                        : "bg-red-600 text-white",
                    ].join(" ")}
                    title={`${inquiryCounts.unread} inquiry(s) nobody has opened`}
                  >
                    {inquiryCounts.unread > 99 ? "99+" : inquiryCounts.unread}
                  </span>
                )}
              </button>
            </div>

            {/* Search & Filter (if on reservations tab) */}
            {activeTab === "reservations" && (
              <div className="grid w-full min-w-0 grid-cols-1 min-[480px]:grid-cols-[minmax(0,1fr)_auto] gap-2 xl:w-auto xl:flex-1 xl:max-w-md">
                <div className="relative min-w-0">
                  <Search
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-deep-wood/40"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    aria-label="Search reservations" placeholder="Search name, ref ID, villa..."
                    className="pl-9 pr-4 py-1.5 rounded-xl bg-white border border-outline-variant/60 text-deep-wood text-xs focus:ring-1 focus:ring-primary focus:border-primary w-full min-w-0 min-h-[44px] sm:min-h-[40px]"
                  />
                </div>

                <select
                  aria-label="Reservation status"
                    value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="min-h-[44px] sm:min-h-[40px] min-w-0 px-3 py-1.5 rounded-xl bg-white border border-outline-variant/60 text-deep-wood text-xs font-bold focus:ring-1 focus:ring-primary focus:border-primary"
                >
                  <option value="all">All Statuses</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="checked-in">Checked-In</option>
                  <option value="checked-out">Checked-Out</option>
                </select>
              </div>
            )}
          </div>

          {/* ── TAB 1: RESERVATIONS MANAGER ── */}
          {activeTab === "reservations" && (
            <>
              <div role="region" aria-label="Reservations and invoices" tabIndex={0}
                   className="min-w-0 w-full max-w-full overflow-x-auto overscroll-x-contain focus-visible:outline-offset-[-2px]">
                <table aria-label="Guest reservations" className="w-full min-w-[1000px] table-auto text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-outline-variant/55 bg-surface-container-low text-deep-wood/70 font-bold uppercase tracking-wider text-[11px] xl:text-[12px]">
                      <th scope="col" className="py-3.5 px-3.5 xl:px-4 whitespace-nowrap">
                        Ref Code
                      </th>
                      <th scope="col" className="py-3.5 px-3.5 xl:px-4 whitespace-nowrap">
                        Guest Name & Details
                      </th>
                      <th scope="col" className="py-3.5 px-3.5 xl:px-4 whitespace-nowrap">
                        Villa Reserved
                      </th>
                      <th scope="col" className="py-3.5 px-3.5 xl:px-4 whitespace-nowrap">
                        Stay Dates
                      </th>
                      <th scope="col" className="py-3.5 px-3.5 xl:px-4 whitespace-nowrap">
                        Amount
                      </th>
                      <th scope="col" className="py-3.5 px-3.5 xl:px-4 whitespace-nowrap">
                        Status
                      </th>
                      <th scope="col" className="py-3.5 px-3.5 xl:px-4 text-right whitespace-nowrap">
                        Staff Operations
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/55 text-deep-wood">
                    {filteredReservations.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="py-12 text-center text-deep-wood/50"
                        >
                          No reservations match the specified search or filter
                          criteria.
                        </td>
                      </tr>
                    ) : (
                      filteredReservations.map((res) => {
                        const isSelected = selectedRowId === res.referenceId;
                        const isClicked = res.viewed || clickedRowIds.has(res.referenceId);

                        return (
                          <tr
                            key={res.referenceId}
                            onClick={(e) => handleRowClick(res, e)}
                            className={[
                              "cursor-pointer transition-colors",
                              isSelected
                                ? "bg-primary/10 hover:bg-primary/15"
                                : isClicked
                                  ? "bg-white hover:bg-gray-50"
                                  : "bg-gray-100 hover:bg-gray-200/70",
                            ].join(" ")}
                          >
                        {/* Ref Code */}
                        <td
                          className={[
                            "py-4 px-3.5 xl:px-4 border-l-4 transition-colors whitespace-nowrap",
                            isSelected
                              ? "border-l-primary"
                              : "border-l-transparent",
                          ].join(" ")}
                        >
                          <span className="inline-flex items-center whitespace-nowrap font-mono font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-md text-[12px]">
                            {res.referenceId}
                          </span>
                          {res.isLiveGuestBooking && (
                            <span className="block mt-1 text-[9px] font-bold uppercase text-emerald-700 tracking-wider whitespace-nowrap">
                              ● Live Booking
                            </span>
                          )}
                        </td>

                        {/* Guest Name & Details */}
                        <td className="py-4 px-3.5 xl:px-4 min-w-[190px]">
                          <div className="font-bold text-deep-wood text-sm">
                            {res.guestInfo?.firstName} {res.guestInfo?.lastName}
                          </div>
                          <div className="text-[12px] text-deep-wood/60 flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
                            <span className="max-w-[250px] [overflow-wrap:anywhere]">{res.guestInfo?.email}</span>
                            {res.guestInfo?.phone && (
                              <>
                                <span>•</span>
                                <span className="whitespace-nowrap">{res.guestInfo.phone}</span>
                              </>
                            )}
                          </div>
                        </td>

                        {/* Villa */}
                        <td className="py-4 px-3.5 xl:px-4 min-w-[140px]">
                          <div className="font-semibold text-deep-wood">
                            {res.villaName}
                          </div>
                          <div className="text-[11px] text-deep-wood/60 whitespace-nowrap">
                            {res.adults} Adults
                            {res.children > 0
                              ? `, ${res.children} Children`
                              : ""}
                          </div>
                        </td>

                        {/* Stay Dates */}
                        <td className="py-4 px-3.5 xl:px-4 whitespace-nowrap">
                          <div className="font-mono text-[12px] font-medium text-deep-wood whitespace-nowrap">
                            {res.checkIn} <span className="text-deep-wood/40 mx-0.5">→</span> {res.checkOut}
                          </div>
                          <div className="text-[11px] text-deep-wood/60 font-medium mt-0.5">
                            {res.nights} {res.nights === 1 ? "Night" : "Nights"}
                          </div>
                        </td>

                        {/* Amount */}
                        <td className="py-4 px-3.5 xl:px-4 min-w-[170px]">
                          <div className="font-sans tabular-nums font-bold text-deep-wood text-[13px] sm:text-sm tracking-tight whitespace-nowrap">
                            {res.currency === "LKR" ? "Rs. " : `${res.currency || ""} `}
                            {Number.isFinite(res.finalTotal)
                              ? res.finalTotal.toLocaleString("en-LK", {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                                })
                              : "Unavailable"}
                          </div>
                          <div className="text-[11px] text-deep-wood/60 font-medium mt-0.5 whitespace-nowrap">
                            {res.payment?.method === "card"
                              ? "Credit / Debit Card"
                              : res.payment?.method === "resort"
                                ? "Pay at Resort"
                                : "Payment method unavailable"}
                          </div>
                          <SettlementPaymentCell kind="stay" reservation={res} state={settlements.byReference[res.referenceId]} unavailable={settlements.isError} disabled={statusSaving || !!settlementTarget || settlementOperations.isPending("stay", res.referenceId)} onOpen={openSettlement} />
                        </td>

                        {/* Status */}
                        <td className="py-4 px-3.5 xl:px-4 whitespace-nowrap">
                          <span
                            className={[
                              "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider whitespace-nowrap border",
                              res.status === "Checked-In"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : res.status === "Checked-Out"
                                  ? "bg-sky-50 text-sky-800 border-sky-200"
                                  : res.status === "Cancelled"
                                    ? "bg-rose-50 text-rose-700 border-rose-200"
                                    : "bg-amber-50 text-amber-800 border-amber-200",
                            ].join(" ")}
                          >
                            <span
                              className={[
                                "w-1.5 h-1.5 rounded-full shrink-0",
                                res.status === "Checked-In"
                                  ? "bg-emerald-500"
                                  : res.status === "Checked-Out"
                                    ? "bg-sky-500"
                                    : res.status === "Cancelled"
                                      ? "bg-rose-500"
                                      : "bg-amber-500",
                              ].join(" ")}
                            />
                            <span>{res.status}</span>
                          </span>
                        </td>

                        {/* Staff Actions */}
                        <td className="py-4 px-3.5 xl:px-4 text-right min-w-[190px]">
                          <div className="inline-flex flex-wrap items-center justify-end gap-1.5 [&_button]:whitespace-nowrap [&_button]:min-h-[44px] sm:[&_button]:min-h-[34px]">
                            {/* View Voucher */}
                            <button
                              type="button"
                              onClick={() => setSelectedVoucher(res)}
                              className="p-1.5 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-deep-wood/80 hover:text-deep-wood transition-colors"
                              title="View Full Guest Voucher"
                            >
                              <Eye size={15} />
                            </button>

                            {/* Voucher and the accounting copy. isAdmin is
                                true here, so the Invoice button renders - it
                                prints the tax lines SNAPSHOTTED onto the
                                booking, which is why a reprint after a VAT
                                change still shows what was charged. */}
                            <StayDocuments booking={res} isAdmin compact />
                            <SettlementInvoiceActions kind="stay" reservation={res} state={settlements.isError ? null : settlements.byReference[res.referenceId]} settlementPending={settlementOperations.isPending("stay", res.referenceId)} onNotice={(message, error) => showToast(message, error ? "error" : "success")} />

                            {/* Check-In / Check-Out Toggle */}
                            {res.status === "Confirmed" && (
                              <button
                                type="button"
                                disabled={statusSaving || !!settlementTarget || settlementOperations.isPending("stay", res.referenceId)}
                                onClick={() =>
                                  handleUpdateStatus(
                                    res.referenceId,
                                    "Checked-In",
                                  )
                                }
                                className="inline-flex items-center whitespace-nowrap px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold uppercase tracking-wider shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                              >
                                Check In
                              </button>
                            )}

                            {res.status === "Checked-In" && (
                              <button
                                type="button"
                                disabled={statusSaving || !!settlementTarget || settlementOperations.isPending("stay", res.referenceId)}
                                onClick={() => openSettlement(res, "complete")}
                                className="inline-flex items-center whitespace-nowrap px-3 py-1.5 rounded-lg bg-tertiary hover:bg-tertiary-container text-white text-[10px] font-bold uppercase tracking-wider shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                              >
                                Check Out
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                      );
                    })
                  )}
                  </tbody>
                </table>
              </div>

              {/* Pagination Footer (10 rows per sheet) */}
              {totalReservationCount > 0 && (() => {
                const totalPages = Math.max(
                  1,
                  Math.ceil(totalReservationCount / ROWS_PER_PAGE),
                );
                const startRow = (currentPage - 1) * ROWS_PER_PAGE + 1;
                const endRow = Math.min(
                  currentPage * ROWS_PER_PAGE,
                  totalReservationCount,
                );
                const pageList = buildPageList(currentPage, totalPages);

                return (
                  <div className="px-5 py-3.5 border-t border-outline-variant/20 bg-surface-container-low/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <span className="text-xs font-medium text-deep-wood/65">
                      Showing{" "}
                      <strong className="text-deep-wood">
                        {startRow}–{endRow}
                      </strong>{" "}
                      of{" "}
                      <strong className="text-deep-wood">
                        {totalReservationCount}
                      </strong>{" "}
                      reservations
                    </span>

                    <div
                      className="flex max-w-full flex-wrap items-center justify-end gap-1.5"
                      role="navigation"
                      aria-label="Reservations pages"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setCurrentPage((p) => Math.max(1, p - 1))
                        }
                        disabled={currentPage <= 1}
                        aria-label="Previous sheet"
                        className="w-8 h-8 rounded-lg border border-outline-variant/40 bg-white text-deep-wood/75 hover:border-primary/50 hover:text-primary flex items-center justify-center transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <ChevronLeft size={15} />
                      </button>

                      {pageList.map((entry, idx) =>
                        entry === "..." ? (
                          <span
                            key={`ellipsis-${idx}`}
                            className="px-1.5 text-xs text-deep-wood/50 select-none"
                          >
                            ...
                          </span>
                        ) : (
                          <button
                            key={entry}
                            type="button"
                            onClick={() => setCurrentPage(entry)}
                            aria-current={
                              currentPage === entry ? "page" : undefined
                            }
                            className={[
                              "min-w-[32px] h-8 px-2.5 rounded-lg border text-xs font-bold transition-all cursor-pointer tabular-nums",
                              currentPage === entry
                                ? "bg-primary text-white border-primary shadow-xs"
                                : "bg-white text-deep-wood/75 border-outline-variant/40 hover:border-primary/50 hover:text-primary",
                            ].join(" ")}
                          >
                            {entry}
                          </button>
                        ),
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          setCurrentPage((p) => Math.min(totalPages, p + 1))
                        }
                        disabled={currentPage >= totalPages}
                        aria-label="Next sheet"
                        className="w-8 h-8 rounded-lg border border-outline-variant/40 bg-white text-deep-wood/75 hover:border-primary/50 hover:text-primary flex items-center justify-center transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <ChevronRight size={15} />
                      </button>
                    </div>
                  </div>
                );
              })()}
            </>
          )}

          {/* ── TAB 2: VILLA INVENTORY MATRIX ── */}
          {activeTab === "villas" && <AdminVillasTab />}

          {activeTab === "inventory" && <AdminInventoryTab />}

          {activeTab === "dining" && <AdminDiningTab settlementOperations={settlementOperations} />}

          {/* ── TAB 3: CONCIERGE & SPECIAL REQUESTS ── */}
          {/* The concierge desk. Was a hard-coded panel of sample guest
              requests; now it reads dbo.ContactInquiries, which is where the
              contact form writes before anything else happens. */}
          {activeTab === "concierge" && <AdminConciergeTab />}
        </div>
      </div>

      {/* ── Full Voucher Details Modal ── */}
      <AnimatePresence>
        {selectedVoucher && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-deep-wood/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-white rounded-2xl max-w-lg min-w-0 w-full p-4 sm:p-6 [overflow-wrap:anywhere] shadow-2xl border border-outline-variant/40 relative max-h-[90vh] overflow-y-auto"
            >
              <button
                onClick={() => setSelectedVoucher(null)}
                className="absolute top-4 right-4 p-1.5 rounded-full text-deep-wood/50 hover:text-deep-wood hover:bg-surface-container-high"
              >
                <X size={18} />
              </button>

              <div className="text-center pb-4 border-b border-outline-variant/20 mb-4">
                <span className="text-[10px] font-mono uppercase tracking-widest text-primary font-bold">
                  Official Guest Reservation Voucher
                </span>
                <h3
                  className="text-xl font-bold text-deep-wood mt-1"
                  style={{
                    fontFamily: "var(--font-heading)",
                    fontStyle: "italic",
                  }}
                >
                  {selectedVoucher.referenceId}
                </h3>
              </div>

              <div className="space-y-3.5 text-xs text-deep-wood">
                <div className="flex justify-between py-1.5 border-b border-outline-variant/10">
                  <span className="font-semibold text-deep-wood/60">
                    Primary Guest:
                  </span>
                  <span className="font-bold">
                    {selectedVoucher.guestInfo?.firstName}{" "}
                    {selectedVoucher.guestInfo?.lastName}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-outline-variant/10">
                  <span className="font-semibold text-deep-wood/60">
                    Contact:
                  </span>
                  <span>
                    {selectedVoucher.guestInfo?.email} •{" "}
                    {selectedVoucher.guestInfo?.phone}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-outline-variant/10">
                  <span className="font-semibold text-deep-wood/60">
                    Reserved Villa:
                  </span>
                  <span className="font-bold">{selectedVoucher.villaName}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-outline-variant/10">
                  <span className="font-semibold text-deep-wood/60">
                    Stay Dates:
                  </span>
                  <span>
                    {selectedVoucher.checkIn} to {selectedVoucher.checkOut} (
                    {selectedVoucher.nights} Nights)
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-outline-variant/10">
                  <span className="font-semibold text-deep-wood/60">
                    Occupancy:
                  </span>
                  <span>
                    {selectedVoucher.adults} Adults,{" "}
                    {selectedVoucher.children || 0} Children
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-outline-variant/10">
                  <span className="font-semibold text-deep-wood/60">
                    Total Valuation:
                  </span>
                  <span className="font-bold text-primary text-sm font-heading">
                    Rs.{(selectedVoucher.finalTotal || 0).toLocaleString()} LKR
                  </span>
                </div>
                {detailsFailed && <p role="alert">Guest notes are unavailable. Please reopen this voucher.</p>}
                {openStay?.guest?.specialRequests && (
                  <div className="p-3 rounded-xl bg-surface-container-high/70 border border-outline-variant/20 mt-2">
                    <span className="font-bold block mb-1">
                      Special Guest Notes:
                    </span>
                    <p className="text-deep-wood/80">
                      {openStay.guest.specialRequests}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedVoucher(null)}
                  className="px-5 py-2 rounded-xl bg-deep-wood text-white text-xs font-bold uppercase tracking-wider hover:bg-black transition-colors"
                >
                  Close Voucher
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Top-Right Animated Toast Notification with Reducing Progress Bar */}
      <ToastAlert toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
