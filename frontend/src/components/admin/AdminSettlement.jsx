// // // // // import { useMemo, useRef, useState, useEffect } from "react";
// // // // // import { createPortal } from "react-dom";
// // // // // import { Download, FileText, Mail } from "lucide-react";
// // // // // import {
// // // // //   useApplySettlementMutation,
// // // // //   useGetSettlementStatesQuery,
// // // // //   useSendSettlementInvoiceMutation,
// // // // //   useLazyGetSettlementInvoiceDocumentQuery,
// // // // // } from "../../features/rooms/roomsApi";

// // // // // const money = (amount, currency = "LKR") =>
// // // // //   `${currency === "LKR" ? "Rs." : currency} ${Number(amount).toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
// // // // // const button =
// // // // //   "rounded-lg border border-outline-variant/50 px-2.5 py-1.5 text-[10px] font-bold hover:bg-surface-container-high disabled:opacity-40 disabled:cursor-not-allowed transition-colors";
// // // // // const paid = (state) => ["Paid", "No charge"].includes(state?.paymentStatus);
// // // // // const closed = (kind, reservation) =>
// // // // //   kind === "stay"
// // // // //     ? reservation.status === "Checked-Out"
// // // // //     : reservation.status === "Completed";
// // // // // const collectable = (kind, reservation) =>
// // // // //   kind === "stay"
// // // // //     ? ["Confirmed", "Checked-In", "Checked-Out"].includes(reservation.status)
// // // // //     : ["Seated", "Completed"].includes(reservation.status);
// // // // // const methodName = (method) =>
// // // // //   ({
// // // // //     cash: "Cash at Resort",
// // // // //     card: "Card at Resort",
// // // // //     waived: "No charge",
// // // // //     recorded: "Recorded receipt",
// // // // //   })[method] || "Recorded receipt";
// // // // // const inputClass =
// // // // //   "min-w-0 w-full rounded-xl border border-outline-variant bg-white px-3 py-2.5 text-base sm:text-sm text-deep-wood focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary";
// // // // // const errorMessage = (error) =>
// // // // //   error?.data?.message ||
// // // // //   "The action could not be confirmed. Refresh the reservation before retrying.";
// // // // // const receiptValid = (receipt) =>
// // // // //   /^(?![0-9]{13,19}$)[A-Za-z0-9][A-Za-z0-9._/\-]{0,79}$/.test(receipt) &&
// // // // //   !(
// // // // //     /^[0-9._/\-]+$/.test(receipt) &&
// // // // //     /^\d{13,19}$/.test(receipt.replace(/[^0-9]/g, ""))
// // // // //   );

// // // // // export function settlementNotice(result) {
// // // // //   const messages = {
// // // // //     Sent: " PDF invoice accepted by the mail server.",
// // // // //     AlreadySent: " The invoice was sent earlier. No duplicate email was sent.",
// // // // //     Failed: " Invoice email failed; check delivery before retrying.",
// // // // //     Unavailable:
// // // // //       " No linked active account email; download the invoice instead.",
// // // // //     Sending: " Invoice send already in progress; check its status.",
// // // // //     Unknown:
// // // // //       " Invoice delivery is uncertain; check its status before retrying.",
// // // // //   };
// // // // //   return `${result?.message || "Saved."}${result?.invoiceError ? ` ${result.invoiceError}` : messages[result?.invoiceStatus] || ""}`;
// // // // // }

// // // // // export function useSettlementOperations(onNotice) {
// // // // //   const [apply] = useApplySettlementMutation();
// // // // //   const active = useRef(new Map());
// // // // //   const [pending, setPending] = useState([]);
// // // // //   const mounted = useRef(false);
// // // // //   const noticeRef = useRef(onNotice);
// // // // //   noticeRef.current = onNotice;
// // // // //   useEffect(() => {
// // // // //     mounted.current = true;
// // // // //     return () => {
// // // // //       mounted.current = false;
// // // // //     };
// // // // //   }, []);
// // // // //   const publish = () => {
// // // // //     if (mounted.current) setPending([...active.current.values()]);
// // // // //   };
// // // // //   const keyFor = (kind, referenceId) => `${kind}:${referenceId}`;
// // // // //   const isPending = (kind, referenceId) =>
// // // // //     active.current.has(keyFor(kind, referenceId));
// // // // //   const start = (payload, onResolved) => {
// // // // //     const key = keyFor(payload.kind, payload.referenceId);
// // // // //     if (active.current.has(key)) return false;
// // // // //     active.current.set(key, {
// // // // //       kind: payload.kind,
// // // // //       referenceId: payload.referenceId,
// // // // //       action: payload.action,
// // // // //     });
// // // // //     publish();
// // // // //     void (async () => {
// // // // //       let result,
// // // // //         failure,
// // // // //         failed = false;
// // // // //       try {
// // // // //         result = await apply(payload).unwrap();
// // // // //       } catch (err) {
// // // // //         failed = true;
// // // // //         failure = errorMessage(err);
// // // // //       } finally {
// // // // //         active.current.delete(key);
// // // // //         publish();
// // // // //       }
// // // // //       if (!mounted.current) return;
// // // // //       if (failed) {
// // // // //         noticeRef.current(`${payload.referenceId}: ${failure}`, true);
// // // // //       } else {
// // // // //         noticeRef.current(
// // // // //           `${payload.referenceId}: ${settlementNotice(result)}`,
// // // // //           ["Failed", "Unavailable", "Unknown", "Sending"].includes(
// // // // //             result?.invoiceStatus,
// // // // //           ),
// // // // //         );
// // // // //       }
// // // // //       onResolved?.(result, failed ? failure : null);
// // // // //     })();
// // // // //     return true;
// // // // //   };
// // // // //   return { pending, isPending, start };
// // // // // }

// // // // // export function SettlementProgress({ operations }) {
// // // // //   if (!operations.pending.length) return null;
// // // // //   return (
// // // // //     <div
// // // // //       role="status"
// // // // //       aria-live="polite"
// // // // //       className="mb-4 rounded-2xl border border-outline-variant/50 bg-white p-3 sm:p-4 shadow-sm"
// // // // //     >
// // // // //       <div className="flex items-start gap-3">
// // // // //         <span
// // // // //           aria-hidden="true"
// // // // //           className="mt-1 h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-primary/25 border-t-primary motion-reduce:animate-none"
// // // // //         />
// // // // //         <div className="min-w-0 flex-1">
// // // // //           <p className="text-sm font-semibold text-deep-wood">
// // // // //             {operations.pending.length === 1
// // // // //               ? "Reservation action in progress"
// // // // //               : `${operations.pending.length} reservation actions in progress`}
// // // // //           </p>
// // // // //           <p className="mt-1 text-xs text-deep-wood/70">
// // // // //             You can continue using the dashboard. Payment and completion status
// // // // //             will refresh from the server; invoice delivery may take longer. Keep
// // // // //             this page open.
// // // // //           </p>
// // // // //           <div className="mt-2 flex flex-wrap gap-1.5">
// // // // //             {operations.pending.map((item) => (
// // // // //               <span
// // // // //                 key={`${item.kind}:${item.referenceId}`}
// // // // //                 className="rounded-md bg-surface-container-high/60 px-2 py-1 text-xs font-medium text-deep-wood break-all"
// // // // //               >
// // // // //                 {item.referenceId} ·{" "}
// // // // //                 {item.action === "complete"
// // // // //                   ? item.kind === "stay"
// // // // //                     ? "Checkout"
// // // // //                     : "Dining completion"
// // // // //                   : item.action === "bill"
// // // // //                     ? "Final bill"
// // // // //                     : "Payment"}
// // // // //               </span>
// // // // //             ))}
// // // // //           </div>
// // // // //         </div>
// // // // //       </div>
// // // // //     </div>
// // // // //   );
// // // // // }

// // // // // export function useSettlementLookup(kind, reservations) {
// // // // //   const references = [
// // // // //     ...new Set(reservations.map((r) => r.referenceId).filter(Boolean)),
// // // // //   ].sort();
// // // // //   const { currentData, isError, isFetching, refetch } =
// // // // //     useGetSettlementStatesQuery(
// // // // //       { kind, references },
// // // // //       {
// // // // //         skip: references.length === 0,
// // // // //         pollingInterval: 5000,
// // // // //         refetchOnMountOrArgChange: true,
// // // // //       },
// // // // //     );
// // // // //   const byReference = useMemo(
// // // // //     () =>
// // // // //       Object.fromEntries(
// // // // //         (Array.isArray(currentData) ? currentData : []).map((r) => [
// // // // //           r.referenceId,
// // // // //           r,
// // // // //         ]),
// // // // //       ),
// // // // //     [currentData],
// // // // //   );
// // // // //   return { byReference, isError, isFetching, refetch };
// // // // // }

// // // // // export function SettlementPaymentCell({
// // // // //   kind,
// // // // //   reservation,
// // // // //   state,
// // // // //   unavailable,
// // // // //   disabled,
// // // // //   onOpen,
// // // // // }) {
// // // // //   if (!state || unavailable)
// // // // //     return (
// // // // //       <p className="text-[10px] text-amber-800 mt-1">
// // // // //         {unavailable ? "Payment data unavailable" : "Loading payment…"}
// // // // //       </p>
// // // // //     );
// // // // //   const isPaid = paid(state);
// // // // //   const canCollect =
// // // // //     collectable(kind, reservation) &&
// // // // //     !isPaid &&
// // // // //     state.paymentStatus !== "Reconcile";
// // // // //   return (
// // // // //     <div className="min-w-[120px] space-y-1.5 mt-1.5">
// // // // //       {kind === "dining" && (
// // // // //         <>
// // // // //           <p className="font-sans tabular-nums font-bold text-[13px] text-deep-wood whitespace-nowrap">
// // // // //             {state.amount == null
// // // // //               ? "Not billed"
// // // // //               : money(state.amount, state.currency)}
// // // // //           </p>
// // // // //           <p className="text-[11px] font-medium text-deep-wood/60">
// // // // //             Pay On Resort
// // // // //           </p>
// // // // //         </>
// // // // //       )}
// // // // //       <div className="flex flex-wrap items-center gap-1.5">
// // // // //         <span
// // // // //           className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border whitespace-nowrap ${
// // // // //             isPaid
// // // // //               ? "bg-emerald-50 text-emerald-700 border-emerald-200"
// // // // //               : "bg-amber-50 text-amber-800 border-amber-200"
// // // // //           }`}
// // // // //         >
// // // // //           <span
// // // // //             className={`w-1.5 h-1.5 rounded-full shrink-0 ${
// // // // //               isPaid ? "bg-emerald-500" : "bg-amber-500"
// // // // //             }`}
// // // // //           />
// // // // //           {state.paymentStatus}
// // // // //         </span>
// // // // //         {isPaid && (
// // // // //           <span className="text-[11px] font-medium text-deep-wood/75 whitespace-nowrap">
// // // // //             {state.amount === 0
// // // // //               ? "No charge"
// // // // //               : methodName(state.collectionMethod)}
// // // // //           </span>
// // // // //         )}
// // // // //       </div>
// // // // //       {isPaid && state.receiptReference && (
// // // // //         <p className="text-[10px] font-mono text-deep-wood/55 break-all">
// // // // //           Ref: {state.receiptReference}
// // // // //         </p>
// // // // //       )}
// // // // //       {state.paymentStatus === "Reconcile" && (
// // // // //         <p className="text-[10px] text-amber-800 font-medium">
// // // // //           Staff reconciliation required.
// // // // //         </p>
// // // // //       )}
// // // // //       {canCollect && (
// // // // //         <div className="flex flex-wrap gap-1.5 pt-0.5">
// // // // //           {kind === "dining" &&
// // // // //             reservation.status === "Seated" &&
// // // // //             state.amount == null && (
// // // // //               <button
// // // // //                 type="button"
// // // // //                 disabled={disabled}
// // // // //                 className={button}
// // // // //                 onClick={() => onOpen(reservation, "bill")}
// // // // //               >
// // // // //                 Set Bill
// // // // //               </button>
// // // // //             )}
// // // // //           <button
// // // // //             type="button"
// // // // //             disabled={disabled}
// // // // //             className={`${button} bg-primary/10 text-primary whitespace-nowrap`}
// // // // //             onClick={() => onOpen(reservation, "pay")}
// // // // //           >
// // // // //             Pay On Resort
// // // // //           </button>
// // // // //         </div>
// // // // //       )}
// // // // //     </div>
// // // // //   );
// // // // // }

// // // // // // The API returns a base64 PDF for both reservation types. Reject a stale HTML response.
// // // // // function invoicePdf(result, referenceId) {
// // // // //   const encoded = result?.pdfBase64;
// // // // //   if (typeof encoded !== "string" || !encoded.startsWith("JVBERi0") || encoded.length > 6666668)
// // // // //     throw new Error("Invalid PDF");
// // // // //   const bytes = Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0));
// // // // //   if (bytes.length < 100 || bytes.length > 5000000) throw new Error("Invalid PDF size");
// // // // //   return {
// // // // //     blob: new Blob([bytes], { type: "application/pdf" }),
// // // // //     filename: `Aviora-Invoice-${referenceId}.pdf`,
// // // // //   };
// // // // // }

// // // // // function saveInvoicePdf(pdf) {
// // // // //   const url = URL.createObjectURL(pdf.blob);
// // // // //   const link = document.createElement("a");
// // // // //   try {
// // // // //     link.href = url;
// // // // //     link.download = pdf.filename;
// // // // //     document.body.appendChild(link);
// // // // //     link.click();
// // // // //   } finally {
// // // // //     link.remove();
// // // // //     window.setTimeout(() => URL.revokeObjectURL(url), 30000);
// // // // //   }
// // // // // }

// // // // // // Opening the PDF does not mark it sent or run settlement again.
// // // // // function DiningPdfPreview({ pdf, onClose }) {
// // // // //   const dialog = useRef(null);
// // // // //   const frame = useRef(null);
// // // // //   useEffect(() => {
// // // // //     const element = dialog.current;
// // // // //     const viewer = frame.current;
// // // // //     const url = URL.createObjectURL(pdf.blob);
// // // // //     viewer.src = url;
// // // // //     element.showModal();
// // // // //     return () => {
// // // // //       element.close();
// // // // //       viewer.removeAttribute("src");
// // // // //       URL.revokeObjectURL(url);
// // // // //     };
// // // // //   }, [pdf]);
// // // // //   return createPortal(
// // // // //     <dialog
// // // // //       ref={dialog}
// // // // //       aria-label="Table Voucher PDF"
// // // // //       onCancel={(event) => {
// // // // //         event.preventDefault();
// // // // //         onClose();
// // // // //       }}
// // // // //       className="m-auto w-[94vw] max-w-4xl max-h-[95vh] overflow-y-auto rounded-xl border border-outline-variant bg-white p-0 shadow-xl backdrop:bg-black/50"
// // // // //     >
// // // // //       <div className="flex flex-wrap items-center gap-2 p-3">
// // // // //         <strong className="break-all mr-auto text-sm text-deep-wood">{pdf.filename}</strong>
// // // // //         <button type="button" className={button}
// // // // //           onClick={() => {
// // // // //             try { frame.current.contentWindow.focus(); frame.current.contentWindow.print(); }
// // // // //             catch { saveInvoicePdf(pdf); }
// // // // //           }}>
// // // // //           Print
// // // // //         </button>
// // // // //         <button type="button" className={button} onClick={() => saveInvoicePdf(pdf)}>
// // // // //           Download PDF
// // // // //         </button>
// // // // //         <button type="button" className={button} onClick={onClose}>Close</button>
// // // // //       </div>
// // // // //       <iframe ref={frame} title="Dining invoice PDF" className="block h-[72vh] sm:h-[78vh] w-full border-0" />
// // // // //     </dialog>,
// // // // //     document.body,
// // // // //   );
// // // // // }

// // // // // export function SettlementInvoiceActions({
// // // // //   kind,
// // // // //   reservation,
// // // // //   state,
// // // // //   onNotice,
// // // // //   settlementPending = false,
// // // // //   unpaidVoucher = null,
// // // // // }) {
// // // // //   const [sendInvoice, { isLoading: sending }] =
// // // // //     useSendSettlementInvoiceMutation();
// // // // //   const [getDocument, { isFetching: downloading }] =
// // // // //     useLazyGetSettlementInvoiceDocumentQuery();
// // // // //   const isDining = kind === "dining";
// // // // //   const referenceId = reservation.referenceId;
// // // // //   const sendingRef = useRef(false);
// // // // //   const [preview, setPreview] = useState(null);
// // // // //   if (!paid(state)) {
// // // // //     if (!isDining || settlementPending || (!state && collectable(kind, reservation))) return null;
// // // // //     return unpaidVoucher;
// // // // //   }
// // // // //   if (isDining ? !collectable(kind, reservation) : !closed(kind, reservation)) return null;
// // // // //   const status = state.invoiceStatus;
// // // // //   const send = async () => {
// // // // //     if (settlementPending || sending || sendingRef.current || !state.canEmail || status === "Sending") return;
// // // // //     if (
// // // // //       status === "Sent" &&
// // // // //       !window.confirm(
// // // // //         "Resend the invoice PDF to the linked account email? This sends one additional email and leaves the payment and reservation unchanged.",
// // // // //       )
// // // // //     )
// // // // //       return;
// // // // //     if (
// // // // //       status === "Failed" &&
// // // // //       !window.confirm(
// // // // //         "Check whether the previous invoice reached the guest before retrying. SMTP failures can have uncertain delivery. Send again?",
// // // // //       )
// // // // //     )
// // // // //       return;
// // // // //     sendingRef.current = true;
// // // // //     try {
// // // // //       const result = await sendInvoice({
// // // // //         kind,
// // // // //         referenceId: reservation.referenceId,
// // // // //         resend: status === "Sent",
// // // // //       }).unwrap();
// // // // //       onNotice(settlementNotice(result), Boolean(result.invoiceError) || result.invoiceStatus !== "Sent");
// // // // //     } catch (error) {
// // // // //       onNotice(errorMessage(error), true);
// // // // //     } finally {
// // // // //       sendingRef.current = false;
// // // // //     }
// // // // //   };

// // // // //   const openVoucher = async (showPreview) => {
// // // // //     if (downloading) return;
// // // // //     const query = getDocument({ kind, referenceId }, false);
// // // // //     try {
// // // // //       const result = await query.unwrap();
// // // // //       const pdf = invoicePdf(result, referenceId);
// // // // //       if (showPreview) setPreview({ ...pdf, referenceId });
// // // // //       else saveInvoicePdf(pdf);
// // // // //     } catch (error) {
// // // // //       onNotice(error?.data?.message || "Could not load the Table Voucher PDF. Check the frontend connection and try again.", true);
// // // // //     } finally {
// // // // //       // The query uses keepUnusedDataFor: 0. Release the customer's PDF after saving.
// // // // //       query.unsubscribe?.();
// // // // //     }
// // // // //   };
// // // // //   return (
// // // // //     <div className={isDining ? "dining-invoice-actions" : "flex flex-wrap items-center justify-end gap-1.5"}>
// // // // //       {isDining && (
// // // // //         <>
// // // // //           <button
// // // // //             type="button"
// // // // //             disabled={downloading}
// // // // //             className={`${button} bg-white text-deep-wood uppercase tracking-wider`}
// // // // //             onClick={() => openVoucher(true)}
// // // // //             aria-label={`View Table Voucher for ${referenceId}`}
// // // // //           >
// // // // //             <FileText size={13} aria-hidden="true" />
// // // // //             Table Voucher
// // // // //           </button>
// // // // //           <button
// // // // //             type="button"
// // // // //             disabled={downloading}
// // // // //             className={`${button} inline-flex items-center justify-center gap-1.5`}
// // // // //             onClick={() => openVoucher(false)}
// // // // //             title="Download the original Table Voucher invoice as a PDF"
// // // // //             aria-label={`Download invoice PDF for ${referenceId}`}
// // // // //           >
// // // // //             <Download size={13} aria-hidden="true" />
// // // // //             {downloading ? "Preparing…" : "Download Invoice"}
// // // // //           </button>
// // // // //           {preview?.referenceId === referenceId && (
// // // // //             <DiningPdfPreview pdf={preview} onClose={() => setPreview(null)} />
// // // // //           )}
// // // // //         </>
// // // // //       )}
// // // // //       {settlementPending ? (
// // // // //         <span className="text-[10px] font-semibold text-amber-800">
// // // // //           Action in progress
// // // // //         </span>
// // // // //       ) : status === "Sent" ? (
// // // // //         <span className="text-[10px] font-semibold text-emerald-700">
// // // // //           Invoice sent
// // // // //         </span>
// // // // //       ) : status === "Sending" ? (
// // // // //         <span className="text-[10px] text-amber-800">
// // // // //           Delivery in progress / verify
// // // // //         </span>
// // // // //       ) : !state.canEmail ? (
// // // // //         <span className="text-[10px] text-amber-800">No account email</span>
// // // // //       ) : (
// // // // //         <button
// // // // //           type="button"
// // // // //           disabled={sending}
// // // // //           className={button}
// // // // //           onClick={send}
// // // // //         >
// // // // //           {sending
// // // // //             ? "Sending…"
// // // // //             : status === "Failed"
// // // // //               ? "Retry Invoice Email"
// // // // //               : "Send Invoice Email"}
// // // // //         </button>
// // // // //       )}
// // // // //       {!settlementPending &&
// // // // //         status === "Sent" &&
// // // // //         state.canEmail && (
// // // // //           <button
// // // // //             type="button"
// // // // //             disabled={sending}
// // // // //             className={button}
// // // // //             onClick={send}
// // // // //           >
// // // // //             {isDining && <Mail size={13} aria-hidden="true" />}
// // // // //             {sending ? "Sending…" : "Resend Invoice PDF"}
// // // // //           </button>
// // // // //         )}
// // // // //       {!settlementPending && status === "Failed" && (
// // // // //         <span className="text-[10px] text-amber-800">Email failed</span>
// // // // //       )}
// // // // //     </div>
// // // // //   );
// // // // // }

// // // // // export function SettlementDialog({ kind, target, onClose, operations }) {
// // // // //   const { reservation, state, action } = target;
// // // // //   const [amountText, setAmountText] = useState(
// // // // //     state.amount == null ? "" : String(state.amount),
// // // // //   );
// // // // //   const [method, setMethod] = useState("cash");
// // // // //   const [receipt, setReceipt] = useState("");
// // // // //   const [confirmed, setConfirmed] = useState(false);
// // // // //   const [error, setError] = useState("");
// // // // //   const isLoading = operations.isPending(kind, reservation.referenceId);
// // // // //   const busy = useRef(false);
// // // // //   const mounted = useRef(false);
// // // // //   const dialog = useRef(null);
// // // // //   const currency = state.currency || "LKR";
// // // // //   const isPaid = paid(state);
// // // // //   const billOnly = action === "bill";
// // // // //   const requiresReceipt = !billOnly && !isPaid;
// // // // //   const editable = kind === "dining" && state.amount == null;
// // // // //   const amount = Number(amountText);
// // // // //   const validAmount =
// // // // //     amountText.trim() !== "" &&
// // // // //     /^\d+(\.\d{1,2})?$/.test(amountText) &&
// // // // //     Number.isFinite(amount) &&
// // // // //     amount >= 0 &&
// // // // //     (kind !== "dining" || amount <= 10000000);
// // // // //   const methodToSend = amount === 0 ? "waived" : method;
// // // // //   const title = billOnly
// // // // //     ? "Set Final Dining Bill"
// // // // //     : action === "complete"
// // // // //       ? kind === "stay"
// // // // //         ? "Checkout & Payment"
// // // // //         : "Complete Dining & Payment"
// // // // //       : "Pay On Resort";
// // // // //   const valid =
// // // // //     validAmount &&
// // // // //     state.paymentStatus !== "Reconcile" &&
// // // // //     (!requiresReceipt || (confirmed && receiptValid(receipt.trim())));
// // // // //   useEffect(() => {
// // // // //     mounted.current = true;
// // // // //     const previous = document.activeElement;
// // // // //     dialog.current?.focus();
// // // // //     return () => {
// // // // //       mounted.current = false;
// // // // //       if (previous instanceof HTMLElement && document.contains(previous))
// // // // //         previous.focus();
// // // // //     };
// // // // //   }, []);
// // // // //   const handleKey = (event) => {
// // // // //     if (event.key === "Escape") {
// // // // //       event.preventDefault();
// // // // //       onClose();
// // // // //     }
// // // // //     if (event.key === "Tab") {
// // // // //       const items = [
// // // // //         ...(dialog.current?.querySelectorAll(
// // // // //           'button:not(:disabled), input:not(:disabled), select:not(:disabled), [tabindex="0"]',
// // // // //         ) || []),
// // // // //       ];
// // // // //       if (!items.length) return;
// // // // //       if (
// // // // //         event.shiftKey &&
// // // // //         (document.activeElement === items[0] ||
// // // // //           document.activeElement === dialog.current)
// // // // //       ) {
// // // // //         event.preventDefault();
// // // // //         items.at(-1).focus();
// // // // //       } else if (!event.shiftKey && document.activeElement === items.at(-1)) {
// // // // //         event.preventDefault();
// // // // //         items[0].focus();
// // // // //       }
// // // // //     }
// // // // //   };
// // // // //   const submit = (event) => {
// // // // //     event.preventDefault();
// // // // //     if (!valid || busy.current || isLoading) return;
// // // // //     busy.current = true;
// // // // //     setError("");
// // // // //     const started = operations.start(
// // // // //       {
// // // // //         kind,
// // // // //         referenceId: reservation.referenceId,
// // // // //         action,
// // // // //         amount,
// // // // //         currency,
// // // // //         confirmed: requiresReceipt && confirmed,
// // // // //         receiptReference: requiresReceipt ? receipt.trim() : null,
// // // // //         collectionMethod: requiresReceipt ? methodToSend : null,
// // // // //       },
// // // // //       (_result, failure) => {
// // // // //         if (!mounted.current) return;
// // // // //         busy.current = false;
// // // // //         if (failure) setError(failure);
// // // // //         else onClose();
// // // // //       },
// // // // //     );
// // // // //     if (!started) {
// // // // //       busy.current = false;
// // // // //       setError("This reservation already has an action in progress.");
// // // // //     }
// // // // //   };
// // // // //   return createPortal(
// // // // //     <div
// // // // //       className="fixed inset-0 z-[150] bg-black/55 flex items-center justify-center p-3 sm:p-5"
// // // // //       onKeyDown={handleKey}
// // // // //     >
// // // // //       <form
// // // // //         ref={dialog}
// // // // //         tabIndex={-1}
// // // // //         role="dialog"
// // // // //         aria-modal="true"
// // // // //         aria-labelledby="settlement-title"
// // // // //         onSubmit={submit}
// // // // //         className="w-full min-w-0 max-w-lg max-h-[90vh] supports-[height:100dvh]:max-h-[90dvh] overflow-y-auto overscroll-contain rounded-2xl bg-white p-4 sm:p-6 shadow-2xl space-y-4 focus:outline-none"
// // // // //       >
// // // // //         <div>
// // // // //           <h2
// // // // //             id="settlement-title"
// // // // //             className="font-heading text-xl sm:text-2xl font-bold text-deep-wood"
// // // // //           >
// // // // //             {title}
// // // // //           </h2>
// // // // //           <p className="text-xs text-deep-wood/60 mt-1">
// // // // //             {reservation.referenceId} ·{" "}
// // // // //             {kind === "stay" ? "Accommodation" : "Dining"}
// // // // //           </p>
// // // // //         </div>
// // // // //         <div className="bg-surface-container-high/50 rounded-xl p-4">
// // // // //           <label
// // // // //             htmlFor="settlement-amount"
// // // // //             className="block text-xs text-deep-wood/70 mb-2"
// // // // //           >
// // // // //             {kind === "dining"
// // // // //               ? "Final POS bill total (including taxes)"
// // // // //               : "Reservation total"}
// // // // //           </label>
// // // // //           {editable ? (
// // // // //             <input
// // // // //               id="settlement-amount"
// // // // //               type="text"
// // // // //               inputMode="decimal"
// // // // //               required
// // // // //               maxLength={12}
// // // // //               value={amountText}
// // // // //               onChange={(e) => setAmountText(e.target.value)}
// // // // //               disabled={isLoading}
// // // // //               className={inputClass}
// // // // //               placeholder="0.00"
// // // // //             />
// // // // //           ) : (
// // // // //             <p
// // // // //               id="settlement-amount"
// // // // //               className="font-heading text-2xl font-bold text-deep-wood break-words"
// // // // //             >
// // // // //               {money(amount, currency)}
// // // // //             </p>
// // // // //           )}
// // // // //           <p className="mt-1 text-xs text-deep-wood/60">
// // // // //             {currency} ·{" "}
// // // // //             {isPaid
// // // // //               ? "Already settled; no additional payment will be recorded."
// // // // //               : kind === "dining"
// // // // //                 ? "Use the actual bill from the restaurant, not an estimated menu price."
// // // // //                 : "Confirm receipt of the full outstanding amount."}
// // // // //           </p>
// // // // //         </div>
// // // // //         {state.paymentStatus === "Reconcile" && (
// // // // //           <p role="alert" className="text-sm text-red-800">
// // // // //             Payment records require manual reconciliation before completing this
// // // // //             reservation.
// // // // //           </p>
// // // // //         )}
// // // // //         {requiresReceipt && (
// // // // //           <>
// // // // //             {amount > 0 && (
// // // // //               <label className="block text-sm font-semibold text-deep-wood">
// // // // //                 Payment received via
// // // // //                 <select
// // // // //                   className={`${inputClass} mt-1`}
// // // // //                   value={method}
// // // // //                   onChange={(e) => setMethod(e.target.value)}
// // // // //                   disabled={isLoading}
// // // // //                 >
// // // // //                   <option value="cash">Cash at Resort</option>
// // // // //                   <option value="card">Card at Resort</option>
// // // // //                 </select>
// // // // //               </label>
// // // // //             )}
// // // // //             <label className="block text-sm font-semibold text-deep-wood">
// // // // //               {amount === 0
// // // // //                 ? "No-charge approval reference"
// // // // //                 : "Receipt / terminal transaction reference"}
// // // // //               <input
// // // // //                 required
// // // // //                 maxLength={80}
// // // // //                 className={`${inputClass} mt-1`}
// // // // //                 value={receipt}
// // // // //                 onChange={(e) => setReceipt(e.target.value)}
// // // // //                 placeholder="e.g. REC-2026-0021"
// // // // //                 disabled={isLoading}
// // // // //               />
// // // // //             </label>
// // // // //             <p className="text-xs text-deep-wood/60">
// // // // //               Never enter card numbers, expiry dates or CVC. This action records
// // // // //               a receipt; it does not charge a card.
// // // // //             </p>
// // // // //             <label className="flex items-start gap-3 p-3 rounded-xl border border-outline-variant/50 bg-surface-container-high/40 text-sm text-deep-wood">
// // // // //               <input
// // // // //                 type="checkbox"
// // // // //                 required
// // // // //                 checked={confirmed}
// // // // //                 onChange={(e) => setConfirmed(e.target.checked)}
// // // // //                 disabled={isLoading}
// // // // //                 className="mt-0.5 h-4 w-4 accent-primary shrink-0"
// // // // //               />
// // // // //               {amount === 0
// // // // //                 ? "I confirm that the no-charge bill has been approved."
// // // // //                 : "I confirm that the full payment has been received and verified."}
// // // // //             </label>
// // // // //           </>
// // // // //         )}
// // // // //         {billOnly ? (
// // // // //           <p className="text-xs text-deep-wood/70">
// // // // //             The bill becomes outstanding until payment is recorded. A finalized
// // // // //             bill cannot be edited here; verify the amount before saving.
// // // // //           </p>
// // // // //         ) : (
// // // // //           (kind === "dining" || action === "complete" || closed(kind, reservation)) && (
// // // // //             <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
// // // // //               {!state.canEmail
// // // // //                 ? "No linked active account email. Download the invoice PDF from the dashboard after settlement."
// // // // //                 : kind !== "dining"
// // // // //                   ? "The invoice PDF will be emailed after checkout. Email failure will not reverse settlement."
// // // // //                   : state.invoiceStatus === "Sent"
// // // // //                     ? "The invoice was sent earlier. Completing dining will not email it again."
// // // // //                     : ["Failed", "Unavailable", "Sending"].includes(state.invoiceStatus)
// // // // //                       ? "Verify the earlier email attempt before retrying it from the dashboard."
// // // // //                       : "Confirming payment emails the Table Voucher PDF to the linked account. If the email fails, the payment stays recorded."}
// // // // //             </p>
// // // // //           )
// // // // //         )}
// // // // //         {error && (
// // // // //           <p
// // // // //             role="alert"
// // // // //             className="rounded-xl bg-red-50 p-3 text-sm text-red-800"
// // // // //           >
// // // // //             {error}
// // // // //           </p>
// // // // //         )}
// // // // //         {isLoading && (
// // // // //           <div
// // // // //             role="status"
// // // // //             className="rounded-xl border border-outline-variant/50 bg-surface-container-high/40 p-3 text-xs text-deep-wood"
// // // // //           >
// // // // //             <p className="font-semibold">Processing your request…</p>
// // // // //             <p className="mt-1">
// // // // //               You can close this dialog and continue working. Closing it does
// // // // //               not cancel the request. The dashboard will notify you when the
// // // // //               server reports the result.
// // // // //             </p>
// // // // //           </div>
// // // // //         )}
// // // // //         <div className="flex flex-col-reverse sm:flex-row sm:flex-wrap gap-2 justify-end">
// // // // //           <button
// // // // //             type="button"
// // // // //             onClick={onClose}
// // // // //             className="rounded-xl border border-outline-variant px-4 py-2.5 text-sm font-semibold"
// // // // //           >
// // // // //             {isLoading ? "Continue in Dashboard" : "Cancel"}
// // // // //           </button>
// // // // //           <button
// // // // //             type="submit"
// // // // //             disabled={!valid || isLoading}
// // // // //             className="min-h-[44px] rounded-xl bg-primary text-white px-4 py-2.5 text-sm font-semibold disabled:opacity-40"
// // // // //           >
// // // // //             {isLoading
// // // // //               ? "Processing…"
// // // // //               : billOnly
// // // // //                 ? "Save Final Bill"
// // // // //                 : action === "complete"
// // // // //                   ? kind === "stay"
// // // // //                     ? "Confirm Checkout"
// // // // //                     : isPaid ? "Complete Dining" : "Confirm Payment & Complete"
// // // // //                   : "Confirm Payment"}
// // // // //           </button>
// // // // //         </div>
// // // // //       </form>
// // // // //     </div>,
// // // // //     document.body,
// // // // //   );
// // // // // }

// // // // import { useMemo, useRef, useState, useEffect } from "react";
// // // // import { createPortal } from "react-dom";
// // // // import { Download, FileText, Mail } from "lucide-react";
// // // // import {
// // // //   useApplySettlementMutation,
// // // //   useGetSettlementStatesQuery,
// // // //   useSendSettlementInvoiceMutation,
// // // //   useLazyGetSettlementInvoiceDocumentQuery,
// // // // } from "../../features/rooms/roomsApi";

// // // // const money = (amount, currency = "LKR") =>
// // // //   `${currency === "LKR" ? "Rs." : currency} ${Number(amount).toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
// // // // const button =
// // // //   "rounded-lg border border-outline-variant/50 px-2.5 py-1.5 text-[10px] font-bold hover:bg-surface-container-high disabled:opacity-40 disabled:cursor-not-allowed transition-colors";
// // // // const paid = (state) => ["Paid", "No charge"].includes(state?.paymentStatus);
// // // // const closed = (kind, reservation) =>
// // // //   kind === "stay"
// // // //     ? reservation.status === "Checked-Out"
// // // //     : reservation.status === "Completed";
// // // // const collectable = (kind, reservation) =>
// // // //   kind === "stay"
// // // //     ? ["Confirmed", "Checked-In", "Checked-Out"].includes(reservation.status)
// // // //     : ["Seated", "Completed"].includes(reservation.status);
// // // // const methodName = (method) =>
// // // //   ({
// // // //     cash: "Cash at Resort",
// // // //     card: "Card at Resort",
// // // //     waived: "No charge",
// // // //     recorded: "Recorded receipt",
// // // //   })[method] || "Recorded receipt";
// // // // const inputClass =
// // // //   "min-w-0 w-full rounded-xl border border-outline-variant bg-white px-3 py-2.5 text-base sm:text-sm text-deep-wood focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary";
// // // // const errorMessage = (error) =>
// // // //   error?.data?.message ||
// // // //   "The action could not be confirmed. Refresh the reservation before retrying.";
// // // // const receiptValid = (receipt) =>
// // // //   /^(?![0-9]{13,19}$)[A-Za-z0-9][A-Za-z0-9._/\-]{0,79}$/.test(receipt) &&
// // // //   !(
// // // //     /^[0-9._/\-]+$/.test(receipt) &&
// // // //     /^\d{13,19}$/.test(receipt.replace(/[^0-9]/g, ""))
// // // //   );

// // // // export function settlementNotice(result) {
// // // //   const messages = {
// // // //     Sent: " PDF invoice accepted by the mail server.",
// // // //     AlreadySent: " The invoice was sent earlier. No duplicate email was sent.",
// // // //     Failed: " Invoice email failed; check delivery before retrying.",
// // // //     Unavailable:
// // // //       " No linked active account email; download the invoice instead.",
// // // //     Sending: " Invoice send already in progress; check its status.",
// // // //     Unknown:
// // // //       " Invoice delivery is uncertain; check its status before retrying.",
// // // //   };
// // // //   return `${result?.message || "Saved."}${result?.invoiceError ? ` ${result.invoiceError}` : messages[result?.invoiceStatus] || ""}`;
// // // // }

// // // // export function useSettlementOperations(onNotice) {
// // // //   const [apply] = useApplySettlementMutation();
// // // //   const active = useRef(new Map());
// // // //   const [pending, setPending] = useState([]);
// // // //   const mounted = useRef(false);
// // // //   const noticeRef = useRef(onNotice);
// // // //   noticeRef.current = onNotice;
// // // //   useEffect(() => {
// // // //     mounted.current = true;
// // // //     return () => {
// // // //       mounted.current = false;
// // // //     };
// // // //   }, []);
// // // //   const publish = () => {
// // // //     if (mounted.current) setPending([...active.current.values()]);
// // // //   };
// // // //   const keyFor = (kind, referenceId) => `${kind}:${referenceId}`;
// // // //   const isPending = (kind, referenceId) =>
// // // //     active.current.has(keyFor(kind, referenceId));
// // // //   const start = (payload, onResolved) => {
// // // //     const key = keyFor(payload.kind, payload.referenceId);
// // // //     if (active.current.has(key)) return false;
// // // //     active.current.set(key, {
// // // //       kind: payload.kind,
// // // //       referenceId: payload.referenceId,
// // // //       action: payload.action,
// // // //     });
// // // //     publish();
// // // //     void (async () => {
// // // //       let result,
// // // //         failure,
// // // //         failed = false;
// // // //       try {
// // // //         result = await apply(payload).unwrap();
// // // //       } catch (err) {
// // // //         failed = true;
// // // //         failure = errorMessage(err);
// // // //       } finally {
// // // //         active.current.delete(key);
// // // //         publish();
// // // //       }
// // // //       if (!mounted.current) return;
// // // //       if (failed) {
// // // //         noticeRef.current(`${payload.referenceId}: ${failure}`, true);
// // // //       } else {
// // // //         noticeRef.current(
// // // //           `${payload.referenceId}: ${settlementNotice(result)}`,
// // // //           ["Failed", "Unavailable", "Unknown", "Sending"].includes(
// // // //             result?.invoiceStatus,
// // // //           ),
// // // //         );
// // // //       }
// // // //       onResolved?.(result, failed ? failure : null);
// // // //     })();
// // // //     return true;
// // // //   };
// // // //   return { pending, isPending, start };
// // // // }

// // // // export function SettlementProgress({ operations }) {
// // // //   if (!operations.pending.length) return null;
// // // //   return (
// // // //     <div
// // // //       role="status"
// // // //       aria-live="polite"
// // // //       className="mb-4 rounded-2xl border border-outline-variant/50 bg-white p-3 sm:p-4 shadow-sm"
// // // //     >
// // // //       <div className="flex items-start gap-3">
// // // //         <span
// // // //           aria-hidden="true"
// // // //           className="mt-1 h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-primary/25 border-t-primary motion-reduce:animate-none"
// // // //         />
// // // //         <div className="min-w-0 flex-1">
// // // //           <p className="text-sm font-semibold text-deep-wood">
// // // //             {operations.pending.length === 1
// // // //               ? "Reservation action in progress"
// // // //               : `${operations.pending.length} reservation actions in progress`}
// // // //           </p>
// // // //           <p className="mt-1 text-xs text-deep-wood/70">
// // // //             You can continue using the dashboard. Payment and completion status
// // // //             will refresh from the server; invoice delivery may take longer. Keep
// // // //             this page open.
// // // //           </p>
// // // //           <div className="mt-2 flex flex-wrap gap-1.5">
// // // //             {operations.pending.map((item) => (
// // // //               <span
// // // //                 key={`${item.kind}:${item.referenceId}`}
// // // //                 className="rounded-md bg-surface-container-high/60 px-2 py-1 text-xs font-medium text-deep-wood break-all"
// // // //               >
// // // //                 {item.referenceId} ·{" "}
// // // //                 {item.action === "complete"
// // // //                   ? item.kind === "stay"
// // // //                     ? "Checkout"
// // // //                     : "Dining completion"
// // // //                   : item.action === "bill"
// // // //                     ? "Final bill"
// // // //                     : "Payment"}
// // // //               </span>
// // // //             ))}
// // // //           </div>
// // // //         </div>
// // // //       </div>
// // // //     </div>
// // // //   );
// // // // }

// // // // export function useSettlementLookup(kind, reservations) {
// // // //   const references = [
// // // //     ...new Set(reservations.map((r) => r.referenceId).filter(Boolean)),
// // // //   ].sort();
// // // //   const { currentData, isError, isFetching, refetch } =
// // // //     useGetSettlementStatesQuery(
// // // //       { kind, references },
// // // //       {
// // // //         skip: references.length === 0,
// // // //         pollingInterval: 5000,
// // // //         refetchOnMountOrArgChange: true,
// // // //       },
// // // //     );
// // // //   const byReference = useMemo(
// // // //     () =>
// // // //       Object.fromEntries(
// // // //         (Array.isArray(currentData) ? currentData : []).map((r) => [
// // // //           r.referenceId,
// // // //           r,
// // // //         ]),
// // // //       ),
// // // //     [currentData],
// // // //   );
// // // //   return { byReference, isError, isFetching, refetch };
// // // // }

// // // // export function SettlementPaymentCell({
// // // //   kind,
// // // //   reservation,
// // // //   state,
// // // //   unavailable,
// // // //   disabled,
// // // //   onOpen,
// // // // }) {
// // // //   if (!state || unavailable)
// // // //     return (
// // // //       <p className="text-[10px] text-amber-800 mt-1">
// // // //         {unavailable ? "Payment data unavailable" : "Loading payment…"}
// // // //       </p>
// // // //     );
// // // //   const isPaid = paid(state);
// // // //   const canCollect =
// // // //     collectable(kind, reservation) &&
// // // //     !isPaid &&
// // // //     state.paymentStatus !== "Reconcile";
// // // //   return (
// // // //     <div className="min-w-[120px] space-y-1.5 mt-1.5">
// // // //       {kind === "dining" && (
// // // //         <>
// // // //           <p className="font-sans tabular-nums font-bold text-[13px] text-deep-wood whitespace-nowrap">
// // // //             {state.amount == null
// // // //               ? "Not billed"
// // // //               : money(state.amount, state.currency)}
// // // //           </p>
// // // //           <p className="text-[11px] font-medium text-deep-wood/60">
// // // //             Pay On Resort
// // // //           </p>
// // // //         </>
// // // //       )}
// // // //       <div className="flex flex-wrap items-center gap-1.5">
// // // //         <span
// // // //           className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border whitespace-nowrap ${
// // // //             isPaid
// // // //               ? "bg-emerald-50 text-emerald-700 border-emerald-200"
// // // //               : "bg-amber-50 text-amber-800 border-amber-200"
// // // //           }`}
// // // //         >
// // // //           <span
// // // //             className={`w-1.5 h-1.5 rounded-full shrink-0 ${
// // // //               isPaid ? "bg-emerald-500" : "bg-amber-500"
// // // //             }`}
// // // //           />
// // // //           {state.paymentStatus}
// // // //         </span>
// // // //         {isPaid && (
// // // //           <span className="text-[11px] font-medium text-deep-wood/75 whitespace-nowrap">
// // // //             {state.amount === 0
// // // //               ? "No charge"
// // // //               : methodName(state.collectionMethod)}
// // // //           </span>
// // // //         )}
// // // //       </div>
// // // //       {isPaid && state.receiptReference && (
// // // //         <p className="text-[10px] font-mono text-deep-wood/55 break-all">
// // // //           Ref: {state.receiptReference}
// // // //         </p>
// // // //       )}
// // // //       {state.paymentStatus === "Reconcile" && (
// // // //         <p className="text-[10px] text-amber-800 font-medium">
// // // //           Staff reconciliation required.
// // // //         </p>
// // // //       )}
// // // //       {canCollect && (
// // // //         <div className="flex flex-wrap gap-1.5 pt-0.5">
// // // //           {kind === "dining" &&
// // // //             reservation.status === "Seated" &&
// // // //             state.amount == null && (
// // // //               <button
// // // //                 type="button"
// // // //                 disabled={disabled}
// // // //                 className={button}
// // // //                 onClick={() => onOpen(reservation, "bill")}
// // // //               >
// // // //                 Set Bill
// // // //               </button>
// // // //             )}
// // // //           <button
// // // //             type="button"
// // // //             disabled={disabled}
// // // //             className={`${button} bg-primary/10 text-primary whitespace-nowrap`}
// // // //             onClick={() => onOpen(reservation, "pay")}
// // // //           >
// // // //             Pay On Resort
// // // //           </button>
// // // //         </div>
// // // //       )}
// // // //     </div>
// // // //   );
// // // // }

// // // // // The API returns a base64 PDF for both reservation types. Reject a stale HTML response.
// // // // function invoicePdf(result, referenceId) {
// // // //   const encoded = result?.pdfBase64;
// // // //   if (typeof encoded !== "string" || !encoded.startsWith("JVBERi0") || encoded.length > 6666668)
// // // //     throw new Error("Invalid PDF");
// // // //   const bytes = Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0));
// // // //   if (bytes.length < 100 || bytes.length > 5000000) throw new Error("Invalid PDF size");
// // // //   return {
// // // //     blob: new Blob([bytes], { type: "application/pdf" }),
// // // //     filename: `Aviora-Invoice-${referenceId}.pdf`,
// // // //   };
// // // // }

// // // // function saveInvoicePdf(pdf) {
// // // //   const url = URL.createObjectURL(pdf.blob);
// // // //   const link = document.createElement("a");
// // // //   try {
// // // //     link.href = url;
// // // //     link.download = pdf.filename;
// // // //     document.body.appendChild(link);
// // // //     link.click();
// // // //   } finally {
// // // //     link.remove();
// // // //     window.setTimeout(() => URL.revokeObjectURL(url), 30000);
// // // //   }
// // // // }

// // // // // Opening the PDF does not mark it sent or run settlement again.
// // // // function DiningPdfPreview({ pdf, onClose }) {
// // // //   const dialog = useRef(null);
// // // //   const frame = useRef(null);
// // // //   useEffect(() => {
// // // //     const element = dialog.current;
// // // //     const viewer = frame.current;
// // // //     const url = URL.createObjectURL(pdf.blob);
// // // //     viewer.src = url;
// // // //     element.showModal();
// // // //     return () => {
// // // //       element.close();
// // // //       viewer.removeAttribute("src");
// // // //       URL.revokeObjectURL(url);
// // // //     };
// // // //   }, [pdf]);
// // // //   return createPortal(
// // // //     <dialog
// // // //       ref={dialog}
// // // //       aria-label="Table Voucher PDF"
// // // //       onCancel={(event) => {
// // // //         event.preventDefault();
// // // //         onClose();
// // // //       }}
// // // //       className="m-auto w-[94vw] max-w-4xl max-h-[95vh] overflow-y-auto rounded-xl border border-outline-variant bg-white p-0 shadow-xl backdrop:bg-black/50"
// // // //     >
// // // //       <div className="flex flex-wrap items-center gap-2 p-3">
// // // //         <strong className="break-all mr-auto text-sm text-deep-wood">{pdf.filename}</strong>
// // // //         <button type="button" className={button}
// // // //           onClick={() => {
// // // //             try { frame.current.contentWindow.focus(); frame.current.contentWindow.print(); }
// // // //             catch { saveInvoicePdf(pdf); }
// // // //           }}>
// // // //           Print
// // // //         </button>
// // // //         <button type="button" className={button} onClick={() => saveInvoicePdf(pdf)}>
// // // //           Download PDF
// // // //         </button>
// // // //         <button type="button" className={button} onClick={onClose}>Close</button>
// // // //       </div>
// // // //       <iframe ref={frame} title="Dining invoice PDF" className="block h-[72vh] sm:h-[78vh] w-full border-0" />
// // // //     </dialog>,
// // // //     document.body,
// // // //   );
// // // // }

// // // // export function SettlementInvoiceActions({
// // // //   kind,
// // // //   reservation,
// // // //   state,
// // // //   onNotice,
// // // //   settlementPending = false,
// // // //   unpaidVoucher = null,
// // // // }) {
// // // //   const [sendInvoice, { isLoading: sending }] =
// // // //     useSendSettlementInvoiceMutation();
// // // //   const [getDocument, { isFetching: downloading }] =
// // // //     useLazyGetSettlementInvoiceDocumentQuery();
// // // //   const isDining = kind === "dining";
// // // //   const referenceId = reservation.referenceId;
// // // //   const sendingRef = useRef(false);
// // // //   const [preview, setPreview] = useState(null);
// // // //   if (!paid(state)) {
// // // //     if (!isDining || settlementPending || (!state && collectable(kind, reservation))) return null;
// // // //     return unpaidVoucher;
// // // //   }
// // // //   if (isDining ? !collectable(kind, reservation) : !closed(kind, reservation)) return null;
// // // //   const status = state.invoiceStatus;
// // // //   const send = async () => {
// // // //     if (settlementPending || sending || sendingRef.current || !state.canEmail || status === "Sending") return;
// // // //     if (
// // // //       status === "Sent" &&
// // // //       !window.confirm(
// // // //         "Resend the invoice PDF to the linked account email? This sends one additional email and leaves the payment and reservation unchanged.",
// // // //       )
// // // //     )
// // // //       return;
// // // //     if (
// // // //       status === "Failed" &&
// // // //       !window.confirm(
// // // //         "Check whether the previous invoice reached the guest before retrying. SMTP failures can have uncertain delivery. Send again?",
// // // //       )
// // // //     )
// // // //       return;
// // // //     sendingRef.current = true;
// // // //     try {
// // // //       const result = await sendInvoice({
// // // //         kind,
// // // //         referenceId: reservation.referenceId,
// // // //         resend: status === "Sent",
// // // //       }).unwrap();
// // // //       onNotice(settlementNotice(result), Boolean(result.invoiceError) || result.invoiceStatus !== "Sent");
// // // //     } catch (error) {
// // // //       onNotice(errorMessage(error), true);
// // // //     } finally {
// // // //       sendingRef.current = false;
// // // //     }
// // // //   };

// // // //   const openVoucher = async (showPreview) => {
// // // //     if (downloading) return;
// // // //     const query = getDocument({ kind, referenceId }, false);
// // // //     try {
// // // //       const result = await query.unwrap();
// // // //       const pdf = invoicePdf(result, referenceId);
// // // //       if (showPreview) setPreview({ ...pdf, referenceId });
// // // //       else saveInvoicePdf(pdf);
// // // //     } catch (error) {
// // // //       onNotice(error?.data?.message || "Could not load the Table Voucher PDF. Check the frontend connection and try again.", true);
// // // //     } finally {
// // // //       // The query uses keepUnusedDataFor: 0. Release the customer's PDF after saving.
// // // //       query.unsubscribe?.();
// // // //     }
// // // //   };
// // // //   return (
// // // //     <div className={isDining ? "dining-invoice-actions" : "flex flex-wrap items-center justify-end gap-1.5"}>
// // // //       {isDining && (
// // // //         <>
// // // //           <button
// // // //             type="button"
// // // //             disabled={downloading}
// // // //             className={`${button} bg-white text-deep-wood uppercase tracking-wider`}
// // // //             onClick={() => openVoucher(true)}
// // // //             aria-label={`View Table Voucher for ${referenceId}`}
// // // //           >
// // // //             <FileText size={13} aria-hidden="true" />
// // // //             Table Voucher
// // // //           </button>
// // // //           <button
// // // //             type="button"
// // // //             disabled={downloading}
// // // //             className={`${button} inline-flex items-center justify-center gap-1.5`}
// // // //             onClick={() => openVoucher(false)}
// // // //             title="Download the original Table Voucher invoice as a PDF"
// // // //             aria-label={`Download invoice PDF for ${referenceId}`}
// // // //           >
// // // //             <Download size={13} aria-hidden="true" />
// // // //             {downloading ? "Preparing…" : "Download Invoice"}
// // // //           </button>
// // // //           {preview?.referenceId === referenceId && (
// // // //             <DiningPdfPreview pdf={preview} onClose={() => setPreview(null)} />
// // // //           )}
// // // //         </>
// // // //       )}
// // // //       {settlementPending ? (
// // // //         <span className="text-[10px] font-semibold text-amber-800">
// // // //           Action in progress
// // // //         </span>
// // // //       ) : status === "Sent" ? (
// // // //         <span className="text-[10px] font-semibold text-emerald-700">
// // // //           Invoice sent
// // // //         </span>
// // // //       ) : status === "Sending" ? (
// // // //         <span className="text-[10px] text-amber-800">
// // // //           Delivery in progress / verify
// // // //         </span>
// // // //       ) : !state.canEmail ? (
// // // //         <span className="text-[10px] text-amber-800">No account email</span>
// // // //       ) : (
// // // //         <button
// // // //           type="button"
// // // //           disabled={sending}
// // // //           className={button}
// // // //           onClick={send}
// // // //         >
// // // //           {sending
// // // //             ? "Sending…"
// // // //             : status === "Failed"
// // // //               ? "Retry Invoice Email"
// // // //               : "Send Invoice Email"}
// // // //         </button>
// // // //       )}
// // // //       {!settlementPending &&
// // // //         status === "Sent" &&
// // // //         state.canEmail && (
// // // //           <button
// // // //             type="button"
// // // //             disabled={sending}
// // // //             className={button}
// // // //             onClick={send}
// // // //           >
// // // //             {isDining && <Mail size={13} aria-hidden="true" />}
// // // //             {sending ? "Sending…" : "Resend Invoice PDF"}
// // // //           </button>
// // // //         )}
// // // //       {!settlementPending && status === "Failed" && (
// // // //         <span className="text-[10px] text-amber-800">Email failed</span>
// // // //       )}
// // // //     </div>
// // // //   );
// // // // }

// // // // export function SettlementDialog({ kind, target, onClose, operations }) {
// // // //   const { reservation, state, action } = target;
// // // //   const [amountText, setAmountText] = useState(
// // // //     state.amount == null ? "" : String(state.amount),
// // // //   );
// // // //   const [method, setMethod] = useState("cash");
// // // //   const [receipt, setReceipt] = useState("");
// // // //   const [confirmed, setConfirmed] = useState(false);
// // // //   const [error, setError] = useState("");
// // // //   const isLoading = operations.isPending(kind, reservation.referenceId);
// // // //   const busy = useRef(false);
// // // //   const mounted = useRef(false);
// // // //   const dialog = useRef(null);
// // // //   const currency = state.currency || "LKR";
// // // //   const isPaid = paid(state);
// // // //   const billOnly = action === "bill";
// // // //   const requiresReceipt = !billOnly && !isPaid;
// // // //   const editable = kind === "dining" && state.amount == null;
// // // //   const amount = Number(amountText);
// // // //   const validAmount =
// // // //     amountText.trim() !== "" &&
// // // //     /^\d+(\.\d{1,2})?$/.test(amountText) &&
// // // //     Number.isFinite(amount) &&
// // // //     amount >= 0 &&
// // // //     (kind !== "dining" || amount <= 10000000);
// // // //   const methodToSend = amount === 0 ? "waived" : method;
// // // //   const title = billOnly
// // // //     ? "Set Final Dining Bill"
// // // //     : action === "complete"
// // // //       ? kind === "stay"
// // // //         ? "Checkout & Payment"
// // // //         : "Complete Dining & Payment"
// // // //       : "Pay On Resort";
// // // //   const valid =
// // // //     validAmount &&
// // // //     state.paymentStatus !== "Reconcile" &&
// // // //     (!requiresReceipt || (confirmed && receiptValid(receipt.trim())));
// // // //   useEffect(() => {
// // // //     mounted.current = true;
// // // //     const previous = document.activeElement;
// // // //     dialog.current?.focus();
// // // //     return () => {
// // // //       mounted.current = false;
// // // //       if (previous instanceof HTMLElement && document.contains(previous))
// // // //         previous.focus();
// // // //     };
// // // //   }, []);
// // // //   const handleKey = (event) => {
// // // //     if (event.key === "Escape") {
// // // //       event.preventDefault();
// // // //       onClose();
// // // //     }
// // // //     if (event.key === "Tab") {
// // // //       const items = [
// // // //         ...(dialog.current?.querySelectorAll(
// // // //           'button:not(:disabled), input:not(:disabled), select:not(:disabled), [tabindex="0"]',
// // // //         ) || []),
// // // //       ];
// // // //       if (!items.length) return;
// // // //       if (
// // // //         event.shiftKey &&
// // // //         (document.activeElement === items[0] ||
// // // //           document.activeElement === dialog.current)
// // // //       ) {
// // // //         event.preventDefault();
// // // //         items.at(-1).focus();
// // // //       } else if (!event.shiftKey && document.activeElement === items.at(-1)) {
// // // //         event.preventDefault();
// // // //         items[0].focus();
// // // //       }
// // // //     }
// // // //   };
// // // //   const submit = (event) => {
// // // //     event.preventDefault();
// // // //     if (!valid || busy.current || isLoading) return;
// // // //     busy.current = true;
// // // //     setError("");
// // // //     const started = operations.start(
// // // //       {
// // // //         kind,
// // // //         referenceId: reservation.referenceId,
// // // //         action,
// // // //         amount,
// // // //         currency,
// // // //         confirmed: requiresReceipt && confirmed,
// // // //         receiptReference: requiresReceipt ? receipt.trim() : null,
// // // //         collectionMethod: requiresReceipt ? methodToSend : null,
// // // //       },
// // // //       (_result, failure) => {
// // // //         if (!mounted.current) return;
// // // //         busy.current = false;
// // // //         if (failure) setError(failure);
// // // //         else onClose();
// // // //       },
// // // //     );
// // // //     if (!started) {
// // // //       busy.current = false;
// // // //       setError("This reservation already has an action in progress.");
// // // //     }
// // // //   };
// // // //   return createPortal(
// // // //     <div
// // // //       className="fixed inset-0 z-[150] bg-black/55 flex items-center justify-center p-3 sm:p-5"
// // // //       onKeyDown={handleKey}
// // // //     >
// // // //       <form
// // // //         ref={dialog}
// // // //         tabIndex={-1}
// // // //         role="dialog"
// // // //         aria-modal="true"
// // // //         aria-labelledby="settlement-title"
// // // //         onSubmit={submit}
// // // //         className="w-full min-w-0 max-w-lg max-h-[90vh] supports-[height:100dvh]:max-h-[90dvh] overflow-y-auto overscroll-contain rounded-2xl bg-white p-4 sm:p-6 shadow-2xl space-y-4 focus:outline-none"
// // // //       >
// // // //         <div>
// // // //           <h2
// // // //             id="settlement-title"
// // // //             className="font-heading text-xl sm:text-2xl font-bold text-deep-wood"
// // // //           >
// // // //             {title}
// // // //           </h2>
// // // //           <p className="text-xs text-deep-wood/60 mt-1">
// // // //             {reservation.referenceId} ·{" "}
// // // //             {kind === "stay" ? "Accommodation" : "Dining"}
// // // //           </p>
// // // //         </div>
// // // //         <div className="bg-surface-container-high/50 rounded-xl p-4">
// // // //           <label
// // // //             htmlFor="settlement-amount"
// // // //             className="block text-xs text-deep-wood/70 mb-2"
// // // //           >
// // // //             {kind === "dining"
// // // //               ? "Final POS bill total (including taxes)"
// // // //               : "Reservation total"}
// // // //           </label>
// // // //           {editable ? (
// // // //             <input
// // // //               id="settlement-amount"
// // // //               type="text"
// // // //               inputMode="decimal"
// // // //               required
// // // //               maxLength={12}
// // // //               value={amountText}
// // // //               onChange={(e) => setAmountText(e.target.value)}
// // // //               disabled={isLoading}
// // // //               className={inputClass}
// // // //               placeholder="0.00"
// // // //             />
// // // //           ) : (
// // // //             <p
// // // //               id="settlement-amount"
// // // //               className="font-heading text-2xl font-bold text-deep-wood break-words"
// // // //             >
// // // //               {money(amount, currency)}
// // // //             </p>
// // // //           )}
// // // //           <p className="mt-1 text-xs text-deep-wood/60">
// // // //             {currency} ·{" "}
// // // //             {isPaid
// // // //               ? "Already settled; no additional payment will be recorded."
// // // //               : kind === "dining"
// // // //                 ? "Use the actual bill from the restaurant, not an estimated menu price."
// // // //                 : "Confirm receipt of the full outstanding amount."}
// // // //           </p>
// // // //         </div>
// // // //         {state.paymentStatus === "Reconcile" && (
// // // //           <p role="alert" className="text-sm text-red-800">
// // // //             Payment records require manual reconciliation before completing this
// // // //             reservation.
// // // //           </p>
// // // //         )}
// // // //         {requiresReceipt && (
// // // //           <>
// // // //             {amount > 0 && (
// // // //               <label className="block text-sm font-semibold text-deep-wood">
// // // //                 Payment received via
// // // //                 <select
// // // //                   className={`${inputClass} mt-1`}
// // // //                   value={method}
// // // //                   onChange={(e) => setMethod(e.target.value)}
// // // //                   disabled={isLoading}
// // // //                 >
// // // //                   <option value="cash">Cash at Resort</option>
// // // //                   <option value="card">Card at Resort</option>
// // // //                 </select>
// // // //               </label>
// // // //             )}
// // // //             <label className="block text-sm font-semibold text-deep-wood">
// // // //               {amount === 0
// // // //                 ? "No-charge approval reference"
// // // //                 : "Receipt / terminal transaction reference"}
// // // //               <input
// // // //                 required
// // // //                 maxLength={80}
// // // //                 className={`${inputClass} mt-1`}
// // // //                 value={receipt}
// // // //                 onChange={(e) => setReceipt(e.target.value)}
// // // //                 placeholder="e.g. REC-2026-0021"
// // // //                 disabled={isLoading}
// // // //               />
// // // //             </label>
// // // //             <p className="text-xs text-deep-wood/60">
// // // //               Never enter card numbers, expiry dates or CVC. This action records
// // // //               a receipt; it does not charge a card.
// // // //             </p>
// // // //             <label className="flex items-start gap-3 p-3 rounded-xl border border-outline-variant/50 bg-surface-container-high/40 text-sm text-deep-wood">
// // // //               <input
// // // //                 type="checkbox"
// // // //                 required
// // // //                 checked={confirmed}
// // // //                 onChange={(e) => setConfirmed(e.target.checked)}
// // // //                 disabled={isLoading}
// // // //                 className="mt-0.5 h-4 w-4 accent-primary shrink-0"
// // // //               />
// // // //               {amount === 0
// // // //                 ? "I confirm that the no-charge bill has been approved."
// // // //                 : "I confirm that the full payment has been received and verified."}
// // // //             </label>
// // // //           </>
// // // //         )}
// // // //         {billOnly ? (
// // // //           <p className="text-xs text-deep-wood/70">
// // // //             The bill becomes outstanding until payment is recorded. A finalized
// // // //             bill cannot be edited here; verify the amount before saving.
// // // //           </p>
// // // //         ) : (
// // // //           (kind === "dining" || action === "complete" || closed(kind, reservation)) && (
// // // //             <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
// // // //               {!state.canEmail
// // // //                 ? "No linked active account email. Download the invoice PDF from the dashboard after settlement."
// // // //                 : kind !== "dining"
// // // //                   ? "The invoice PDF will be emailed after checkout. Email failure will not reverse settlement."
// // // //                   : state.invoiceStatus === "Sent"
// // // //                     ? "The invoice was sent earlier. Completing dining will not email it again."
// // // //                     : ["Failed", "Unavailable", "Sending"].includes(state.invoiceStatus)
// // // //                       ? "Verify the earlier email attempt before retrying it from the dashboard."
// // // //                       : "Confirming payment emails the Table Voucher PDF to the linked account. If the email fails, the payment stays recorded."}
// // // //             </p>
// // // //           )
// // // //         )}
// // // //         {error && (
// // // //           <p
// // // //             role="alert"
// // // //             className="rounded-xl bg-red-50 p-3 text-sm text-red-800"
// // // //           >
// // // //             {error}
// // // //           </p>
// // // //         )}
// // // //         {isLoading && (
// // // //           <div
// // // //             role="status"
// // // //             className="rounded-xl border border-outline-variant/50 bg-surface-container-high/40 p-3 text-xs text-deep-wood"
// // // //           >
// // // //             <p className="font-semibold">Processing your request…</p>
// // // //             <p className="mt-1">
// // // //               You can close this dialog and continue working. Closing it does
// // // //               not cancel the request. The dashboard will notify you when the
// // // //               server reports the result.
// // // //             </p>
// // // //           </div>
// // // //         )}
// // // //         <div className="flex flex-col-reverse sm:flex-row sm:flex-wrap gap-2 justify-end">
// // // //           <button
// // // //             type="button"
// // // //             onClick={onClose}
// // // //             className="rounded-xl border border-outline-variant px-4 py-2.5 text-sm font-semibold"
// // // //           >
// // // //             {isLoading ? "Continue in Dashboard" : "Cancel"}
// // // //           </button>
// // // //           <button
// // // //             type="submit"
// // // //             disabled={!valid || isLoading}
// // // //             className="min-h-[44px] rounded-xl bg-primary text-white px-4 py-2.5 text-sm font-semibold disabled:opacity-40"
// // // //           >
// // // //             {isLoading
// // // //               ? "Processing…"
// // // //               : billOnly
// // // //                 ? "Save Final Bill"
// // // //                 : action === "complete"
// // // //                   ? kind === "stay"
// // // //                     ? "Confirm Checkout"
// // // //                     : isPaid ? "Complete Dining" : "Confirm Payment & Complete"
// // // //                   : "Confirm Payment"}
// // // //           </button>
// // // //         </div>
// // // //       </form>
// // // //     </div>,
// // // //     document.body,
// // // //   );
// // // // }



// // // import { useMemo, useRef, useState, useEffect } from "react";
// // // import { createPortal } from "react-dom";
// // // import { Download, FileText, Mail } from "lucide-react";
// // // import {
// // //   useApplySettlementMutation,
// // //   useGetSettlementStatesQuery,
// // //   useSendSettlementInvoiceMutation,
// // //   useLazyGetSettlementInvoiceDocumentQuery,
// // // } from "../../features/rooms/roomsApi";

// // // const money = (amount, currency = "LKR") =>
// // //   `${currency === "LKR" ? "Rs." : currency} ${Number(amount).toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
// // // const button =
// // //   "rounded-lg border border-outline-variant/50 px-2.5 py-1.5 text-[10px] font-bold hover:bg-surface-container-high disabled:opacity-40 disabled:cursor-not-allowed transition-colors";
// // // const paid = (state) => ["Paid", "No charge"].includes(state?.paymentStatus);
// // // const closed = (kind, reservation) =>
// // //   kind === "stay"
// // //     ? reservation.status === "Checked-Out"
// // //     : reservation.status === "Completed";
// // // const collectable = (kind, reservation) =>
// // //   kind === "stay"
// // //     ? ["Confirmed", "Checked-In", "Checked-Out"].includes(reservation.status)
// // //     : ["Seated", "Completed"].includes(reservation.status);
// // // const methodName = (method) =>
// // //   ({
// // //     cash: "Cash at Resort",
// // //     card: "Card at Resort",
// // //     waived: "No charge",
// // //     recorded: "Recorded receipt",
// // //   })[method] || "Recorded receipt";
// // // const inputClass =
// // //   "min-w-0 w-full rounded-xl border border-outline-variant bg-white px-3 py-2.5 text-base sm:text-sm text-deep-wood focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary";
// // // const errorMessage = (error) =>
// // //   error?.data?.message ||
// // //   "The action could not be confirmed. Refresh the reservation before retrying.";
// // // const receiptValid = (receipt) =>
// // //   /^(?![0-9]{13,19}$)[A-Za-z0-9][A-Za-z0-9._/\-]{0,79}$/.test(receipt) &&
// // //   !(
// // //     /^[0-9._/\-]+$/.test(receipt) &&
// // //     /^\d{13,19}$/.test(receipt.replace(/[^0-9]/g, ""))
// // //   );

// // // export function settlementNotice(result) {
// // //   const messages = {
// // //     Sent: " PDF invoice accepted by the mail server.",
// // //     AlreadySent: " The invoice was sent earlier. No duplicate email was sent.",
// // //     Failed: " Invoice email failed; check delivery before retrying.",
// // //     Unavailable:
// // //       " No linked active account email; download the invoice instead.",
// // //     Sending: " Invoice send already in progress; check its status.",
// // //     Unknown:
// // //       " Invoice delivery is uncertain; check its status before retrying.",
// // //   };
// // //   return `${result?.message || "Saved."}${result?.invoiceError ? ` ${result.invoiceError}` : messages[result?.invoiceStatus] || ""}`;
// // // }

// // // export function useSettlementOperations(onNotice) {
// // //   const [apply] = useApplySettlementMutation();
// // //   const active = useRef(new Map());
// // //   const [pending, setPending] = useState([]);
// // //   const mounted = useRef(false);
// // //   const noticeRef = useRef(onNotice);
// // //   noticeRef.current = onNotice;
// // //   useEffect(() => {
// // //     mounted.current = true;
// // //     return () => {
// // //       mounted.current = false;
// // //     };
// // //   }, []);
// // //   const publish = () => {
// // //     if (mounted.current) setPending([...active.current.values()]);
// // //   };
// // //   const keyFor = (kind, referenceId) => `${kind}:${referenceId}`;
// // //   const isPending = (kind, referenceId) =>
// // //     active.current.has(keyFor(kind, referenceId));
// // //   const start = (payload, onResolved) => {
// // //     const key = keyFor(payload.kind, payload.referenceId);
// // //     if (active.current.has(key)) return false;
// // //     active.current.set(key, {
// // //       kind: payload.kind,
// // //       referenceId: payload.referenceId,
// // //       action: payload.action,
// // //     });
// // //     publish();
// // //     void (async () => {
// // //       let result,
// // //         failure,
// // //         failed = false;
// // //       try {
// // //         result = await apply(payload).unwrap();
// // //       } catch (err) {
// // //         failed = true;
// // //         failure = errorMessage(err);
// // //       } finally {
// // //         active.current.delete(key);
// // //         publish();
// // //       }
// // //       if (!mounted.current) return;
// // //       if (failed) {
// // //         noticeRef.current(`${payload.referenceId}: ${failure}`, true);
// // //       } else {
// // //         noticeRef.current(
// // //           `${payload.referenceId}: ${settlementNotice(result)}`,
// // //           ["Failed", "Unavailable", "Unknown", "Sending"].includes(
// // //             result?.invoiceStatus,
// // //           ),
// // //         );
// // //       }
// // //       onResolved?.(result, failed ? failure : null);
// // //     })();
// // //     return true;
// // //   };
// // //   return { pending, isPending, start };
// // // }

// // // export function SettlementProgress({ operations }) {
// // //   if (!operations.pending.length) return null;
// // //   return (
// // //     <div
// // //       role="status"
// // //       aria-live="polite"
// // //       className="mb-4 rounded-2xl border border-outline-variant/50 bg-white p-3 sm:p-4 shadow-sm"
// // //     >
// // //       <div className="flex items-start gap-3">
// // //         <span
// // //           aria-hidden="true"
// // //           className="mt-1 h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-primary/25 border-t-primary motion-reduce:animate-none"
// // //         />
// // //         <div className="min-w-0 flex-1">
// // //           <p className="text-sm font-semibold text-deep-wood">
// // //             {operations.pending.length === 1
// // //               ? "Reservation action in progress"
// // //               : `${operations.pending.length} reservation actions in progress`}
// // //           </p>
// // //           <p className="mt-1 text-xs text-deep-wood/70">
// // //             You can continue using the dashboard. Payment and completion status
// // //             will refresh from the server; invoice delivery may take longer. Keep
// // //             this page open.
// // //           </p>
// // //           <div className="mt-2 flex flex-wrap gap-1.5">
// // //             {operations.pending.map((item) => (
// // //               <span
// // //                 key={`${item.kind}:${item.referenceId}`}
// // //                 className="rounded-md bg-surface-container-high/60 px-2 py-1 text-xs font-medium text-deep-wood break-all"
// // //               >
// // //                 {item.referenceId} ·{" "}
// // //                 {item.action === "complete"
// // //                   ? item.kind === "stay"
// // //                     ? "Checkout"
// // //                     : "Dining completion"
// // //                   : item.action === "bill"
// // //                     ? "Final bill"
// // //                     : "Payment"}
// // //               </span>
// // //             ))}
// // //           </div>
// // //         </div>
// // //       </div>
// // //     </div>
// // //   );
// // // }

// // // export function useSettlementLookup(kind, reservations) {
// // //   const references = [
// // //     ...new Set(reservations.map((r) => r.referenceId).filter(Boolean)),
// // //   ].sort();
// // //   const { currentData, isError, isFetching, refetch } =
// // //     useGetSettlementStatesQuery(
// // //       { kind, references },
// // //       {
// // //         skip: references.length === 0,
// // //         skipPollingIfUnfocused: true, pollingInterval: 30000, refetchOnFocus: true,
// // //         refetchOnMountOrArgChange: true,
// // //       },
// // //     );
// // //   const byReference = useMemo(
// // //     () =>
// // //       Object.fromEntries(
// // //         (Array.isArray(currentData) ? currentData : []).map((r) => [
// // //           r.referenceId,
// // //           r,
// // //         ]),
// // //       ),
// // //     [currentData],
// // //   );
// // //   return { byReference, isError, isFetching, refetch };
// // // }

// // // export function SettlementPaymentCell({
// // //   kind,
// // //   reservation,
// // //   state,
// // //   unavailable,
// // //   disabled,
// // //   onOpen,
// // // }) {
// // //   if (!state || unavailable)
// // //     return (
// // //       <p className="text-[10px] text-amber-800 mt-1">
// // //         {unavailable ? "Payment data unavailable" : "Loading payment…"}
// // //       </p>
// // //     );
// // //   const isPaid = paid(state);
// // //   const canCollect =
// // //     collectable(kind, reservation) &&
// // //     !isPaid &&
// // //     state.paymentStatus !== "Reconcile";
// // //   return (
// // //     <div className="min-w-[120px] space-y-1.5 mt-1.5">
// // //       {kind === "dining" && (
// // //         <>
// // //           <p className="font-sans tabular-nums font-bold text-[13px] text-deep-wood whitespace-nowrap">
// // //             {state.amount == null
// // //               ? "Not billed"
// // //               : money(state.amount, state.currency)}
// // //           </p>
// // //           <p className="text-[11px] font-medium text-deep-wood/60">
// // //             Pay On Resort
// // //           </p>
// // //         </>
// // //       )}
// // //       <div className="flex flex-wrap items-center gap-1.5">
// // //         <span
// // //           className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border whitespace-nowrap ${
// // //             isPaid
// // //               ? "bg-emerald-50 text-emerald-700 border-emerald-200"
// // //               : "bg-amber-50 text-amber-800 border-amber-200"
// // //           }`}
// // //         >
// // //           <span
// // //             className={`w-1.5 h-1.5 rounded-full shrink-0 ${
// // //               isPaid ? "bg-emerald-500" : "bg-amber-500"
// // //             }`}
// // //           />
// // //           {state.paymentStatus}
// // //         </span>
// // //         {isPaid && (
// // //           <span className="text-[11px] font-medium text-deep-wood/75 whitespace-nowrap">
// // //             {state.amount === 0
// // //               ? "No charge"
// // //               : methodName(state.collectionMethod)}
// // //           </span>
// // //         )}
// // //       </div>
// // //       {isPaid && state.receiptReference && (
// // //         <p className="text-[10px] font-mono text-deep-wood/55 break-all">
// // //           Ref: {state.receiptReference}
// // //         </p>
// // //       )}
// // //       {state.paymentStatus === "Reconcile" && (
// // //         <p className="text-[10px] text-amber-800 font-medium">
// // //           Staff reconciliation required.
// // //         </p>
// // //       )}
// // //       {canCollect && (
// // //         <div className="flex flex-wrap gap-1.5 pt-0.5">
// // //           {kind === "dining" &&
// // //             reservation.status === "Seated" &&
// // //             state.amount == null && (
// // //               <button
// // //                 type="button"
// // //                 disabled={disabled}
// // //                 className={button}
// // //                 onClick={() => onOpen(reservation, "bill")}
// // //               >
// // //                 Set Bill
// // //               </button>
// // //             )}
// // //           <button
// // //             type="button"
// // //             disabled={disabled}
// // //             className={`${button} bg-primary/10 text-primary whitespace-nowrap`}
// // //             onClick={() => onOpen(reservation, "pay")}
// // //           >
// // //             Pay On Resort
// // //           </button>
// // //         </div>
// // //       )}
// // //     </div>
// // //   );
// // // }

// // // // The API returns a base64 PDF for both reservation types. Reject a stale HTML response.
// // // function invoicePdf(result, referenceId) {
// // //   const encoded = result?.pdfBase64;
// // //   if (typeof encoded !== "string" || !encoded.startsWith("JVBERi0") || encoded.length > 6666668)
// // //     throw new Error("Invalid PDF");
// // //   const bytes = Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0));
// // //   if (bytes.length < 100 || bytes.length > 5000000) throw new Error("Invalid PDF size");
// // //   return {
// // //     blob: new Blob([bytes], { type: "application/pdf" }),
// // //     filename: `Aviora-Invoice-${referenceId}.pdf`,
// // //   };
// // // }

// // // function saveInvoicePdf(pdf) {
// // //   const url = URL.createObjectURL(pdf.blob);
// // //   const link = document.createElement("a");
// // //   try {
// // //     link.href = url;
// // //     link.download = pdf.filename;
// // //     document.body.appendChild(link);
// // //     link.click();
// // //   } finally {
// // //     link.remove();
// // //     window.setTimeout(() => URL.revokeObjectURL(url), 30000);
// // //   }
// // // }

// // // // Opening the PDF does not mark it sent or run settlement again.
// // // function DiningPdfPreview({ pdf, onClose }) {
// // //   const dialog = useRef(null);
// // //   const frame = useRef(null);
// // //   useEffect(() => {
// // //     const element = dialog.current;
// // //     const viewer = frame.current;
// // //     const url = URL.createObjectURL(pdf.blob);
// // //     viewer.src = url;
// // //     element.showModal();
// // //     return () => {
// // //       element.close();
// // //       viewer.removeAttribute("src");
// // //       URL.revokeObjectURL(url);
// // //     };
// // //   }, [pdf]);
// // //   return createPortal(
// // //     <dialog
// // //       ref={dialog}
// // //       aria-label="Table Voucher PDF"
// // //       onCancel={(event) => {
// // //         event.preventDefault();
// // //         onClose();
// // //       }}
// // //       className="m-auto w-[94vw] max-w-4xl max-h-[95vh] overflow-y-auto rounded-xl border border-outline-variant bg-white p-0 shadow-xl backdrop:bg-black/50"
// // //     >
// // //       <div className="flex flex-wrap items-center gap-2 p-3">
// // //         <strong className="break-all mr-auto text-sm text-deep-wood">{pdf.filename}</strong>
// // //         <button type="button" className={button}
// // //           onClick={() => {
// // //             try { frame.current.contentWindow.focus(); frame.current.contentWindow.print(); }
// // //             catch { saveInvoicePdf(pdf); }
// // //           }}>
// // //           Print
// // //         </button>
// // //         <button type="button" className={button} onClick={() => saveInvoicePdf(pdf)}>
// // //           Download PDF
// // //         </button>
// // //         <button type="button" className={button} onClick={onClose}>Close</button>
// // //       </div>
// // //       <iframe ref={frame} title="Dining invoice PDF" className="block h-[72vh] sm:h-[78vh] w-full border-0" />
// // //     </dialog>,
// // //     document.body,
// // //   );
// // // }

// // // export function SettlementInvoiceActions({
// // //   kind,
// // //   reservation,
// // //   state,
// // //   onNotice,
// // //   settlementPending = false,
// // //   unpaidVoucher = null,
// // // }) {
// // //   const [sendInvoice, { isLoading: sending }] =
// // //     useSendSettlementInvoiceMutation();
// // //   const [getDocument, { isFetching: downloading }] =
// // //     useLazyGetSettlementInvoiceDocumentQuery();
// // //   const isDining = kind === "dining";
// // //   const referenceId = reservation.referenceId;
// // //   const sendingRef = useRef(false);
// // //   const [preview, setPreview] = useState(null);
// // //   if (!paid(state)) {
// // //     if (!isDining || settlementPending || (!state && collectable(kind, reservation))) return null;
// // //     return unpaidVoucher;
// // //   }
// // //   if (isDining ? !collectable(kind, reservation) : !closed(kind, reservation)) return null;
// // //   const status = state.invoiceStatus;
// // //   const send = async () => {
// // //     if (settlementPending || sending || sendingRef.current || !state.canEmail || status === "Sending") return;
// // //     if (
// // //       status === "Sent" &&
// // //       !window.confirm(
// // //         "Resend the invoice PDF to the linked account email? This sends one additional email and leaves the payment and reservation unchanged.",
// // //       )
// // //     )
// // //       return;
// // //     if (
// // //       status === "Failed" &&
// // //       !window.confirm(
// // //         "Check whether the previous invoice reached the guest before retrying. SMTP failures can have uncertain delivery. Send again?",
// // //       )
// // //     )
// // //       return;
// // //     sendingRef.current = true;
// // //     try {
// // //       const result = await sendInvoice({
// // //         kind,
// // //         referenceId: reservation.referenceId,
// // //         resend: status === "Sent",
// // //       }).unwrap();
// // //       onNotice(settlementNotice(result), Boolean(result.invoiceError) || result.invoiceStatus !== "Sent");
// // //     } catch (error) {
// // //       onNotice(errorMessage(error), true);
// // //     } finally {
// // //       sendingRef.current = false;
// // //     }
// // //   };

// // //   const openVoucher = async (showPreview) => {
// // //     if (downloading) return;
// // //     const query = getDocument({ kind, referenceId }, false);
// // //     try {
// // //       const result = await query.unwrap();
// // //       const pdf = invoicePdf(result, referenceId);
// // //       if (showPreview) setPreview({ ...pdf, referenceId });
// // //       else saveInvoicePdf(pdf);
// // //     } catch (error) {
// // //       onNotice(error?.data?.message || "Could not load the Table Voucher PDF. Check the frontend connection and try again.", true);
// // //     } finally {
// // //       // The query uses keepUnusedDataFor: 0. Release the customer's PDF after saving.
// // //       query.unsubscribe?.();
// // //     }
// // //   };
// // //   return (
// // //     <div className={isDining ? "dining-invoice-actions" : "flex flex-wrap items-center justify-end gap-1.5"}>
// // //       {isDining && (
// // //         <>
// // //           <button
// // //             type="button"
// // //             disabled={downloading}
// // //             className={`${button} bg-white text-deep-wood uppercase tracking-wider`}
// // //             onClick={() => openVoucher(true)}
// // //             aria-label={`View Table Voucher for ${referenceId}`}
// // //           >
// // //             <FileText size={13} aria-hidden="true" />
// // //             Table Voucher
// // //           </button>
// // //           <button
// // //             type="button"
// // //             disabled={downloading}
// // //             className={`${button} inline-flex items-center justify-center gap-1.5`}
// // //             onClick={() => openVoucher(false)}
// // //             title="Download the original Table Voucher invoice as a PDF"
// // //             aria-label={`Download invoice PDF for ${referenceId}`}
// // //           >
// // //             <Download size={13} aria-hidden="true" />
// // //             {downloading ? "Preparing…" : "Download Invoice"}
// // //           </button>
// // //           {preview?.referenceId === referenceId && (
// // //             <DiningPdfPreview pdf={preview} onClose={() => setPreview(null)} />
// // //           )}
// // //         </>
// // //       )}
// // //       {settlementPending ? (
// // //         <span className="text-[10px] font-semibold text-amber-800">
// // //           Action in progress
// // //         </span>
// // //       ) : status === "Sent" ? (
// // //         <span className="text-[10px] font-semibold text-emerald-700">
// // //           Invoice sent
// // //         </span>
// // //       ) : status === "Sending" ? (
// // //         <span className="text-[10px] text-amber-800">
// // //           Delivery in progress / verify
// // //         </span>
// // //       ) : !state.canEmail ? (
// // //         <span className="text-[10px] text-amber-800">No account email</span>
// // //       ) : (
// // //         <button
// // //           type="button"
// // //           disabled={sending}
// // //           className={button}
// // //           onClick={send}
// // //         >
// // //           {sending
// // //             ? "Sending…"
// // //             : status === "Failed"
// // //               ? "Retry Invoice Email"
// // //               : "Send Invoice Email"}
// // //         </button>
// // //       )}
// // //       {!settlementPending &&
// // //         status === "Sent" &&
// // //         state.canEmail && (
// // //           <button
// // //             type="button"
// // //             disabled={sending}
// // //             className={button}
// // //             onClick={send}
// // //           >
// // //             {isDining && <Mail size={13} aria-hidden="true" />}
// // //             {sending ? "Sending…" : "Resend Invoice PDF"}
// // //           </button>
// // //         )}
// // //       {!settlementPending && status === "Failed" && (
// // //         <span className="text-[10px] text-amber-800">Email failed</span>
// // //       )}
// // //     </div>
// // //   );
// // // }

// // // export function SettlementDialog({ kind, target, onClose, operations }) {
// // //   const { reservation, state, action } = target;
// // //   const [amountText, setAmountText] = useState(
// // //     state.amount == null ? "" : String(state.amount),
// // //   );
// // //   const [method, setMethod] = useState("cash");
// // //   const [receipt, setReceipt] = useState("");
// // //   const [confirmed, setConfirmed] = useState(false);
// // //   const [error, setError] = useState("");
// // //   const isLoading = operations.isPending(kind, reservation.referenceId);
// // //   const busy = useRef(false);
// // //   const mounted = useRef(false);
// // //   const dialog = useRef(null);
// // //   const currency = state.currency || "LKR";
// // //   const isPaid = paid(state);
// // //   const billOnly = action === "bill";
// // //   const requiresReceipt = !billOnly && !isPaid;
// // //   const editable = kind === "dining" && state.amount == null;
// // //   const amount = Number(amountText);
// // //   const validAmount =
// // //     amountText.trim() !== "" &&
// // //     /^\d+(\.\d{1,2})?$/.test(amountText) &&
// // //     Number.isFinite(amount) &&
// // //     amount >= 0 &&
// // //     (kind !== "dining" || amount <= 10000000);
// // //   const methodToSend = amount === 0 ? "waived" : method;
// // //   const title = billOnly
// // //     ? "Set Final Dining Bill"
// // //     : action === "complete"
// // //       ? kind === "stay"
// // //         ? "Checkout & Payment"
// // //         : "Complete Dining & Payment"
// // //       : "Pay On Resort";
// // //   const valid =
// // //     validAmount &&
// // //     state.paymentStatus !== "Reconcile" &&
// // //     (!requiresReceipt || (confirmed && receiptValid(receipt.trim())));
// // //   useEffect(() => {
// // //     mounted.current = true;
// // //     const previous = document.activeElement;
// // //     dialog.current?.focus();
// // //     return () => {
// // //       mounted.current = false;
// // //       if (previous instanceof HTMLElement && document.contains(previous))
// // //         previous.focus();
// // //     };
// // //   }, []);
// // //   const handleKey = (event) => {
// // //     if (event.key === "Escape") {
// // //       event.preventDefault();
// // //       onClose();
// // //     }
// // //     if (event.key === "Tab") {
// // //       const items = [
// // //         ...(dialog.current?.querySelectorAll(
// // //           'button:not(:disabled), input:not(:disabled), select:not(:disabled), [tabindex="0"]',
// // //         ) || []),
// // //       ];
// // //       if (!items.length) return;
// // //       if (
// // //         event.shiftKey &&
// // //         (document.activeElement === items[0] ||
// // //           document.activeElement === dialog.current)
// // //       ) {
// // //         event.preventDefault();
// // //         items.at(-1).focus();
// // //       } else if (!event.shiftKey && document.activeElement === items.at(-1)) {
// // //         event.preventDefault();
// // //         items[0].focus();
// // //       }
// // //     }
// // //   };
// // //   const submit = (event) => {
// // //     event.preventDefault();
// // //     if (!valid || busy.current || isLoading) return;
// // //     busy.current = true;
// // //     setError("");
// // //     const started = operations.start(
// // //       {
// // //         kind,
// // //         referenceId: reservation.referenceId,
// // //         action,
// // //         amount,
// // //         currency,
// // //         confirmed: requiresReceipt && confirmed,
// // //         receiptReference: requiresReceipt ? receipt.trim() : null,
// // //         collectionMethod: requiresReceipt ? methodToSend : null,
// // //       },
// // //       (_result, failure) => {
// // //         if (!mounted.current) return;
// // //         busy.current = false;
// // //         if (failure) setError(failure);
// // //         else onClose();
// // //       },
// // //     );
// // //     if (!started) {
// // //       busy.current = false;
// // //       setError("This reservation already has an action in progress.");
// // //     }
// // //   };
// // //   return createPortal(
// // //     <div
// // //       className="fixed inset-0 z-[150] bg-black/55 flex items-center justify-center p-3 sm:p-5"
// // //       onKeyDown={handleKey}
// // //     >
// // //       <form
// // //         ref={dialog}
// // //         tabIndex={-1}
// // //         role="dialog"
// // //         aria-modal="true"
// // //         aria-labelledby="settlement-title"
// // //         onSubmit={submit}
// // //         className="w-full min-w-0 max-w-lg max-h-[90vh] supports-[height:100dvh]:max-h-[90dvh] overflow-y-auto overscroll-contain rounded-2xl bg-white p-4 sm:p-6 shadow-2xl space-y-4 focus:outline-none"
// // //       >
// // //         <div>
// // //           <h2
// // //             id="settlement-title"
// // //             className="font-heading text-xl sm:text-2xl font-bold text-deep-wood"
// // //           >
// // //             {title}
// // //           </h2>
// // //           <p className="text-xs text-deep-wood/60 mt-1">
// // //             {reservation.referenceId} ·{" "}
// // //             {kind === "stay" ? "Accommodation" : "Dining"}
// // //           </p>
// // //         </div>
// // //         <div className="bg-surface-container-high/50 rounded-xl p-4">
// // //           <label
// // //             htmlFor="settlement-amount"
// // //             className="block text-xs text-deep-wood/70 mb-2"
// // //           >
// // //             {kind === "dining"
// // //               ? "Final POS bill total (including taxes)"
// // //               : "Reservation total"}
// // //           </label>
// // //           {editable ? (
// // //             <input
// // //               id="settlement-amount"
// // //               type="text"
// // //               inputMode="decimal"
// // //               required
// // //               maxLength={12}
// // //               value={amountText}
// // //               onChange={(e) => setAmountText(e.target.value)}
// // //               disabled={isLoading}
// // //               className={inputClass}
// // //               placeholder="0.00"
// // //             />
// // //           ) : (
// // //             <p
// // //               id="settlement-amount"
// // //               className="font-heading text-2xl font-bold text-deep-wood break-words"
// // //             >
// // //               {money(amount, currency)}
// // //             </p>
// // //           )}
// // //           <p className="mt-1 text-xs text-deep-wood/60">
// // //             {currency} ·{" "}
// // //             {isPaid
// // //               ? "Already settled; no additional payment will be recorded."
// // //               : kind === "dining"
// // //                 ? "Use the actual bill from the restaurant, not an estimated menu price."
// // //                 : "Confirm receipt of the full outstanding amount."}
// // //           </p>
// // //         </div>
// // //         {state.paymentStatus === "Reconcile" && (
// // //           <p role="alert" className="text-sm text-red-800">
// // //             Payment records require manual reconciliation before completing this
// // //             reservation.
// // //           </p>
// // //         )}
// // //         {requiresReceipt && (
// // //           <>
// // //             {amount > 0 && (
// // //               <label className="block text-sm font-semibold text-deep-wood">
// // //                 Payment received via
// // //                 <select
// // //                   className={`${inputClass} mt-1`}
// // //                   value={method}
// // //                   onChange={(e) => setMethod(e.target.value)}
// // //                   disabled={isLoading}
// // //                 >
// // //                   <option value="cash">Cash at Resort</option>
// // //                   <option value="card">Card at Resort</option>
// // //                 </select>
// // //               </label>
// // //             )}
// // //             <label className="block text-sm font-semibold text-deep-wood">
// // //               {amount === 0
// // //                 ? "No-charge approval reference"
// // //                 : "Receipt / terminal transaction reference"}
// // //               <input
// // //                 required
// // //                 maxLength={80}
// // //                 className={`${inputClass} mt-1`}
// // //                 value={receipt}
// // //                 onChange={(e) => setReceipt(e.target.value)}
// // //                 placeholder="e.g. REC-2026-0021"
// // //                 disabled={isLoading}
// // //               />
// // //             </label>
// // //             <p className="text-xs text-deep-wood/60">
// // //               Never enter card numbers, expiry dates or CVC. This action records
// // //               a receipt; it does not charge a card.
// // //             </p>
// // //             <label className="flex items-start gap-3 p-3 rounded-xl border border-outline-variant/50 bg-surface-container-high/40 text-sm text-deep-wood">
// // //               <input
// // //                 type="checkbox"
// // //                 required
// // //                 checked={confirmed}
// // //                 onChange={(e) => setConfirmed(e.target.checked)}
// // //                 disabled={isLoading}
// // //                 className="mt-0.5 h-4 w-4 accent-primary shrink-0"
// // //               />
// // //               {amount === 0
// // //                 ? "I confirm that the no-charge bill has been approved."
// // //                 : "I confirm that the full payment has been received and verified."}
// // //             </label>
// // //           </>
// // //         )}
// // //         {billOnly ? (
// // //           <p className="text-xs text-deep-wood/70">
// // //             The bill becomes outstanding until payment is recorded. A finalized
// // //             bill cannot be edited here; verify the amount before saving.
// // //           </p>
// // //         ) : (
// // //           (kind === "dining" || action === "complete" || closed(kind, reservation)) && (
// // //             <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
// // //               {!state.canEmail
// // //                 ? "No linked active account email. Download the invoice PDF from the dashboard after settlement."
// // //                 : kind !== "dining"
// // //                   ? "The invoice PDF will be emailed after checkout. Email failure will not reverse settlement."
// // //                   : state.invoiceStatus === "Sent"
// // //                     ? "The invoice was sent earlier. Completing dining will not email it again."
// // //                     : ["Failed", "Unavailable", "Sending"].includes(state.invoiceStatus)
// // //                       ? "Verify the earlier email attempt before retrying it from the dashboard."
// // //                       : "Confirming payment emails the Table Voucher PDF to the linked account. If the email fails, the payment stays recorded."}
// // //             </p>
// // //           )
// // //         )}
// // //         {error && (
// // //           <p
// // //             role="alert"
// // //             className="rounded-xl bg-red-50 p-3 text-sm text-red-800"
// // //           >
// // //             {error}
// // //           </p>
// // //         )}
// // //         {isLoading && (
// // //           <div
// // //             role="status"
// // //             className="rounded-xl border border-outline-variant/50 bg-surface-container-high/40 p-3 text-xs text-deep-wood"
// // //           >
// // //             <p className="font-semibold">Processing your request…</p>
// // //             <p className="mt-1">
// // //               You can close this dialog and continue working. Closing it does
// // //               not cancel the request. The dashboard will notify you when the
// // //               server reports the result.
// // //             </p>
// // //           </div>
// // //         )}
// // //         <div className="flex flex-col-reverse sm:flex-row sm:flex-wrap gap-2 justify-end">
// // //           <button
// // //             type="button"
// // //             onClick={onClose}
// // //             className="rounded-xl border border-outline-variant px-4 py-2.5 text-sm font-semibold"
// // //           >
// // //             {isLoading ? "Continue in Dashboard" : "Cancel"}
// // //           </button>
// // //           <button
// // //             type="submit"
// // //             disabled={!valid || isLoading}
// // //             className="min-h-[44px] rounded-xl bg-primary text-white px-4 py-2.5 text-sm font-semibold disabled:opacity-40"
// // //           >
// // //             {isLoading
// // //               ? "Processing…"
// // //               : billOnly
// // //                 ? "Save Final Bill"
// // //                 : action === "complete"
// // //                   ? kind === "stay"
// // //                     ? "Confirm Checkout"
// // //                     : isPaid ? "Complete Dining" : "Confirm Payment & Complete"
// // //                   : "Confirm Payment"}
// // //           </button>
// // //         </div>
// // //       </form>
// // //     </div>,
// // //     document.body,
// // //   );
// // // }


// // import { useMemo, useRef, useState, useEffect } from "react";
// // import { createPortal } from "react-dom";
// // import { StayVoucher, hasStayBreakdown } from "../documents/ReservationDocuments";
// // import { Download, FileText, Mail } from "lucide-react";
// // import {
// //   roomsApi,
// //   useApplySettlementMutation,
// //   useGetSettlementStatesQuery,
// //   useSendSettlementInvoiceMutation,
// //   useLazyGetSettlementInvoiceDocumentQuery,
// // } from "../../features/rooms/roomsApi";

// // const money = (amount, currency = "LKR") =>
// //   `${currency === "LKR" ? "Rs." : currency} ${Number(amount).toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
// // const button =
// //   "rounded-lg border border-outline-variant/50 px-2.5 py-1.5 text-[10px] font-bold hover:bg-surface-container-high disabled:opacity-40 disabled:cursor-not-allowed transition-colors";
// // const paid = (state) => ["Paid", "No charge"].includes(state?.paymentStatus);
// // const closed = (kind, reservation) =>
// //   kind === "stay"
// //     ? reservation.status === "Checked-Out"
// //     : reservation.status === "Completed";
// // const collectable = (kind, reservation) =>
// //   kind === "stay"
// //     ? ["Confirmed", "Checked-In", "Checked-Out"].includes(reservation.status)
// //     : ["Seated", "Completed"].includes(reservation.status);
// // const methodName = (method) =>
// //   ({
// //     cash: "Cash at Resort",
// //     card: "Card at Resort",
// //     waived: "No charge",
// //     recorded: "Recorded receipt",
// //   })[method] || "Recorded receipt";
// // const inputClass =
// //   "min-w-0 w-full rounded-xl border border-outline-variant bg-white px-3 py-2.5 text-base sm:text-sm text-deep-wood focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary";
// // const errorMessage = (error) =>
// //   error?.data?.message ||
// //   "The action could not be confirmed. Refresh the reservation before retrying.";
// // const receiptValid = (receipt) =>
// //   /^(?![0-9]{13,19}$)[A-Za-z0-9][A-Za-z0-9._/\-]{0,79}$/.test(receipt) &&
// //   !(
// //     /^[0-9._/\-]+$/.test(receipt) &&
// //     /^\d{13,19}$/.test(receipt.replace(/[^0-9]/g, ""))
// //   );

// // export function settlementNotice(result) {
// //   const messages = {
// //     Sent: " PDF invoice accepted by the mail server.",
// //     AlreadySent: " The invoice was sent earlier. No duplicate email was sent.",
// //     Failed: " Invoice email failed; check delivery before retrying.",
// //     Unavailable:
// //       " No linked active account email; download the invoice instead.",
// //     Sending: " Invoice send already in progress; check its status.",
// //     Unknown:
// //       " Invoice delivery is uncertain; check its status before retrying.",
// //   };
// //   return `${result?.message || "Saved."}${result?.invoiceError ? ` ${result.invoiceError}` : messages[result?.invoiceStatus] || ""}`;
// // }

// // export function useSettlementOperations(onNotice) {
// //   const [apply] = useApplySettlementMutation();
// //   const active = useRef(new Map());
// //   const [pending, setPending] = useState([]);
// //   const mounted = useRef(false);
// //   const noticeRef = useRef(onNotice);
// //   noticeRef.current = onNotice;
// //   useEffect(() => {
// //     mounted.current = true;
// //     return () => {
// //       mounted.current = false;
// //     };
// //   }, []);
// //   const publish = () => {
// //     if (mounted.current) setPending([...active.current.values()]);
// //   };
// //   const keyFor = (kind, referenceId) => `${kind}:${referenceId}`;
// //   const isPending = (kind, referenceId) =>
// //     active.current.has(keyFor(kind, referenceId));
// //   const start = (payload, onResolved) => {
// //     const key = keyFor(payload.kind, payload.referenceId);
// //     if (active.current.has(key)) return false;
// //     active.current.set(key, {
// //       kind: payload.kind,
// //       referenceId: payload.referenceId,
// //       action: payload.action,
// //     });
// //     publish();
// //     void (async () => {
// //       let result,
// //         failure,
// //         failed = false;
// //       try {
// //         result = await apply(payload).unwrap();
// //       } catch (err) {
// //         failed = true;
// //         failure = errorMessage(err);
// //       } finally {
// //         active.current.delete(key);
// //         publish();
// //       }
// //       if (!mounted.current) return;
// //       if (failed) {
// //         noticeRef.current(`${payload.referenceId}: ${failure}`, true);
// //       } else {
// //         noticeRef.current(
// //           `${payload.referenceId}: ${settlementNotice(result)}`,
// //           ["Failed", "Unavailable", "Unknown", "Sending"].includes(
// //             result?.invoiceStatus,
// //           ),
// //         );
// //       }
// //       onResolved?.(result, failed ? failure : null);
// //     })();
// //     return true;
// //   };
// //   return { pending, isPending, start };
// // }

// // export function SettlementProgress({ operations }) {
// //   if (!operations.pending.length) return null;
// //   return (
// //     <div
// //       role="status"
// //       aria-live="polite"
// //       className="mb-4 rounded-2xl border border-outline-variant/50 bg-white p-3 sm:p-4 shadow-sm"
// //     >
// //       <div className="flex items-start gap-3">
// //         <span
// //           aria-hidden="true"
// //           className="mt-1 h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-primary/25 border-t-primary motion-reduce:animate-none"
// //         />
// //         <div className="min-w-0 flex-1">
// //           <p className="text-sm font-semibold text-deep-wood">
// //             {operations.pending.length === 1
// //               ? "Reservation action in progress"
// //               : `${operations.pending.length} reservation actions in progress`}
// //           </p>
// //           <p className="mt-1 text-xs text-deep-wood/70">
// //             You can continue using the dashboard. Payment and completion status
// //             will refresh from the server; invoice delivery may take longer. Keep
// //             this page open.
// //           </p>
// //           <div className="mt-2 flex flex-wrap gap-1.5">
// //             {operations.pending.map((item) => (
// //               <span
// //                 key={`${item.kind}:${item.referenceId}`}
// //                 className="rounded-md bg-surface-container-high/60 px-2 py-1 text-xs font-medium text-deep-wood break-all"
// //               >
// //                 {item.referenceId} ·{" "}
// //                 {item.action === "complete"
// //                   ? item.kind === "stay"
// //                     ? "Checkout"
// //                     : "Dining completion"
// //                   : item.action === "bill"
// //                     ? "Final bill"
// //                     : "Payment"}
// //               </span>
// //             ))}
// //           </div>
// //         </div>
// //       </div>
// //     </div>
// //   );
// // }

// // export function useSettlementLookup(kind, reservations) {
// //   const references = [
// //     ...new Set(reservations.map((r) => r.referenceId).filter(Boolean)),
// //   ].sort();
// //   const { currentData, isError, isFetching, refetch } =
// //     useGetSettlementStatesQuery(
// //       { kind, references },
// //       {
// //         skip: references.length === 0,
// //         skipPollingIfUnfocused: true, pollingInterval: 30000, refetchOnFocus: true,
// //         refetchOnMountOrArgChange: true,
// //       },
// //     );
// //   const byReference = useMemo(
// //     () =>
// //       Object.fromEntries(
// //         (Array.isArray(currentData) ? currentData : []).map((r) => [
// //           r.referenceId,
// //           r,
// //         ]),
// //       ),
// //     [currentData],
// //   );
// //   return { byReference, isError, isFetching, refetch };
// // }

// // export function SettlementPaymentCell({
// //   kind,
// //   reservation,
// //   state,
// //   unavailable,
// //   disabled,
// //   onOpen,
// // }) {
// //   if (!state || unavailable)
// //     return (
// //       <p className="text-[10px] text-amber-800 mt-1">
// //         {unavailable ? "Payment data unavailable" : "Loading payment…"}
// //       </p>
// //     );
// //   const isPaid = paid(state);
// //   const canCollect =
// //     collectable(kind, reservation) &&
// //     !isPaid &&
// //     state.paymentStatus !== "Reconcile";
// //   return (
// //     <div className="min-w-[120px] space-y-1.5 mt-1.5">
// //       {kind === "dining" && (
// //         <>
// //           <p className="font-sans tabular-nums font-bold text-[13px] text-deep-wood whitespace-nowrap">
// //             {state.amount == null
// //               ? "Not billed"
// //               : money(state.amount, state.currency)}
// //           </p>
// //           <p className="text-[11px] font-medium text-deep-wood/60">
// //             Pay On Resort
// //           </p>
// //         </>
// //       )}
// //       <div className="flex flex-wrap items-center gap-1.5">
// //         <span
// //           className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border whitespace-nowrap ${
// //             isPaid
// //               ? "bg-emerald-50 text-emerald-700 border-emerald-200"
// //               : "bg-amber-50 text-amber-800 border-amber-200"
// //           }`}
// //         >
// //           <span
// //             className={`w-1.5 h-1.5 rounded-full shrink-0 ${
// //               isPaid ? "bg-emerald-500" : "bg-amber-500"
// //             }`}
// //           />
// //           {state.paymentStatus}
// //         </span>
// //         {isPaid && (
// //           <span className="text-[11px] font-medium text-deep-wood/75 whitespace-nowrap">
// //             {state.amount === 0
// //               ? "No charge"
// //               : methodName(state.collectionMethod)}
// //           </span>
// //         )}
// //       </div>
// //       {kind === "dining" && isPaid && state.receiptReference && (
// //         <p className="text-[10px] font-mono text-deep-wood/55 break-all">
// //           Ref: {state.receiptReference}
// //         </p>
// //       )}
// //       {state.paymentStatus === "Reconcile" && (
// //         <p className="text-[10px] text-amber-800 font-medium">
// //           Staff reconciliation required.
// //         </p>
// //       )}
// //       {canCollect && (
// //         <div className="flex flex-wrap gap-1.5 pt-0.5">
// //           {kind === "dining" &&
// //             reservation.status === "Seated" &&
// //             state.amount == null && (
// //               <button
// //                 type="button"
// //                 disabled={disabled}
// //                 className={button}
// //                 onClick={() => onOpen(reservation, "bill")}
// //               >
// //                 Set Bill
// //               </button>
// //             )}
// //           <button
// //             type="button"
// //             disabled={disabled}
// //             className={`${button} bg-primary/10 text-primary whitespace-nowrap`}
// //             onClick={() => onOpen(reservation, "pay")}
// //           >
// //             Pay On Resort
// //           </button>
// //         </div>
// //       )}
// //     </div>
// //   );
// // }

// // // The API returns a base64 PDF for both reservation types. Reject a stale HTML response.
// // function invoicePdf(result, referenceId) {
// //   const encoded = result?.pdfBase64;
// //   if (typeof encoded !== "string" || !encoded.startsWith("JVBERi0") || encoded.length > 6666668)
// //     throw new Error("Invalid PDF");
// //   const bytes = Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0));
// //   if (bytes.length < 100 || bytes.length > 5000000) throw new Error("Invalid PDF size");
// //   return {
// //     blob: new Blob([bytes], { type: "application/pdf" }),
// //     filename: `Aviora-Invoice-${referenceId}.pdf`,
// //   };
// // }

// // function saveInvoicePdf(pdf) {
// //   const url = URL.createObjectURL(pdf.blob);
// //   const link = document.createElement("a");
// //   try {
// //     link.href = url;
// //     link.download = pdf.filename;
// //     document.body.appendChild(link);
// //     link.click();
// //   } finally {
// //     link.remove();
// //     window.setTimeout(() => URL.revokeObjectURL(url), 30000);
// //   }
// // }

// // // Opening the PDF does not mark it sent or run settlement again.
// // function DiningPdfPreview({ pdf, onClose }) {
// //   const dialog = useRef(null);
// //   const frame = useRef(null);
// //   useEffect(() => {
// //     const element = dialog.current;
// //     const viewer = frame.current;
// //     const url = URL.createObjectURL(pdf.blob);
// //     viewer.src = url;
// //     element.showModal();
// //     return () => {
// //       element.close();
// //       viewer.removeAttribute("src");
// //       URL.revokeObjectURL(url);
// //     };
// //   }, [pdf]);
// //   return createPortal(
// //     <dialog
// //       ref={dialog}
// //       aria-label="Table Voucher PDF"
// //       onCancel={(event) => {
// //         event.preventDefault();
// //         onClose();
// //       }}
// //       className="m-auto w-[94vw] max-w-4xl max-h-[95vh] overflow-y-auto rounded-xl border border-outline-variant bg-white p-0 shadow-xl backdrop:bg-black/50"
// //     >
// //       <div className="flex flex-wrap items-center gap-2 p-3">
// //         <strong className="break-all mr-auto text-sm text-deep-wood">{pdf.filename}</strong>
// //         <button type="button" className={button}
// //           onClick={() => {
// //             try { frame.current.contentWindow.focus(); frame.current.contentWindow.print(); }
// //             catch { saveInvoicePdf(pdf); }
// //           }}>
// //           Print
// //         </button>
// //         <button type="button" className={button} onClick={() => saveInvoicePdf(pdf)}>
// //           Download PDF
// //         </button>
// //         <button type="button" className={button} onClick={onClose}>Close</button>
// //       </div>
// //       <iframe ref={frame} title="Dining invoice PDF" className="block h-[72vh] sm:h-[78vh] w-full border-0" />
// //     </dialog>,
// //     document.body,
// //   );
// // }

// // export function SettlementInvoiceActions({
// //   kind,
// //   reservation,
// //   state,
// //   onNotice,
// //   settlementPending = false,
// //   unpaidVoucher = null,
// // }) {
// //   const [sendInvoice, { isLoading: sending }] =
// //     useSendSettlementInvoiceMutation();
// //   const [getDocument, { isFetching: downloading }] =
// //     useLazyGetSettlementInvoiceDocumentQuery();
// //   const isDining = kind === "dining";
// //   const referenceId = reservation.referenceId;
// //   const sendingRef = useRef(false);
// //   const [preview, setPreview] = useState(null);
// //   if (!paid(state)) {
// //     if (!isDining || settlementPending || (!state && collectable(kind, reservation))) return null;
// //     return unpaidVoucher;
// //   }
// //   if (isDining ? !collectable(kind, reservation) : !closed(kind, reservation)) return null;
// //   const status = state.invoiceStatus;
// //   const send = async () => {
// //     if (settlementPending || sending || sendingRef.current || !state.canEmail || status === "Sending") return;
// //     if (
// //       status === "Sent" &&
// //       !window.confirm(
// //         "Resend the invoice PDF to the linked account email? This sends one additional email and leaves the payment and reservation unchanged.",
// //       )
// //     )
// //       return;
// //     if (
// //       status === "Failed" &&
// //       !window.confirm(
// //         "Check whether the previous invoice reached the guest before retrying. SMTP failures can have uncertain delivery. Send again?",
// //       )
// //     )
// //       return;
// //     sendingRef.current = true;
// //     try {
// //       const result = await sendInvoice({
// //         kind,
// //         referenceId: reservation.referenceId,
// //         resend: status === "Sent",
// //       }).unwrap();
// //       onNotice(settlementNotice(result), Boolean(result.invoiceError) || result.invoiceStatus !== "Sent");
// //     } catch (error) {
// //       onNotice(errorMessage(error), true);
// //     } finally {
// //       sendingRef.current = false;
// //     }
// //   };

// //   const openVoucher = async (showPreview) => {
// //     if (downloading) return;
// //     const query = getDocument({ kind, referenceId }, false);
// //     try {
// //       const result = await query.unwrap();
// //       const pdf = invoicePdf(result, referenceId);
// //       if (showPreview) setPreview({ ...pdf, referenceId });
// //       else saveInvoicePdf(pdf);
// //     } catch (error) {
// //       onNotice(error?.data?.message || "Could not load the Table Voucher PDF. Check the frontend connection and try again.", true);
// //     } finally {
// //       // The query uses keepUnusedDataFor: 0. Release the customer's PDF after saving.
// //       query.unsubscribe?.();
// //     }
// //   };
// //   return (
// //     <div className={isDining ? "dining-invoice-actions" : "flex flex-wrap items-center justify-end gap-1.5"}>
// //       {isDining && (
// //         <>
// //           <button
// //             type="button"
// //             disabled={downloading}
// //             className={`${button} bg-white text-deep-wood uppercase tracking-wider`}
// //             onClick={() => openVoucher(true)}
// //             aria-label={`View Table Voucher for ${referenceId}`}
// //           >
// //             <FileText size={13} aria-hidden="true" />
// //             Table Voucher
// //           </button>
// //           <button
// //             type="button"
// //             disabled={downloading}
// //             className={`${button} inline-flex items-center justify-center gap-1.5`}
// //             onClick={() => openVoucher(false)}
// //             title="Download the original Table Voucher invoice as a PDF"
// //             aria-label={`Download invoice PDF for ${referenceId}`}
// //           >
// //             <Download size={13} aria-hidden="true" />
// //             {downloading ? "Preparing…" : "Download Invoice"}
// //           </button>
// //           {preview?.referenceId === referenceId && (
// //             <DiningPdfPreview pdf={preview} onClose={() => setPreview(null)} />
// //           )}
// //         </>
// //       )}
// //       {settlementPending ? (
// //         <span className="text-[10px] font-semibold text-amber-800">
// //           Action in progress
// //         </span>
// //       ) : status === "Sent" ? (
// //         <span className="text-[10px] font-semibold text-emerald-700">
// //           Invoice sent
// //         </span>
// //       ) : status === "Sending" ? (
// //         <span className="text-[10px] text-amber-800">
// //           Delivery in progress / verify
// //         </span>
// //       ) : !state.canEmail ? (
// //         <span className="text-[10px] text-amber-800">No account email</span>
// //       ) : (
// //         <button
// //           type="button"
// //           disabled={sending}
// //           className={button}
// //           onClick={send}
// //         >
// //           {sending
// //             ? "Sending…"
// //             : status === "Failed"
// //               ? "Retry Invoice Email"
// //               : "Send Invoice Email"}
// //         </button>
// //       )}
// //       {!settlementPending &&
// //         status === "Sent" &&
// //         state.canEmail && (
// //           <button
// //             type="button"
// //             disabled={sending}
// //             className={button}
// //             onClick={send}
// //           >
// //             {isDining && <Mail size={13} aria-hidden="true" />}
// //             {sending ? "Sending…" : "Resend Invoice PDF"}
// //           </button>
// //         )}
// //       {!settlementPending && status === "Failed" && (
// //         <span className="text-[10px] text-amber-800">Email failed</span>
// //       )}
// //     </div>
// //   );
// // }

// // // Work in integer cents. Never send client-calculated change or use the cash
// // // handed to staff as the bill amount.
// // function roomCents(value) {
// //   const match = /^(\d{1,13})(?:\.(\d{1,2}))?$/.exec(String(value ?? "").trim());
// //   if (!match) return null;
// //   return Number(match[1]) * 100 + Number((match[2] || "").padEnd(2, "0"));
// // }

// // function roomPayment(state, method, entry) {
// //   const total = roomCents(state.amount);
// //   const settled = paid(state);
// //   const noCharge = total === 0;
// //   const via = settled ? (noCharge ? "waived" : state.collectionMethod || "recorded") : method;
// //   const received = settled
// //     ? (noCharge ? 0 : roomCents(state.amountTendered))
// //     : roomCents(entry);
// //   const cash = via === "cash";
// //   const amountOK = total !== null && (settled ||
// //     (received !== null && total > 0 && (cash ? received >= total : via === "card" && received === total)));
// //   const remaining = total === null ? null : settled ? 0 : Math.max(total - (received ?? 0), 0);
// //   const change = cash && received !== null && total !== null ? Math.max(received - total, 0) : null;
// //   const applied = total === null ? null : settled ? total : Math.min(received ?? 0, total);
// //   const issue = settled || entry === "" ? "" : received === null
// //     ? "Enter a positive amount with up to two decimal places."
// //     : !cash && received !== total ? "The card payment must match the invoice total exactly."
// //     : remaining > 0 ? "Full payment is required. Collect the remaining balance before confirming." : "";
// //   return { total, settled, via, cash, received, remaining, change, applied, amountOK, issue };
// // }

// // function StayCheckoutDialog({ target, onClose, operations }) {
// //   const { reservation, state, action } = target;
// //   const referenceId = reservation.referenceId;
// //   const currency = state.currency || "LKR";
// //   const closing = action === "complete";
// //   const modal = useRef(null);
// //   const paymentSection = useRef(null);
// //   const busy = useRef(false);
// //   const mounted = useRef(false);
// //   const [method, setMethod] = useState("cash");
// //   const [entry, setEntry] = useState("");
// //   const [confirmed, setConfirmed] = useState(false);
// //   const [failure, setFailure] = useState("");
// //   const pending = operations.isPending("stay", referenceId);
// //   const { currentData: full, isFetching, isError, refetch } =
// //     roomsApi.endpoints.getAdminBooking.useQuery(referenceId, { refetchOnMountOrArgChange: true });
// //   const calc = roomPayment(state, method, entry);
// //   const show = (cents) => cents == null ? "—" : money(cents / 100, currency);
// //   const detailsOK = full && full.referenceId === referenceId && full.status === reservation.status &&
// //     full.guest && full.nights > 0 && hasStayBreakdown(full) &&
// //     roomCents(full.finalTotal) === calc.total && full.currency?.trim() === currency &&
// //     state.paymentStatus !== "Reconcile" && (closing ? full.status === "Checked-In" : !calc.settled);
// //   const ready = detailsOK && !isError && (!isFetching || pending);
// //   const valid = ready && calc.amountOK && (calc.settled || confirmed) && !pending && !isFetching;
// //   useEffect(() => {
// //     const el = modal.current;
// //     const previous = document.body.style.overflow;
// //     mounted.current = true;
// //     document.body.style.overflow = "hidden";
// //     el.showModal();
// //     return () => {
// //       mounted.current = false;
// //       el.close();
// //       document.body.style.overflow = previous;
// //     };
// //   }, []);

// //   const submit = (event) => {
// //     event.preventDefault();
// //     if (!valid || busy.current) return;
// //     busy.current = true;
// //     setFailure("");
// //     const started = operations.start({
// //       kind: "stay", referenceId, action, currency, amount: calc.total / 100,
// //       confirmed: !calc.settled && confirmed,
// //       amountTendered: calc.settled ? null : calc.received / 100,
// //       collectionMethod: calc.settled ? null : calc.via,
// //     }, (_result, error) => {
// //       if (!mounted.current) return;
// //       busy.current = false;
// //       if (error) { setFailure(error); setConfirmed(false); }
// //       else onClose();
// //     });
// //     if (!started) {
// //       busy.current = false;
// //       setFailure("A staff action is already in progress. Refresh the reservation.");
// //     }
// //   };

// //   const hasReceiptAmounts = !calc.settled || calc.received !== null;
// //   const summary = [
// //     ...(hasReceiptAmounts ? [["Amount received", show(calc.received)]] : []),
// //     ...(hasReceiptAmounts && calc.cash ? [[calc.settled ? "Change returned" : "Change to return", show(calc.change)]] : []),
// //     [calc.settled ? "Amount paid" : "Applied to bill", show(calc.applied)],
// //     ["Balance due", show(calc.remaining)],
// //   ];

// //   return createPortal(
// //     <dialog ref={modal} aria-labelledby="stay-settlement-title"
// //       onCancel={(e) => { e.preventDefault(); onClose(); }}
// //       className="m-auto w-[98vw] max-w-[1160px] max-h-[96dvh] overflow-hidden rounded-2xl border border-outline-variant/50 bg-white p-0 text-deep-wood shadow-2xl backdrop:bg-black/55">
// //       <style>{`
// //         .av-room-form {max-height:95vh; max-height:95dvh; display:flex; flex-direction:column}
// //         .av-room-body {min-height:0; overflow:auto; overscroll-behavior:contain; display:grid; grid-template-columns:minmax(0,1fr); background:#f4f2ee}
// //         .av-room-paper {min-width:0; color:#111827; font:8.8pt/1.42 Arial,sans-serif; overflow-wrap:anywhere; background:#fff; padding:clamp(12px,2.1vw,28px); margin:clamp(5px,1.1vw,16px); box-shadow:0 1px 6px #38230917}
// //         .av-room-paper table {border-collapse:collapse; width:100%}
// //         .av-room-paper .num {text-align:right; font-variant-numeric:tabular-nums}
// //         .av-room-paper .av-room-totals {width:56%!important}
// //         .av-room-payment {min-width:0; background:white; padding:clamp(16px,2vw,24px); overflow-wrap:anywhere}
// //         .av-room-payment fieldset {min-inline-size:0}
// //         .av-room-payment input[type=text],.av-room-payment select {font-size:16px; max-width:100%}
// //         .av-room-paper .av-room-party>div,.av-room-paper .av-room-schedule>div {min-width:0}
// //         .av-room-paper .av-room-totals td {white-space:normal!important}
// //         .av-room-payment label {cursor:pointer}
// //         .av-room-paper .av-room-items {font-size:12px}
// //         @media(min-width:1080px) {
// //           .av-room-body {grid-template-columns:minmax(0,1fr) 344px; grid-template-rows:minmax(0,1fr); overflow:hidden}
// //           .av-room-paper,.av-room-payment {overflow:auto; min-height:0; overscroll-behavior:contain}
// //           .av-room-jump {display:none}
// //         }
// //         @media(max-width:740px) {
// //           .av-room-paper .av-room-totals {width:100%!important}
// //           .av-room-paper .av-room-party,.av-room-paper .av-room-schedule,.av-room-paper .av-room-footer,
// //           .av-room-paper .av-room-meta,.av-room-paper .av-room-header>div:first-child {flex-wrap:wrap; gap:10px!important; align-items:flex-start!important}
// //           .av-room-paper .av-room-schedule>div {flex:1 1 42%!important; padding:3px!important; border:0!important}
// //           .av-room-paper .av-room-party>div {flex:1 1 200px!important}
// //           .av-room-paper .av-room-meta>div,.av-room-paper .av-room-footer>div {min-width:0!important; max-width:100%}
// //           .av-room-paper .av-room-items,.av-room-paper .av-room-items tbody {display:block}
// //           .av-room-paper .av-room-items thead {position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%)}
// //           .av-room-paper .av-room-items tr {display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); border:1px solid #d1d5db; margin-bottom:6px}
// //           .av-room-paper .av-room-items td {display:block; border:0!important; padding:7px!important; text-align:left!important; white-space:normal!important; width:auto!important}
// //           .av-room-paper .av-room-items td:first-child {display:none}
// //           .av-room-paper .av-room-items td:nth-child(2) {grid-column:1/-1; background:#f5f5f5}
// //           .av-room-paper .av-room-items td::before {display:block; font:600 10px Arial,sans-serif; color:#58616f; padding-bottom:4px}
// //           .av-room-paper .av-room-items td:nth-child(3)::before {content:"Duration"}
// //           .av-room-paper .av-room-items td:nth-child(4)::before {content:"Rate"}
// //           .av-room-paper .av-room-items td:nth-child(5)::before {content:"Total"}
// //         }
// //         @media(max-width:420px) {
// //           .av-room-paper .av-room-items tr {grid-template-columns:1fr}
// //           .av-room-paper .av-room-items td:nth-child(n+3) {display:flex; justify-content:space-between; gap:8px}
// //           .av-room-paper .av-room-header>div:first-child>div:last-child>div {font-size:22pt!important}
// //         }
// //         @media(max-height:460px) {
// //           .av-room-jump {display:inline-block}
// //           .av-room-form {display:block; overflow:auto}
// //           .av-room-body {display:block; overflow:visible}
// //         }
// //       `}</style>
// //       <form onSubmit={submit} className="av-room-form" noValidate>
// //         <header className="flex flex-wrap items-center gap-2 border-b border-black/10 px-4 py-3 sm:px-6">
// //           <div className="mr-auto min-w-0">
// //             <h2 id="stay-settlement-title" className="font-serif font-bold text-xl sm:text-2xl">
// //               {closing ? "Checkout & Payment" : "Pay On Resort"}
// //             </h2>
// //             <p className="text-xs text-deep-wood/70">{referenceId} · Room invoice preview</p>
// //           </div>
// //           {ready && <button type="button" className="av-room-jump text-sm font-bold text-primary p-2"
// //             onClick={() => { paymentSection.current?.scrollIntoView({block:"start"}); paymentSection.current?.focus({preventScroll:true}); }}>
// //             Payment ↓
// //           </button>}
// //           <button type="button" aria-label="Close invoice" onClick={onClose}
// //             className="rounded-full hover:bg-black/5 text-2xl w-10 h-10">×</button>
// //         </header>
// //         {!ready ? <div className="p-6 text-sm" role="status">
// //           {isFetching || pending ? (pending ? "Processing your request…" : "Loading the itemized invoice…")
// //             : <><p>{isError ? "Unable to load the invoice." : "Booking details or totals have changed. Close and refresh the dashboard before continuing."}</p>
// //               {isError && <button type="button" onClick={refetch} className={button}>Retry</button>}</>}
// //         </div> :
// //         <div className="av-room-body">
// //           <article className="av-room-paper" aria-label="Itemized room invoice" tabIndex={0}>
// //             <StayVoucher booking={full} isAdmin settlement={{
// //               rows: summary, method: methodName(calc.via),
// //               status: calc.settled ? state.paymentStatus : "Awaiting confirmation"
// //             }} />
// //           </article>
// //           <section className="av-room-payment" aria-label="Payment details" tabIndex={-1} ref={paymentSection}>
// //             <div className="rounded-xl bg-[#f7f4ef] px-4 py-3 mb-4">
// //               <p className="text-xs font-medium text-deep-wood/70">Invoice total · {currency}</p>
// //               <p className="text-2xl font-serif font-bold tabular-nums">{show(calc.total)}</p>
// //             </div>
// //             <fieldset disabled={pending} className="space-y-4 text-sm">
// //               {calc.settled ? (
// //                 <p className="rounded-lg bg-emerald-50 p-3 text-emerald-900">
// //                   {calc.total === 0 ? "No charge." : "Payment already recorded. Do not collect payment again."}
// //                 </p>
// //               ) : <>
// //                 <label className="block space-y-1.5">
// //                   <span className="font-semibold">Payment method</span>
// //                   <select className={inputClass} value={method} onChange={(e) => {
// //                     setMethod(e.target.value); setEntry(""); setConfirmed(false); setFailure("");
// //                   }}>
// //                     <option value="cash">Cash at Resort</option>
// //                     <option value="card">Card at Resort</option>
// //                   </select>
// //                 </label>
// //                 <label className="block space-y-1.5">
// //                   <span className="font-semibold">Amount received ({currency})</span>
// //                   <input type="text" inputMode="decimal" autoComplete="off" maxLength={16} required
// //                     className={inputClass + " tabular-nums"} value={entry} placeholder="0.00"
// //                     aria-invalid={Boolean(calc.issue)} aria-describedby="stay-amount-hint"
// //                     onChange={(e) => { setEntry(e.target.value); setConfirmed(false); setFailure(""); }} />
// //                 </label>
// //                 <p id="stay-amount-hint" className={calc.issue ? "text-red-800 text-xs" : "text-xs text-deep-wood/70"}>
// //                   {calc.issue || (calc.cash ? "Enter the cash handed to you before returning change."
// //                     : "Record only the exact approved amount. This does not charge the card. Never enter card details.")}
// //                 </p>
// //               </>}
// //               <dl aria-live="polite" aria-atomic="true" className="border-y border-black/10 py-3 space-y-2">
// //                 {summary.map(([name, value]) => <div key={name} className="flex flex-wrap justify-between gap-x-2">
// //                   <dt>{name}</dt><dd className="font-bold tabular-nums text-right">{value}</dd>
// //                 </div>)}
// //               </dl>
// //               {!calc.settled && <label className="flex gap-2 items-start text-sm">
// //                 <input type="checkbox" className="mt-0.5 w-4 h-4 shrink-0 accent-primary"
// //                   checked={confirmed} disabled={!calc.amountOK} onChange={(e) => setConfirmed(e.target.checked)} />
// //                 <span>{calc.change > 0 ? "I verified full payment and returned the change." : "I verified full payment."}</span>
// //               </label>}
// //               <p className="rounded-xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-950">
// //                 {!state.canEmail ? "No linked active email. Download the invoice after checkout."
// //                   : closing || full.status === "Checked-Out" ?
// //                     "The final PDF will be emailed after checkout. A delivery failure will not reverse payment."
// //                     : "Payment will be saved now. The final PDF will be emailed at checkout."}
// //               </p>
// //             </fieldset>
// //           </section>
// //         </div>}
// //         {failure && <p role="alert" className="px-4 py-2 bg-red-50 text-red-800 text-sm">{failure}</p>}
// //         <footer className="flex flex-wrap justify-end gap-2 border-t border-black/10 px-3 py-3 sm:px-6">
// //           <button type="button" className="rounded-xl border border-outline-variant px-3 py-2 text-sm font-semibold" onClick={onClose}>
// //             {pending ? "Continue in Dashboard" : "Cancel"}
// //           </button>
// //           <button type="submit" disabled={!valid} className="rounded-xl min-h-[44px] bg-primary text-white px-4 py-2 text-sm font-semibold disabled:opacity-40">
// //             {pending ? "Processing…" : closing ? "Confirm Checkout" : "Confirm Payment"}
// //           </button>
// //         </footer>
// //       </form>
// //     </dialog>, document.body,
// //   );
// // }

// // export function SettlementDialog(props) {
// //   return props.kind === "stay"
// //     ? <StayCheckoutDialog key={props.target.reservation.referenceId} {...props} />
// //     : <DiningSettlementDialog {...props} />;
// // }

// // function DiningSettlementDialog({ kind, target, onClose, operations }) {
// //   const { reservation, state, action } = target;
// //   const [amountText, setAmountText] = useState(
// //     state.amount == null ? "" : String(state.amount),
// //   );
// //   const [method, setMethod] = useState("cash");
// //   const [receipt, setReceipt] = useState("");
// //   const [confirmed, setConfirmed] = useState(false);
// //   const [error, setError] = useState("");
// //   const isLoading = operations.isPending(kind, reservation.referenceId);
// //   const busy = useRef(false);
// //   const mounted = useRef(false);
// //   const dialog = useRef(null);
// //   const currency = state.currency || "LKR";
// //   const isPaid = paid(state);
// //   const billOnly = action === "bill";
// //   const requiresReceipt = !billOnly && !isPaid;
// //   const editable = kind === "dining" && state.amount == null;
// //   const amount = Number(amountText);
// //   const validAmount =
// //     amountText.trim() !== "" &&
// //     /^\d+(\.\d{1,2})?$/.test(amountText) &&
// //     Number.isFinite(amount) &&
// //     amount >= 0 &&
// //     (kind !== "dining" || amount <= 10000000);
// //   const methodToSend = amount === 0 ? "waived" : method;
// //   const title = billOnly
// //     ? "Set Final Dining Bill"
// //     : action === "complete"
// //       ? kind === "stay"
// //         ? "Checkout & Payment"
// //         : "Complete Dining & Payment"
// //       : "Pay On Resort";
// //   const valid =
// //     validAmount &&
// //     state.paymentStatus !== "Reconcile" &&
// //     (!requiresReceipt || (confirmed && receiptValid(receipt.trim())));
// //   useEffect(() => {
// //     mounted.current = true;
// //     const previous = document.activeElement;
// //     dialog.current?.focus();
// //     return () => {
// //       mounted.current = false;
// //       if (previous instanceof HTMLElement && document.contains(previous))
// //         previous.focus();
// //     };
// //   }, []);
// //   const handleKey = (event) => {
// //     if (event.key === "Escape") {
// //       event.preventDefault();
// //       onClose();
// //     }
// //     if (event.key === "Tab") {
// //       const items = [
// //         ...(dialog.current?.querySelectorAll(
// //           'button:not(:disabled), input:not(:disabled), select:not(:disabled), [tabindex="0"]',
// //         ) || []),
// //       ];
// //       if (!items.length) return;
// //       if (
// //         event.shiftKey &&
// //         (document.activeElement === items[0] ||
// //           document.activeElement === dialog.current)
// //       ) {
// //         event.preventDefault();
// //         items.at(-1).focus();
// //       } else if (!event.shiftKey && document.activeElement === items.at(-1)) {
// //         event.preventDefault();
// //         items[0].focus();
// //       }
// //     }
// //   };
// //   const submit = (event) => {
// //     event.preventDefault();
// //     if (!valid || busy.current || isLoading) return;
// //     busy.current = true;
// //     setError("");
// //     const started = operations.start(
// //       {
// //         kind,
// //         referenceId: reservation.referenceId,
// //         action,
// //         amount,
// //         currency,
// //         confirmed: requiresReceipt && confirmed,
// //         receiptReference: requiresReceipt ? receipt.trim() : null,
// //         collectionMethod: requiresReceipt ? methodToSend : null,
// //       },
// //       (_result, failure) => {
// //         if (!mounted.current) return;
// //         busy.current = false;
// //         if (failure) setError(failure);
// //         else onClose();
// //       },
// //     );
// //     if (!started) {
// //       busy.current = false;
// //       setError("This reservation already has an action in progress.");
// //     }
// //   };
// //   return createPortal(
// //     <div
// //       className="fixed inset-0 z-[150] bg-black/55 flex items-center justify-center p-3 sm:p-5"
// //       onKeyDown={handleKey}
// //     >
// //       <form
// //         ref={dialog}
// //         tabIndex={-1}
// //         role="dialog"
// //         aria-modal="true"
// //         aria-labelledby="settlement-title"
// //         onSubmit={submit}
// //         className="w-full min-w-0 max-w-lg max-h-[90vh] supports-[height:100dvh]:max-h-[90dvh] overflow-y-auto overscroll-contain rounded-2xl bg-white p-4 sm:p-6 shadow-2xl space-y-4 focus:outline-none"
// //       >
// //         <div>
// //           <h2
// //             id="settlement-title"
// //             className="font-heading text-xl sm:text-2xl font-bold text-deep-wood"
// //           >
// //             {title}
// //           </h2>
// //           <p className="text-xs text-deep-wood/60 mt-1">
// //             {reservation.referenceId} ·{" "}
// //             {kind === "stay" ? "Accommodation" : "Dining"}
// //           </p>
// //         </div>
// //         <div className="bg-surface-container-high/50 rounded-xl p-4">
// //           <label
// //             htmlFor="settlement-amount"
// //             className="block text-xs text-deep-wood/70 mb-2"
// //           >
// //             {kind === "dining"
// //               ? "Final POS bill total (including taxes)"
// //               : "Reservation total"}
// //           </label>
// //           {editable ? (
// //             <input
// //               id="settlement-amount"
// //               type="text"
// //               inputMode="decimal"
// //               required
// //               maxLength={12}
// //               value={amountText}
// //               onChange={(e) => setAmountText(e.target.value)}
// //               disabled={isLoading}
// //               className={inputClass}
// //               placeholder="0.00"
// //             />
// //           ) : (
// //             <p
// //               id="settlement-amount"
// //               className="font-heading text-2xl font-bold text-deep-wood break-words"
// //             >
// //               {money(amount, currency)}
// //             </p>
// //           )}
// //           <p className="mt-1 text-xs text-deep-wood/60">
// //             {currency} ·{" "}
// //             {isPaid
// //               ? "Already settled; no additional payment will be recorded."
// //               : kind === "dining"
// //                 ? "Use the actual bill from the restaurant, not an estimated menu price."
// //                 : "Confirm receipt of the full outstanding amount."}
// //           </p>
// //         </div>
// //         {state.paymentStatus === "Reconcile" && (
// //           <p role="alert" className="text-sm text-red-800">
// //             Payment records require manual reconciliation before completing this
// //             reservation.
// //           </p>
// //         )}
// //         {requiresReceipt && (
// //           <>
// //             {amount > 0 && (
// //               <label className="block text-sm font-semibold text-deep-wood">
// //                 Payment received via
// //                 <select
// //                   className={`${inputClass} mt-1`}
// //                   value={method}
// //                   onChange={(e) => setMethod(e.target.value)}
// //                   disabled={isLoading}
// //                 >
// //                   <option value="cash">Cash at Resort</option>
// //                   <option value="card">Card at Resort</option>
// //                 </select>
// //               </label>
// //             )}
// //             <label className="block text-sm font-semibold text-deep-wood">
// //               {amount === 0
// //                 ? "No-charge approval reference"
// //                 : "Receipt / terminal transaction reference"}
// //               <input
// //                 required
// //                 maxLength={80}
// //                 className={`${inputClass} mt-1`}
// //                 value={receipt}
// //                 onChange={(e) => setReceipt(e.target.value)}
// //                 placeholder="e.g. REC-2026-0021"
// //                 disabled={isLoading}
// //               />
// //             </label>
// //             <p className="text-xs text-deep-wood/60">
// //               Never enter card numbers, expiry dates or CVC. This action records
// //               a receipt; it does not charge a card.
// //             </p>
// //             <label className="flex items-start gap-3 p-3 rounded-xl border border-outline-variant/50 bg-surface-container-high/40 text-sm text-deep-wood">
// //               <input
// //                 type="checkbox"
// //                 required
// //                 checked={confirmed}
// //                 onChange={(e) => setConfirmed(e.target.checked)}
// //                 disabled={isLoading}
// //                 className="mt-0.5 h-4 w-4 accent-primary shrink-0"
// //               />
// //               {amount === 0
// //                 ? "I confirm that the no-charge bill has been approved."
// //                 : "I confirm that the full payment has been received and verified."}
// //             </label>
// //           </>
// //         )}
// //         {billOnly ? (
// //           <p className="text-xs text-deep-wood/70">
// //             The bill becomes outstanding until payment is recorded. A finalized
// //             bill cannot be edited here; verify the amount before saving.
// //           </p>
// //         ) : (
// //           (kind === "dining" || action === "complete" || closed(kind, reservation)) && (
// //             <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
// //               {!state.canEmail
// //                 ? "No linked active account email. Download the invoice PDF from the dashboard after settlement."
// //                 : kind !== "dining"
// //                   ? "The invoice PDF will be emailed after checkout. Email failure will not reverse settlement."
// //                   : state.invoiceStatus === "Sent"
// //                     ? "The invoice was sent earlier. Completing dining will not email it again."
// //                     : ["Failed", "Unavailable", "Sending"].includes(state.invoiceStatus)
// //                       ? "Verify the earlier email attempt before retrying it from the dashboard."
// //                       : "Confirming payment emails the Table Voucher PDF to the linked account. If the email fails, the payment stays recorded."}
// //             </p>
// //           )
// //         )}
// //         {error && (
// //           <p
// //             role="alert"
// //             className="rounded-xl bg-red-50 p-3 text-sm text-red-800"
// //           >
// //             {error}
// //           </p>
// //         )}
// //         {isLoading && (
// //           <div
// //             role="status"
// //             className="rounded-xl border border-outline-variant/50 bg-surface-container-high/40 p-3 text-xs text-deep-wood"
// //           >
// //             <p className="font-semibold">Processing your request…</p>
// //             <p className="mt-1">
// //               You can close this dialog and continue working. Closing it does
// //               not cancel the request. The dashboard will notify you when the
// //               server reports the result.
// //             </p>
// //           </div>
// //         )}
// //         <div className="flex flex-col-reverse sm:flex-row sm:flex-wrap gap-2 justify-end">
// //           <button
// //             type="button"
// //             onClick={onClose}
// //             className="rounded-xl border border-outline-variant px-4 py-2.5 text-sm font-semibold"
// //           >
// //             {isLoading ? "Continue in Dashboard" : "Cancel"}
// //           </button>
// //           <button
// //             type="submit"
// //             disabled={!valid || isLoading}
// //             className="min-h-[44px] rounded-xl bg-primary text-white px-4 py-2.5 text-sm font-semibold disabled:opacity-40"
// //           >
// //             {isLoading
// //               ? "Processing…"
// //               : billOnly
// //                 ? "Save Final Bill"
// //                 : action === "complete"
// //                   ? kind === "stay"
// //                     ? "Confirm Checkout"
// //                     : isPaid ? "Complete Dining" : "Confirm Payment & Complete"
// //                   : "Confirm Payment"}
// //           </button>
// //         </div>
// //       </form>
// //     </div>,
// //     document.body,
// //   );
// // }


// import { useMemo, useRef, useState, useEffect } from "react";
// import { createPortal } from "react-dom";
// import { StayVoucher, TableVoucher, TableDocuments, hasStayBreakdown } from "../documents/ReservationDocuments";
// import { Download, FileText, Mail } from "lucide-react";
// import {
//   roomsApi,
//   useApplySettlementMutation,
//   useGetSettlementStatesQuery,
//   useSendSettlementInvoiceMutation,
//   useLazyGetSettlementInvoiceDocumentQuery,
// } from "../../features/rooms/roomsApi";

// const money = (amount, currency = "LKR") =>
//   `${currency === "LKR" ? "Rs." : currency} ${Number(amount).toLocaleString("en-LK", { minacimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
// const button =
//   "rounded-lg border border-outline-variant/50 px-2.5 py-1.5 text-[10px] font-bold hover:bg-surface-container-high disabled:opacity-40 disabled:cursor-not-allowed transition-colors";
// const paid = (state) => ["Paid", "No charge"].includes(state?.paymentStatus);
// const closed = (kind, reservation) =>
//   kind === "stay"
//     ? reservation.status === "Checked-Out"
//     : reservation.status === "Completed";
// const collectable = (kind, reservation) =>
//   kind === "stay"
//     ? ["Confirmed", "Checked-In", "Checked-Out"].includes(reservation.status)
//     : ["Seated", "Completed"].includes(reservation.status);
// const methodName = (method) =>
//   ({
//     cash: "Cash at Resort",
//     card: "Card at Resort",
//     waived: "No charge",
//     recorded: "Recorded receipt",
//   })[method] || "Recorded receipt";
// const inputClass =
//   "min-w-0 w-full rounded-xl border border-outline-variant bg-white px-3 py-2.5 text-base sm:text-sm text-deep-wood focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary";
// const errorMessage = (error) =>
//   error?.data?.message ||
//   "The action could not be confirmed. Refresh the reservation before retrying.";
// export function settlementNotice(result) {
//   const messages = {
//     Sent: " PDF invoice accepted by the mail server.",
//     AlreadySent: " The invoice was sent earlier. No duplicate email was sent.",
//     Failed: " Invoice email failed; check delivery before retrying.",
//     Unavailable:
//       " No linked active account email; download the invoice instead.",
//     Sending: " Invoice send already in progress; check its status.",
//     Unknown:
//       " Invoice delivery is uncertain; check its status before retrying.",
//   };
//   return `${result?.message || "Saved."}${result?.invoiceError ? ` ${result.invoiceError}` : messages[result?.invoiceStatus] || ""}`;
// }

// export function useSettlementOperations(onNotice) {
//   const [apply] = useApplySettlementMutation();
//   const active = useRef(new Map());
//   const [pending, setPending] = useState([]);
//   const mounted = useRef(false);
//   const noticeRef = useRef(onNotice);
//   noticeRef.current = onNotice;
//   useEffect(() => {
//     mounted.current = true;
//     return () => {
//       mounted.current = false;
//     };
//   }, []);
//   const publish = () => {
//     if (mounted.current) setPending([...active.current.values()]);
//   };
//   const keyFor = (kind, referenceId) => `${kind}:${referenceId}`;
//   const isPending = (kind, referenceId) =>
//     active.current.has(keyFor(kind, referenceId));
//   const start = (payload, onResolved) => {
//     const key = keyFor(payload.kind, payload.referenceId);
//     if (active.current.has(key)) return false;
//     active.current.set(key, {
//       kind: payload.kind,
//       referenceId: payload.referenceId,
//       action: payload.action,
//     });
//     publish();
//     void (async () => {
//       let result,
//         failure,
//         failed = false;
//       try {
//         result = await apply(payload).unwrap();
//       } catch (err) {
//         failed = true;
//         failure = errorMessage(err);
//       } finally {
//         active.current.delete(key);
//         publish();
//       }
//       if (!mounted.current) return;
//       if (failed) {
//         noticeRef.current(`${payload.referenceId}: ${failure}`, true);
//       } else {
//         noticeRef.current(
//           `${payload.referenceId}: ${settlementNotice(result)}`,
//           ["Failed", "Unavailable", "Unknown", "Sending"].includes(
//             result?.invoiceStatus,
//           ),
//         );
//       }
//       onResolved?.(result, failed ? failure : null);
//     })();
//     return true;
//   };
//   return { pending, isPending, start };
// }

// export function SettlementProgress({ operations }) {
//   if (!operations.pending.length) return null;
//   return (
//     <div
//       role="status"
//       aria-live="polite"
//       className="mb-4 rounded-2xl border border-outline-variant/50 bg-white p-3 sm:p-4 shadow-sm"
//     >
//       <div className="flex items-start gap-3">
//         <span
//           aria-hidden="true"
//           className="mt-1 h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-primary/25 border-t-primary motion-reduce:animate-none"
//         />
//         <div className="min-w-0 flex-1">
//           <p className="text-sm font-semibold text-deep-wood">
//             {operations.pending.length === 1
//               ? "Reservation action in progress"
//               : `${operations.pending.length} reservation actions in progress`}
//           </p>
//           <p className="mt-1 text-xs text-deep-wood/70">
//             You can continue using the dashboard. Payment and completion status
//             will refresh from the server; invoice delivery may take longer. Keep
//             this page open.
//           </p>
//           <div className="mt-2 flex flex-wrap gap-1.5">
//             {operations.pending.map((item) => (
//               <span
//                 key={`${item.kind}:${item.referenceId}`}
//                 className="rounded-md bg-surface-container-high/60 px-2 py-1 text-xs font-medium text-deep-wood break-all"
//               >
//                 {item.referenceId} ·{" "}
//                 {item.action === "complete"
//                   ? item.kind === "stay"
//                     ? "Checkout"
//                     : "Dining completion"
//                   : item.action === "bill"
//                     ? "Final bill"
//                     : "Payment"}
//               </span>
//             ))}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// export function useSettlementLookup(kind, reservations) {
//   const references = [
//     ...new Set(reservations.map((r) => r.referenceId).filter(Boolean)),
//   ].sort();
//   const { currentData, isError, isFetching, refetch } =
//     useGetSettlementStatesQuery(
//       { kind, references },
//       {
//         skip: references.length === 0,
//         skipPollingIfUnfocused: true, pollingInterval: 30000, refetchOnFocus: true,
//         refetchOnMountOrArgChange: true,
//       },
//     );
//   const byReference = useMemo(
//     () =>
//       Object.fromEntries(
//         (Array.isArray(currentData) ? currentData : []).map((r) => [
//           r.referenceId,
//           r,
//         ]),
//       ),
//     [currentData],
//   );
//   return { byReference, isError, isFetching, refetch };
// }

// export function SettlementPaymentCell({
//   kind,
//   reservation,
//   state,
//   unavailable,
//   disabled,
//   onOpen,
// }) {
//   if (!state || unavailable)
//     return (
//       <p className="text-[10px] text-amber-800 mt-1">
//         {unavailable ? "Payment data unavailable" : "Loading payment…"}
//       </p>
//     );
//   const isPaid = paid(state);
//   const canCollect =
//     collectable(kind, reservation) &&
//     !isPaid &&
//     state.paymentStatus !== "Reconcile";
//   return (
//     <div className="min-w-[120px] space-y-1.5 mt-1.5">
//       {kind === "dining" && (
//         <>
//           <p className="font-sans tabular-nums font-bold text-[13px] text-deep-wood whitespace-nowrap">
//             {state.amount == null
//               ? "Not billed"
//               : money(state.amount, state.currency)}
//           </p>
//           <p className="text-[11px] font-medium text-deep-wood/60">
//             Pay On Resort
//           </p>
//         </>
//       )}
//       <div className="flex flex-wrap items-center gap-1.5">
//         <span
//           className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border whitespace-nowrap ${
//             isPaid
//               ? "bg-emerald-50 text-emerald-700 border-emerald-200"
//               : "bg-amber-50 text-amber-800 border-amber-200"
//           }`}
//         >
//           <span
//             className={`w-1.5 h-1.5 rounded-full shrink-0 ${
//               isPaid ? "bg-emerald-500" : "bg-amber-500"
//             }`}
//           />
//           {state.paymentStatus}
//         </span>
//         {isPaid && (
//           <span className="text-[11px] font-medium text-deep-wood/75 whitespace-nowrap">
//             {state.amount === 0
//               ? "No charge"
//               : methodName(state.collectionMethod)}
//           </span>
//         )}
//       </div>
//       {state.paymentStatus === "Reconcile" && (
//         <p className="text-[10px] text-amber-800 font-medium">
//           Staff reconciliation required.
//         </p>
//       )}
//       {canCollect && (
//         <div className="flex flex-wrap gap-1.5 pt-0.5">
//           {kind === "dining" &&
//             reservation.status === "Seated" &&
//             state.amount == null && (
//               <button
//                 type="button"
//                 disabled={disabled}
//                 className={button}
//                 onClick={() => onOpen(reservation, "bill")}
//               >
//                 Set Bill
//               </button>
//             )}
//           <button
//             type="button"
//             disabled={disabled}
//             className={`${button} bg-primary/10 text-primary whitespace-nowrap`}
//             onClick={() => onOpen(reservation, "pay")}
//           >
//             Pay On Resort
//           </button>
//         </div>
//       )}
//     </div>
//   );
// }

// // The API returns a base64 PDF for both reservation types. Reject a stale HTML response.
// function invoicePdf(result, referenceId) {
//   const encoded = result?.pdfBase64;
//   if (typeof encoded !== "string" || !encoded.startsWith("JVBERi0") || encoded.length > 6666668)
//     throw new Error("Invalid PDF");
//   const bytes = Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0));
//   if (bytes.length < 100 || bytes.length > 5000000) throw new Error("Invalid PDF size");
//   return {
//     blob: new Blob([bytes], { type: "application/pdf" }),
//     filename: `Aviora-Invoice-${referenceId}.pdf`,
//   };
// }

// function saveInvoicePdf(pdf) {
//   const url = URL.createObjectURL(pdf.blob);
//   const link = document.createElement("a");
//   try {
//     link.href = url;
//     link.download = pdf.filename;
//     document.body.appendChild(link);
//     link.click();
//   } finally {
//     link.remove();
//     window.setTimeout(() => URL.revokeObjectURL(url), 30000);
//   }
// }

// // Opening the PDF does not mark it sent or run settlement again.
// function DiningPdfPreview({ pdf, onClose }) {
//   const dialog = useRef(null);
//   const frame = useRef(null);
//   useEffect(() => {
//     const element = dialog.current;
//     const viewer = frame.current;
//     const url = URL.createObjectURL(pdf.blob);
//     viewer.src = url;
//     element.showModal();
//     return () => {
//       element.close();
//       viewer.removeAttribute("src");
//       URL.revokeObjectURL(url);
//     };
//   }, [pdf]);
//   return createPortal(
//     <dialog
//       ref={dialog}
//       aria-label="Table Voucher PDF"
//       onCancel={(event) => {
//         event.preventDefault();
//         onClose();
//       }}
//       className="m-auto w-[94vw] max-w-4xl max-h-[95vh] overflow-y-auto rounded-xl border border-outline-variant bg-white p-0 shadow-xl backdrop:bg-black/50"
//     >
//       <div className="flex flex-wrap items-center gap-2 p-3">
//         <strong className="break-all mr-auto text-sm text-deep-wood">{pdf.filename}</strong>
//         <button type="button" className={button}
//           onClick={() => {
//             try { frame.current.contentWindow.focus(); frame.current.contentWindow.print(); }
//             catch { saveInvoicePdf(pdf); }
//           }}>
//           Print
//         </button>
//         <button type="button" className={button} onClick={() => saveInvoicePdf(pdf)}>
//           Download PDF
//         </button>
//         <button type="button" className={button} onClick={onClose}>Close</button>
//       </div>
//       <iframe ref={frame} title="Dining invoice PDF" className="block h-[72vh] sm:h-[78vh] w-full border-0" />
//     </dialog>,
//     document.body,
//   );
// }

// export function SettlementInvoiceActions({
//   kind,
//   reservation,
//   state,
//   onNotice,
//   settlementPending = false,
//   unpaidVoucher = null,
// }) {
//   const [sendInvoice, { isLoading: sending }] =
//     useSendSettlementInvoiceMutation();
//   const [getDocument, { isFetching: downloading }] =
//     useLazyGetSettlementInvoiceDocumentQuery();
//   const isDining = kind === "dining";
//   const referenceId = reservation.referenceId;
//   const sendingRef = useRef(false);
//   const [preview, setPreview] = useState(null);
//   // A seated table may already have a saved bill or payment. The desk can
//   // preview it, while final download and delivery still require completion.
//   if (isDining && reservation.status === "Seated" && state?.amount != null && !settlementPending) {
//     const calc = roomPayment(state, "cash", "");
//     const display = cents => cents === null ? "—" : money(cents / 100, state.currency);
//     return <TableDocuments table={{ ...reservation, invoiceDate: state.invoiceDate }} isAdmin compact
//       settlement={{
//         total: display(calc.total),
//         method: calc.settled ? methodName(calc.via) : "Pay at restaurant",
//         status: calc.settled ? state.paymentStatus : "Pending",
//         rows: calc.settled ? paymentRows(calc, display) : [["Balance due", display(calc.total)]],
//         provisional: true,
//       }} />;
//   }
//   if (!paid(state)) {
//     if (!isDining || settlementPending || (!state && collectable(kind, reservation))) return null;
//     return unpaidVoucher;
//   }
//   if (!closed(kind, reservation)) return isDining && !settlementPending ? unpaidVoucher : null;
//   const status = state.invoiceStatus;
//   const send = async () => {
//     if (settlementPending || sending || sendingRef.current || !state.canEmail || status === "Sending") return;
//     if (
//       status === "Sent" &&
//       !window.confirm(
//         "Resend the invoice PDF to the linked account email? This sends one additional email and leaves the payment and reservation unchanged.",
//       )
//     )
//       return;
//     if (
//       status === "Failed" &&
//       !window.confirm(
//         "Check whether the previous invoice reached the guest before retrying. SMTP failures can have uncertain delivery. Send again?",
//       )
//     )
//       return;
//     sendingRef.current = true;
//     try {
//       const result = await sendInvoice({
//         kind,
//         referenceId: reservation.referenceId,
//         resend: status === "Sent",
//       }).unwrap();
//       onNotice(settlementNotice(result), Boolean(result.invoiceError) || result.invoiceStatus !== "Sent");
//     } catch (error) {
//       onNotice(errorMessage(error), true);
//     } finally {
//       sendingRef.current = false;
//     }
//   };

//   const openVoucher = async (showPreview) => {
//     if (downloading) return;
//     const query = getDocument({ kind, referenceId }, false);
//     try {
//       const result = await query.unwrap();
//       const pdf = invoicePdf(result, referenceId);
//       if (showPreview) setPreview({ ...pdf, referenceId });
//       else saveInvoicePdf(pdf);
//     } catch (error) {
//       onNotice(error?.data?.message || "Could not load the Table Voucher PDF. Check the frontend connection and try again.", true);
//     } finally {
//       // The query uses keepUnusedDataFor: 0. Release the customer's PDF after saving.
//       query.unsubscribe?.();
//     }
//   };
//   return (
//     <div className={isDining ? "dining-invoice-actions" : "flex flex-wrap items-center justify-end gap-1.5"}>
//       {isDining && (
//         <>
//           <button
//             type="button"
//             disabled={downloading}
//             className={`${button} bg-white text-deep-wood uppercase tracking-wider`}
//             onClick={() => openVoucher(true)}
//             aria-label={`View Table Voucher for ${referenceId}`}
//           >
//             <FileText size={13} aria-hidden="true" />
//             Table Voucher
//           </button>
//           <button
//             type="button"
//             disabled={downloading}
//             className={`${button} inline-flex items-center justify-center gap-1.5`}
//             onClick={() => openVoucher(false)}
//             title="Download the final dining invoice PDF"
//             aria-label={`Download invoice PDF for ${referenceId}`}
//           >
//             <Download size={13} aria-hidden="true" />
//             {downloading ? "Preparing…" : "Download Invoice"}
//           </button>
//           {preview?.referenceId === referenceId && (
//             <DiningPdfPreview pdf={preview} onClose={() => setPreview(null)} />
//           )}
//         </>
//       )}
//       {settlementPending ? (
//         <span className="text-[10px] font-semibold text-amber-800">
//           Action in progress
//         </span>
//       ) : status === "Sent" ? (
//         <span className="text-[10px] font-semibold text-emerald-700">
//           Invoice sent
//         </span>
//       ) : status === "Sending" ? (
//         <span className="text-[10px] text-amber-800">
//           Delivery in progress / verify
//         </span>
//       ) : !state.canEmail ? (
//         <span className="text-[10px] text-amber-800">No account email</span>
//       ) : (
//         <button
//           type="button"
//           disabled={sending}
//           className={button}
//           onClick={send}
//         >
//           {sending
//             ? "Sending…"
//             : status === "Failed"
//               ? "Retry Invoice Email"
//               : "Send Invoice Email"}
//         </button>
//       )}
//       {!settlementPending &&
//         status === "Sent" &&
//         state.canEmail && (
//           <button
//             type="button"
//             disabled={sending}
//             className={button}
//             onClick={send}
//           >
//             {isDining && <Mail size={13} aria-hidden="true" />}
//             {sending ? "Sending…" : "Resend Invoice PDF"}
//           </button>
//         )}
//       {!settlementPending && status === "Failed" && (
//         <span className="text-[10px] text-amber-800">Email failed</span>
//       )}
//     </div>
//   );
// }

// // Work in integer cents. Never send client-calculated change or use the cash
// // handed to staff as the bill amount.
// function roomCents(value) {
//   const match = /^(\d{1,13})(?:\.(\d{1,2}))?$/.exec(String(value ?? "").trim());
//   if (!match) return null;
//   return Number(match[1]) * 100 + Number((match[2] || "").padEnd(2, "0"));
// }

// function roomPayment(state, method, entry) {
//   const total = roomCents(state.amount);
//   const settled = paid(state);
//   const noCharge = total === 0;
//   const via = settled ? (noCharge ? "waived" : state.collectionMethod || "recorded") : method;
//   const received = settled
//     ? (noCharge ? 0 : roomCents(state.amountTendered))
//     : roomCents(entry);
//   const cash = via === "cash";
//   const amountOK = total !== null && (settled ||
//     (received !== null && total > 0 && (cash ? received >= total : via === "card" && received === total)));
//   const remaining = total === null ? null : settled ? 0 : Math.max(total - (received ?? 0), 0);
//   const change = cash && received !== null && total !== null ? Math.max(received - total, 0) : null;
//   const applied = total === null ? null : settled ? total : Math.min(received ?? 0, total);
//   const issue = settled || entry === "" ? "" : received === null
//     ? "Enter a positive amount with up to two decimal places."
//     : !cash && received !== total ? "The card payment must match the invoice total exactly."
//     : remaining > 0 ? "Full payment is required. Collect the remaining balance before confirming." : "";
//   return { total, settled, via, cash, received, remaining, change, applied, amountOK, issue };
// }

// function paymentRows(calc, show) {
//   const hasReceiptAmounts = !calc.settled || calc.received !== null;
//   return [
//     ...(hasReceiptAmounts ? [["Amount received", show(calc.received)]] : []),
//     ...(hasReceiptAmounts && calc.cash ? [[calc.settled ? "Change returned" : "Change to return", show(calc.change)]] : []),
//     [calc.settled ? "Amount paid" : "Applied to bill", show(calc.applied)],
//     ["Balance due", show(calc.remaining)],
//   ];
// }

// function CheckoutDialog({ kind, target, onClose, operations }) {
//   const { reservation, state, action } = target;
//   const referenceId = reservation.referenceId;
//   const currency = state.currency || "LKR";
//   const closing = action === "complete";
//   const dining = kind === "dining";
//   const billOnly = dining && action === "bill";
//   const enterBill = dining && state.amount == null;
//   const [bill, setBill] = useState("");
//   const billCents = roomCents(enterBill ? bill : state.amount);
//   const billOK = billCents !== null && (!dining || billCents <= 1000000000);
//   const waived = dining && billCents === 0 && !paid(state);
//   const title = billOnly ? "Set Final Dining Bill" : closing
//     ? dining ? "Complete Dining & Payment" : "Checkout & Payment"
//     : "Pay On Resort";
//   const modal = useRef(null);
//   const paymentSection = useRef(null);
//   const busy = useRef(false);
//   const mounted = useRef(false);
//   const [method, setMethod] = useState("cash");
//   const [entry, setEntry] = useState("");
//   const [confirmed, setConfirmed] = useState(false);
//   const [failure, setFailure] = useState("");
//   const pending = operations.isPending(kind, referenceId);
//   const detail = roomsApi.endpoints.getAdminBooking.useQuery(referenceId, {
//     skip: dining, refetchOnMountOrArgChange: true,
//   });
//   const full = dining ? reservation : detail.currentData;
//   const isFetching = !dining && detail.isFetching;
//   const isError = !dining && detail.isError;
//   const refetch = detail.refetch;
//   const calc = roomPayment(enterBill ? { ...state, amount: billOK ? bill : null } : state, method, entry);
//   if (waived) Object.assign(calc, {
//     cash: false, via: "waived", received: 0, change: null, issue: "", amountOK: true,
//   });
//   const show = (cents) => cents == null ? "—" : money(cents / 100, currency);
//   const detailsOK = state.paymentStatus !== "Reconcile" && (dining
//     ? full.venueName && full.date && full.time && full.partySize > 0 && currency === "LKR" &&
//       (!state.referenceId || state.referenceId === referenceId) &&
//       (closing ? full.status === "Seated" : !calc.settled &&
//        (billOnly ? enterBill && full.status === "Seated" : collectable(kind, full)))
//     : full && full.referenceId === referenceId && full.status === reservation.status &&
//       full.guest && full.nights > 0 && hasStayBreakdown(full) &&
//       roomCents(full.finalTotal) === calc.total && full.currency?.trim() === currency &&
//       (closing ? full.status === "Checked-In" : !calc.settled));
//   const ready = detailsOK && !isError && (!isFetching || pending);
//   const collect = !billOnly && !calc.settled;
//   const valid = ready && billOK && (billOnly || (calc.amountOK && (calc.settled || confirmed))) &&
//     !pending && !isFetching;
//   useEffect(() => {
//     const el = modal.current;
//     const previous = document.body.style.overflow;
//     mounted.current = true;
//     document.body.style.overflow = "hidden";
//     el.showModal();
//     return () => {
//       mounted.current = false;
//       el.close();
//       document.body.style.overflow = previous;
//     };
//   }, []);

//   const submit = (event) => {
//     event.preventDefault();
//     if (!valid || busy.current) return;
//     busy.current = true;
//     setFailure("");
//     const started = operations.start({
//       kind, referenceId, action, currency, amount: calc.total / 100,
//       confirmed: collect && confirmed,
//       amountTendered: collect ? calc.received / 100 : null,
//       collectionMethod: collect ? calc.via : null,
//     }, (_result, error) => {
//       if (!mounted.current) return;
//       busy.current = false;
//       if (error) { setFailure(error); setConfirmed(false); }
//       else onClose();
//     });
//     if (!started) {
//       busy.current = false;
//       setFailure("A staff action is already in progress. Refresh the reservation.");
//     }
//   };

//   const summary = billOnly ? [] : paymentRows(calc, show);

//   return createPortal(
//     <dialog ref={modal} aria-labelledby="stay-settlement-title"
//       onCancel={(e) => { e.preventDefault(); onClose(); }}
//       className="m-auto w-[98vw] max-w-[1160px] max-h-[96dvh] overflow-hidden rounded-2xl border border-outline-variant/50 bg-white p-0 text-deep-wood shadow-2xl backdrop:bg-black/55">
//       <style>{`
//         .av-room-form {max-height:95vh; max-height:95dvh; display:flex; flex-direction:column}
//         .av-room-body {min-height:0; overflow:auto; overscroll-behavior:contain; display:grid; grid-template-columns:minmax(0,1fr); background:#f4f2ee}
//         .av-room-paper {min-width:0; color:#111827; font:8.8pt/1.42 Arial,sans-serif; overflow-wrap:anywhere; background:#fff; padding:clamp(12px,2.1vw,28px); margin:clamp(5px,1.1vw,16px); box-shadow:0 1px 6px #38230917}
//         .av-room-paper table {border-collapse:collapse; width:100%}
//         .av-room-paper .num {text-align:right; font-variant-numeric:tabular-nums}
//         .av-room-paper .av-room-totals {width:56%!important}
//         .av-room-payment {min-width:0; background:white; padding:clamp(16px,2vw,24px); overflow-wrap:anywhere}
//         .av-room-payment fieldset {min-inline-size:0}
//         .av-room-payment input[type=text],.av-room-payment select {font-size:16px; max-width:100%}
//         .av-room-paper .av-room-party>div,.av-room-paper .av-room-schedule>div {min-width:0}
//         .av-room-paper .av-room-totals td {white-space:normal!important}
//         .av-room-payment label {cursor:pointer}
//         .av-room-paper .av-room-items {font-size:12px}
//         @media(min-width:1080px) {
//           .av-room-body {grid-template-columns:minmax(0,1fr) 344px; grid-template-rows:minmax(0,1fr); overflow:hidden}
//           .av-room-paper,.av-room-payment {overflow:auto; min-height:0; overscroll-behavior:contain}
//           .av-room-jump {display:none}
//         }
//         @media(max-width:740px) {
//           .av-room-paper .av-room-totals {width:100%!important}
//           .av-room-paper .av-room-party,.av-room-paper .av-room-schedule,.av-room-paper .av-room-footer,
//           .av-room-paper .av-room-meta,.av-room-paper .av-room-header>div:first-child {flex-wrap:wrap; gap:10px!important; align-items:flex-start!important}
//           .av-room-paper .av-room-schedule>div {flex:1 1 42%!important; padding:3px!important; border:0!important}
//           .av-room-paper .av-room-party>div {flex:1 1 200px!important}
//           .av-room-paper .av-room-meta>div,.av-room-paper .av-room-footer>div {min-width:0!important; max-width:100%}
//           .av-room-paper .av-room-items,.av-room-paper .av-room-items tbody {display:block}
//           .av-room-paper .av-room-items thead {position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%)}
//           .av-room-paper .av-room-items tr {display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); border:1px solid #d1d5db; margin-bottom:6px}
//           .av-room-paper .av-room-items td {display:block; border:0!important; padding:7px!important; text-align:left!important; white-space:normal!important; width:auto!important}
//           .av-room-paper .av-room-items td:first-child {display:none}
//           .av-room-paper .av-room-items td:nth-child(2) {grid-column:1/-1; background:#f5f5f5}
//           .av-room-paper .av-room-items td::before {display:block; font:600 10px Arial,sans-serif; color:#58616f; padding-bottom:4px}
//           .av-room-paper .av-room-items td:nth-child(3)::before {content:"Duration"}
//           .av-room-paper .av-room-items td:nth-child(4)::before {content:"Rate"}
//           .av-room-paper .av-room-items td:nth-child(5)::before {content:"Total"}
//           .av-room-paper .av-dining-items td:nth-child(3)::before {content:"Sitting"}
//           .av-room-paper .av-dining-items td:nth-child(4)::before {content:"Party size"}
//         }
//         @media(max-width:420px) {
//           .av-room-paper .av-room-items tr {grid-template-columns:1fr}
//           .av-room-paper .av-room-items td:nth-child(n+3) {display:flex; justify-content:space-between; gap:8px}
//           .av-room-paper .av-room-header>div:first-child>div:last-child>div {font-size:22pt!important}
//         }
//         @media(max-height:460px) {
//           .av-room-jump {display:inline-block}
//           .av-room-form {display:block; overflow:auto}
//           .av-room-body {display:block; overflow:visible}
//         }
//       `}</style>
//       <form onSubmit={submit} className="av-room-form" noValidate>
//         <header className="flex flex-wrap items-center gap-2 border-b border-black/10 px-4 py-3 sm:px-6">
//           <div className="mr-auto min-w-0">
//             <h2 id="stay-settlement-title" className="font-serif font-bold text-xl sm:text-2xl">
//               {title}
//             </h2>
//             <p className="text-xs text-deep-wood/70">{referenceId} · {dining ? "Dining" : "Room"} invoice preview</p>
//           </div>
//           {ready && <button type="button" className="av-room-jump text-sm font-bold text-primary p-2"
//             onClick={() => { paymentSection.current?.scrollIntoView({block:"start"}); paymentSection.current?.focus({preventScroll:true}); }}>
//             {billOnly ? "Bill" : "Payment"} ↓
//           </button>}
//           <button type="button" aria-label="Close invoice" onClick={onClose}
//             className="rounded-full hover:bg-black/5 text-2xl w-10 h-10">×</button>
//         </header>
//         {!ready ? <div className="p-6 text-sm" role="status">
//           {isFetching || pending ? (pending ? "Processing your request…" : "Loading the itemized invoice…")
//             : <><p>{isError ? "Unable to load the invoice." : "Booking details or totals have changed. Close and refresh the dashboard before continuing."}</p>
//               {isError && <button type="button" onClick={refetch} className={button}>Retry</button>}</>}
//         </div> :
//         <div className="av-room-body">
//           <article className="av-room-paper" aria-label={dining ? "Dining invoice" : "Itemized room invoice"} tabIndex={0}>
//             {dining ? <TableVoucher table={{ ...full, invoiceDate: state.invoiceDate }} isAdmin settlement={{
//               total: show(calc.total), rows: summary,
//               method: billOnly ? "Pay at restaurant" : methodName(calc.via),
//               status: billOnly ? "Bill only" : calc.settled ? state.paymentStatus : "Awaiting confirmation",
//             }} /> : <StayVoucher booking={full} isAdmin settlement={{
//               rows: summary, method: methodName(calc.via),
//               status: calc.settled ? state.paymentStatus : "Awaiting confirmation"
//             }} />}
//           </article>
//           <section className="av-room-payment" aria-label="Payment details" tabIndex={-1} ref={paymentSection}>
//             <div className="rounded-xl bg-[#f7f4ef] px-4 py-3 mb-4">
//               <p className="text-xs font-medium text-deep-wood/70">Invoice total · {currency}</p>
//               <p className="text-2xl font-serif font-bold tabular-nums">{show(calc.total)}</p>
//             </div>
//             <fieldset disabled={pending} className="space-y-4 text-sm">
//               {enterBill && <label className="block space-y-1.5">
//                 <span className="font-semibold">Final dining bill (LKR)</span>
//                 <input className={inputClass + " tabular-nums"} type="text" inputMode="decimal"
//                   maxLength={11} autoComplete="off" value={bill} placeholder="0.00" required
//                   aria-invalid={bill !== "" && !billOK} aria-describedby="dining-bill-help"
//                   onChange={(e) => {
//                     setBill(e.target.value); setEntry(""); setConfirmed(false); setFailure("");
//                   }} />
//                 <span id="dining-bill-help" className={bill && !billOK ? "block text-xs text-red-800" : "block text-xs text-deep-wood/70"}>
//                   {bill && !billOK ? "Enter 0 to 10,000,000 with up to two decimal places."
//                     : "Enter the total from the restaurant bill, including any applicable charges."}
//                 </span>
//               </label>}
//               {!billOnly && billOK && (calc.settled ? (
//                 <p className="rounded-lg bg-emerald-50 p-3 text-emerald-900">
//                   {calc.total === 0 ? "No charge." : "Payment already recorded. Do not collect payment again."}
//                 </p>
//               ) : waived ? (
//                 <p className="text-sm text-amber-900">No charge. Confirm only if the entire dining bill is waived.</p>
//               ) : <>
//                 <label className="block space-y-1.5">
//                   <span className="font-semibold">Payment method</span>
//                   <select className={inputClass} value={method} onChange={(e) => {
//                     setMethod(e.target.value); setEntry(""); setConfirmed(false); setFailure("");
//                   }}>
//                     <option value="cash">Cash at Resort</option>
//                     <option value="card">Card at Resort</option>
//                   </select>
//                 </label>
//                 <label className="block space-y-1.5">
//                   <span className="font-semibold">Amount received ({currency})</span>
//                   <input type="text" inputMode="decimal" autoComplete="off" maxLength={16} required
//                     className={inputClass + " tabular-nums"} value={entry} placeholder="0.00"
//                     aria-invalid={Boolean(calc.issue)} aria-describedby="stay-amount-hint"
//                     onChange={(e) => { setEntry(e.target.value); setConfirmed(false); setFailure(""); }} />
//                 </label>
//                 <p id="stay-amount-hint" className={calc.issue ? "text-red-800 text-xs" : "text-xs text-deep-wood/70"}>
//                   {calc.issue || (calc.cash ? "Enter the cash handed to you before returning change."
//                     : "Record only the exact approved amount. This does not charge the card. Never enter card details.")}
//                 </p>
//               </>)}
//               {!billOnly && billOK && <dl aria-live="polite" aria-atomic="true" className="border-y border-black/10 py-3 space-y-2">
//                 {summary.map(([name, value]) => <div key={name} className="flex flex-wrap justify-between gap-x-2">
//                   <dt>{name}</dt><dd className="font-bold tabular-nums text-right">{value}</dd>
//                 </div>)}
//               </dl>}
//               {collect && billOK && <label className="flex gap-2 items-start text-sm">
//                 <input type="checkbox" className="mt-0.5 w-4 h-4 shrink-0 accent-primary"
//                   checked={confirmed} disabled={!calc.amountOK} onChange={(e) => setConfirmed(e.target.checked)} />
//                 <span>{waived ? "I confirm there is no charge for this table." : calc.change > 0 ? "I verified full payment and returned the change." : "I verified full payment."}</span>
//               </label>}
//               <p className="rounded-xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-950">
//                 {billOnly ? "Saving the bill does not record payment or send an email. Check the total before saving."
//                   : dining ? !state.canEmail ? "No linked active email. Download the invoice after dining is complete."
//                   : closing || full.status === "Completed"
//                     ? "The final PDF will be emailed after completion. A delivery failure will not reverse payment."
//                     : "Payment will be saved now. The final PDF will be emailed when you complete dining."
//                   : !state.canEmail ? "No linked active email. Download the invoice after checkout."
//                   : closing || full.status === "Checked-Out" ?
//                     "The final PDF will be emailed after checkout. A delivery failure will not reverse payment."
//                     : "Payment will be saved now. The final PDF will be emailed at checkout."}
//               </p>
//             </fieldset>
//           </section>
//         </div>}
//         {failure && <p role="alert" className="px-4 py-2 bg-red-50 text-red-800 text-sm">{failure}</p>}
//         <footer className="flex flex-wrap justify-end gap-2 border-t border-black/10 px-3 py-3 sm:px-6">
//           <button type="button" className="rounded-xl border border-outline-variant px-3 py-2 text-sm font-semibold" onClick={onClose}>
//             {pending ? "Continue in Dashboard" : "Cancel"}
//           </button>
//           <button type="submit" disabled={!valid} className="rounded-xl min-h-[44px] bg-primary text-white px-4 py-2 text-sm font-semibold disabled:opacity-40">
//             {pending ? "Processing…" : billOnly ? "Save Final Bill" : closing
//               ? dining ? "Confirm & Complete Dining" : "Confirm Checkout" : "Confirm Payment"}
//           </button>
//         </footer>
//       </form>
//     </dialog>, document.body,
//   );
// }

// export function SettlementDialog(props) {
//   const { reservation, action } = props.target;
//   return <CheckoutDialog key={`${props.kind}:${reservation.referenceId}:${action}`} {...props} />;
// }


import { lineCents } from "../dining/DiningMenu";
import { useMemo, useRef, useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { StayVoucher, TableVoucher, TableDocuments, hasStayBreakdown } from "../documents/ReservationDocuments";
import { Download, FileText, Mail } from "lucide-react";
import {
  roomsApi,
  useApplySettlementMutation,
  useGetSettlementStatesQuery,
  useSendSettlementInvoiceMutation,
  useLazyGetSettlementInvoiceDocumentQuery,
} from "../../features/rooms/roomsApi";

const money = (amount, currency = "LKR") =>
  `${currency === "LKR" ? "Rs." : currency} ${Number(amount).toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const button =
  "rounded-lg border border-outline-variant/50 px-2.5 py-1.5 text-[10px] font-bold hover:bg-surface-container-high disabled:opacity-40 disabled:cursor-not-allowed transition-colors";
const paid = (state) => ["Paid", "No charge"].includes(state?.paymentStatus);
const closed = (kind, reservation) =>
  kind === "stay"
    ? reservation.status === "Checked-Out"
    : reservation.status === "Completed";
const collectable = (kind, reservation) =>
  kind === "stay"
    ? ["Confirmed", "Checked-In", "Checked-Out"].includes(reservation.status)
    : ["Seated", "Completed"].includes(reservation.status);
const methodName = (method) =>
  ({
    cash: "Cash at Resort",
    card: "Card at Resort",
    waived: "No charge",
    recorded: "Recorded receipt",
  })[method] || "Recorded receipt";
const inputClass =
  "min-w-0 w-full rounded-xl border border-outline-variant bg-white px-3 py-2.5 text-base sm:text-sm text-deep-wood focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary";
const errorMessage = (error) =>
  error?.data?.message ||
  "The action could not be confirmed. Refresh the reservation before retrying.";
export function settlementNotice(result) {
  const messages = {
    Sent: " PDF invoice accepted by the mail server.",
    AlreadySent: " The invoice was sent earlier. No duplicate email was sent.",
    Failed: " Invoice email failed; check delivery before retrying.",
    Unavailable:
      " No linked active account email; download the invoice instead.",
    Sending: " Invoice send already in progress; check its status.",
    Unknown:
      " Invoice delivery is uncertain; check its status before retrying.",
  };
  return `${result?.message || "Saved."}${result?.invoiceError ? ` ${result.invoiceError}` : messages[result?.invoiceStatus] || ""}`;
}

export function useSettlementOperations(onNotice) {
  const [apply] = useApplySettlementMutation();
  const active = useRef(new Map());
  const [pending, setPending] = useState([]);
  const mounted = useRef(false);
  const noticeRef = useRef(onNotice);
  noticeRef.current = onNotice;
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const publish = () => {
    if (mounted.current) setPending([...active.current.values()]);
  };
  const keyFor = (kind, referenceId) => `${kind}:${referenceId}`;
  const isPending = (kind, referenceId) =>
    active.current.has(keyFor(kind, referenceId));
  const start = (payload, onResolved) => {
    const key = keyFor(payload.kind, payload.referenceId);
    if (active.current.has(key)) return false;
    active.current.set(key, {
      kind: payload.kind,
      referenceId: payload.referenceId,
      action: payload.action,
    });
    publish();
    void (async () => {
      let result,
        failure,
        failed = false;
      try {
        result = await apply(payload).unwrap();
      } catch (err) {
        failed = true;
        failure = errorMessage(err);
      } finally {
        active.current.delete(key);
        publish();
      }
      if (!mounted.current) return;
      if (failed) {
        noticeRef.current(`${payload.referenceId}: ${failure}`, true);
      } else {
        noticeRef.current(
          `${payload.referenceId}: ${settlementNotice(result)}`,
          ["Failed", "Unavailable", "Unknown", "Sending"].includes(
            result?.invoiceStatus,
          ),
        );
      }
      onResolved?.(result, failed ? failure : null);
    })();
    return true;
  };
  return { pending, isPending, start };
}

export function SettlementProgress({ operations }) {
  if (!operations.pending.length) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="mb-4 rounded-2xl border border-outline-variant/50 bg-white p-3 sm:p-4 shadow-sm"
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className="mt-1 h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-primary/25 border-t-primary motion-reduce:animate-none"
        />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-deep-wood">
            {operations.pending.length === 1
              ? "Reservation action in progress"
              : `${operations.pending.length} reservation actions in progress`}
          </p>
          <p className="mt-1 text-xs text-deep-wood/70">
            You can continue using the dashboard. Payment and completion status
            will refresh from the server; invoice delivery may take longer. Keep
            this page open.
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {operations.pending.map((item) => (
              <span
                key={`${item.kind}:${item.referenceId}`}
                className="rounded-md bg-surface-container-high/60 px-2 py-1 text-xs font-medium text-deep-wood break-all"
              >
                {item.referenceId} ·{" "}
                {item.action === "complete"
                  ? item.kind === "stay"
                    ? "Checkout"
                    : "Dining completion"
                  : item.action === "bill"
                    ? "Final bill"
                    : "Payment"}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function useSettlementLookup(kind, reservations) {
  const references = [
    ...new Set(reservations.map((r) => r.referenceId).filter(Boolean)),
  ].sort();
  const { currentData, isError, isFetching, refetch } =
    useGetSettlementStatesQuery(
      { kind, references },
      {
        skip: references.length === 0,
        skipPollingIfUnfocused: true, pollingInterval: 30000, refetchOnFocus: true,
        refetchOnMountOrArgChange: true,
      },
    );
  const byReference = useMemo(
    () =>
      Object.fromEntries(
        (Array.isArray(currentData) ? currentData : []).map((r) => [
          r.referenceId,
          r,
        ]),
      ),
    [currentData],
  );
  return { byReference, isError, isFetching, refetch };
}

export function SettlementPaymentCell({
  kind,
  reservation,
  state,
  unavailable,
  disabled,
  onOpen,
}) {
  if (!state || unavailable)
    return (
      <p className="text-[10px] text-amber-800 mt-1">
        {unavailable ? "Payment data unavailable" : "Loading payment…"}
      </p>
    );
  const isPaid = paid(state);
  const canCollect =
    collectable(kind, reservation) &&
    !isPaid &&
    state.paymentStatus !== "Reconcile";
  return (
    <div className="min-w-[120px] space-y-1.5 mt-1.5">
      {kind === "dining" && (
        <>
          <p className="font-sans tabular-nums font-bold text-[13px] text-deep-wood whitespace-nowrap">
            {state.amount == null
              ? reservation.orderItems?.length
                ? money(lineCents(reservation.orderItems) / 100, "LKR") + " · Order"
                : "Not billed"
              : money(state.amount, state.currency)}
          </p>
          <p className="text-[11px] font-medium text-deep-wood/60">
            Pay On Resort
          </p>
        </>
      )}
      <div className="flex flex-wrap items-center gap-1.5">
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border whitespace-nowrap ${
            isPaid
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : "bg-amber-50 text-amber-800 border-amber-200"
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
              isPaid ? "bg-emerald-500" : "bg-amber-500"
            }`}
          />
          {state.paymentStatus}
        </span>
        {isPaid && (
          <span className="text-[11px] font-medium text-deep-wood/75 whitespace-nowrap">
            {state.amount === 0
              ? "No charge"
              : methodName(state.collectionMethod)}
          </span>
        )}
      </div>
      {state.paymentStatus === "Reconcile" && (
        <p className="text-[10px] text-amber-800 font-medium">
          Staff reconciliation required.
        </p>
      )}
      {canCollect && (
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {kind === "dining" &&
            reservation.status === "Seated" && (
              <button
                type="button"
                disabled={disabled}
                className={button}
                onClick={() => onOpen(reservation, "bill")}
              >
                {state.amount == null ? "Set Bill" : "Add items"}
              </button>
            )}
          <button
            type="button"
            disabled={disabled}
            className={`${button} bg-primary/10 text-primary whitespace-nowrap`}
            onClick={() => onOpen(reservation, "pay")}
          >
            Pay On Resort
          </button>
        </div>
      )}
    </div>
  );
}

// The API returns a base64 PDF for both reservation types. Reject a stale HTML response.
function invoicePdf(result, referenceId) {
  const encoded = result?.pdfBase64;
  if (typeof encoded !== "string" || !encoded.startsWith("JVBERi0") || encoded.length > 6666668)
    throw new Error("Invalid PDF");
  const bytes = Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0));
  if (bytes.length < 100 || bytes.length > 5000000) throw new Error("Invalid PDF size");
  return {
    blob: new Blob([bytes], { type: "application/pdf" }),
    filename: `Aviora-Invoice-${referenceId}.pdf`,
  };
}

function saveInvoicePdf(pdf) {
  const url = URL.createObjectURL(pdf.blob);
  const link = document.createElement("a");
  try {
    link.href = url;
    link.download = pdf.filename;
    document.body.appendChild(link);
    link.click();
  } finally {
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
}

// Opening the PDF does not mark it sent or run settlement again.
function DiningPdfPreview({ pdf, onClose }) {
  const dialog = useRef(null);
  const frame = useRef(null);
  useEffect(() => {
    const element = dialog.current;
    const viewer = frame.current;
    const url = URL.createObjectURL(pdf.blob);
    viewer.src = url;
    element.showModal();
    return () => {
      element.close();
      viewer.removeAttribute("src");
      URL.revokeObjectURL(url);
    };
  }, [pdf]);
  return createPortal(
    <dialog
      ref={dialog}
      aria-label="Table Voucher PDF"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto w-[94vw] max-w-4xl max-h-[95vh] overflow-y-auto rounded-xl border border-outline-variant bg-white p-0 shadow-xl backdrop:bg-black/50"
    >
      <div className="flex flex-wrap items-center gap-2 p-3">
        <strong className="break-all mr-auto text-sm text-deep-wood">{pdf.filename}</strong>
        <button type="button" className={button}
          onClick={() => {
            try { frame.current.contentWindow.focus(); frame.current.contentWindow.print(); }
            catch { saveInvoicePdf(pdf); }
          }}>
          Print
        </button>
        <button type="button" className={button} onClick={() => saveInvoicePdf(pdf)}>
          Download PDF
        </button>
        <button type="button" className={button} onClick={onClose}>Close</button>
      </div>
      <iframe ref={frame} title="Dining invoice PDF" className="block h-[72vh] sm:h-[78vh] w-full border-0" />
    </dialog>,
    document.body,
  );
}

export function SettlementInvoiceActions({
  kind,
  reservation,
  state,
  onNotice,
  settlementPending = false,
  unpaidVoucher = null,
}) {
  const [sendInvoice, { isLoading: sending }] =
    useSendSettlementInvoiceMutation();
  const [getDocument, { isFetching: downloading }] =
    useLazyGetSettlementInvoiceDocumentQuery();
  const isDining = kind === "dining";
  const referenceId = reservation.referenceId;
  const sendingRef = useRef(false);
  const [preview, setPreview] = useState(null);
  // A seated table may already have a saved bill or payment. The desk can
  // preview it, while final download and delivery still require completion.
  if (isDining && reservation.status === "Seated" && state?.amount != null && !settlementPending) {
    const calc = roomPayment(state, "cash", "");
    const display = cents => cents === null ? "—" : money(cents / 100, state.currency);
    return <TableDocuments table={{ ...reservation, invoiceDate: state.invoiceDate }} isAdmin compact
      settlement={{
        total: display(calc.total),
        method: calc.settled ? methodName(calc.via) : "Pay at restaurant",
        status: calc.settled ? state.paymentStatus : "Pending",
        rows: calc.settled ? paymentRows(calc, display) : [["Balance due", display(calc.total)]],
        provisional: true,
      }} />;
  }
  if (!paid(state)) {
    if (!isDining || settlementPending || (!state && collectable(kind, reservation))) return null;
    return unpaidVoucher;
  }
  if (!closed(kind, reservation)) return isDining && !settlementPending ? unpaidVoucher : null;
  const status = state.invoiceStatus;
  const send = async () => {
    if (settlementPending || sending || sendingRef.current || !state.canEmail || status === "Sending") return;
    if (
      status === "Sent" &&
      !window.confirm(
        "Resend the invoice PDF to the linked account email? This sends one additional email and leaves the payment and reservation unchanged.",
      )
    )
      return;
    if (
      status === "Failed" &&
      !window.confirm(
        "Check whether the previous invoice reached the guest before retrying. SMTP failures can have uncertain delivery. Send again?",
      )
    )
      return;
    sendingRef.current = true;
    try {
      const result = await sendInvoice({
        kind,
        referenceId: reservation.referenceId,
        resend: status === "Sent",
      }).unwrap();
      onNotice(settlementNotice(result), Boolean(result.invoiceError) || result.invoiceStatus !== "Sent");
    } catch (error) {
      onNotice(errorMessage(error), true);
    } finally {
      sendingRef.current = false;
    }
  };

  const openVoucher = async (showPreview) => {
    if (downloading) return;
    const query = getDocument({ kind, referenceId }, false);
    try {
      const result = await query.unwrap();
      const pdf = invoicePdf(result, referenceId);
      if (showPreview) setPreview({ ...pdf, referenceId });
      else saveInvoicePdf(pdf);
    } catch (error) {
      onNotice(error?.data?.message || "Could not load the Table Voucher PDF. Check the frontend connection and try again.", true);
    } finally {
      // The query uses keepUnusedDataFor: 0. Release the customer's PDF after saving.
      query.unsubscribe?.();
    }
  };
  return (
    <div className={isDining ? "dining-invoice-actions" : "flex flex-wrap items-center justify-end gap-1.5"}>
      {isDining && (
        <>
          <button
            type="button"
            disabled={downloading}
            className={`${button} bg-white text-deep-wood uppercase tracking-wider`}
            onClick={() => openVoucher(true)}
            aria-label={`View Table Voucher for ${referenceId}`}
          >
            <FileText size={13} aria-hidden="true" />
            Table Voucher
          </button>
          <button
            type="button"
            disabled={downloading}
            className={`${button} inline-flex items-center justify-center gap-1.5`}
            onClick={() => openVoucher(false)}
            title="Download the final dining invoice PDF"
            aria-label={`Download invoice PDF for ${referenceId}`}
          >
            <Download size={13} aria-hidden="true" />
            {downloading ? "Preparing…" : "Download Invoice"}
          </button>
          {preview?.referenceId === referenceId && (
            <DiningPdfPreview pdf={preview} onClose={() => setPreview(null)} />
          )}
        </>
      )}
      {settlementPending ? (
        <span className="text-[10px] font-semibold text-amber-800">
          Action in progress
        </span>
      ) : status === "Sent" ? (
        <span className="text-[10px] font-semibold text-emerald-700">
          Invoice sent
        </span>
      ) : status === "Sending" ? (
        <span className="text-[10px] text-amber-800">
          Delivery in progress / verify
        </span>
      ) : !state.canEmail ? (
        <span className="text-[10px] text-amber-800">No account email</span>
      ) : (
        <button
          type="button"
          disabled={sending}
          className={button}
          onClick={send}
        >
          {sending
            ? "Sending…"
            : status === "Failed"
              ? "Retry Invoice Email"
              : "Send Invoice Email"}
        </button>
      )}
      {!settlementPending &&
        status === "Sent" &&
        state.canEmail && (
          <button
            type="button"
            disabled={sending}
            className={button}
            onClick={send}
          >
            {isDining && <Mail size={13} aria-hidden="true" />}
            {sending ? "Sending…" : "Resend Invoice PDF"}
          </button>
        )}
      {!settlementPending && status === "Failed" && (
        <span className="text-[10px] text-amber-800">Email failed</span>
      )}
    </div>
  );
}

// Work in integer cents. Never send client-calculated change or use the cash
// handed to staff as the bill amount.
function roomCents(value) {
  const match = /^(\d{1,13})(?:\.(\d{1,2}))?$/.exec(String(value ?? "").trim());
  if (!match) return null;
  return Number(match[1]) * 100 + Number((match[2] || "").padEnd(2, "0"));
}

function roomPayment(state, method, entry) {
  const total = roomCents(state.amount);
  const settled = paid(state);
  const noCharge = total === 0;
  const via = settled ? (noCharge ? "waived" : state.collectionMethod || "recorded") : method;
  const received = settled
    ? (noCharge ? 0 : roomCents(state.amountTendered))
    : roomCents(entry);
  const cash = via === "cash";
  const amountOK = total !== null && (settled ||
    (received !== null && total > 0 && (cash ? received >= total : via === "card" && received === total)));
  const remaining = total === null ? null : settled ? 0 : Math.max(total - (received ?? 0), 0);
  const change = cash && received !== null && total !== null ? Math.max(received - total, 0) : null;
  const applied = total === null ? null : settled ? total : Math.min(received ?? 0, total);
  const issue = settled || entry === "" ? "" : received === null
    ? "Enter a positive amount with up to two decimal places."
    : !cash && received !== total ? "The card payment must match the invoice total exactly."
    : remaining > 0 ? "Full payment is required. Collect the remaining balance before confirming." : "";
  return { total, settled, via, cash, received, remaining, change, applied, amountOK, issue };
}

function paymentRows(calc, show) {
  const hasReceiptAmounts = !calc.settled || calc.received !== null;
  return [
    ...(hasReceiptAmounts ? [["Amount received", show(calc.received)]] : []),
    ...(hasReceiptAmounts && calc.cash ? [[calc.settled ? "Change returned" : "Change to return", show(calc.change)]] : []),
    [calc.settled ? "Amount paid" : "Applied to bill", show(calc.applied)],
    ["Balance due", show(calc.remaining)],
  ];
}

function CheckoutDialog({ kind, target, onClose, operations }) {
  const { reservation, state, action } = target;
  const referenceId = reservation.referenceId;
  const currency = state.currency || "LKR";
  const closing = action === "complete";
  const dining = kind === "dining";
  const billOnly = dining && action === "bill";
  const canAdd = dining && reservation.status === "Seated" && !paid(state);
  const menu = roomsApi.endpoints.getDiningMenuDay.useQuery(reservation.date, {
    skip: !canAdd || !reservation.date, refetchOnMountOrArgChange: true, refetchOnFocus: true,
  });
  const choices = (menu.currentData || []).filter(i => i.available);
  const [extras, setExtras] = useState([]);
  const [extra, setExtra] = useState(null);
  const stored = dining && Array.isArray(reservation.orderItems) ? reservation.orderItems : [];
  const oldAmount = roomCents(state.amount);
  const savedLines = stored.length || !extras.length || oldAmount == null ? stored :
    [{name:"Previously recorded dining bill", quantity:1, unitPrice:state.amount, source:"Bill"}];
  const lines = [...savedLines, ...extras];
  const enterBill = dining && state.amount == null && !lines.length;
  const [bill, setBill] = useState("");
  const billCents = lines.length ? lineCents(lines) : roomCents(enterBill ? bill : state.amount);
  const billOK = billCents !== null && (!dining || (Number.isSafeInteger(billCents) && billCents >= 0 && billCents <= 1000000000));
  const hasPrice = x => choices.some(i => i.itemId === x.itemId && i.price === x.quotedPrice);
  const menuMismatch = extras.length > 0 && (menu.isError || extras.some(i => !hasPrice(i)));
  const draftMatch = !!extra && hasPrice(extra);
  const extraCost = roomCents(extra?.price);
  const extraOK = draftMatch && !menu.isFetching && !menu.isError && extras.length < 60 &&
    lines.length < 200 && /^[1-9]\d?$/.test(extra.qty) && extraCost !== null &&
    (lines.length ? billCents : oldAmount ?? 0) + Number(extra.qty) * extraCost <= 1000000000;
  const waived = dining && billCents === 0 && !paid(state);
  const title = billOnly ? "Set Final Dining Bill" : closing
    ? dining ? "Complete Dining & Payment" : "Checkout & Payment"
    : "Pay On Resort";
  const modal = useRef(null);
  const paymentSection = useRef(null);
  const busy = useRef(false);
  const mounted = useRef(false);
  const [method, setMethod] = useState("cash");
  const [entry, setEntry] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [failure, setFailure] = useState("");
  function resetPayment() {
    setConfirmed(false); setEntry(""); setFailure("");
  }
  function appendItem() {
    if (!extraOK) return;
    setExtras([...extras, { itemId:extra.itemId, name:extra.name, quantity:Number(extra.qty),
      unitPrice:extraCost/100, quotedPrice:extra.quotedPrice, source:"Staff" }]);
    setExtra(null);
    // A typed, unsaved manual total cannot also be charged as an itemized bill.
    setBill("");
    resetPayment();
  }
  const pending = operations.isPending(kind, referenceId);
  const detail = roomsApi.endpoints.getAdminBooking.useQuery(referenceId, {
    skip: dining, refetchOnMountOrArgChange: true,
  });
  const full = dining ? { ...reservation, orderItems: lines } : detail.currentData;
  const isFetching = !dining && detail.isFetching;
  const isError = !dining && detail.isError;
  const refetch = detail.refetch;
  const calc = roomPayment(dining ? { ...state, amount: billOK ? billCents / 100 : null } : state, method, entry);
  if (waived) Object.assign(calc, {
    cash: false, via: "waived", received: 0, change: null, issue: "", amountOK: true,
  });
  const show = (cents) => cents == null ? "—" : money(cents / 100, currency);
  const detailsOK = state.paymentStatus !== "Reconcile" && (dining
    ? full.venueName && full.date && full.time && full.partySize > 0 && currency === "LKR" &&
      (!state.referenceId || state.referenceId === referenceId) &&
      (closing ? full.status === "Seated" : !calc.settled &&
       (billOnly ? full.status === "Seated" : collectable(kind, full))) &&
      (!stored.length || oldAmount == null || lineCents(stored) === oldAmount)
    : full && full.referenceId === referenceId && full.status === reservation.status &&
      full.guest && full.nights > 0 && hasStayBreakdown(full) &&
      roomCents(full.finalTotal) === calc.total && full.currency?.trim() === currency &&
      (closing ? full.status === "Checked-In" : !calc.settled));
  const ready = detailsOK && !isError && (!isFetching || pending);
  const collect = !billOnly && !calc.settled;
  const valid = ready && billOK && !extra && !menuMismatch && (!extras.length || !menu.isFetching) &&
    (!billOnly || state.amount == null || extras.length > 0) && (billOnly || (calc.amountOK && (calc.settled || confirmed))) &&
    !pending && !isFetching;
  useEffect(() => {
    const el = modal.current;
    const previous = document.body.style.overflow;
    mounted.current = true;
    document.body.style.overflow = "hidden";
    el.showModal();
    return () => {
      mounted.current = false;
      el.close();
      document.body.style.overflow = previous;
    };
  }, []);

  const submit = (event) => {
    event.preventDefault();
    if (!valid || busy.current) return;
    busy.current = true;
    setFailure("");
    const started = operations.start({
      kind, referenceId, action, currency, amount: calc.total / 100,
      ...(dining ? {
        expectedLineCount: stored.length, expectedBill: state.amount ?? null,
        extras: extras.map(({itemId, quantity, quotedPrice, unitPrice}) => ({itemId, quantity, quotedPrice, unitPrice})),
      } : {}),
      confirmed: collect && confirmed,
      amountTendered: collect ? calc.received / 100 : null,
      collectionMethod: collect ? calc.via : null,
    }, (_result, error) => {
      if (!mounted.current) return;
      busy.current = false;
      if (error) { setFailure(error); setConfirmed(false); }
      else onClose();
    });
    if (!started) {
      busy.current = false;
      setFailure("A staff action is already in progress. Refresh the reservation.");
    }
  };

  const summary = billOnly ? [] : paymentRows(calc, show);

  return createPortal(
    <dialog ref={modal} aria-labelledby="stay-settlement-title"
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      className="m-auto w-[98vw] max-w-[1160px] max-h-[96dvh] overflow-hidden rounded-2xl border border-outline-variant/50 bg-white p-0 text-deep-wood shadow-2xl backdrop:bg-black/55">
      <style>{`
        .av-room-form {max-height:95vh; max-height:95dvh; display:flex; flex-direction:column}
        .av-room-body {min-height:0; overflow:auto; overscroll-behavior:contain; display:grid; grid-template-columns:minmax(0,1fr); background:#f4f2ee}
        .av-room-paper {min-width:0; color:#111827; font:8.8pt/1.42 Arial,sans-serif; overflow-wrap:anywhere; background:#fff; padding:clamp(12px,2.1vw,28px); margin:clamp(5px,1.1vw,16px); box-shadow:0 1px 6px #38230917}
        .av-room-paper table {border-collapse:collapse; width:100%}
        .av-room-paper .num {text-align:right; font-variant-numeric:tabular-nums}
        .av-room-paper .av-room-totals {width:56%!important}
        .av-room-payment {min-width:0; background:white; padding:clamp(16px,2vw,24px); overflow-wrap:anywhere}
        .av-room-payment fieldset {min-inline-size:0}
        .av-room-payment input[type=text],.av-room-payment select {font-size:16px; max-width:100%}
        .av-room-paper .av-room-party>div,.av-room-paper .av-room-schedule>div {min-width:0}
        .av-room-paper .av-room-totals td {white-space:normal!important}
        .av-room-payment label {cursor:pointer}
        .av-room-paper .av-room-items {font-size:12px}
        @media(min-width:1080px) {
          .av-room-body {grid-template-columns:minmax(0,1fr) 344px; grid-template-rows:minmax(0,1fr); overflow:hidden}
          .av-room-paper,.av-room-payment {overflow:auto; min-height:0; overscroll-behavior:contain}
          .av-room-jump {display:none}
        }
        @media(max-width:740px) {
          .av-room-paper .av-room-totals {width:100%!important}
          .av-room-paper .av-room-party,.av-room-paper .av-room-schedule,.av-room-paper .av-room-footer,
          .av-room-paper .av-room-meta,.av-room-paper .av-room-header>div:first-child {flex-wrap:wrap; gap:10px!important; align-items:flex-start!important}
          .av-room-paper .av-room-schedule>div {flex:1 1 42%!important; padding:3px!important; border:0!important}
          .av-room-paper .av-room-party>div {flex:1 1 200px!important}
          .av-room-paper .av-room-meta>div,.av-room-paper .av-room-footer>div {min-width:0!important; max-width:100%}
          .av-room-paper .av-room-items,.av-room-paper .av-room-items tbody {display:block}
          .av-room-paper .av-room-items thead {position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%)}
          .av-room-paper .av-room-items tr {display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); border:1px solid #d1d5db; margin-bottom:6px}
          .av-room-paper .av-room-items td {display:block; border:0!important; padding:7px!important; text-align:left!important; white-space:normal!important; width:auto!important}
          .av-room-paper .av-room-items td:first-child {display:none}
          .av-room-paper .av-room-items td:nth-child(2) {grid-column:1/-1; background:#f5f5f5}
          .av-room-paper .av-room-items td::before {display:block; font:600 10px Arial,sans-serif; color:#58616f; padding-bottom:4px}
          .av-room-paper .av-room-items td:nth-child(3)::before {content:"Duration"}
          .av-room-paper .av-room-items td:nth-child(4)::before {content:"Rate"}
          .av-room-paper .av-room-items td:nth-child(5)::before {content:"Total"}
          .av-room-paper .av-dining-items td:nth-child(3)::before {content:"Sitting"}
          .av-room-paper .av-dining-items td:nth-child(4)::before {content:"Party size"}
          .av-room-paper .av-order-items td:nth-child(3)::before {content:"Qty"}
          .av-room-paper .av-order-items td:nth-child(4)::before {content:"Unit price"}
        }
        @media(max-width:420px) {
          .av-room-paper .av-room-items tr {grid-template-columns:1fr}
          .av-room-paper .av-room-items td:nth-child(n+3) {display:flex; justify-content:space-between; gap:8px}
          .av-room-paper .av-room-header>div:first-child>div:last-child>div {font-size:22pt!important}
        }
        @media(max-height:460px) {
          .av-room-jump {display:inline-block}
          .av-room-form {display:block; overflow:auto}
          .av-room-body {display:block; overflow:visible}
        }
      `}</style>
      <form onSubmit={submit} className="av-room-form" noValidate>
        <header className="flex flex-wrap items-center gap-2 border-b border-black/10 px-4 py-3 sm:px-6">
          <div className="mr-auto min-w-0">
            <h2 id="stay-settlement-title" className="font-serif font-bold text-xl sm:text-2xl">
              {title}
            </h2>
            <p className="text-xs text-deep-wood/70">{referenceId} · {dining ? "Dining" : "Room"} invoice preview</p>
          </div>
          {ready && <button type="button" className="av-room-jump text-sm font-bold text-primary p-2"
            onClick={() => { paymentSection.current?.scrollIntoView({block:"start"}); paymentSection.current?.focus({preventScroll:true}); }}>
            {billOnly ? "Bill" : "Payment"} ↓
          </button>}
          <button type="button" aria-label="Close invoice" onClick={onClose}
            className="rounded-full hover:bg-black/5 text-2xl w-10 h-10">×</button>
        </header>
        {!ready ? <div className="p-6 text-sm" role="status">
          {isFetching || pending ? (pending ? "Processing your request…" : "Loading the itemized invoice…")
            : <><p>{isError ? "Unable to load the invoice." : "Booking details or totals have changed. Close and refresh the dashboard before continuing."}</p>
              {isError && <button type="button" onClick={refetch} className={button}>Retry</button>}</>}
        </div> :
        <div className="av-room-body">
          <article className="av-room-paper" aria-label={dining ? "Dining invoice" : "Itemized room invoice"} tabIndex={0}>
            {dining ? <TableVoucher table={{ ...full, invoiceDate: state.invoiceDate }} isAdmin settlement={{
              total: show(calc.total), rows: summary,
              method: billOnly ? "Pay at restaurant" : methodName(calc.via),
              status: billOnly ? "Bill only" : calc.settled ? state.paymentStatus : "Awaiting confirmation",
            }} /> : <StayVoucher booking={full} isAdmin settlement={{
              rows: summary, method: methodName(calc.via),
              status: calc.settled ? state.paymentStatus : "Awaiting confirmation"
            }} />}
          </article>
          <section className="av-room-payment" aria-label="Payment details" tabIndex={-1} ref={paymentSection}>
            <div className="rounded-xl bg-[#f7f4ef] px-4 py-3 mb-4">
              <p className="text-xs font-medium text-deep-wood/70">Invoice total · {currency}</p>
              <p className="text-2xl font-serif font-bold tabular-nums">{show(calc.total)}</p>
            </div>
            <fieldset disabled={pending} className="space-y-4 text-sm">
              {canAdd && <div className="min-w-0 rounded-xl border border-primary/20 p-3 space-y-3">
                <div>
                  <h3 className="font-bold">Food &amp; drinks</h3>
                  <p className="mt-1 text-xs leading-relaxed text-deep-wood/70">
                    Add later orders for {reservation.date}. Prices are per item, including charges.
                  </p>
                </div>
                {!!stored.length && <details className="text-xs">
                  <summary className="font-semibold text-primary cursor-pointer py-1">View saved order ({stored.length})</summary>
                  {stored.map((i,index) => <div key={index} className="flex flex-wrap gap-1 justify-between py-1.5">
                    <span>{i.quantity} × {i.name}</span><strong>{show(lineCents([i]))}</strong>
                  </div>)}
                </details>}
                {menu.isError ? <div className="space-y-2 text-xs">
                  <p role="alert">Could not load additional items. Saved items are unchanged.</p>
                  <button type="button" className={button} onClick={() => menu.refetch()}>Retry menu</button>
                </div> : menu.isFetching ? <p role="status" className="text-xs">Checking menu…</p> :
                !choices.length ? <p className="text-xs">No additional dishes available on this date.</p> :
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold">Add a menu item</span>
                  <select className={inputClass} aria-label="Select additional dish or beverage" value={extra?.itemId ?? ""}
                    onChange={e => {
                      const i = choices.find(x => x.itemId === Number(e.target.value));
                      setExtra(i ? {itemId:i.itemId, name:i.name, price:i.price.toFixed(2), quotedPrice:i.price, qty:"1"} : null);
                      resetPayment();
                    }}>
                    <option value="">Choose food or a drink</option>
                    {choices.map(i => <option key={i.itemId} value={i.itemId}>{i.name} · {money(i.price)}</option>)}
                  </select>
                </label>}
                {extra && <>
                  <div className="text-xs">{extra.name} · Menu price {money(extra.quotedPrice)}</div>
                  {bill && enterBill && <p className="text-xs font-semibold text-amber-900">Adding menu items will replace the unsaved manual total.</p>}
                  <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-2">
                    <label className="min-w-0 text-xs font-semibold">Qty
                      <input type="text" inputMode="numeric" maxLength={2} value={extra.qty} className={inputClass+" mt-1"}
                        onChange={e => setExtra({...extra, qty:e.target.value})} />
                    </label>
                    <label className="min-w-0 text-xs font-semibold">Unit price (LKR)
                      <input type="text" inputMode="decimal" maxLength={11} value={extra.price} className={inputClass+" mt-1"}
                        onChange={e => setExtra({...extra, price:e.target.value})} />
                    </label>
                  </div>
                  <p className="text-xs font-medium" role="status">{!draftMatch ? "This menu item changed. Select it again."
                    : !extraOK ? "Use a quantity from 1 to 99 and a valid unit price within the bill limit."
                    : "Line total · " + show(extraCost * Number(extra.qty))}</p>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" disabled={!extraOK} onClick={appendItem}
                      className="flex-1 bg-primary text-white rounded-lg py-2.5 px-3 font-bold text-sm disabled:opacity-45">Add to bill</button>
                    <button type="button" className="underline p-2 text-xs" onClick={() => setExtra(null)}>Discard</button>
                  </div>
                </>}
                {!!extras.length && <div className="space-y-1.5">
                  <p className="text-xs font-semibold">New items · saved on confirmation</p>
                  {extras.map((i,index) => <div key={index} className="text-xs border-t border-primary/10 pt-2">
                    <div className="font-semibold">{i.quantity} × {i.name}</div>
                    <div className="flex flex-wrap justify-between items-center gap-1">
                      <span>{show(lineCents([i]))}</span>
                      <button type="button" className="text-red-800 underline min-h-9"
                        aria-label={"Remove " + i.name} onClick={() => {
                          setExtras(extras.filter((_,j) => j !== index)); resetPayment();
                        }}>Remove</button>
                    </div>
                  </div>)}
                </div>}
                {menuMismatch && <p role="alert" className="text-xs text-red-800">Check the menu and remove unavailable or changed additions before confirming.</p>}
                {billOnly && state.amount != null && !extras.length && <p className="text-xs">Add an item to update the existing bill.</p>}
              </div>}
              {enterBill && !extra && <label className="block space-y-1.5">
                <span className="font-semibold">Final dining bill (LKR)</span>
                <input className={inputClass + " tabular-nums"} type="text" inputMode="decimal"
                  maxLength={11} autoComplete="off" value={bill} placeholder="0.00" required
                  aria-invalid={bill !== "" && !billOK} aria-describedby="dining-bill-help"
                  onChange={(e) => {
                    setBill(e.target.value); setEntry(""); setConfirmed(false); setFailure("");
                  }} />
                <span id="dining-bill-help" className={bill && !billOK ? "block text-xs text-red-800" : "block text-xs text-deep-wood/70"}>
                  {bill && !billOK ? "Enter 0 to 10,000,000 with up to two decimal places."
                    : "For a manual bill only. Adding menu items replaces this unsaved total."}
                </span>
              </label>}
              {!billOnly && billOK && (calc.settled ? (
                <p className="rounded-lg bg-emerald-50 p-3 text-emerald-900">
                  {calc.total === 0 ? "No charge." : "Payment already recorded. Do not collect payment again."}
                </p>
              ) : waived ? (
                <p className="text-sm text-amber-900">No charge. Confirm only if the entire dining bill is waived.</p>
              ) : <>
                <label className="block space-y-1.5">
                  <span className="font-semibold">Payment method</span>
                  <select className={inputClass} value={method} onChange={(e) => {
                    setMethod(e.target.value); setEntry(""); setConfirmed(false); setFailure("");
                  }}>
                    <option value="cash">Cash at Resort</option>
                    <option value="card">Card at Resort</option>
                  </select>
                </label>
                <label className="block space-y-1.5">
                  <span className="font-semibold">Amount received ({currency})</span>
                  <input type="text" inputMode="decimal" autoComplete="off" maxLength={16} required
                    className={inputClass + " tabular-nums"} value={entry} placeholder="0.00"
                    aria-invalid={Boolean(calc.issue)} aria-describedby="stay-amount-hint"
                    onChange={(e) => { setEntry(e.target.value); setConfirmed(false); setFailure(""); }} />
                </label>
                <p id="stay-amount-hint" className={calc.issue ? "text-red-800 text-xs" : "text-xs text-deep-wood/70"}>
                  {calc.issue || (calc.cash ? "Enter the cash handed to you before returning change."
                    : "Record only the exact approved amount. This does not charge the card. Never enter card details.")}
                </p>
              </>)}
              {!billOnly && billOK && <dl aria-live="polite" aria-atomic="true" className="border-y border-black/10 py-3 space-y-2">
                {summary.map(([name, value]) => <div key={name} className="flex flex-wrap justify-between gap-x-2">
                  <dt>{name}</dt><dd className="font-bold tabular-nums text-right">{value}</dd>
                </div>)}
              </dl>}
              {collect && billOK && <label className="flex gap-2 items-start text-sm">
                <input type="checkbox" className="mt-0.5 w-4 h-4 shrink-0 accent-primary"
                  checked={confirmed} disabled={!calc.amountOK} onChange={(e) => setConfirmed(e.target.checked)} />
                <span>{waived ? "I confirm there is no charge for this table." : calc.change > 0 ? "I verified full payment and returned the change." : "I verified full payment."}</span>
              </label>}
              <p className="rounded-xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-950">
                {billOnly ? "Saving the bill does not record payment or send an email. Check the total before saving."
                  : dining ? !state.canEmail ? "No linked active email. Download the invoice after dining is complete."
                  : closing || full.status === "Completed"
                    ? "The final PDF will be emailed after completion. A delivery failure will not reverse payment."
                    : "Payment will be saved now. The final PDF will be emailed when you complete dining."
                  : !state.canEmail ? "No linked active email. Download the invoice after checkout."
                  : closing || full.status === "Checked-Out" ?
                    "The final PDF will be emailed after checkout. A delivery failure will not reverse payment."
                    : "Payment will be saved now. The final PDF will be emailed at checkout."}
              </p>
            </fieldset>
          </section>
        </div>}
        {failure && <p role="alert" className="px-4 py-2 bg-red-50 text-red-800 text-sm">{failure}</p>}
        <footer className="flex flex-wrap justify-end gap-2 border-t border-black/10 px-3 py-3 sm:px-6">
          <button type="button" className="rounded-xl border border-outline-variant px-3 py-2 text-sm font-semibold" onClick={onClose}>
            {pending ? "Continue in Dashboard" : "Cancel"}
          </button>
          <button type="submit" disabled={!valid} className="rounded-xl min-h-[44px] bg-primary text-white px-4 py-2 text-sm font-semibold disabled:opacity-40">
            {pending ? "Processing…" : billOnly ? state.amount == null ? "Save Final Bill" : "Save additions" : closing
              ? dining ? "Confirm & Complete Dining" : "Confirm Checkout" : "Confirm Payment"}
          </button>
        </footer>
      </form>
    </dialog>, document.body,
  );
}

export function SettlementDialog(props) {
  const { reservation, action } = props.target;
  return <CheckoutDialog key={`${props.kind}:${reservation.referenceId}:${action}`} {...props} />;
}
