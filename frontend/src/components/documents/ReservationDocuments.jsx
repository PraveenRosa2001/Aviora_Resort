// // // // // import { useCallback, useMemo, useState } from 'react';
// // // // // import { createPortal } from 'react-dom';
// // // // // import { useSelector } from 'react-redux';
// // // // // import { FileText, Printer, Loader2 } from 'lucide-react';
// // // // // import { selectCurrentUser } from '../../features/auth/authSlice';
// // // // // import { roomsApi } from '../../features/rooms/roomsApi';

// // // // // /* --------------------------------------------------------------------------
// // // // //    Executive-Grade Printable Invoices & Documents for Aviora Resort.

// // // // //    Documents:
// // // // //      1. StayVoucher   - Guest Villa Booking Invoice & Confirmation Folio.
// // // // //      2. StayInvoice   - Certified Accounting Tax Invoice for Villa Stays.
// // // // //      3. TableVoucher  - Restaurant Dining Reservation Invoice & Confirmation Folio.
// // // // //      4. TableDocket   - Service Pass & Maitre d' Kitchen Docket.

// // // // //    Structure adheres strictly to the modern corporate invoice standard:
// // // // //      - Top Header with Official Logo, Resort Name & giant INVOICE title
// // // // //      - High-contrast Black Reference & Date block
// // // // //      - Clean 2-column FROM (Resort) and TO (Guest) dossiers
// // // // //      - Schedule Highlights Strip (Arrival, Departure, Duration, Allocation)
// // // // //      - Formal "Description of ... Services:" heading
// // // // //      - Itemized table with solid black header and light-bordered grid
// // // // //      - Right-aligned Financial Breakdown (Subtotal, Service Charge, Taxes, Total)
// // // // //      - Guest Special Requests & Dietary Advisory section
// // // // //      - Payment Arrangement block in solid black box (bottom-left)
// // // // //      - Official Authorized Signatory line & Verification Seal (bottom-center)
// // // // //      - Clean Contact Info with inline SVG icons (bottom-right)
// // // // //    -------------------------------------------------------------------------- */

// // // // // const money = (value, currency = 'LKR') =>
// // // // //   `${currency === 'LKR' ? 'Rs. ' : ''}${Number(value ?? 0).toLocaleString(undefined, {
// // // // //     minimumFractionDigits: 2,
// // // // //     maximumFractionDigits: 2,
// // // // //   })}`;

// // // // // const longDate = (iso) => {
// // // // //   if (!iso) return '—';
// // // // //   const d = new Date(iso);
// // // // //   if (Number.isNaN(d.getTime())) return iso;
// // // // //   return d.toLocaleDateString('en-GB', {
// // // // //     weekday: 'short',
// // // // //     day: 'numeric',
// // // // //     month: 'long',
// // // // //     year: 'numeric',
// // // // //   });
// // // // // };

// // // // // const stamp = (iso) => {
// // // // //   if (!iso) return '—';
// // // // //   const d = new Date(iso);
// // // // //   if (Number.isNaN(d.getTime())) return iso;
// // // // //   return d.toLocaleString('en-GB', {
// // // // //     day: 'numeric',
// // // // //     month: 'short',
// // // // //     year: 'numeric',
// // // // //     hour: '2-digit',
// // // // //     minute: '2-digit',
// // // // //   });
// // // // // };

// // // // // const shortDate = (iso) => {
// // // // //   if (!iso) return '—';
// // // // //   const d = new Date(iso);
// // // // //   if (Number.isNaN(d.getTime())) return iso;
// // // // //   return d.toLocaleDateString('en-GB', {
// // // // //     day: '2-digit',
// // // // //     month: '2-digit',
// // // // //     year: 'numeric',
// // // // //   });
// // // // // };

// // // // // /**
// // // // //  * Robust helper to resolve guest information from any shape of booking object.
// // // // //  */
// // // // // function resolveGuestDetails(booking, currentUser) {
// // // // //   const g = booking?.guest || booking?.guestInfo || booking?.user || {};

// // // // //   const fName = g.firstName || booking?.firstName || currentUser?.firstName || '';
// // // // //   const lName = g.lastName || booking?.lastName || currentUser?.lastName || '';
// // // // //   let name = `${fName} ${lName}`.trim();
// // // // //   if (!name) {
// // // // //     name =
// // // // //       g.fullName ||
// // // // //       g.name ||
// // // // //       g.guestName ||
// // // // //       booking?.guestName ||
// // // // //       booking?.fullName ||
// // // // //       currentUser?.name ||
// // // // //       'Valued Guest';
// // // // //   }

// // // // //   const email =
// // // // //     g.email ||
// // // // //     booking?.guestEmail ||
// // // // //     booking?.email ||
// // // // //     booking?.userEmail ||
// // // // //     currentUser?.email ||
// // // // //     'reservations@aviora.com';

// // // // //   const phone =
// // // // //     g.phone ||
// // // // //     g.telephone ||
// // // // //     g.phoneNumber ||
// // // // //     booking?.guestPhone ||
// // // // //     booking?.phone ||
// // // // //     booking?.telephone ||
// // // // //     booking?.phoneNumber ||
// // // // //     currentUser?.phone ||
// // // // //     currentUser?.phoneNumber ||
// // // // //     '+94 11 000 0000';

// // // // //   const country = g.country || booking?.country || currentUser?.country || '';

// // // // //   const bedConfig =
// // // // //     booking?.bedConfiguration ||
// // // // //     booking?.bedPreference ||
// // // // //     g.bedPreference ||
// // // // //     g.bedConfiguration ||
// // // // //     '1 King Bed';

// // // // //   const villaName =
// // // // //     booking?.villaName ||
// // // // //     booking?.villa?.name ||
// // // // //     booking?.roomName ||
// // // // //     'Canopy Forest Villa';

// // // // //   const ratePlanName =
// // // // //     booking?.ratePlanName ||
// // // // //     booking?.ratePlan?.name ||
// // // // //     booking?.ratePlan ||
// // // // //     'Flexible Standard Rate';

// // // // //   const specialRequests = g.specialRequests || booking?.specialRequests || '';

// // // // //   return {
// // // // //     name,
// // // // //     firstName: fName,
// // // // //     lastName: lName,
// // // // //     email,
// // // // //     phone,
// // // // //     country,
// // // // //     bedConfig,
// // // // //     villaName,
// // // // //     ratePlanName,
// // // // //     specialRequests,
// // // // //   };
// // // // // }

// // // // // function resolveDiningDetails(table, currentUser) {
// // // // //   const name =
// // // // //     table?.guestName ||
// // // // //     table?.name ||
// // // // //     table?.fullName ||
// // // // //     currentUser?.name ||
// // // // //     `${currentUser?.firstName || ''} ${currentUser?.lastName || ''}`.trim() ||
// // // // //     'Valued Guest';

// // // // //   const email =
// // // // //     table?.email ||
// // // // //     table?.guestEmail ||
// // // // //     currentUser?.email ||
// // // // //     'reservations@aviora.com';

// // // // //   const phone =
// // // // //     table?.phone ||
// // // // //     table?.telephone ||
// // // // //     table?.phoneNumber ||
// // // // //     currentUser?.phone ||
// // // // //     '+94 11 000 0000';

// // // // //   const venueName =
// // // // //     table?.venueName ||
// // // // //     table?.restaurantName ||
// // // // //     'The Pool Brasserie';

// // // // //   return {
// // // // //     name,
// // // // //     email,
// // // // //     phone,
// // // // //     venueName,
// // // // //   };
// // // // // }

// // // // // /* --------------------------------------------------------------------------
// // // // //    The print stylesheet.
// // // // //    Optimized for crisp A4 rendering, high-contrast monochrome printing,
// // // // //    and executive typography.
// // // // //    -------------------------------------------------------------------------- */
// // // // // const PRINT_CSS = `
// // // // //   @page {
// // // // //     size: A4;
// // // // //     margin: 10mm 12mm;
// // // // //   }

// // // // //   #aviora-print-root {
// // // // //     display: none;
// // // // //   }

// // // // //   @media print {
// // // // //     html, body {
// // // // //       background: #ffffff !important;
// // // // //       color: #000000 !important;
// // // // //       -webkit-print-color-adjust: exact !important;
// // // // //       print-color-adjust: exact !important;
// // // // //     }
// // // // //     body > *:not(#aviora-print-root) {
// // // // //       display: none !important;
// // // // //     }
// // // // //     #aviora-print-root {
// // // // //       display: block !important;
// // // // //       width: 100% !important;
// // // // //       margin: 0 !important;
// // // // //       padding: 0 !important;
// // // // //       -webkit-print-color-adjust: exact !important;
// // // // //       print-color-adjust: exact !important;
// // // // //     }
// // // // //     .avoid-break {
// // // // //       break-inside: avoid !important;
// // // // //       page-break-inside: avoid !important;
// // // // //     }
// // // // //   }

// // // // //   #aviora-print-root {
// // // // //     font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
// // // // //     color: #111827;
// // // // //     font-size: 8.8pt;
// // // // //     line-height: 1.42;
// // // // //     background-color: #ffffff;
// // // // //     max-width: 100%;
// // // // //     box-sizing: border-box;
// // // // //   }

// // // // //   #aviora-print-root table {
// // // // //     width: 100%;
// // // // //     border-collapse: collapse;
// // // // //   }

// // // // //   #aviora-print-root .num {
// // // // //     text-align: right;
// // // // //     font-variant-numeric: tabular-nums;
// // // // //   }

// // // // //   #aviora-print-root .border-box {
// // // // //     box-sizing: border-box;
// // // // //   }
// // // // // `;

// // // // // /* --------------------------------------------------------------------------
// // // // //    Shared Modular Sub-components for Invoices
// // // // //    -------------------------------------------------------------------------- */

// // // // // /**
// // // // //  * Top Header matching the reference structure:
// // // // //  * Left: Logo image + Company Name + Subtitle
// // // // //  * Right: Giant "INVOICE" Title
// // // // //  */
// // // // // function InvoiceHeader({ documentTitle = 'INVOICE', documentSubtitle = 'SANCTUARY OF GRANDEUR · SRI LANKA' }) {
// // // // //   return (
// // // // //     <div className="avoid-break" style={{ marginBottom: '8pt' }}>
// // // // //       <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
// // // // //         {/* Left: Brand Identity */}
// // // // //         <div style={{ display: 'flex', alignItems: 'center', gap: '10pt' }}>
// // // // //           <img
// // // // //             src="/assets/logo/Aviora Resort Logo - Without Background.png"
// // // // //             alt="Aviora Resort"
// // // // //             style={{
// // // // //               height: '42pt',
// // // // //               width: 'auto',
// // // // //               maxWidth: '65pt',
// // // // //               objectFit: 'contain',
// // // // //               display: 'block',
// // // // //             }}
// // // // //             onError={(e) => {
// // // // //               // Fallback monogram if image asset is unavailable
// // // // //               e.currentTarget.style.display = 'none';
// // // // //               const fb = e.currentTarget.nextSibling;
// // // // //               if (fb) fb.style.display = 'flex';
// // // // //             }}
// // // // //           />
// // // // //           {/* Fallback emblem */}
// // // // //           <div
// // // // //             style={{
// // // // //               display: 'none',
// // // // //               width: '36pt',
// // // // //               height: '36pt',
// // // // //               backgroundColor: '#000000',
// // // // //               color: '#ffffff',
// // // // //               borderRadius: '4pt',
// // // // //               alignItems: 'center',
// // // // //               justifyContent: 'center',
// // // // //               fontWeight: '900',
// // // // //               fontFamily: 'Georgia, serif',
// // // // //               fontSize: '14pt',
// // // // //             }}
// // // // //           >
// // // // //             AV
// // // // //           </div>

// // // // //           <div>
// // // // //             <div
// // // // //               style={{
// // // // //                 fontSize: '19pt',
// // // // //                 fontWeight: '800',
// // // // //                 letterSpacing: '-0.02em',
// // // // //                 lineHeight: 1.1,
// // // // //                 color: '#000000',
// // // // //               }}
// // // // //             >
// // // // //               Aviora Resort
// // // // //             </div>
// // // // //             <div
// // // // //               style={{
// // // // //                 fontSize: '6.5pt',
// // // // //                 letterSpacing: '0.22em',
// // // // //                 textTransform: 'uppercase',
// // // // //                 color: '#4b5563',
// // // // //                 fontWeight: '700',
// // // // //                 marginTop: '2pt',
// // // // //               }}
// // // // //             >
// // // // //               {documentSubtitle}
// // // // //             </div>
// // // // //           </div>
// // // // //         </div>

// // // // //         {/* Right: Giant Document Title */}
// // // // //         <div style={{ textAlign: 'right' }}>
// // // // //           <div
// // // // //             style={{
// // // // //               fontSize: '28pt',
// // // // //               fontWeight: '900',
// // // // //               letterSpacing: '0.04em',
// // // // //               lineHeight: 1,
// // // // //               color: '#000000',
// // // // //               textTransform: 'uppercase',
// // // // //             }}
// // // // //           >
// // // // //             {documentTitle}
// // // // //           </div>
// // // // //         </div>
// // // // //       </div>

// // // // //       {/* Horizontal Divider Line */}
// // // // //       <div
// // // // //         style={{
// // // // //           borderBottom: '1.5pt solid #000000',
// // // // //           marginTop: '8pt',
// // // // //           marginBottom: '10pt',
// // // // //         }}
// // // // //       />
// // // // //     </div>
// // // // //   );
// // // // // }

// // // // // /**
// // // // //  * Invoice Number, Date & Status Block matching reference image:
// // // // //  * Solid black box on the right with Invoice Number & Date.
// // // // //  * Credentials & License on the left.
// // // // //  */
// // // // // function InvoiceMetaBanner({ reference, date, status = 'Confirmed', labelPrefix = 'Invoice Number:' }) {
// // // // //   return (
// // // // //     <div
// // // // //       className="avoid-break"
// // // // //       style={{
// // // // //         display: 'flex',
// // // // //         justifyContent: 'space-between',
// // // // //         alignItems: 'flex-start',
// // // // //         marginBottom: '12pt',
// // // // //       }}
// // // // //     >
// // // // //       {/* Left: Resort Tax & License Credentials */}
// // // // //       <div style={{ fontSize: '7.8pt', color: '#4b5563', lineHeight: 1.5 }}>
// // // // //         <div>
// // // // //           <span style={{ fontWeight: '700', color: '#111827' }}>VAT / TIN Reg No: </span>
// // // // //           AVI-VAT-9400281
// // // // //         </div>
// // // // //         <div>
// // // // //           <span style={{ fontWeight: '700', color: '#111827' }}>SL Tourism License: </span>
// // // // //           SLTDA/SQ/2026/0842
// // // // //         </div>
// // // // //         <div>
// // // // //           <span style={{ fontWeight: '700', color: '#111827' }}>Folio Security Code: </span>
// // // // //           AVI-{reference}-SEC
// // // // //         </div>
// // // // //       </div>

// // // // //       {/* Right: Solid Black Badge */}
// // // // //       <div
// // // // //         style={{
// // // // //           backgroundColor: '#000000',
// // // // //           color: '#ffffff',
// // // // //           borderRadius: '4pt',
// // // // //           padding: '8pt 14pt',
// // // // //           textAlign: 'left',
// // // // //           minWidth: '175pt',
// // // // //           boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
// // // // //         }}
// // // // //       >
// // // // //         <div style={{ fontSize: '9pt', fontWeight: '700', marginBottom: '2pt', letterSpacing: '0.02em' }}>
// // // // //           {labelPrefix} <span style={{ fontFamily: 'monospace', fontSize: '9.5pt' }}>{reference}</span>
// // // // //         </div>
// // // // //         <div style={{ fontSize: '8pt', opacity: 0.95 }}>
// // // // //           Date: <span style={{ fontWeight: '600' }}>{date}</span>
// // // // //         </div>
// // // // //         <div style={{ fontSize: '8pt', opacity: 0.95, marginTop: '1pt' }}>
// // // // //           Status: <span style={{ fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{status}</span>
// // // // //         </div>
// // // // //       </div>
// // // // //     </div>
// // // // //   );
// // // // // }

// // // // // /**
// // // // //  * Two-column FROM / TO Dossier strictly matching reference structure.
// // // // //  */
// // // // // function InvoiceParties({ guest, reference }) {
// // // // //   return (
// // // // //     <div
// // // // //       className="avoid-break"
// // // // //       style={{
// // // // //         display: 'flex',
// // // // //         justifyContent: 'space-between',
// // // // //         gap: '24pt',
// // // // //         marginBottom: '12pt',
// // // // //       }}
// // // // //     >
// // // // //       {/* Left Column: FROM */}
// // // // //       <div style={{ flex: 1 }}>
// // // // //         <div
// // // // //           style={{
// // // // //             fontSize: '9.5pt',
// // // // //             fontWeight: '800',
// // // // //             color: '#000000',
// // // // //             textTransform: 'uppercase',
// // // // //             letterSpacing: '0.05em',
// // // // //             marginBottom: '4pt',
// // // // //           }}
// // // // //         >
// // // // //           FROM:
// // // // //         </div>
// // // // //         <div style={{ fontSize: '8.5pt', color: '#1f2937', lineHeight: 1.48 }}>
// // // // //           <div style={{ fontWeight: '700', color: '#000000' }}>Aviora Resort &amp; Lagoon Sanctuary</div>
// // // // //           <div>Bentota Coastal Reserve, Southern Province</div>
// // // // //           <div>Post Code: 80500, Sri Lanka</div>
// // // // //           <div>
// // // // //             <span style={{ fontWeight: '600' }}>Phone:</span> +94 11 000 0000 / +94 91 223 4567
// // // // //           </div>
// // // // //           <div>
// // // // //             <span style={{ fontWeight: '600' }}>Email:</span> reservations@aviora.com
// // // // //           </div>
// // // // //           <div>
// // // // //             <span style={{ fontWeight: '600' }}>Web:</span> www.avioraresort.com
// // // // //           </div>
// // // // //         </div>
// // // // //       </div>

// // // // //       {/* Right Column: TO */}
// // // // //       <div style={{ flex: 1 }}>
// // // // //         <div
// // // // //           style={{
// // // // //             fontSize: '9.5pt',
// // // // //             fontWeight: '800',
// // // // //             color: '#000000',
// // // // //             textTransform: 'uppercase',
// // // // //             letterSpacing: '0.05em',
// // // // //             marginBottom: '4pt',
// // // // //           }}
// // // // //         >
// // // // //           TO:
// // // // //         </div>
// // // // //         <div style={{ fontSize: '8.5pt', color: '#1f2937', lineHeight: 1.48 }}>
// // // // //           <div style={{ fontWeight: '700', fontSize: '9.5pt', color: '#000000' }}>{guest.name}</div>
// // // // //           <div>{guest.country ? `Region / Country: ${guest.country}` : 'Valued International Guest'}</div>
// // // // //           <div>
// // // // //             <span style={{ fontWeight: '600' }}>Phone:</span> {guest.phone}
// // // // //           </div>
// // // // //           <div>
// // // // //             <span style={{ fontWeight: '600' }}>Email:</span> {guest.email}
// // // // //           </div>
// // // // //           <div>
// // // // //             <span style={{ fontWeight: '600' }}>Guest Folio:</span> G-{reference}
// // // // //           </div>
// // // // //         </div>
// // // // //       </div>
// // // // //     </div>
// // // // //   );
// // // // // }

// // // // // /**
// // // // //  * Key Reservation / Stay Schedule Bar (Professional Enhancement)
// // // // //  */
// // // // // function StayScheduleBar({ checkIn, checkOut, nights, bedding, adults, children, villaName }) {
// // // // //   return (
// // // // //     <div
// // // // //       className="avoid-break"
// // // // //       style={{
// // // // //         display: 'flex',
// // // // //         border: '1px solid #d1d5db',
// // // // //         borderRadius: '3pt',
// // // // //         backgroundColor: '#f9fafb',
// // // // //         padding: '7pt 10pt',
// // // // //         marginBottom: '11pt',
// // // // //         fontSize: '8.2pt',
// // // // //       }}
// // // // //     >
// // // // //       <div style={{ flex: 1, borderRight: '1px solid #e5e7eb', paddingRight: '8pt' }}>
// // // // //         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
// // // // //           CHECK-IN (ARRIVAL)
// // // // //         </div>
// // // // //         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>{longDate(checkIn)}</div>
// // // // //         <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>From 14:00 onwards</div>
// // // // //       </div>

// // // // //       <div style={{ flex: 1, borderRight: '1px solid #e5e7eb', padding: '0 8pt' }}>
// // // // //         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
// // // // //           CHECK-OUT (DEPARTURE)
// // // // //         </div>
// // // // //         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>{longDate(checkOut)}</div>
// // // // //         <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>Until 12:00 noon</div>
// // // // //       </div>

// // // // //       <div style={{ flex: 1, borderRight: '1px solid #e5e7eb', padding: '0 8pt' }}>
// // // // //         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
// // // // //           STAY DURATION &amp; GUESTS
// // // // //         </div>
// // // // //         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>
// // // // //           {nights} Night{nights === 1 ? '' : 's'} Total
// // // // //         </div>
// // // // //         <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>
// // // // //           {adults || 1} Adult{(adults || 1) === 1 ? '' : 's'}
// // // // //           {children ? `, ${children} Child${children === 1 ? '' : 'ren'}` : ''}
// // // // //         </div>
// // // // //       </div>

// // // // //       <div style={{ flex: 1.1, paddingLeft: '8pt' }}>
// // // // //         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
// // // // //           VILLA &amp; BED ARRANGEMENT
// // // // //         </div>
// // // // //         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>{villaName}</div>
// // // // //         <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>{bedding}</div>
// // // // //       </div>
// // // // //     </div>
// // // // //   );
// // // // // }

// // // // // function DiningScheduleBar({ venueName, date, time, partySize, occasion }) {
// // // // //   return (
// // // // //     <div
// // // // //       className="avoid-break"
// // // // //       style={{
// // // // //         display: 'flex',
// // // // //         border: '1px solid #d1d5db',
// // // // //         borderRadius: '3pt',
// // // // //         backgroundColor: '#f9fafb',
// // // // //         padding: '7pt 10pt',
// // // // //         marginBottom: '11pt',
// // // // //         fontSize: '8.2pt',
// // // // //       }}
// // // // //     >
// // // // //       <div style={{ flex: 1, borderRight: '1px solid #e5e7eb', paddingRight: '8pt' }}>
// // // // //         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
// // // // //           DINING DATE
// // // // //         </div>
// // // // //         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>{longDate(date)}</div>
// // // // //       </div>

// // // // //       <div style={{ flex: 1, borderRight: '1px solid #e5e7eb', padding: '0 8pt' }}>
// // // // //         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
// // // // //           SITTING TIME
// // // // //         </div>
// // // // //         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>{time}</div>
// // // // //       </div>

// // // // //       <div style={{ flex: 1, borderRight: '1px solid #e5e7eb', padding: '0 8pt' }}>
// // // // //         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
// // // // //           PARTY SIZE (COVERS)
// // // // //         </div>
// // // // //         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>
// // // // //           {partySize} Guest{partySize === 1 ? '' : 's'}
// // // // //         </div>
// // // // //       </div>

// // // // //       <div style={{ flex: 1.2, paddingLeft: '8pt' }}>
// // // // //         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
// // // // //           VENUE &amp; OCCASION
// // // // //         </div>
// // // // //         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>{venueName}</div>
// // // // //         <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>{occasion || 'Fine Dining & Lagoon Atmosphere'}</div>
// // // // //       </div>
// // // // //     </div>
// // // // //   );
// // // // // }

// // // // // /**
// // // // //  * Bottom Section strictly matching reference image:
// // // // //  * Left: Solid black box for Payment Method
// // // // //  * Center: Authorized Signature & Official Seal
// // // // //  * Right: Contact details with icons
// // // // //  */
// // // // // function InvoiceFooterBlocks({
// // // // //   paymentMethod,
// // // // //   paymentAccount,
// // // // //   status = 'Confirmed',
// // // // //   currency = 'LKR',
// // // // //   reference,
// // // // //   signatoryTitle = 'Front Desk & Cashier Auditing',
// // // // // }) {
// // // // //   return (
// // // // //     <div
// // // // //       className="avoid-break"
// // // // //       style={{
// // // // //         display: 'flex',
// // // // //         justifyContent: 'space-between',
// // // // //         alignItems: 'flex-end',
// // // // //         marginTop: '14pt',
// // // // //         paddingTop: '8pt',
// // // // //       }}
// // // // //     >
// // // // //       {/* Left: Solid Black Payment Block */}
// // // // //       <div
// // // // //         style={{
// // // // //           backgroundColor: '#000000',
// // // // //           color: '#ffffff',
// // // // //           borderRadius: '3pt',
// // // // //           padding: '8pt 14pt',
// // // // //           fontSize: '8pt',
// // // // //           lineHeight: 1.5,
// // // // //           minWidth: '180pt',
// // // // //         }}
// // // // //       >
// // // // //         <div style={{ fontWeight: '700', fontSize: '8.5pt' }}>
// // // // //           Payment Method: <span style={{ fontWeight: '400' }}>{paymentMethod}</span>
// // // // //         </div>
// // // // //         {paymentAccount && (
// // // // //           <div style={{ fontSize: '7.8pt', opacity: 0.9 }}>
// // // // //             Account / Card: <span style={{ fontFamily: 'monospace' }}>{paymentAccount}</span>
// // // // //           </div>
// // // // //         )}
// // // // //         <div style={{ fontSize: '7.8pt', opacity: 0.9 }}>
// // // // //           Settlement Status: <span style={{ fontWeight: '700' }}>{status}</span> · {currency}
// // // // //         </div>
// // // // //       </div>

// // // // //       {/* Center: Official Authorized Signatory Line & Digital Seal */}
// // // // //       <div style={{ textAlign: 'center', minWidth: '130pt' }}>
// // // // //         <div
// // // // //           style={{
// // // // //             borderBottom: '1px solid #9ca3af',
// // // // //             width: '120pt',
// // // // //             margin: '0 auto 4pt',
// // // // //             height: '18pt',
// // // // //             display: 'flex',
// // // // //             alignItems: 'flex-end',
// // // // //             justifyContent: 'center',
// // // // //           }}
// // // // //         >
// // // // //           <span
// // // // //             style={{
// // // // //               fontFamily: 'Georgia, serif',
// // // // //               fontStyle: 'italic',
// // // // //               fontSize: '8pt',
// // // // //               color: '#374151',
// // // // //               letterSpacing: '0.04em',
// // // // //             }}
// // // // //           >
// // // // //             Aviora Front Desk
// // // // //           </span>
// // // // //         </div>
// // // // //         <div
// // // // //           style={{
// // // // //             fontSize: '6.5pt',
// // // // //             fontWeight: '700',
// // // // //             textTransform: 'uppercase',
// // // // //             letterSpacing: '0.08em',
// // // // //             color: '#4b5563',
// // // // //           }}
// // // // //         >
// // // // //           Authorized Signatory
// // // // //         </div>
// // // // //         <div style={{ fontSize: '6pt', color: '#6b7280' }}>{signatoryTitle}</div>
// // // // //       </div>

// // // // //       {/* Right: Contact Information with Inline SVG Icons (Matching Image 3!) */}
// // // // //       <div style={{ textAlign: 'right', fontSize: '8.2pt', color: '#111827', lineHeight: 1.6 }}>
// // // // //         <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '5pt' }}>
// // // // //           {/* Phone Icon */}
// // // // //           <svg
// // // // //             width="12"
// // // // //             height="12"
// // // // //             viewBox="0 0 24 24"
// // // // //             fill="none"
// // // // //             stroke="#000000"
// // // // //             strokeWidth="2.2"
// // // // //             strokeLinecap="round"
// // // // //             strokeLinejoin="round"
// // // // //           >
// // // // //             <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
// // // // //           </svg>
// // // // //           <span style={{ fontWeight: '600' }}>+94 11 000 0000</span>
// // // // //         </div>

// // // // //         <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '5pt' }}>
// // // // //           {/* Globe Icon */}
// // // // //           <svg
// // // // //             width="12"
// // // // //             height="12"
// // // // //             viewBox="0 0 24 24"
// // // // //             fill="none"
// // // // //             stroke="#000000"
// // // // //             strokeWidth="2.2"
// // // // //             strokeLinecap="round"
// // // // //             strokeLinejoin="round"
// // // // //           >
// // // // //             <circle cx="12" cy="12" r="10" />
// // // // //             <line x1="2" y1="12" x2="22" y2="12" />
// // // // //             <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
// // // // //           </svg>
// // // // //           <span style={{ fontWeight: '500' }}>www.avioraresort.com</span>
// // // // //         </div>

// // // // //         <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '5pt' }}>
// // // // //           {/* Mail Icon */}
// // // // //           <svg
// // // // //             width="12"
// // // // //             height="12"
// // // // //             viewBox="0 0 24 24"
// // // // //             fill="none"
// // // // //             stroke="#000000"
// // // // //             strokeWidth="2.2"
// // // // //             strokeLinecap="round"
// // // // //             strokeLinejoin="round"
// // // // //           >
// // // // //             <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
// // // // //             <polyline points="22,6 12,13 2,6" />
// // // // //           </svg>
// // // // //           <span style={{ color: '#4b5563' }}>reservations@aviora.com</span>
// // // // //         </div>
// // // // //       </div>
// // // // //     </div>
// // // // //   );
// // // // // }

// // // // // /* --------------------------------------------------------------------------
// // // // //    Document 1: StayVoucher / Guest Villa Booking Invoice
// // // // //    -------------------------------------------------------------------------- */

// // // // // export function StayVoucher({ booking, isAdmin = false, summaryOnly = false }) {
// // // // //   const currentUser = useSelector(selectCurrentUser);
// // // // //   const guest = resolveGuestDetails(booking, isAdmin ? null : currentUser);
// // // // //   const nights = Number(booking.nights) || 1;

// // // // //   const addons = Array.isArray(booking.addons) ? booking.addons : [];
// // // // //   const taxes = Array.isArray(booking.taxes) ? booking.taxes : [];
// // // // //   const total = Number(booking.finalTotal);
// // // // //   const cents = (value) => Math.round(Number(value) * 100);
// // // // //   const hasBreakdown = !summaryOnly && ['roomSubtotal', 'addonsTotal', 'discountAmount', 'netSubtotal', 'taxTotal', 'finalTotal'].every((k) => booking[k] != null && Number.isFinite(Number(booking[k]))) &&
// // // // //     addons.every((a) => a.lineTotal != null && Number.isFinite(Number(a.lineTotal))) && taxes.every((t) => t.taxAmount != null && Number.isFinite(Number(t.taxAmount))) &&
// // // // //     addons.reduce((sum, a) => sum + cents(a.lineTotal), 0) === cents(booking.addonsTotal) &&
// // // // //     taxes.reduce((sum, t) => sum + cents(t.taxAmount), 0) === cents(booking.taxTotal) &&
// // // // //     cents(booking.roomSubtotal) + cents(booking.addonsTotal) - cents(booking.discountAmount) === cents(booking.netSubtotal) &&
// // // // //     cents(booking.netSubtotal) + cents(booking.taxTotal) === cents(booking.finalTotal);
// // // // //   const roomBase = hasBreakdown ? Number(booking.roomSubtotal) : 0;
// // // // //   const unitNightRate = roomBase / nights;
// // // // //   const addonsTotal = hasBreakdown ? Number(booking.addonsTotal) : 0;
// // // // //   const subTotal = roomBase + addonsTotal;
// // // // //   const discount = hasBreakdown ? Number(booking.discountAmount) : 0;
// // // // //   const grandTotal = Number.isFinite(total) && booking.finalTotal != null ? total : null;

// // // // //   let rowCounter = 1;

// // // // //   return (
// // // // //     <>
// // // // //       {/* 1. Header */}
// // // // //       <InvoiceHeader documentTitle="INVOICE" documentSubtitle="SANCTUARY OF GRANDEUR · SRI LANKA" />

// // // // //       {/* 2. Reference & Date Block */}
// // // // //       <InvoiceMetaBanner
// // // // //         reference={booking.referenceId}
// // // // //         date={shortDate(booking.bookedAt || new Date().toISOString())}
// // // // //         status={booking.status || 'Confirmed'}
// // // // //         labelPrefix="Invoice Number:"
// // // // //       />

// // // // //       {/* 3. FROM & TO Dossier */}
// // // // //       <InvoiceParties guest={guest} reference={booking.referenceId} />

// // // // //       {/* 4. Stay Schedule Strip (Professional Enhancement) */}
// // // // //       <StayScheduleBar
// // // // //         checkIn={booking.checkIn}
// // // // //         checkOut={booking.checkOut}
// // // // //         nights={nights}
// // // // //         bedding={guest.bedConfig}
// // // // //         adults={booking.adults}
// // // // //         children={booking.children}
// // // // //         villaName={guest.villaName}
// // // // //       />

// // // // //       {/* 5. Section Heading strictly like Image 3 */}
// // // // //       <div
// // // // //         className="avoid-break"
// // // // //         style={{
// // // // //           fontSize: '10.5pt',
// // // // //           fontWeight: '800',
// // // // //           color: '#000000',
// // // // //           marginBottom: '5pt',
// // // // //         }}
// // // // //       >
// // // // //         Description of Accommodation &amp; Sanctuary Services:
// // // // //       </div>

// // // // //       {/* 6. Itemized Services Table */}
// // // // //       {hasBreakdown ? <>
// // // // //       <table className="avoid-break" style={{ width: '100%', marginBottom: '6pt' }}>
// // // // //         <thead>
// // // // //           <tr style={{ backgroundColor: '#000000', color: '#ffffff' }}>
// // // // //             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '6%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // // //               No
// // // // //             </th>
// // // // //             <th style={{ padding: '6pt 8pt', textAlign: 'left', width: '46%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // // //               Service Description
// // // // //             </th>
// // // // //             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '14%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // // //               Duration
// // // // //             </th>
// // // // //             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // // //               Rate / Night
// // // // //             </th>
// // // // //             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // // //               Total
// // // // //             </th>
// // // // //           </tr>
// // // // //         </thead>
// // // // //         <tbody>
// // // // //           {/* Row 1: Reserved Villa */}
// // // // //           <tr>
// // // // //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
// // // // //               {rowCounter++}
// // // // //             </td>
// // // // //             <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // // // //               <div style={{ fontWeight: '700', color: '#000000', fontSize: '9pt' }}>{guest.villaName}</div>
// // // // //               <div style={{ fontSize: '7.6pt', color: '#4b5563', marginTop: '1pt' }}>
// // // // //                 Rate Plan: <span style={{ fontWeight: '600' }}>{guest.ratePlanName}</span> · {guest.bedConfig}
// // // // //               </div>
// // // // //               <div style={{ fontSize: '7.2pt', color: '#6b7280' }}>
// // // // //                 {shortDate(booking.checkIn)} to {shortDate(booking.checkOut)} ({nights} night{nights === 1 ? '' : 's'})
// // // // //               </div>
// // // // //             </td>
// // // // //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
// // // // //               {nights} Night{nights === 1 ? '' : 's'}
// // // // //             </td>
// // // // //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // // // //               {money(unitNightRate, booking.currency)}
// // // // //             </td>
// // // // //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
// // // // //               {money(roomBase, booking.currency)}
// // // // //             </td>
// // // // //           </tr>

// // // // //           {/* Additional Addons / Experiences (if any) */}
// // // // //           {addons.map((a) => (
// // // // //             <tr key={a.id || a.name}>
// // // // //               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
// // // // //                 {rowCounter++}
// // // // //               </td>
// // // // //               <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // // // //                 <div style={{ fontWeight: '700', color: '#000000', fontSize: '8.8pt' }}>{a.name}</div>
// // // // //                 <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>{a.chargeBasis || 'Curated sanctuary experience'}</div>
// // // // //               </td>
// // // // //               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
// // // // //                 {a.quantity > 1 ? `${a.quantity} Units` : '1 Experience'}
// // // // //               </td>
// // // // //               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // // // //                 {money(a.unitPrice, booking.currency)}
// // // // //               </td>
// // // // //               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
// // // // //                 {money(a.lineTotal, booking.currency)}
// // // // //               </td>
// // // // //             </tr>
// // // // //           ))}

// // // // //           {/* Promotional Discount (if any) */}
// // // // //           {discount > 0 && (
// // // // //             <tr>
// // // // //               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
// // // // //                 {rowCounter++}
// // // // //               </td>
// // // // //               <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // // // //                 <div style={{ fontWeight: '700', color: '#047857' }}>Promotional Privilege Savings</div>
// // // // //                 <div style={{ fontSize: '7.5pt', color: '#065f46' }}>
// // // // //                   Code Applied: {booking.promoCode || 'RESORT-PROMO'} ({booking.promoDiscountPct || 10}%)
// // // // //                 </div>
// // // // //               </td>
// // // // //               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', color: '#047857' }}>
// // // // //                 Special Rate
// // // // //               </td>
// // // // //               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', color: '#047857' }}>
// // // // //                 −{booking.promoDiscountPct || 10}%
// // // // //               </td>
// // // // //               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700', color: '#047857' }}>
// // // // //                 −{money(discount, booking.currency)}
// // // // //               </td>
// // // // //             </tr>
// // // // //           )}
// // // // //         </tbody>
// // // // //       </table>

// // // // //       {/* 7. Summary / Financial Breakdown (Right-aligned, matching Image 3!) */}
// // // // //       <div className="avoid-break" style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8pt' }}>
// // // // //         <table style={{ width: '45%', borderCollapse: 'collapse', fontSize: '8.8pt' }}>
// // // // //           <tbody>
// // // // //             <tr>
// // // // //               <td style={{ padding: '3.5pt 6pt', textAlign: 'right', fontWeight: '600', color: '#374151' }}>
// // // // //                 Sub Total:
// // // // //               </td>
// // // // //               <td className="num" style={{ padding: '3.5pt 6pt', width: '50%', fontWeight: '600' }}>
// // // // //                 {money(subTotal, booking.currency)}
// // // // //               </td>
// // // // //             </tr>

// // // // //             {discount > 0 && (
// // // // //               <tr>
// // // // //                 <td style={{ padding: '3pt 6pt', textAlign: 'right', color: '#047857', fontWeight: '600' }}>
// // // // //                   Promotional Discount:
// // // // //                 </td>
// // // // //                 <td className="num" style={{ padding: '3pt 6pt', color: '#047857', fontWeight: '600' }}>
// // // // //                   −{money(discount, booking.currency)}
// // // // //                 </td>
// // // // //               </tr>
// // // // //             )}

// // // // //             {taxes.map((tax, index) => (
// // // // //               <tr key={index}>
// // // // //                 <td style={{ padding: '3pt 6pt', textAlign: 'right', color: '#4b5563' }}>{tax.displayName || tax.code || 'Recorded tax'}:</td>
// // // // //                 <td className="num" style={{ padding: '3pt 6pt', color: '#4b5563' }}>{money(tax.taxAmount, booking.currency)}</td>
// // // // //               </tr>
// // // // //             ))}

// // // // //             <tr>
// // // // //               <td
// // // // //                 style={{
// // // // //                   padding: '6pt 6pt 4pt',
// // // // //                   textAlign: 'right',
// // // // //                   fontWeight: '800',
// // // // //                   fontSize: '10.5pt',
// // // // //                   borderTop: '1.5pt solid #000000',
// // // // //                   color: '#000000',
// // // // //                 }}
// // // // //               >
// // // // //                 Total:
// // // // //               </td>
// // // // //               <td
// // // // //                 className="num"
// // // // //                 style={{
// // // // //                   padding: '6pt 6pt 4pt',
// // // // //                   fontWeight: '800',
// // // // //                   fontSize: '11pt',
// // // // //                   borderTop: '1.5pt solid #000000',
// // // // //                   color: '#000000',
// // // // //                 }}
// // // // //               >
// // // // //                 {money(grandTotal, booking.currency)}
// // // // //               </td>
// // // // //             </tr>
// // // // //           </tbody>
// // // // //         </table>
// // // // //       </div>

// // // // //       </> : <div className="avoid-break" style={{ border: '1px solid #e5e7eb', padding: '10pt', marginBottom: '8pt' }}>
// // // // //         <div style={{ fontWeight: 700 }}>{guest.villaName} · {nights} night(s)</div>
// // // // //         <div style={{ marginTop: '5pt' }}>Recorded reservation total: <strong>{grandTotal == null ? 'Unavailable' : money(grandTotal, booking.currency)}</strong></div>
// // // // //         <div style={{ marginTop: '5pt', fontSize: '8pt' }}>Reservation summary only. Itemized charges are unavailable or require reconciliation. Do not use this summary as an itemized tax invoice.</div>
// // // // //       </div>}

// // // // //       {/* 8. Guest Special Requests Box (If any) */}
// // // // //       {guest.specialRequests && (
// // // // //         <div
// // // // //           className="avoid-break"
// // // // //           style={{
// // // // //             borderLeft: '2.5pt solid #000000',
// // // // //             backgroundColor: '#f9fafb',
// // // // //             padding: '5pt 8pt',
// // // // //             marginBottom: '7pt',
// // // // //             fontSize: '7.8pt',
// // // // //             color: '#1f2937',
// // // // //           }}
// // // // //         >
// // // // //           <span style={{ fontWeight: '700', textTransform: 'uppercase', fontSize: '7pt', letterSpacing: '0.05em' }}>
// // // // //             Guest Special Requests &amp; Preferences:{' '}
// // // // //           </span>
// // // // //           &ldquo;{guest.specialRequests}&rdquo;
// // // // //         </div>
// // // // //       )}

// // // // //       {/* 9. Thank You Notice & Terms */}
// // // // //       <div className="avoid-break" style={{ fontSize: '8pt', color: '#374151', lineHeight: 1.45, marginBottom: '6pt' }}>
// // // // //         <div>
// // // // //           Thank you for choosing Aviora Resort. Please present this invoice or photo identification upon arrival at Sanctuary Reception.
// // // // //         </div>
// // // // //         <div style={{ marginTop: '2pt', fontSize: '7.6pt', color: '#4b5563' }}>
// // // // //           <span style={{ fontWeight: '700' }}>Cancellation Policy: </span>
// // // // //           {booking.isRefundable !== false
// // // // //             ? booking.cancellationDeadline
// // // // //               ? `Complimentary cancellation permitted until ${stamp(booking.cancellationDeadline)}. Later changes incur full rate.`
// // // // //               : 'Complimentary cancellation permitted prior to check-in.'
// // // // //             : 'Non-refundable rate plan. Changes or cancellations are subject to full stay forfeiture.'}
// // // // //         </div>
// // // // //       </div>

// // // // //       {/* 10. Bottom Blocks (Matching Image 3!) */}
// // // // //       <InvoiceFooterBlocks
// // // // //         paymentMethod={
// // // // //           booking.payment?.method === 'card'
// // // // //             ? 'Credit / Debit Card'
// // // // //             : booking.payment?.method === 'resort' ? 'Pay at Resort' : 'Payment method unavailable'
// // // // //         }
// // // // //         paymentAccount={
// // // // //           booking.payment?.status === 'Paid' ? 'Receipt recorded' : 'Payment not confirmed'
// // // // //         }
// // // // //         status={booking.payment?.status || 'Payment not confirmed'}
// // // // //         currency={booking.currency || 'LKR'}
// // // // //         reference={booking.referenceId}
// // // // //         signatoryTitle="Front Desk & Cashier Auditing"
// // // // //       />
// // // // //     </>
// // // // //   );
// // // // // }

// // // // // /* --------------------------------------------------------------------------
// // // // //    Document 2: StayInvoice / Accounting Tax Invoice for Admin
// // // // //    -------------------------------------------------------------------------- */

// // // // // function StayInvoice({ booking }) {
// // // // //   const currentUser = useSelector(selectCurrentUser);
// // // // //   const guest = resolveGuestDetails(booking, currentUser);
// // // // //   const nights = Number(booking.nights) || 1;

// // // // //   const roomBase = Number(booking.roomSubtotal) || Number(booking.finalTotal) || 0;
// // // // //   const addons = booking.addons || [];
// // // // //   const discount = Number(booking.discountAmount) || 0;
// // // // //   const netSubtotal = Number(booking.netSubtotal) || (roomBase - discount);
// // // // //   const finalTotal = Number(booking.finalTotal) || netSubtotal;

// // // // //   let rowCounter = 1;

// // // // //   return (
// // // // //     <>
// // // // //       <InvoiceHeader documentTitle="TAX INVOICE" documentSubtitle="CERTIFIED CORPORATE TAX INVOICE · SRI LANKA" />

// // // // //       <InvoiceMetaBanner
// // // // //         reference={booking.referenceId}
// // // // //         date={shortDate(new Date().toISOString())}
// // // // //         status={booking.status || 'Settled'}
// // // // //         labelPrefix="Tax Invoice No:"
// // // // //       />

// // // // //       <InvoiceParties guest={guest} reference={booking.referenceId} />

// // // // //       <StayScheduleBar
// // // // //         checkIn={booking.checkIn}
// // // // //         checkOut={booking.checkOut}
// // // // //         nights={nights}
// // // // //         bedding={guest.bedConfig}
// // // // //         adults={booking.adults}
// // // // //         children={booking.children}
// // // // //         villaName={guest.villaName}
// // // // //       />

// // // // //       <div
// // // // //         className="avoid-break"
// // // // //         style={{
// // // // //           fontSize: '10.5pt',
// // // // //           fontWeight: '800',
// // // // //           color: '#000000',
// // // // //           marginBottom: '5pt',
// // // // //         }}
// // // // //       >
// // // // //         Itemized Hospitality &amp; Accommodation Charges:
// // // // //       </div>

// // // // //       <table className="avoid-break" style={{ width: '100%', marginBottom: '6pt' }}>
// // // // //         <thead>
// // // // //           <tr style={{ backgroundColor: '#000000', color: '#ffffff' }}>
// // // // //             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '6%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // // //               No
// // // // //             </th>
// // // // //             <th style={{ padding: '6pt 8pt', textAlign: 'left', width: '46%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // // //               Service Description
// // // // //             </th>
// // // // //             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '14%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // // //               Duration
// // // // //             </th>
// // // // //             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // // //               Unit Rate
// // // // //             </th>
// // // // //             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // // //               Total
// // // // //             </th>
// // // // //           </tr>
// // // // //         </thead>
// // // // //         <tbody>
// // // // //           <tr>
// // // // //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
// // // // //               {rowCounter++}
// // // // //             </td>
// // // // //             <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // // // //               <div style={{ fontWeight: '700', color: '#000000' }}>{guest.villaName} — {guest.ratePlanName}</div>
// // // // //               <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>
// // // // //                 Folio stay: {shortDate(booking.checkIn)} to {shortDate(booking.checkOut)}
// // // // //               </div>
// // // // //             </td>
// // // // //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
// // // // //               {nights} Night{nights === 1 ? '' : 's'}
// // // // //             </td>
// // // // //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // // // //               {money(roomBase / nights, booking.currency)}
// // // // //             </td>
// // // // //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
// // // // //               {money(roomBase, booking.currency)}
// // // // //             </td>
// // // // //           </tr>

// // // // //           {addons.map((a) => (
// // // // //             <tr key={a.id || a.name}>
// // // // //               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
// // // // //                 {rowCounter++}
// // // // //               </td>
// // // // //               <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // // // //                 <div style={{ fontWeight: '700', color: '#000000' }}>{a.name}</div>
// // // // //                 <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>{a.chargeBasis}</div>
// // // // //               </td>
// // // // //               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
// // // // //                 {a.quantity || 1}
// // // // //               </td>
// // // // //               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // // // //                 {money(a.unitPrice, booking.currency)}
// // // // //               </td>
// // // // //               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
// // // // //                 {money(a.lineTotal, booking.currency)}
// // // // //               </td>
// // // // //             </tr>
// // // // //           ))}

// // // // //           {discount > 0 && (
// // // // //             <tr>
// // // // //               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
// // // // //                 {rowCounter++}
// // // // //               </td>
// // // // //               <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', color: '#047857' }}>
// // // // //                 Promotional Discount ({booking.promoCode})
// // // // //               </td>
// // // // //               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', color: '#047857' }}>—</td>
// // // // //               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', color: '#047857' }}>−{booking.promoDiscountPct}%</td>
// // // // //               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700', color: '#047857' }}>
// // // // //                 −{money(discount, booking.currency)}
// // // // //               </td>
// // // // //             </tr>
// // // // //           )}
// // // // //         </tbody>
// // // // //       </table>

// // // // //       {/* Tax Cascade Breakdown */}
// // // // //       <div className="avoid-break" style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8pt' }}>
// // // // //         <table style={{ width: '48%', borderCollapse: 'collapse', fontSize: '8.8pt' }}>
// // // // //           <tbody>
// // // // //             <tr>
// // // // //               <td style={{ padding: '3pt 6pt', textAlign: 'right', fontWeight: '600' }}>Net Subtotal:</td>
// // // // //               <td className="num" style={{ padding: '3pt 6pt', fontWeight: '600' }}>
// // // // //                 {money(netSubtotal, booking.currency)}
// // // // //               </td>
// // // // //             </tr>

// // // // //             {booking.taxes?.map((t) => (
// // // // //               <tr key={t.code || t.displayName}>
// // // // //                 <td style={{ padding: '2.5pt 6pt', textAlign: 'right', color: '#4b5563' }}>
// // // // //                   {t.displayName} ({t.percentage}%):
// // // // //                 </td>
// // // // //                 <td className="num" style={{ padding: '2.5pt 6pt', color: '#4b5563' }}>
// // // // //                   {money(t.taxAmount, booking.currency)}
// // // // //                 </td>
// // // // //               </tr>
// // // // //             ))}

// // // // //             <tr>
// // // // //               <td
// // // // //                 style={{
// // // // //                   padding: '6pt 6pt 4pt',
// // // // //                   textAlign: 'right',
// // // // //                   fontWeight: '800',
// // // // //                   fontSize: '10.5pt',
// // // // //                   borderTop: '1.5pt solid #000000',
// // // // //                   color: '#000000',
// // // // //                 }}
// // // // //               >
// // // // //                 Total Folio Balance:
// // // // //               </td>
// // // // //               <td
// // // // //                 className="num"
// // // // //                 style={{
// // // // //                   padding: '6pt 6pt 4pt',
// // // // //                   fontWeight: '800',
// // // // //                   fontSize: '11pt',
// // // // //                   borderTop: '1.5pt solid #000000',
// // // // //                   color: '#000000',
// // // // //                 }}
// // // // //               >
// // // // //                 {money(finalTotal, booking.currency)}
// // // // //               </td>
// // // // //             </tr>
// // // // //           </tbody>
// // // // //         </table>
// // // // //       </div>

// // // // //       <div className="avoid-break" style={{ fontSize: '7.8pt', color: '#4b5563', marginBottom: '8pt' }}>
// // // // //         This is an official certified tax invoice generated electronically by Aviora Central Financial Accounting. Valid without physical rubber seal.
// // // // //       </div>

// // // // //       <InvoiceFooterBlocks
// // // // //         paymentMethod={
// // // // //           booking.payment?.method === 'card'
// // // // //             ? 'Credit / Debit Card'
// // // // //             : booking.payment?.method === 'resort' ? 'Pay at Resort' : 'Payment method unavailable'
// // // // //         }
// // // // //         paymentAccount={booking.payment?.status === 'Paid' ? 'Receipt recorded' : 'Payment not confirmed'}
// // // // //         status={booking.payment?.status === "Paid" ? "Payment recorded" : booking.payment?.status === "Unverified" ? "Payment unverified" : "Payment not confirmed"}
// // // // //         currency={booking.currency || 'LKR'}
// // // // //         reference={booking.referenceId}
// // // // //         signatoryTitle="Corporate Financial Controller"
// // // // //       />
// // // // //     </>
// // // // //   );
// // // // // }

// // // // // /* --------------------------------------------------------------------------
// // // // //    Document 3: TableVoucher / Restaurant Dining Reservation Invoice
// // // // //    -------------------------------------------------------------------------- */

// // // // // function TableVoucher({ table }) {
// // // // //   const currentUser = useSelector(selectCurrentUser);
// // // // //   const dining = resolveDiningDetails(table, currentUser);

// // // // //   const guest = {
// // // // //     name: dining.name,
// // // // //     email: dining.email,
// // // // //     phone: dining.phone,
// // // // //     country: table.country || 'Valued Dining Guest',
// // // // //   };

// // // // //   return (
// // // // //     <>
// // // // //       {/* 1. Header */}
// // // // //       <InvoiceHeader documentTitle="INVOICE" documentSubtitle="RESTAURANT &amp; LAGOON DINING SANCTUARY · SRI LANKA" />

// // // // //       {/* 2. Reference & Date Block */}
// // // // //       <InvoiceMetaBanner
// // // // //         reference={table.referenceId}
// // // // //         date={shortDate(new Date().toISOString())}
// // // // //         status={table.status || 'Confirmed'}
// // // // //         labelPrefix="Invoice Number:"
// // // // //       />

// // // // //       {/* 3. FROM & TO Dossier */}
// // // // //       <InvoiceParties guest={guest} reference={table.referenceId} />

// // // // //       {/* 4. Dining Schedule Strip (Professional Enhancement) */}
// // // // //       <DiningScheduleBar
// // // // //         venueName={dining.venueName}
// // // // //         date={table.date}
// // // // //         time={table.time}
// // // // //         partySize={table.partySize}
// // // // //         occasion={table.occasion}
// // // // //       />

// // // // //       {/* 5. Section Heading strictly like Image 3 */}
// // // // //       <div
// // // // //         className="avoid-break"
// // // // //         style={{
// // // // //           fontSize: '10.5pt',
// // // // //           fontWeight: '800',
// // // // //           color: '#000000',
// // // // //           marginBottom: '5pt',
// // // // //         }}
// // // // //       >
// // // // //         Description of Dining &amp; Table Reservation Services:
// // // // //       </div>

// // // // //       {/* 6. Itemized Services Table */}
// // // // //       <table className="avoid-break" style={{ width: '100%', marginBottom: '6pt' }}>
// // // // //         <thead>
// // // // //           <tr style={{ backgroundColor: '#000000', color: '#ffffff' }}>
// // // // //             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '6%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // // //               No
// // // // //             </th>
// // // // //             <th style={{ padding: '6pt 8pt', textAlign: 'left', width: '46%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // // //               Service Description
// // // // //             </th>
// // // // //             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '14%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // // //               Sitting / Time
// // // // //             </th>
// // // // //             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // // //               Party Size
// // // // //             </th>
// // // // //             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // // //               Total
// // // // //             </th>
// // // // //           </tr>
// // // // //         </thead>
// // // // //         <tbody>
// // // // //           {/* Row 1: Restaurant Table Reservation */}
// // // // //           <tr>
// // // // //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
// // // // //               1
// // // // //             </td>
// // // // //             <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // // // //               <div style={{ fontWeight: '700', color: '#000000', fontSize: '9pt' }}>
// // // // //                 {dining.venueName} — Table Reservation
// // // // //               </div>
// // // // //               <div style={{ fontSize: '7.6pt', color: '#4b5563', marginTop: '1pt' }}>
// // // // //                 Dining Date: <span style={{ fontWeight: '600' }}>{longDate(table.date)}</span> · Sitting: {table.time}
// // // // //               </div>
// // // // //               <div style={{ fontSize: '7.2pt', color: '#6b7280' }}>
// // // // //                 {table.occasion ? `Occasion: ${table.occasion} · ` : ''}Atmosphere: Fine Dining &amp; Lagoon Deck
// // // // //               </div>
// // // // //             </td>
// // // // //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
// // // // //               {table.time}
// // // // //             </td>
// // // // //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // // // //               {table.partySize} Guest{table.partySize === 1 ? '' : 's'}
// // // // //             </td>
// // // // //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
// // // // //               Complimentary
// // // // //             </td>
// // // // //           </tr>

// // // // //           {/* Row 2: Guaranteed Table Service Cover */}
// // // // //           <tr>
// // // // //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
// // // // //               2
// // // // //             </td>
// // // // //             <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // // // //               <div style={{ fontWeight: '700', color: '#000000', fontSize: '8.8pt' }}>
// // // // //                 Chef&apos;s Culinary Cover &amp; Table Allocation
// // // // //               </div>
// // // // //               <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>
// // // // //                 Guaranteed table seating for {table.partySize} covers. Dining &amp; beverages settled directly at venue.
// // // // //               </div>
// // // // //             </td>
// // // // //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
// // // // //               During Sitting
// // // // //             </td>
// // // // //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // // // //               {table.partySize} Cover{table.partySize === 1 ? '' : 's'}
// // // // //             </td>
// // // // //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
// // // // //               Settled at Venue
// // // // //             </td>
// // // // //           </tr>
// // // // //         </tbody>
// // // // //       </table>

// // // // //       {/* 7. Summary / Financial Breakdown (Right-aligned, matching Image 3!) */}
// // // // //       <div className="avoid-break" style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8pt' }}>
// // // // //         <table style={{ width: '45%', borderCollapse: 'collapse', fontSize: '8.8pt' }}>
// // // // //           <tbody>
// // // // //             <tr>
// // // // //               <td style={{ padding: '3.5pt 6pt', textAlign: 'right', fontWeight: '600', color: '#374151' }}>
// // // // //                 Table Reservation Fee:
// // // // //               </td>
// // // // //               <td className="num" style={{ padding: '3.5pt 6pt', width: '50%', fontWeight: '600' }}>
// // // // //                 Rs. 0.00
// // // // //               </td>
// // // // //             </tr>

// // // // //             <tr>
// // // // //               <td style={{ padding: '3pt 6pt', textAlign: 'right', color: '#4b5563' }}>
// // // // //                 Advance Holding Deposit:
// // // // //               </td>
// // // // //               <td className="num" style={{ padding: '3pt 6pt', color: '#4b5563' }}>
// // // // //                 Rs. 0.00 (Waived)
// // // // //               </td>
// // // // //             </tr>

// // // // //             <tr>
// // // // //               <td
// // // // //                 style={{
// // // // //                   padding: '6pt 6pt 4pt',
// // // // //                   textAlign: 'right',
// // // // //                   fontWeight: '800',
// // // // //                   fontSize: '10.5pt',
// // // // //                   borderTop: '1.5pt solid #000000',
// // // // //                   color: '#000000',
// // // // //                 }}
// // // // //               >
// // // // //                 Total Due Online:
// // // // //               </td>
// // // // //               <td
// // // // //                 className="num"
// // // // //                 style={{
// // // // //                   padding: '6pt 6pt 4pt',
// // // // //                   fontWeight: '800',
// // // // //                   fontSize: '11pt',
// // // // //                   borderTop: '1.5pt solid #000000',
// // // // //                   color: '#000000',
// // // // //                 }}
// // // // //               >
// // // // //                 Rs. 0.00
// // // // //               </td>
// // // // //             </tr>
// // // // //           </tbody>
// // // // //         </table>
// // // // //       </div>

// // // // //       {/* 8. Dietary Requirements & Special Requests Box (If any) */}
// // // // //       {(table.dietaryNotes || table.specialRequests) && (
// // // // //         <div
// // // // //           className="avoid-break"
// // // // //           style={{
// // // // //             borderLeft: '2.5pt solid #000000',
// // // // //             backgroundColor: '#f9fafb',
// // // // //             padding: '5pt 8pt',
// // // // //             marginBottom: '7pt',
// // // // //             fontSize: '7.8pt',
// // // // //             color: '#1f2937',
// // // // //           }}
// // // // //         >
// // // // //           {table.dietaryNotes && (
// // // // //             <div style={{ marginBottom: table.specialRequests ? '3pt' : 0 }}>
// // // // //               <span style={{ fontWeight: '700', textTransform: 'uppercase', fontSize: '7pt', letterSpacing: '0.05em' }}>
// // // // //                 Dietary Requirements &amp; Allergen Advisory:{' '}
// // // // //               </span>
// // // // //               <span style={{ fontWeight: '600', color: '#991b1b' }}>{table.dietaryNotes}</span>
// // // // //             </div>
// // // // //           )}
// // // // //           {table.specialRequests && (
// // // // //             <div>
// // // // //               <span style={{ fontWeight: '700', textTransform: 'uppercase', fontSize: '7pt', letterSpacing: '0.05em' }}>
// // // // //                 Special Table Notes:{' '}
// // // // //               </span>
// // // // //               &ldquo;{table.specialRequests}&rdquo;
// // // // //             </div>
// // // // //           )}
// // // // //         </div>
// // // // //       )}

// // // // //       {/* 9. Thank You Notice & Terms */}
// // // // //       <div className="avoid-break" style={{ fontSize: '8pt', color: '#374151', lineHeight: 1.45, marginBottom: '6pt' }}>
// // // // //         <div>
// // // // //           Thank you for reserving a dining table at Aviora Resort. No advance deposit is taken; restaurant covers and refreshments are settled directly at the venue.
// // // // //         </div>
// // // // //         <div style={{ marginTop: '2pt', fontSize: '7.6pt', color: '#4b5563' }}>
// // // // //           <span style={{ fontWeight: '700' }}>Amendment Policy: </span>
// // // // //           {dining.venueName} requests {table.noticeHours || 4} hours notice for any amendments or cancellations.
// // // // //           {table.canCancel && table.cancellationDeadline && (
// // // // //             <span> (Complimentary cancellation allowed until {stamp(table.cancellationDeadline)}).</span>
// // // // //           )}
// // // // //         </div>
// // // // //       </div>

// // // // //       {/* 10. Bottom Blocks (Matching Image 3!) */}
// // // // //       <InvoiceFooterBlocks
// // // // //         paymentMethod="Settled Directly at Restaurant"
// // // // //         paymentAccount="No Online Deposit Required"
// // // // //         status={table.status || 'Confirmed'}
// // // // //         currency="LKR"
// // // // //         reference={table.referenceId}
// // // // //         signatoryTitle="Maitre d' &amp; Restaurant Manager"
// // // // //       />
// // // // //     </>
// // // // //   );
// // // // // }

// // // // // /* --------------------------------------------------------------------------
// // // // //    Document 4: TableDocket / Kitchen & Service Pass Docket for Admin
// // // // //    -------------------------------------------------------------------------- */

// // // // // function TableDocket({ table }) {
// // // // //   const currentUser = useSelector(selectCurrentUser);
// // // // //   const dining = resolveDiningDetails(table, currentUser);

// // // // //   const guest = {
// // // // //     name: dining.name,
// // // // //     email: dining.email,
// // // // //     phone: dining.phone,
// // // // //     country: 'Resident / Dining Guest',
// // // // //   };

// // // // //   return (
// // // // //     <>
// // // // //       <InvoiceHeader documentTitle="SERVICE DOCKET" documentSubtitle="RESTAURANT SERVICE PASS &amp; KITCHEN BRIEFING" />

// // // // //       <InvoiceMetaBanner
// // // // //         reference={table.referenceId}
// // // // //         date={shortDate(new Date().toISOString())}
// // // // //         status={table.status || 'Active Pass'}
// // // // //         labelPrefix="Service Docket No:"
// // // // //       />

// // // // //       <InvoiceParties guest={guest} reference={table.referenceId} />

// // // // //       <DiningScheduleBar
// // // // //         venueName={dining.venueName}
// // // // //         date={table.date}
// // // // //         time={table.time}
// // // // //         partySize={table.partySize}
// // // // //         occasion={table.occasion}
// // // // //       />

// // // // //       <div
// // // // //         className="avoid-break"
// // // // //         style={{
// // // // //           fontSize: '10.5pt',
// // // // //           fontWeight: '800',
// // // // //           color: '#000000',
// // // // //           marginBottom: '5pt',
// // // // //         }}
// // // // //       >
// // // // //         Table Briefing &amp; Kitchen Pass Particulars:
// // // // //       </div>

// // // // //       <table className="avoid-break" style={{ width: '100%', marginBottom: '8pt' }}>
// // // // //         <thead>
// // // // //           <tr style={{ backgroundColor: '#000000', color: '#ffffff' }}>
// // // // //             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '6%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // // //               No
// // // // //             </th>
// // // // //             <th style={{ padding: '6pt 8pt', textAlign: 'left', width: '46%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // // //               Service Parameter
// // // // //             </th>
// // // // //             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '16%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // // //               Scheduled Sitting
// // // // //             </th>
// // // // //             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '16%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // // //               Cover Allocation
// // // // //             </th>
// // // // //             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '16%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // // //               Operational Status
// // // // //             </th>
// // // // //           </tr>
// // // // //         </thead>
// // // // //         <tbody>
// // // // //           <tr>
// // // // //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
// // // // //               1
// // // // //             </td>
// // // // //             <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // // // //               <div style={{ fontWeight: '700', color: '#000000' }}>{dining.venueName} Table Reservation</div>
// // // // //               <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>
// // // // //                 Guest: {dining.name} · Phone: {dining.phone}
// // // // //               </div>
// // // // //             </td>
// // // // //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
// // // // //               {table.time}
// // // // //             </td>
// // // // //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // // // //               {table.partySize} Covers
// // // // //             </td>
// // // // //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
// // // // //               Ready for Pass
// // // // //             </td>
// // // // //           </tr>
// // // // //         </tbody>
// // // // //       </table>

// // // // //       {table.dietaryNotes && (
// // // // //         <div
// // // // //           className="avoid-break"
// // // // //           style={{
// // // // //             border: '1.5pt solid #000000',
// // // // //             backgroundColor: '#fef2f2',
// // // // //             padding: '7pt 10pt',
// // // // //             marginBottom: '8pt',
// // // // //             borderRadius: '2pt',
// // // // //           }}
// // // // //         >
// // // // //           <div style={{ fontSize: '7.5pt', fontWeight: '800', color: '#991b1b', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
// // // // //             CRITICAL DIETARY REQUIREMENTS &amp; ALLERGIES — BRIEF EXECUTIVE CHEF
// // // // //           </div>
// // // // //           <div style={{ fontSize: '9.5pt', fontWeight: '700', color: '#111827', marginTop: '2pt' }}>
// // // // //             {table.dietaryNotes}
// // // // //           </div>
// // // // //         </div>
// // // // //       )}

// // // // //       {table.specialRequests && (
// // // // //         <div
// // // // //           className="avoid-break"
// // // // //           style={{
// // // // //             borderLeft: '2.5pt solid #000000',
// // // // //             backgroundColor: '#f9fafb',
// // // // //             padding: '5pt 8pt',
// // // // //             marginBottom: '8pt',
// // // // //             fontSize: '8pt',
// // // // //           }}
// // // // //         >
// // // // //           <span style={{ fontWeight: '700' }}>Guest Service Notes: </span>
// // // // //           {table.specialRequests}
// // // // //         </div>
// // // // //       )}

// // // // //       <InvoiceFooterBlocks
// // // // //         paymentMethod="Direct Restaurant Settlement"
// // // // //         paymentAccount={table.stayReference ? `Linked Stay: ${table.stayReference}` : 'Non-resident Table'}
// // // // //         status="Confirmed for Service"
// // // // //         currency="LKR"
// // // // //         reference={table.referenceId}
// // // // //         signatoryTitle="Executive Chef / Restaurant Lead"
// // // // //       />
// // // // //     </>
// // // // //   );
// // // // // }

// // // // // /* --------------------------------------------------------------------------
// // // // //    The print pipeline with requestAnimationFrame.
// // // // //    -------------------------------------------------------------------------- */

// // // // // export function usePrintDocument() {
// // // // //   const [printing, setPrinting] = useState(false);
// // // // //   const [document_, setDocument] = useState(null);

// // // // //   const print = useCallback((node) => {
// // // // //     setDocument(node);
// // // // //     setPrinting(true);

// // // // //     // Two frames: one for React to commit the portal, one for the browser to
// // // // //     // lay it out. Calling print() in the same tick prints an empty sheet.
// // // // //     requestAnimationFrame(() => {
// // // // //       requestAnimationFrame(() => {
// // // // //         window.print();
// // // // //         setPrinting(false);
// // // // //         // Left mounted briefly so Safari, which returns from print()
// // // // //         // asynchronously, still has the node.
// // // // //         setTimeout(() => setDocument(null), 800);
// // // // //       });
// // // // //     });
// // // // //   }, []);

// // // // //   const portal = useMemo(() => {
// // // // //     if (!document_) return null;

// // // // //     return createPortal(
// // // // //       <>
// // // // //         <style>{PRINT_CSS}</style>
// // // // //         <div id="aviora-print-root">{document_}</div>
// // // // //       </>,
// // // // //       window.document.body,
// // // // //     );
// // // // //   }, [document_]);

// // // // //   return { print, printing, portal };
// // // // // }

// // // // // /**
// // // // //  * Action Buttons for triggering document print / PDF download.
// // // // //  * Default guest button is renamed to "PDF Invoice" to match user expectations.
// // // // //  */
// // // // // export function DocumentButtons({
// // // // //   voucher,
// // // // //   invoice,
// // // // //   isAdmin = false,
// // // // //   compact = false,
// // // // //   voucherLabel = 'PDF Invoice',
// // // // // }) {
// // // // //   const { print, printing, portal } = usePrintDocument();

// // // // //   const size = compact ? 12 : 13;
// // // // //   const base = compact
// // // // //     ? 'px-2.5 py-1.5 rounded-lg text-[10px]'
// // // // //     : 'px-3.5 py-2 rounded-xl text-[11px]';

// // // // //   return (
// // // // //     <>
// // // // //       <div className="flex items-center gap-1.5">
// // // // //         <button
// // // // //           type="button"
// // // // //           onClick={() => print(voucher)}
// // // // //           disabled={printing}
// // // // //           title="Open official invoice. Choose Save as PDF in the print dialog to download."
// // // // //           className={`${base} bg-white border border-primary/30 text-deep-wood font-bold uppercase tracking-wider hover:bg-primary/5 transition-colors cursor-pointer shadow-xs flex items-center gap-1.5 disabled:opacity-50`}
// // // // //         >
// // // // //           {printing ? (
// // // // //             <Loader2 size={size} className="animate-spin" />
// // // // //           ) : (
// // // // //             <FileText size={size} className="text-primary" />
// // // // //           )}
// // // // //           {voucherLabel}
// // // // //         </button>

// // // // //         {/* {isAdmin && invoice && (
// // // // //           <button
// // // // //             type="button"
// // // // //             onClick={() => print(invoice)}
// // // // //             disabled={printing}
// // // // //             title="Print the certified tax invoice"
// // // // //             className={`${base} bg-deep-wood hover:bg-deep-wood/90 text-sand font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-xs flex items-center gap-1.5 disabled:opacity-50`}
// // // // //           >
// // // // //             <Printer size={size} />
// // // // //             Tax Invoice
// // // // //           </button>
// // // // //         )} */}
// // // // //       </div>

// // // // //       {portal}
// // // // //     </>
// // // // //   );
// // // // // }

// // // // // /** Convenience wrappers so callers do not assemble the templates themselves. */
// // // // // function AdminStayDocuments({ booking, compact }) {
// // // // //   const { print, printing, portal } = usePrintDocument();
// // // // //   const [getDetails, { isFetching }] = roomsApi.endpoints.getAdminBooking.useLazyQuery();
// // // // //   const [preparing, setPreparing] = useState(false);
// // // // //   const open = async () => {
// // // // //     if (preparing || printing || isFetching) return;
// // // // //     setPreparing(true);
// // // // //     try {
// // // // //       const full = await getDetails(booking.referenceId, false).unwrap();
// // // // //       if (!full || full.referenceId !== booking.referenceId) throw new Error('Invalid booking details');
// // // // //       print(<StayVoucher booking={full} isAdmin />);
// // // // //     } catch {
// // // // //       print(<StayVoucher booking={booking} isAdmin summaryOnly />);
// // // // //     } finally { setPreparing(false); }
// // // // //   };
// // // // //   const base = compact ? 'px-2.5 py-1.5 rounded-lg text-[10px]' : 'px-3.5 py-2 rounded-xl text-[11px]';
// // // // //   return <><button type="button" onClick={open} disabled={preparing || printing || isFetching}
// // // // //     title="Open the original invoice print preview. Choose Save as PDF to download."
// // // // //     className={`${base} bg-white border border-primary/30 text-deep-wood font-bold uppercase tracking-wider hover:bg-primary/5 transition-colors cursor-pointer shadow-xs flex items-center gap-1.5 disabled:opacity-50`}>
// // // // //     {preparing || printing || isFetching ? <Loader2 size={compact ? 12 : 13} className="animate-spin" /> : <FileText size={compact ? 12 : 13} className="text-primary" />} PDF Invoice
// // // // //   </button>{portal}</>;
// // // // // }

// // // // // export function StayDocuments({ booking, isAdmin = false, compact = false }) {
// // // // //   if (!booking) return null;
// // // // //   if (isAdmin) return <AdminStayDocuments booking={booking} compact={compact} />;

// // // // //   return (
// // // // //     <DocumentButtons
// // // // //       voucher={<StayVoucher booking={booking} />}
// // // // //       invoice={<StayInvoice booking={booking} />}
// // // // //       isAdmin={isAdmin}
// // // // //       compact={compact}
// // // // //       voucherLabel="PDF Invoice"
// // // // //     />
// // // // //   );
// // // // // }

// // // // // export function TableDocuments({ table, isAdmin = false, compact = false }) {
// // // // //   if (!table) return null;

// // // // //   return (
// // // // //     <DocumentButtons
// // // // //       voucher={<TableVoucher table={table} />}
// // // // //       invoice={<TableDocket table={table} />}
// // // // //       isAdmin={isAdmin}
// // // // //       compact={compact}
// // // // //       voucherLabel="Table Voucher"
// // // // //     />
// // // // //   );
// // // // // }


// // // // import { useCallback, useMemo, useState } from 'react';
// // // // import { createPortal } from 'react-dom';
// // // // import { useSelector } from 'react-redux';
// // // // import { FileText, Printer, Loader2 } from 'lucide-react';
// // // // import { selectCurrentUser } from '../../features/auth/authSlice';
// // // // import { roomsApi } from '../../features/rooms/roomsApi';

// // // // /* --------------------------------------------------------------------------
// // // //    Executive-Grade Printable Invoices & Documents for Aviora Resort.

// // // //    Documents:
// // // //      1. StayVoucher   - Guest Villa Booking Invoice & Confirmation Folio.
// // // //      2. StayInvoice   - Certified Accounting Tax Invoice for Villa Stays.
// // // //      3. TableVoucher  - Restaurant Dining Reservation Invoice & Confirmation Folio.
// // // //      4. TableDocket   - Service Pass & Maitre d' Kitchen Docket.

// // // //    Structure adheres strictly to the modern corporate invoice standard:
// // // //      - Top Header with Official Logo, Resort Name & giant INVOICE title
// // // //      - High-contrast Black Reference & Date block
// // // //      - Clean 2-column FROM (Resort) and TO (Guest) dossiers
// // // //      - Schedule Highlights Strip (Arrival, Departure, Duration, Allocation)
// // // //      - Formal "Description of ... Services:" heading
// // // //      - Itemized table with solid black header and light-bordered grid
// // // //      - Right-aligned Financial Breakdown (Subtotal, Service Charge, Taxes, Total)
// // // //      - Guest Special Requests & Dietary Advisory section
// // // //      - Payment Arrangement block in solid black box (bottom-left)
// // // //      - Official Authorized Signatory line & Verification Seal (bottom-center)
// // // //      - Clean Contact Info with inline SVG icons (bottom-right)
// // // //    -------------------------------------------------------------------------- */

// // // // const money = (value, currency = 'LKR') =>
// // // //   `${currency === 'LKR' ? 'Rs. ' : ''}${Number(value ?? 0).toLocaleString(undefined, {
// // // //     minimumFractionDigits: 2,
// // // //     maximumFractionDigits: 2,
// // // //   })}`;

// // // // const longDate = (iso) => {
// // // //   if (!iso) return '—';
// // // //   const d = new Date(iso);
// // // //   if (Number.isNaN(d.getTime())) return iso;
// // // //   return d.toLocaleDateString('en-GB', {
// // // //     weekday: 'short',
// // // //     day: 'numeric',
// // // //     month: 'long',
// // // //     year: 'numeric',
// // // //   });
// // // // };

// // // // const stamp = (iso) => {
// // // //   if (!iso) return '—';
// // // //   const d = new Date(iso);
// // // //   if (Number.isNaN(d.getTime())) return iso;
// // // //   return d.toLocaleString('en-GB', {
// // // //     day: 'numeric',
// // // //     month: 'short',
// // // //     year: 'numeric',
// // // //     hour: '2-digit',
// // // //     minute: '2-digit',
// // // //   });
// // // // };

// // // // const shortDate = (iso) => {
// // // //   if (!iso) return '—';
// // // //   const d = new Date(iso);
// // // //   if (Number.isNaN(d.getTime())) return iso;
// // // //   return d.toLocaleDateString('en-GB', {
// // // //     day: '2-digit',
// // // //     month: '2-digit',
// // // //     year: 'numeric',
// // // //   });
// // // // };

// // // // /**
// // // //  * Robust helper to resolve guest information from any shape of booking object.
// // // //  */
// // // // function resolveGuestDetails(booking, currentUser) {
// // // //   const g = booking?.guest || booking?.guestInfo || booking?.user || {};

// // // //   const fName = g.firstName || booking?.firstName || currentUser?.firstName || '';
// // // //   const lName = g.lastName || booking?.lastName || currentUser?.lastName || '';
// // // //   let name = `${fName} ${lName}`.trim();
// // // //   if (!name) {
// // // //     name =
// // // //       g.fullName ||
// // // //       g.name ||
// // // //       g.guestName ||
// // // //       booking?.guestName ||
// // // //       booking?.fullName ||
// // // //       currentUser?.name ||
// // // //       'Valued Guest';
// // // //   }

// // // //   const email =
// // // //     g.email ||
// // // //     booking?.guestEmail ||
// // // //     booking?.email ||
// // // //     booking?.userEmail ||
// // // //     currentUser?.email ||
// // // //     'reservations@aviora.com';

// // // //   const phone =
// // // //     g.phone ||
// // // //     g.telephone ||
// // // //     g.phoneNumber ||
// // // //     booking?.guestPhone ||
// // // //     booking?.phone ||
// // // //     booking?.telephone ||
// // // //     booking?.phoneNumber ||
// // // //     currentUser?.phone ||
// // // //     currentUser?.phoneNumber ||
// // // //     '+94 11 000 0000';

// // // //   const country = g.country || booking?.country || currentUser?.country || '';

// // // //   const bedConfig =
// // // //     booking?.bedConfiguration ||
// // // //     booking?.bedPreference ||
// // // //     g.bedPreference ||
// // // //     g.bedConfiguration ||
// // // //     '1 King Bed';

// // // //   const villaName =
// // // //     booking?.villaName ||
// // // //     booking?.villa?.name ||
// // // //     booking?.roomName ||
// // // //     'Canopy Forest Villa';

// // // //   const ratePlanName =
// // // //     booking?.ratePlanName ||
// // // //     booking?.ratePlan?.name ||
// // // //     booking?.ratePlan ||
// // // //     'Flexible Standard Rate';

// // // //   const specialRequests = g.specialRequests || booking?.specialRequests || '';

// // // //   return {
// // // //     name,
// // // //     firstName: fName,
// // // //     lastName: lName,
// // // //     email,
// // // //     phone,
// // // //     country,
// // // //     bedConfig,
// // // //     villaName,
// // // //     ratePlanName,
// // // //     specialRequests,
// // // //   };
// // // // }

// // // // function resolveDiningDetails(table, currentUser) {
// // // //   const name =
// // // //     table?.guestName ||
// // // //     table?.name ||
// // // //     table?.fullName ||
// // // //     currentUser?.name ||
// // // //     `${currentUser?.firstName || ''} ${currentUser?.lastName || ''}`.trim() ||
// // // //     'Valued Guest';

// // // //   const email =
// // // //     table?.email ||
// // // //     table?.guestEmail ||
// // // //     currentUser?.email ||
// // // //     'reservations@aviora.com';

// // // //   const phone =
// // // //     table?.phone ||
// // // //     table?.telephone ||
// // // //     table?.phoneNumber ||
// // // //     currentUser?.phone ||
// // // //     '+94 11 000 0000';

// // // //   const venueName =
// // // //     table?.venueName ||
// // // //     table?.restaurantName ||
// // // //     'The Pool Brasserie';

// // // //   return {
// // // //     name,
// // // //     email,
// // // //     phone,
// // // //     venueName,
// // // //   };
// // // // }

// // // // /* --------------------------------------------------------------------------
// // // //    The print stylesheet.
// // // //    Optimized for crisp A4 rendering, high-contrast monochrome printing,
// // // //    and executive typography.
// // // //    -------------------------------------------------------------------------- */
// // // // const PRINT_CSS = `
// // // //   @page {
// // // //     size: A4;
// // // //     margin: 10mm 12mm;
// // // //   }

// // // //   #aviora-print-root {
// // // //     display: none;
// // // //   }

// // // //   @media print {
// // // //     html, body {
// // // //       background: #ffffff !important;
// // // //       color: #000000 !important;
// // // //       -webkit-print-color-adjust: exact !important;
// // // //       print-color-adjust: exact !important;
// // // //     }
// // // //     body > *:not(#aviora-print-root) {
// // // //       display: none !important;
// // // //     }
// // // //     #aviora-print-root {
// // // //       display: block !important;
// // // //       width: 100% !important;
// // // //       margin: 0 !important;
// // // //       padding: 0 !important;
// // // //       -webkit-print-color-adjust: exact !important;
// // // //       print-color-adjust: exact !important;
// // // //     }
// // // //     .avoid-break {
// // // //       break-inside: avoid !important;
// // // //       page-break-inside: avoid !important;
// // // //     }
// // // //   }

// // // //   #aviora-print-root {
// // // //     font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
// // // //     color: #111827;
// // // //     font-size: 8.8pt;
// // // //     line-height: 1.42;
// // // //     background-color: #ffffff;
// // // //     max-width: 100%;
// // // //     box-sizing: border-box;
// // // //     overflow-wrap: anywhere;
// // // //   }

// // // //   #aviora-print-root table {
// // // //     width: 100%;
// // // //     border-collapse: collapse;
// // // //   }

// // // //   #aviora-print-root .num {
// // // //     text-align: right;
// // // //     font-variant-numeric: tabular-nums;
// // // //   }

// // // //   #aviora-print-root .border-box {
// // // //     box-sizing: border-box;
// // // //   }
// // // // `;

// // // // /* --------------------------------------------------------------------------
// // // //    Shared Modular Sub-components for Invoices
// // // //    -------------------------------------------------------------------------- */

// // // // /**
// // // //  * Top Header matching the reference structure:
// // // //  * Left: Logo image + Company Name + Subtitle
// // // //  * Right: Giant "INVOICE" Title
// // // //  */
// // // // function InvoiceHeader({ documentTitle = 'INVOICE', documentSubtitle = 'SANCTUARY OF GRANDEUR · SRI LANKA' }) {
// // // //   return (
// // // //     <div className="avoid-break" style={{ marginBottom: '8pt' }}>
// // // //       <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
// // // //         {/* Left: Brand Identity */}
// // // //         <div style={{ display: 'flex', alignItems: 'center', gap: '10pt' }}>
// // // //           <img
// // // //             src="/assets/logo/Aviora Resort Logo - Without Background.png"
// // // //             alt="Aviora Resort"
// // // //             style={{
// // // //               height: '42pt',
// // // //               width: 'auto',
// // // //               maxWidth: '65pt',
// // // //               objectFit: 'contain',
// // // //               display: 'block',
// // // //             }}
// // // //             onError={(e) => {
// // // //               // Fallback monogram if image asset is unavailable
// // // //               e.currentTarget.style.display = 'none';
// // // //               const fb = e.currentTarget.nextSibling;
// // // //               if (fb) fb.style.display = 'flex';
// // // //             }}
// // // //           />
// // // //           {/* Fallback emblem */}
// // // //           <div
// // // //             style={{
// // // //               display: 'none',
// // // //               width: '36pt',
// // // //               height: '36pt',
// // // //               backgroundColor: '#000000',
// // // //               color: '#ffffff',
// // // //               borderRadius: '4pt',
// // // //               alignItems: 'center',
// // // //               justifyContent: 'center',
// // // //               fontWeight: '900',
// // // //               fontFamily: 'Georgia, serif',
// // // //               fontSize: '14pt',
// // // //             }}
// // // //           >
// // // //             AV
// // // //           </div>

// // // //           <div>
// // // //             <div
// // // //               style={{
// // // //                 fontSize: '19pt',
// // // //                 fontWeight: '800',
// // // //                 letterSpacing: '-0.02em',
// // // //                 lineHeight: 1.1,
// // // //                 color: '#000000',
// // // //               }}
// // // //             >
// // // //               Aviora Resort
// // // //             </div>
// // // //             <div
// // // //               style={{
// // // //                 fontSize: '6.5pt',
// // // //                 letterSpacing: '0.22em',
// // // //                 textTransform: 'uppercase',
// // // //                 color: '#4b5563',
// // // //                 fontWeight: '700',
// // // //                 marginTop: '2pt',
// // // //               }}
// // // //             >
// // // //               {documentSubtitle}
// // // //             </div>
// // // //           </div>
// // // //         </div>

// // // //         {/* Right: Giant Document Title */}
// // // //         <div style={{ textAlign: 'right' }}>
// // // //           <div
// // // //             style={{
// // // //               fontSize: '28pt',
// // // //               fontWeight: '900',
// // // //               letterSpacing: '0.04em',
// // // //               lineHeight: 1,
// // // //               color: '#000000',
// // // //               textTransform: 'uppercase',
// // // //             }}
// // // //           >
// // // //             {documentTitle}
// // // //           </div>
// // // //         </div>
// // // //       </div>

// // // //       {/* Horizontal Divider Line */}
// // // //       <div
// // // //         style={{
// // // //           borderBottom: '1.5pt solid #000000',
// // // //           marginTop: '8pt',
// // // //           marginBottom: '10pt',
// // // //         }}
// // // //       />
// // // //     </div>
// // // //   );
// // // // }

// // // // /**
// // // //  * Invoice Number, Date & Status Block matching reference image:
// // // //  * Solid black box on the right with Invoice Number & Date.
// // // //  * Credentials & License on the left.
// // // //  */
// // // // function InvoiceMetaBanner({ reference, date, status = 'Confirmed', labelPrefix = 'Invoice Number:' }) {
// // // //   return (
// // // //     <div
// // // //       className="avoid-break"
// // // //       style={{
// // // //         display: 'flex',
// // // //         justifyContent: 'space-between',
// // // //         alignItems: 'flex-start',
// // // //         marginBottom: '12pt',
// // // //       }}
// // // //     >
// // // //       {/* Left: Resort Tax & License Credentials */}
// // // //       <div style={{ fontSize: '7.8pt', color: '#4b5563', lineHeight: 1.5 }}>
// // // //         <div>
// // // //           <span style={{ fontWeight: '700', color: '#111827' }}>VAT / TIN Reg No: </span>
// // // //           AVI-VAT-9400281
// // // //         </div>
// // // //         <div>
// // // //           <span style={{ fontWeight: '700', color: '#111827' }}>SL Tourism License: </span>
// // // //           SLTDA/SQ/2026/0842
// // // //         </div>
// // // //         <div>
// // // //           <span style={{ fontWeight: '700', color: '#111827' }}>Folio Security Code: </span>
// // // //           AVI-{reference}-SEC
// // // //         </div>
// // // //       </div>

// // // //       {/* Right: Solid Black Badge */}
// // // //       <div
// // // //         style={{
// // // //           backgroundColor: '#000000',
// // // //           color: '#ffffff',
// // // //           borderRadius: '4pt',
// // // //           padding: '8pt 14pt',
// // // //           textAlign: 'left',
// // // //           minWidth: '175pt',
// // // //           boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
// // // //         }}
// // // //       >
// // // //         <div style={{ fontSize: '9pt', fontWeight: '700', marginBottom: '2pt', letterSpacing: '0.02em' }}>
// // // //           {labelPrefix} <span style={{ fontFamily: 'monospace', fontSize: '9.5pt' }}>{reference}</span>
// // // //         </div>
// // // //         <div style={{ fontSize: '8pt', opacity: 0.95 }}>
// // // //           Date: <span style={{ fontWeight: '600' }}>{date}</span>
// // // //         </div>
// // // //         <div style={{ fontSize: '8pt', opacity: 0.95, marginTop: '1pt' }}>
// // // //           Status: <span style={{ fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{status}</span>
// // // //         </div>
// // // //       </div>
// // // //     </div>
// // // //   );
// // // // }

// // // // /**
// // // //  * Two-column FROM / TO Dossier strictly matching reference structure.
// // // //  */
// // // // function InvoiceParties({ guest, reference }) {
// // // //   return (
// // // //     <div
// // // //       className="avoid-break"
// // // //       style={{
// // // //         display: 'flex',
// // // //         justifyContent: 'space-between',
// // // //         gap: '24pt',
// // // //         marginBottom: '12pt',
// // // //       }}
// // // //     >
// // // //       {/* Left Column: FROM */}
// // // //       <div style={{ flex: 1 }}>
// // // //         <div
// // // //           style={{
// // // //             fontSize: '9.5pt',
// // // //             fontWeight: '800',
// // // //             color: '#000000',
// // // //             textTransform: 'uppercase',
// // // //             letterSpacing: '0.05em',
// // // //             marginBottom: '4pt',
// // // //           }}
// // // //         >
// // // //           FROM:
// // // //         </div>
// // // //         <div style={{ fontSize: '8.5pt', color: '#1f2937', lineHeight: 1.48 }}>
// // // //           <div style={{ fontWeight: '700', color: '#000000' }}>Aviora Resort &amp; Lagoon Sanctuary</div>
// // // //           <div>Bentota Coastal Reserve, Southern Province</div>
// // // //           <div>Post Code: 80500, Sri Lanka</div>
// // // //           <div>
// // // //             <span style={{ fontWeight: '600' }}>Phone:</span> +94 11 000 0000 / +94 91 223 4567
// // // //           </div>
// // // //           <div>
// // // //             <span style={{ fontWeight: '600' }}>Email:</span> reservations@aviora.com
// // // //           </div>
// // // //           <div>
// // // //             <span style={{ fontWeight: '600' }}>Web:</span> www.avioraresort.com
// // // //           </div>
// // // //         </div>
// // // //       </div>

// // // //       {/* Right Column: TO */}
// // // //       <div style={{ flex: 1 }}>
// // // //         <div
// // // //           style={{
// // // //             fontSize: '9.5pt',
// // // //             fontWeight: '800',
// // // //             color: '#000000',
// // // //             textTransform: 'uppercase',
// // // //             letterSpacing: '0.05em',
// // // //             marginBottom: '4pt',
// // // //           }}
// // // //         >
// // // //           TO:
// // // //         </div>
// // // //         <div style={{ fontSize: '8.5pt', color: '#1f2937', lineHeight: 1.48 }}>
// // // //           <div style={{ fontWeight: '700', fontSize: '9.5pt', color: '#000000' }}>{guest.name}</div>
// // // //           <div>{guest.country ? `Region / Country: ${guest.country}` : 'Valued International Guest'}</div>
// // // //           <div>
// // // //             <span style={{ fontWeight: '600' }}>Phone:</span> {guest.phone}
// // // //           </div>
// // // //           <div>
// // // //             <span style={{ fontWeight: '600' }}>Email:</span> {guest.email}
// // // //           </div>
// // // //           <div>
// // // //             <span style={{ fontWeight: '600' }}>Guest Folio:</span> G-{reference}
// // // //           </div>
// // // //         </div>
// // // //       </div>
// // // //     </div>
// // // //   );
// // // // }

// // // // /**
// // // //  * Key Reservation / Stay Schedule Bar (Professional Enhancement)
// // // //  */
// // // // function StayScheduleBar({ checkIn, checkOut, nights, bedding, adults, children, villaName }) {
// // // //   return (
// // // //     <div
// // // //       className="avoid-break"
// // // //       style={{
// // // //         display: 'flex',
// // // //         border: '1px solid #d1d5db',
// // // //         borderRadius: '3pt',
// // // //         backgroundColor: '#f9fafb',
// // // //         padding: '7pt 10pt',
// // // //         marginBottom: '11pt',
// // // //         fontSize: '8.2pt',
// // // //       }}
// // // //     >
// // // //       <div style={{ flex: 1, borderRight: '1px solid #e5e7eb', paddingRight: '8pt' }}>
// // // //         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
// // // //           CHECK-IN (ARRIVAL)
// // // //         </div>
// // // //         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>{longDate(checkIn)}</div>
// // // //         <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>From 14:00 onwards</div>
// // // //       </div>

// // // //       <div style={{ flex: 1, borderRight: '1px solid #e5e7eb', padding: '0 8pt' }}>
// // // //         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
// // // //           CHECK-OUT (DEPARTURE)
// // // //         </div>
// // // //         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>{longDate(checkOut)}</div>
// // // //         <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>Until 12:00 noon</div>
// // // //       </div>

// // // //       <div style={{ flex: 1, borderRight: '1px solid #e5e7eb', padding: '0 8pt' }}>
// // // //         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
// // // //           STAY DURATION &amp; GUESTS
// // // //         </div>
// // // //         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>
// // // //           {nights} Night{nights === 1 ? '' : 's'} Total
// // // //         </div>
// // // //         <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>
// // // //           {adults || 1} Adult{(adults || 1) === 1 ? '' : 's'}
// // // //           {children ? `, ${children} Child${children === 1 ? '' : 'ren'}` : ''}
// // // //         </div>
// // // //       </div>

// // // //       <div style={{ flex: 1.1, paddingLeft: '8pt' }}>
// // // //         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
// // // //           VILLA &amp; BED ARRANGEMENT
// // // //         </div>
// // // //         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>{villaName}</div>
// // // //         <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>{bedding}</div>
// // // //       </div>
// // // //     </div>
// // // //   );
// // // // }

// // // // function DiningScheduleBar({ venueName, date, time, partySize, occasion }) {
// // // //   return (
// // // //     <div
// // // //       className="avoid-break"
// // // //       style={{
// // // //         display: 'flex',
// // // //         border: '1px solid #d1d5db',
// // // //         borderRadius: '3pt',
// // // //         backgroundColor: '#f9fafb',
// // // //         padding: '7pt 10pt',
// // // //         marginBottom: '11pt',
// // // //         fontSize: '8.2pt',
// // // //       }}
// // // //     >
// // // //       <div style={{ flex: 1, borderRight: '1px solid #e5e7eb', paddingRight: '8pt' }}>
// // // //         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
// // // //           DINING DATE
// // // //         </div>
// // // //         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>{longDate(date)}</div>
// // // //       </div>

// // // //       <div style={{ flex: 1, borderRight: '1px solid #e5e7eb', padding: '0 8pt' }}>
// // // //         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
// // // //           SITTING TIME
// // // //         </div>
// // // //         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>{time}</div>
// // // //       </div>

// // // //       <div style={{ flex: 1, borderRight: '1px solid #e5e7eb', padding: '0 8pt' }}>
// // // //         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
// // // //           PARTY SIZE (COVERS)
// // // //         </div>
// // // //         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>
// // // //           {partySize} Guest{partySize === 1 ? '' : 's'}
// // // //         </div>
// // // //       </div>

// // // //       <div style={{ flex: 1.2, paddingLeft: '8pt' }}>
// // // //         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
// // // //           VENUE &amp; OCCASION
// // // //         </div>
// // // //         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>{venueName}</div>
// // // //         <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>{occasion || 'Fine Dining & Lagoon Atmosphere'}</div>
// // // //       </div>
// // // //     </div>
// // // //   );
// // // // }

// // // // /**
// // // //  * Bottom Section strictly matching reference image:
// // // //  * Left: Solid black box for Payment Method
// // // //  * Center: Authorized Signature & Official Seal
// // // //  * Right: Contact details with icons
// // // //  */
// // // // function InvoiceFooterBlocks({
// // // //   paymentMethod,
// // // //   paymentAccount,
// // // //   status = 'Confirmed',
// // // //   currency = 'LKR',
// // // //   reference,
// // // //   signatoryTitle = 'Front Desk & Cashier Auditing',
// // // // }) {
// // // //   return (
// // // //     <div
// // // //       className="avoid-break"
// // // //       style={{
// // // //         display: 'flex',
// // // //         justifyContent: 'space-between',
// // // //         alignItems: 'flex-end',
// // // //         marginTop: '14pt',
// // // //         paddingTop: '8pt',
// // // //       }}
// // // //     >
// // // //       {/* Left: Solid Black Payment Block */}
// // // //       <div
// // // //         style={{
// // // //           backgroundColor: '#000000',
// // // //           color: '#ffffff',
// // // //           borderRadius: '3pt',
// // // //           padding: '8pt 14pt',
// // // //           fontSize: '8pt',
// // // //           lineHeight: 1.5,
// // // //           minWidth: '180pt',
// // // //         }}
// // // //       >
// // // //         <div style={{ fontWeight: '700', fontSize: '8.5pt' }}>
// // // //           Payment Method: <span style={{ fontWeight: '400' }}>{paymentMethod}</span>
// // // //         </div>
// // // //         {paymentAccount && (
// // // //           <div style={{ fontSize: '7.8pt', opacity: 0.9 }}>
// // // //             Account / Card: <span style={{ fontFamily: 'monospace' }}>{paymentAccount}</span>
// // // //           </div>
// // // //         )}
// // // //         <div style={{ fontSize: '7.8pt', opacity: 0.9 }}>
// // // //           Settlement Status: <span style={{ fontWeight: '700' }}>{status}</span> · {currency}
// // // //         </div>
// // // //       </div>

// // // //       {/* Center: Official Authorized Signatory Line & Digital Seal */}
// // // //       <div style={{ textAlign: 'center', minWidth: '130pt' }}>
// // // //         <div
// // // //           style={{
// // // //             borderBottom: '1px solid #9ca3af',
// // // //             width: '120pt',
// // // //             margin: '0 auto 4pt',
// // // //             height: '18pt',
// // // //             display: 'flex',
// // // //             alignItems: 'flex-end',
// // // //             justifyContent: 'center',
// // // //           }}
// // // //         >
// // // //           <span
// // // //             style={{
// // // //               fontFamily: 'Georgia, serif',
// // // //               fontStyle: 'italic',
// // // //               fontSize: '8pt',
// // // //               color: '#374151',
// // // //               letterSpacing: '0.04em',
// // // //             }}
// // // //           >
// // // //             Aviora Front Desk
// // // //           </span>
// // // //         </div>
// // // //         <div
// // // //           style={{
// // // //             fontSize: '6.5pt',
// // // //             fontWeight: '700',
// // // //             textTransform: 'uppercase',
// // // //             letterSpacing: '0.08em',
// // // //             color: '#4b5563',
// // // //           }}
// // // //         >
// // // //           Authorized Signatory
// // // //         </div>
// // // //         <div style={{ fontSize: '6pt', color: '#6b7280' }}>{signatoryTitle}</div>
// // // //       </div>

// // // //       {/* Right: Contact Information with Inline SVG Icons (Matching Image 3!) */}
// // // //       <div style={{ textAlign: 'right', fontSize: '8.2pt', color: '#111827', lineHeight: 1.6 }}>
// // // //         <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '5pt' }}>
// // // //           {/* Phone Icon */}
// // // //           <svg
// // // //             width="12"
// // // //             height="12"
// // // //             viewBox="0 0 24 24"
// // // //             fill="none"
// // // //             stroke="#000000"
// // // //             strokeWidth="2.2"
// // // //             strokeLinecap="round"
// // // //             strokeLinejoin="round"
// // // //           >
// // // //             <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
// // // //           </svg>
// // // //           <span style={{ fontWeight: '600' }}>+94 11 000 0000</span>
// // // //         </div>

// // // //         <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '5pt' }}>
// // // //           {/* Globe Icon */}
// // // //           <svg
// // // //             width="12"
// // // //             height="12"
// // // //             viewBox="0 0 24 24"
// // // //             fill="none"
// // // //             stroke="#000000"
// // // //             strokeWidth="2.2"
// // // //             strokeLinecap="round"
// // // //             strokeLinejoin="round"
// // // //           >
// // // //             <circle cx="12" cy="12" r="10" />
// // // //             <line x1="2" y1="12" x2="22" y2="12" />
// // // //             <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
// // // //           </svg>
// // // //           <span style={{ fontWeight: '500' }}>www.avioraresort.com</span>
// // // //         </div>

// // // //         <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '5pt' }}>
// // // //           {/* Mail Icon */}
// // // //           <svg
// // // //             width="12"
// // // //             height="12"
// // // //             viewBox="0 0 24 24"
// // // //             fill="none"
// // // //             stroke="#000000"
// // // //             strokeWidth="2.2"
// // // //             strokeLinecap="round"
// // // //             strokeLinejoin="round"
// // // //           >
// // // //             <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
// // // //             <polyline points="22,6 12,13 2,6" />
// // // //           </svg>
// // // //           <span style={{ color: '#4b5563' }}>reservations@aviora.com</span>
// // // //         </div>
// // // //       </div>
// // // //     </div>
// // // //   );
// // // // }

// // // // /* --------------------------------------------------------------------------
// // // //    Document 1: StayVoucher / Guest Villa Booking Invoice
// // // //    -------------------------------------------------------------------------- */

// // // // export function StayVoucher({ booking, isAdmin = false, summaryOnly = false }) {
// // // //   const currentUser = useSelector(selectCurrentUser);
// // // //   const guest = resolveGuestDetails(booking, isAdmin ? null : currentUser);
// // // //   const nights = Number(booking.nights) || 1;

// // // //   const addons = Array.isArray(booking.addons) ? booking.addons : [];
// // // //   const taxes = Array.isArray(booking.taxes) ? booking.taxes : [];
// // // //   const total = Number(booking.finalTotal);
// // // //   const cents = (value) => Math.round(Number(value) * 100);
// // // //   const hasBreakdown = !summaryOnly && ['roomSubtotal', 'addonsTotal', 'discountAmount', 'netSubtotal', 'taxTotal', 'finalTotal'].every((k) => booking[k] != null && Number.isFinite(Number(booking[k]))) &&
// // // //     addons.every((a) => a.lineTotal != null && Number.isFinite(Number(a.lineTotal))) && taxes.every((t) => t.taxAmount != null && Number.isFinite(Number(t.taxAmount))) &&
// // // //     addons.reduce((sum, a) => sum + cents(a.lineTotal), 0) === cents(booking.addonsTotal) &&
// // // //     taxes.reduce((sum, t) => sum + cents(t.taxAmount), 0) === cents(booking.taxTotal) &&
// // // //     cents(booking.roomSubtotal) + cents(booking.addonsTotal) - cents(booking.discountAmount) === cents(booking.netSubtotal) &&
// // // //     cents(booking.netSubtotal) + cents(booking.taxTotal) === cents(booking.finalTotal);
// // // //   const roomBase = hasBreakdown ? Number(booking.roomSubtotal) : 0;
// // // //   const unitNightRate = roomBase / nights;
// // // //   const addonsTotal = hasBreakdown ? Number(booking.addonsTotal) : 0;
// // // //   const subTotal = roomBase + addonsTotal;
// // // //   const discount = hasBreakdown ? Number(booking.discountAmount) : 0;
// // // //   const grandTotal = Number.isFinite(total) && booking.finalTotal != null ? total : null;

// // // //   let rowCounter = 1;

// // // //   return (
// // // //     <>
// // // //       {/* 1. Header */}
// // // //       <InvoiceHeader documentTitle="INVOICE" documentSubtitle="SANCTUARY OF GRANDEUR · SRI LANKA" />

// // // //       {/* 2. Reference & Date Block */}
// // // //       <InvoiceMetaBanner
// // // //         reference={booking.referenceId}
// // // //         date={shortDate(booking.bookedAt || new Date().toISOString())}
// // // //         status={booking.status || 'Confirmed'}
// // // //         labelPrefix="Invoice Number:"
// // // //       />

// // // //       {/* 3. FROM & TO Dossier */}
// // // //       <InvoiceParties guest={guest} reference={booking.referenceId} />

// // // //       {/* 4. Stay Schedule Strip (Professional Enhancement) */}
// // // //       <StayScheduleBar
// // // //         checkIn={booking.checkIn}
// // // //         checkOut={booking.checkOut}
// // // //         nights={nights}
// // // //         bedding={guest.bedConfig}
// // // //         adults={booking.adults}
// // // //         children={booking.children}
// // // //         villaName={guest.villaName}
// // // //       />

// // // //       {/* 5. Section Heading strictly like Image 3 */}
// // // //       <div
// // // //         className="avoid-break"
// // // //         style={{
// // // //           fontSize: '10.5pt',
// // // //           fontWeight: '800',
// // // //           color: '#000000',
// // // //           marginBottom: '5pt',
// // // //         }}
// // // //       >
// // // //         Description of Accommodation &amp; Sanctuary Services:
// // // //       </div>

// // // //       {/* 6. Itemized Services Table */}
// // // //       {hasBreakdown ? <>
// // // //       <table className="avoid-break" style={{ width: '100%', marginBottom: '6pt' }}>
// // // //         <thead>
// // // //           <tr style={{ backgroundColor: '#000000', color: '#ffffff' }}>
// // // //             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '6%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // //               No
// // // //             </th>
// // // //             <th style={{ padding: '6pt 8pt', textAlign: 'left', width: '46%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // //               Service Description
// // // //             </th>
// // // //             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '14%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // //               Duration
// // // //             </th>
// // // //             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // //               Rate / Night
// // // //             </th>
// // // //             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // //               Total
// // // //             </th>
// // // //           </tr>
// // // //         </thead>
// // // //         <tbody>
// // // //           {/* Row 1: Reserved Villa */}
// // // //           <tr>
// // // //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
// // // //               {rowCounter++}
// // // //             </td>
// // // //             <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // // //               <div style={{ fontWeight: '700', color: '#000000', fontSize: '9pt' }}>{guest.villaName}</div>
// // // //               <div style={{ fontSize: '7.6pt', color: '#4b5563', marginTop: '1pt' }}>
// // // //                 Rate Plan: <span style={{ fontWeight: '600' }}>{guest.ratePlanName}</span> · {guest.bedConfig}
// // // //               </div>
// // // //               <div style={{ fontSize: '7.2pt', color: '#6b7280' }}>
// // // //                 {shortDate(booking.checkIn)} to {shortDate(booking.checkOut)} ({nights} night{nights === 1 ? '' : 's'})
// // // //               </div>
// // // //             </td>
// // // //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
// // // //               {nights} Night{nights === 1 ? '' : 's'}
// // // //             </td>
// // // //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // // //               {money(unitNightRate, booking.currency)}
// // // //             </td>
// // // //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
// // // //               {money(roomBase, booking.currency)}
// // // //             </td>
// // // //           </tr>

// // // //           {/* Additional Addons / Experiences (if any) */}
// // // //           {addons.map((a) => (
// // // //             <tr key={a.id || a.name}>
// // // //               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
// // // //                 {rowCounter++}
// // // //               </td>
// // // //               <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // // //                 <div style={{ fontWeight: '700', color: '#000000', fontSize: '8.8pt' }}>{a.name}</div>
// // // //                 <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>{a.chargeBasis || 'Curated sanctuary experience'}</div>
// // // //               </td>
// // // //               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
// // // //                 {a.quantity > 1 ? `${a.quantity} Units` : '1 Experience'}
// // // //               </td>
// // // //               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // // //                 {money(a.unitPrice, booking.currency)}
// // // //               </td>
// // // //               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
// // // //                 {money(a.lineTotal, booking.currency)}
// // // //               </td>
// // // //             </tr>
// // // //           ))}

// // // //           {/* Promotional Discount (if any) */}
// // // //           {discount > 0 && (
// // // //             <tr>
// // // //               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
// // // //                 {rowCounter++}
// // // //               </td>
// // // //               <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // // //                 <div style={{ fontWeight: '700', color: '#047857' }}>Promotional Privilege Savings</div>
// // // //                 <div style={{ fontSize: '7.5pt', color: '#065f46' }}>
// // // //                   Code Applied: {booking.promoCode || 'RESORT-PROMO'} ({booking.promoDiscountPct || 10}%)
// // // //                 </div>
// // // //               </td>
// // // //               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', color: '#047857' }}>
// // // //                 Special Rate
// // // //               </td>
// // // //               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', color: '#047857' }}>
// // // //                 −{booking.promoDiscountPct || 10}%
// // // //               </td>
// // // //               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700', color: '#047857' }}>
// // // //                 −{money(discount, booking.currency)}
// // // //               </td>
// // // //             </tr>
// // // //           )}
// // // //         </tbody>
// // // //       </table>

// // // //       {/* 7. Summary / Financial Breakdown (Right-aligned, matching Image 3!) */}
// // // //       <div className="avoid-break" style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8pt' }}>
// // // //         <table style={{ width: '45%', borderCollapse: 'collapse', fontSize: '8.8pt' }}>
// // // //           <tbody>
// // // //             <tr>
// // // //               <td style={{ padding: '3.5pt 6pt', textAlign: 'right', fontWeight: '600', color: '#374151' }}>
// // // //                 Sub Total:
// // // //               </td>
// // // //               <td className="num" style={{ padding: '3.5pt 6pt', width: '50%', fontWeight: '600' }}>
// // // //                 {money(subTotal, booking.currency)}
// // // //               </td>
// // // //             </tr>

// // // //             {discount > 0 && (
// // // //               <tr>
// // // //                 <td style={{ padding: '3pt 6pt', textAlign: 'right', color: '#047857', fontWeight: '600' }}>
// // // //                   Promotional Discount:
// // // //                 </td>
// // // //                 <td className="num" style={{ padding: '3pt 6pt', color: '#047857', fontWeight: '600' }}>
// // // //                   −{money(discount, booking.currency)}
// // // //                 </td>
// // // //               </tr>
// // // //             )}

// // // //             {taxes.map((tax, index) => (
// // // //               <tr key={index}>
// // // //                 <td style={{ padding: '3pt 6pt', textAlign: 'right', color: '#4b5563' }}>{tax.displayName || tax.code || 'Recorded tax'}:</td>
// // // //                 <td className="num" style={{ padding: '3pt 6pt', color: '#4b5563' }}>{money(tax.taxAmount, booking.currency)}</td>
// // // //               </tr>
// // // //             ))}

// // // //             <tr>
// // // //               <td
// // // //                 style={{
// // // //                   padding: '6pt 6pt 4pt',
// // // //                   textAlign: 'right',
// // // //                   fontWeight: '800',
// // // //                   fontSize: '10.5pt',
// // // //                   borderTop: '1.5pt solid #000000',
// // // //                   color: '#000000',
// // // //                 }}
// // // //               >
// // // //                 Total:
// // // //               </td>
// // // //               <td
// // // //                 className="num"
// // // //                 style={{
// // // //                   padding: '6pt 6pt 4pt',
// // // //                   fontWeight: '800',
// // // //                   fontSize: '11pt',
// // // //                   borderTop: '1.5pt solid #000000',
// // // //                   color: '#000000',
// // // //                 }}
// // // //               >
// // // //                 {money(grandTotal, booking.currency)}
// // // //               </td>
// // // //             </tr>
// // // //           </tbody>
// // // //         </table>
// // // //       </div>

// // // //       </> : <div className="avoid-break" style={{ border: '1px solid #e5e7eb', padding: '10pt', marginBottom: '8pt' }}>
// // // //         <div style={{ fontWeight: 700 }}>{guest.villaName} · {nights} night(s)</div>
// // // //         <div style={{ marginTop: '5pt' }}>Recorded reservation total: <strong>{grandTotal == null ? 'Unavailable' : money(grandTotal, booking.currency)}</strong></div>
// // // //         <div style={{ marginTop: '5pt', fontSize: '8pt' }}>Reservation summary only. Itemized charges are unavailable or require reconciliation. Do not use this summary as an itemized tax invoice.</div>
// // // //       </div>}

// // // //       {/* 8. Guest Special Requests Box (If any) */}
// // // //       {guest.specialRequests && (
// // // //         <div
// // // //           className="avoid-break"
// // // //           style={{
// // // //             borderLeft: '2.5pt solid #000000',
// // // //             backgroundColor: '#f9fafb',
// // // //             padding: '5pt 8pt',
// // // //             marginBottom: '7pt',
// // // //             fontSize: '7.8pt',
// // // //             color: '#1f2937',
// // // //           }}
// // // //         >
// // // //           <span style={{ fontWeight: '700', textTransform: 'uppercase', fontSize: '7pt', letterSpacing: '0.05em' }}>
// // // //             Guest Special Requests &amp; Preferences:{' '}
// // // //           </span>
// // // //           &ldquo;{guest.specialRequests}&rdquo;
// // // //         </div>
// // // //       )}

// // // //       {/* 9. Thank You Notice & Terms */}
// // // //       <div className="avoid-break" style={{ fontSize: '8pt', color: '#374151', lineHeight: 1.45, marginBottom: '6pt' }}>
// // // //         <div>
// // // //           Thank you for choosing Aviora Resort. Please present this invoice or photo identification upon arrival at Sanctuary Reception.
// // // //         </div>
// // // //         <div style={{ marginTop: '2pt', fontSize: '7.6pt', color: '#4b5563' }}>
// // // //           <span style={{ fontWeight: '700' }}>Cancellation Policy: </span>
// // // //           {booking.isRefundable !== false
// // // //             ? booking.cancellationDeadline
// // // //               ? `Complimentary cancellation permitted until ${stamp(booking.cancellationDeadline)}. Later changes incur full rate.`
// // // //               : 'Complimentary cancellation permitted prior to check-in.'
// // // //             : 'Non-refundable rate plan. Changes or cancellations are subject to full stay forfeiture.'}
// // // //         </div>
// // // //       </div>

// // // //       {/* 10. Bottom Blocks (Matching Image 3!) */}
// // // //       <InvoiceFooterBlocks
// // // //         paymentMethod={
// // // //           booking.payment?.method === 'card'
// // // //             ? 'Credit / Debit Card'
// // // //             : booking.payment?.method === 'resort' ? 'Pay at Resort' : 'Payment method unavailable'
// // // //         }
// // // //         paymentAccount={
// // // //           booking.payment?.status === 'Paid' ? 'Receipt recorded' : 'Payment not confirmed'
// // // //         }
// // // //         status={booking.payment?.status || 'Payment not confirmed'}
// // // //         currency={booking.currency || 'LKR'}
// // // //         reference={booking.referenceId}
// // // //         signatoryTitle="Front Desk & Cashier Auditing"
// // // //       />
// // // //     </>
// // // //   );
// // // // }

// // // // /* --------------------------------------------------------------------------
// // // //    Document 2: StayInvoice / Accounting Tax Invoice for Admin
// // // //    -------------------------------------------------------------------------- */

// // // // function StayInvoice({ booking }) {
// // // //   const currentUser = useSelector(selectCurrentUser);
// // // //   const guest = resolveGuestDetails(booking, currentUser);
// // // //   const nights = Number(booking.nights) || 1;

// // // //   const roomBase = Number(booking.roomSubtotal) || Number(booking.finalTotal) || 0;
// // // //   const addons = booking.addons || [];
// // // //   const discount = Number(booking.discountAmount) || 0;
// // // //   const netSubtotal = Number(booking.netSubtotal) || (roomBase - discount);
// // // //   const finalTotal = Number(booking.finalTotal) || netSubtotal;

// // // //   let rowCounter = 1;

// // // //   return (
// // // //     <>
// // // //       <InvoiceHeader documentTitle="TAX INVOICE" documentSubtitle="CERTIFIED CORPORATE TAX INVOICE · SRI LANKA" />

// // // //       <InvoiceMetaBanner
// // // //         reference={booking.referenceId}
// // // //         date={shortDate(new Date().toISOString())}
// // // //         status={booking.status || 'Settled'}
// // // //         labelPrefix="Tax Invoice No:"
// // // //       />

// // // //       <InvoiceParties guest={guest} reference={booking.referenceId} />

// // // //       <StayScheduleBar
// // // //         checkIn={booking.checkIn}
// // // //         checkOut={booking.checkOut}
// // // //         nights={nights}
// // // //         bedding={guest.bedConfig}
// // // //         adults={booking.adults}
// // // //         children={booking.children}
// // // //         villaName={guest.villaName}
// // // //       />

// // // //       <div
// // // //         className="avoid-break"
// // // //         style={{
// // // //           fontSize: '10.5pt',
// // // //           fontWeight: '800',
// // // //           color: '#000000',
// // // //           marginBottom: '5pt',
// // // //         }}
// // // //       >
// // // //         Itemized Hospitality &amp; Accommodation Charges:
// // // //       </div>

// // // //       <table className="avoid-break" style={{ width: '100%', marginBottom: '6pt' }}>
// // // //         <thead>
// // // //           <tr style={{ backgroundColor: '#000000', color: '#ffffff' }}>
// // // //             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '6%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // //               No
// // // //             </th>
// // // //             <th style={{ padding: '6pt 8pt', textAlign: 'left', width: '46%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // //               Service Description
// // // //             </th>
// // // //             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '14%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // //               Duration
// // // //             </th>
// // // //             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // //               Unit Rate
// // // //             </th>
// // // //             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // //               Total
// // // //             </th>
// // // //           </tr>
// // // //         </thead>
// // // //         <tbody>
// // // //           <tr>
// // // //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
// // // //               {rowCounter++}
// // // //             </td>
// // // //             <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // // //               <div style={{ fontWeight: '700', color: '#000000' }}>{guest.villaName} — {guest.ratePlanName}</div>
// // // //               <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>
// // // //                 Folio stay: {shortDate(booking.checkIn)} to {shortDate(booking.checkOut)}
// // // //               </div>
// // // //             </td>
// // // //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
// // // //               {nights} Night{nights === 1 ? '' : 's'}
// // // //             </td>
// // // //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // // //               {money(roomBase / nights, booking.currency)}
// // // //             </td>
// // // //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
// // // //               {money(roomBase, booking.currency)}
// // // //             </td>
// // // //           </tr>

// // // //           {addons.map((a) => (
// // // //             <tr key={a.id || a.name}>
// // // //               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
// // // //                 {rowCounter++}
// // // //               </td>
// // // //               <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // // //                 <div style={{ fontWeight: '700', color: '#000000' }}>{a.name}</div>
// // // //                 <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>{a.chargeBasis}</div>
// // // //               </td>
// // // //               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
// // // //                 {a.quantity || 1}
// // // //               </td>
// // // //               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // // //                 {money(a.unitPrice, booking.currency)}
// // // //               </td>
// // // //               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
// // // //                 {money(a.lineTotal, booking.currency)}
// // // //               </td>
// // // //             </tr>
// // // //           ))}

// // // //           {discount > 0 && (
// // // //             <tr>
// // // //               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
// // // //                 {rowCounter++}
// // // //               </td>
// // // //               <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', color: '#047857' }}>
// // // //                 Promotional Discount ({booking.promoCode})
// // // //               </td>
// // // //               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', color: '#047857' }}>—</td>
// // // //               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', color: '#047857' }}>−{booking.promoDiscountPct}%</td>
// // // //               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700', color: '#047857' }}>
// // // //                 −{money(discount, booking.currency)}
// // // //               </td>
// // // //             </tr>
// // // //           )}
// // // //         </tbody>
// // // //       </table>

// // // //       {/* Tax Cascade Breakdown */}
// // // //       <div className="avoid-break" style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8pt' }}>
// // // //         <table style={{ width: '48%', borderCollapse: 'collapse', fontSize: '8.8pt' }}>
// // // //           <tbody>
// // // //             <tr>
// // // //               <td style={{ padding: '3pt 6pt', textAlign: 'right', fontWeight: '600' }}>Net Subtotal:</td>
// // // //               <td className="num" style={{ padding: '3pt 6pt', fontWeight: '600' }}>
// // // //                 {money(netSubtotal, booking.currency)}
// // // //               </td>
// // // //             </tr>

// // // //             {booking.taxes?.map((t) => (
// // // //               <tr key={t.code || t.displayName}>
// // // //                 <td style={{ padding: '2.5pt 6pt', textAlign: 'right', color: '#4b5563' }}>
// // // //                   {t.displayName} ({t.percentage}%):
// // // //                 </td>
// // // //                 <td className="num" style={{ padding: '2.5pt 6pt', color: '#4b5563' }}>
// // // //                   {money(t.taxAmount, booking.currency)}
// // // //                 </td>
// // // //               </tr>
// // // //             ))}

// // // //             <tr>
// // // //               <td
// // // //                 style={{
// // // //                   padding: '6pt 6pt 4pt',
// // // //                   textAlign: 'right',
// // // //                   fontWeight: '800',
// // // //                   fontSize: '10.5pt',
// // // //                   borderTop: '1.5pt solid #000000',
// // // //                   color: '#000000',
// // // //                 }}
// // // //               >
// // // //                 Total Folio Balance:
// // // //               </td>
// // // //               <td
// // // //                 className="num"
// // // //                 style={{
// // // //                   padding: '6pt 6pt 4pt',
// // // //                   fontWeight: '800',
// // // //                   fontSize: '11pt',
// // // //                   borderTop: '1.5pt solid #000000',
// // // //                   color: '#000000',
// // // //                 }}
// // // //               >
// // // //                 {money(finalTotal, booking.currency)}
// // // //               </td>
// // // //             </tr>
// // // //           </tbody>
// // // //         </table>
// // // //       </div>

// // // //       <div className="avoid-break" style={{ fontSize: '7.8pt', color: '#4b5563', marginBottom: '8pt' }}>
// // // //         This is an official certified tax invoice generated electronically by Aviora Central Financial Accounting. Valid without physical rubber seal.
// // // //       </div>

// // // //       <InvoiceFooterBlocks
// // // //         paymentMethod={
// // // //           booking.payment?.method === 'card'
// // // //             ? 'Credit / Debit Card'
// // // //             : booking.payment?.method === 'resort' ? 'Pay at Resort' : 'Payment method unavailable'
// // // //         }
// // // //         paymentAccount={booking.payment?.status === 'Paid' ? 'Receipt recorded' : 'Payment not confirmed'}
// // // //         status={booking.payment?.status === "Paid" ? "Payment recorded" : booking.payment?.status === "Unverified" ? "Payment unverified" : "Payment not confirmed"}
// // // //         currency={booking.currency || 'LKR'}
// // // //         reference={booking.referenceId}
// // // //         signatoryTitle="Corporate Financial Controller"
// // // //       />
// // // //     </>
// // // //   );
// // // // }

// // // // /* --------------------------------------------------------------------------
// // // //    Document 3: TableVoucher / Restaurant Dining Reservation Invoice
// // // //    -------------------------------------------------------------------------- */

// // // // function voucherZoom(table) {
// // // //   if (!table) return 1;
// // // //   const length = [table.guestName, table.email, table.venueName, table.occasion,
// // // //     table.dietaryNotes, table.specialRequests].reduce((n, v) => n + (v?.length || 0), 0);
// // // //   return length > 340 ? 0.9 : length > 220 ? 0.95 : 1;
// // // // }

// // // // function TableVoucher({ table, isAdmin = false }) {
// // // //   const currentUser = useSelector(selectCurrentUser);
// // // //   // Never use the signed-in employee as the guest on a printed voucher.
// // // //   const dining = resolveDiningDetails(table, isAdmin ? null : currentUser);

// // // //   // A paid voucher describes the completed payment, independently of table turnover.
// // // //   const invoiceStatus = table.invoiceDate ? 'Completed' : table.status || 'Confirmed';
// // // //   const guest = {
// // // //     name: dining.name,
// // // //     email: dining.email,
// // // //     phone: dining.phone,
// // // //     country: table.country || 'Valued Dining Guest',
// // // //   };

// // // //   return (
// // // //     <>
// // // //       {/* 1. Header */}
// // // //       <InvoiceHeader documentTitle="INVOICE" documentSubtitle="RESTAURANT &amp; LAGOON DINING SANCTUARY · SRI LANKA" />

// // // //       {/* 2. Reference & Date Block */}
// // // //       <InvoiceMetaBanner
// // // //         reference={table.referenceId}
// // // //         date={table.invoiceDate
// // // //           ? table.invoiceDate.split('-').reverse().join('/')
// // // //           : shortDate(new Date().toISOString())}
// // // //         status={invoiceStatus}
// // // //         labelPrefix="Invoice Number:"
// // // //       />

// // // //       {/* 3. FROM & TO Dossier */}
// // // //       <InvoiceParties guest={guest} reference={table.referenceId} />

// // // //       {/* 4. Dining Schedule Strip (Professional Enhancement) */}
// // // //       <DiningScheduleBar
// // // //         venueName={dining.venueName}
// // // //         date={table.date}
// // // //         time={table.time}
// // // //         partySize={table.partySize}
// // // //         occasion={table.occasion}
// // // //       />

// // // //       {/* 5. Section Heading strictly like Image 3 */}
// // // //       <div
// // // //         className="avoid-break"
// // // //         style={{
// // // //           fontSize: '10.5pt',
// // // //           fontWeight: '800',
// // // //           color: '#000000',
// // // //           marginBottom: '5pt',
// // // //         }}
// // // //       >
// // // //         Description of Dining &amp; Table Reservation Services:
// // // //       </div>

// // // //       {/* 6. Itemized Services Table */}
// // // //       <table className="avoid-break" style={{ width: '100%', marginBottom: '6pt' }}>
// // // //         <thead>
// // // //           <tr style={{ backgroundColor: '#000000', color: '#ffffff' }}>
// // // //             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '6%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // //               No
// // // //             </th>
// // // //             <th style={{ padding: '6pt 8pt', textAlign: 'left', width: '46%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // //               Service Description
// // // //             </th>
// // // //             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '14%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // //               Sitting / Time
// // // //             </th>
// // // //             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // //               Party Size
// // // //             </th>
// // // //             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // //               Total
// // // //             </th>
// // // //           </tr>
// // // //         </thead>
// // // //         <tbody>
// // // //           {/* Row 1: Restaurant Table Reservation */}
// // // //           <tr>
// // // //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
// // // //               1
// // // //             </td>
// // // //             <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // // //               <div style={{ fontWeight: '700', color: '#000000', fontSize: '9pt' }}>
// // // //                 {dining.venueName} — Table Reservation
// // // //               </div>
// // // //               <div style={{ fontSize: '7.6pt', color: '#4b5563', marginTop: '1pt' }}>
// // // //                 Dining Date: <span style={{ fontWeight: '600' }}>{longDate(table.date)}</span> · Sitting: {table.time}
// // // //               </div>
// // // //               <div style={{ fontSize: '7.2pt', color: '#6b7280' }}>
// // // //                 {table.occasion ? `Occasion: ${table.occasion} · ` : ''}Atmosphere: Fine Dining &amp; Lagoon Deck
// // // //               </div>
// // // //             </td>
// // // //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
// // // //               {table.time}
// // // //             </td>
// // // //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // // //               {table.partySize} Guest{table.partySize === 1 ? '' : 's'}
// // // //             </td>
// // // //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
// // // //               Complimentary
// // // //             </td>
// // // //           </tr>

// // // //           {/* Row 2: Guaranteed Table Service Cover */}
// // // //           <tr>
// // // //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
// // // //               2
// // // //             </td>
// // // //             <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // // //               <div style={{ fontWeight: '700', color: '#000000', fontSize: '8.8pt' }}>
// // // //                 Chef&apos;s Culinary Cover &amp; Table Allocation
// // // //               </div>
// // // //               <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>
// // // //                 Guaranteed table seating for {table.partySize} covers. Dining &amp; beverages settled directly at venue.
// // // //               </div>
// // // //             </td>
// // // //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
// // // //               During Sitting
// // // //             </td>
// // // //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // // //               {table.partySize} Cover{table.partySize === 1 ? '' : 's'}
// // // //             </td>
// // // //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
// // // //               Settled at Venue
// // // //             </td>
// // // //           </tr>
// // // //         </tbody>
// // // //       </table>

// // // //       {/* 7. Summary / Financial Breakdown (Right-aligned, matching Image 3!) */}
// // // //       <div className="avoid-break" style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8pt' }}>
// // // //         <table style={{ width: '45%', borderCollapse: 'collapse', fontSize: '8.8pt' }}>
// // // //           <tbody>
// // // //             <tr>
// // // //               <td style={{ padding: '3.5pt 6pt', textAlign: 'right', fontWeight: '600', color: '#374151' }}>
// // // //                 Table Reservation Fee:
// // // //               </td>
// // // //               <td className="num" style={{ padding: '3.5pt 6pt', width: '50%', fontWeight: '600' }}>
// // // //                 Rs. 0.00
// // // //               </td>
// // // //             </tr>

// // // //             <tr>
// // // //               <td style={{ padding: '3pt 6pt', textAlign: 'right', color: '#4b5563' }}>
// // // //                 Advance Holding Deposit:
// // // //               </td>
// // // //               <td className="num" style={{ padding: '3pt 6pt', color: '#4b5563' }}>
// // // //                 Rs. 0.00 (Waived)
// // // //               </td>
// // // //             </tr>

// // // //             <tr>
// // // //               <td
// // // //                 style={{
// // // //                   padding: '6pt 6pt 4pt',
// // // //                   textAlign: 'right',
// // // //                   fontWeight: '800',
// // // //                   fontSize: '10.5pt',
// // // //                   borderTop: '1.5pt solid #000000',
// // // //                   color: '#000000',
// // // //                 }}
// // // //               >
// // // //                 Total Due Online:
// // // //               </td>
// // // //               <td
// // // //                 className="num"
// // // //                 style={{
// // // //                   padding: '6pt 6pt 4pt',
// // // //                   fontWeight: '800',
// // // //                   fontSize: '11pt',
// // // //                   borderTop: '1.5pt solid #000000',
// // // //                   color: '#000000',
// // // //                 }}
// // // //               >
// // // //                 Rs. 0.00
// // // //               </td>
// // // //             </tr>
// // // //           </tbody>
// // // //         </table>
// // // //       </div>

// // // //       {/* 8. Dietary Requirements & Special Requests Box (If any) */}
// // // //       {(table.dietaryNotes || table.specialRequests) && (
// // // //         <div
// // // //           className="avoid-break"
// // // //           style={{
// // // //             borderLeft: '2.5pt solid #000000',
// // // //             backgroundColor: '#f9fafb',
// // // //             padding: '5pt 8pt',
// // // //             marginBottom: '7pt',
// // // //             fontSize: '7.8pt',
// // // //             color: '#1f2937',
// // // //           }}
// // // //         >
// // // //           {table.dietaryNotes && (
// // // //             <div style={{ marginBottom: table.specialRequests ? '3pt' : 0 }}>
// // // //               <span style={{ fontWeight: '700', textTransform: 'uppercase', fontSize: '7pt', letterSpacing: '0.05em' }}>
// // // //                 Dietary Requirements &amp; Allergen Advisory:{' '}
// // // //               </span>
// // // //               <span style={{ fontWeight: '600', color: '#991b1b' }}>{table.dietaryNotes}</span>
// // // //             </div>
// // // //           )}
// // // //           {table.specialRequests && (
// // // //             <div>
// // // //               <span style={{ fontWeight: '700', textTransform: 'uppercase', fontSize: '7pt', letterSpacing: '0.05em' }}>
// // // //                 Special Table Notes:{' '}
// // // //               </span>
// // // //               &ldquo;{table.specialRequests}&rdquo;
// // // //             </div>
// // // //           )}
// // // //         </div>
// // // //       )}

// // // //       {/* 9. Thank You Notice & Terms */}
// // // //       <div className="avoid-break" style={{ fontSize: '8pt', color: '#374151', lineHeight: 1.45, marginBottom: '6pt' }}>
// // // //         <div>
// // // //           Thank you for reserving a dining table at Aviora Resort. No advance deposit is taken; restaurant covers and refreshments are settled directly at the venue.
// // // //         </div>
// // // //         <div style={{ marginTop: '2pt', fontSize: '7.6pt', color: '#4b5563' }}>
// // // //           <span style={{ fontWeight: '700' }}>Amendment Policy: </span>
// // // //           {dining.venueName} requests {table.noticeHours || 4} hours notice for any amendments or cancellations.
// // // //           {table.canCancel && table.cancellationDeadline && (
// // // //             <span> (Complimentary cancellation allowed until {stamp(table.cancellationDeadline)}).</span>
// // // //           )}
// // // //         </div>
// // // //       </div>

// // // //       {/* 10. Bottom Blocks (Matching Image 3!) */}
// // // //       <InvoiceFooterBlocks
// // // //         paymentMethod="Settled Directly at Restaurant"
// // // //         paymentAccount="No Online Deposit Required"
// // // //         status={invoiceStatus}
// // // //         currency="LKR"
// // // //         reference={table.referenceId}
// // // //         signatoryTitle="Maitre d' &amp; Restaurant Manager"
// // // //       />
// // // //     </>
// // // //   );
// // // // }

// // // // /* --------------------------------------------------------------------------
// // // //    Document 4: TableDocket / Kitchen & Service Pass Docket for Admin
// // // //    -------------------------------------------------------------------------- */

// // // // function TableDocket({ table }) {
// // // //   const currentUser = useSelector(selectCurrentUser);
// // // //   const dining = resolveDiningDetails(table, currentUser);

// // // //   const guest = {
// // // //     name: dining.name,
// // // //     email: dining.email,
// // // //     phone: dining.phone,
// // // //     country: 'Resident / Dining Guest',
// // // //   };

// // // //   return (
// // // //     <>
// // // //       <InvoiceHeader documentTitle="SERVICE DOCKET" documentSubtitle="RESTAURANT SERVICE PASS &amp; KITCHEN BRIEFING" />

// // // //       <InvoiceMetaBanner
// // // //         reference={table.referenceId}
// // // //         date={shortDate(new Date().toISOString())}
// // // //         status={table.status || 'Active Pass'}
// // // //         labelPrefix="Service Docket No:"
// // // //       />

// // // //       <InvoiceParties guest={guest} reference={table.referenceId} />

// // // //       <DiningScheduleBar
// // // //         venueName={dining.venueName}
// // // //         date={table.date}
// // // //         time={table.time}
// // // //         partySize={table.partySize}
// // // //         occasion={table.occasion}
// // // //       />

// // // //       <div
// // // //         className="avoid-break"
// // // //         style={{
// // // //           fontSize: '10.5pt',
// // // //           fontWeight: '800',
// // // //           color: '#000000',
// // // //           marginBottom: '5pt',
// // // //         }}
// // // //       >
// // // //         Table Briefing &amp; Kitchen Pass Particulars:
// // // //       </div>

// // // //       <table className="avoid-break" style={{ width: '100%', marginBottom: '8pt' }}>
// // // //         <thead>
// // // //           <tr style={{ backgroundColor: '#000000', color: '#ffffff' }}>
// // // //             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '6%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // //               No
// // // //             </th>
// // // //             <th style={{ padding: '6pt 8pt', textAlign: 'left', width: '46%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // //               Service Parameter
// // // //             </th>
// // // //             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '16%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // //               Scheduled Sitting
// // // //             </th>
// // // //             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '16%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // //               Cover Allocation
// // // //             </th>
// // // //             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '16%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // // //               Operational Status
// // // //             </th>
// // // //           </tr>
// // // //         </thead>
// // // //         <tbody>
// // // //           <tr>
// // // //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
// // // //               1
// // // //             </td>
// // // //             <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // // //               <div style={{ fontWeight: '700', color: '#000000' }}>{dining.venueName} Table Reservation</div>
// // // //               <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>
// // // //                 Guest: {dining.name} · Phone: {dining.phone}
// // // //               </div>
// // // //             </td>
// // // //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
// // // //               {table.time}
// // // //             </td>
// // // //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // // //               {table.partySize} Covers
// // // //             </td>
// // // //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
// // // //               Ready for Pass
// // // //             </td>
// // // //           </tr>
// // // //         </tbody>
// // // //       </table>

// // // //       {table.dietaryNotes && (
// // // //         <div
// // // //           className="avoid-break"
// // // //           style={{
// // // //             border: '1.5pt solid #000000',
// // // //             backgroundColor: '#fef2f2',
// // // //             padding: '7pt 10pt',
// // // //             marginBottom: '8pt',
// // // //             borderRadius: '2pt',
// // // //           }}
// // // //         >
// // // //           <div style={{ fontSize: '7.5pt', fontWeight: '800', color: '#991b1b', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
// // // //             CRITICAL DIETARY REQUIREMENTS &amp; ALLERGIES — BRIEF EXECUTIVE CHEF
// // // //           </div>
// // // //           <div style={{ fontSize: '9.5pt', fontWeight: '700', color: '#111827', marginTop: '2pt' }}>
// // // //             {table.dietaryNotes}
// // // //           </div>
// // // //         </div>
// // // //       )}

// // // //       {table.specialRequests && (
// // // //         <div
// // // //           className="avoid-break"
// // // //           style={{
// // // //             borderLeft: '2.5pt solid #000000',
// // // //             backgroundColor: '#f9fafb',
// // // //             padding: '5pt 8pt',
// // // //             marginBottom: '8pt',
// // // //             fontSize: '8pt',
// // // //           }}
// // // //         >
// // // //           <span style={{ fontWeight: '700' }}>Guest Service Notes: </span>
// // // //           {table.specialRequests}
// // // //         </div>
// // // //       )}

// // // //       <InvoiceFooterBlocks
// // // //         paymentMethod="Direct Restaurant Settlement"
// // // //         paymentAccount={table.stayReference ? `Linked Stay: ${table.stayReference}` : 'Non-resident Table'}
// // // //         status="Confirmed for Service"
// // // //         currency="LKR"
// // // //         reference={table.referenceId}
// // // //         signatoryTitle="Executive Chef / Restaurant Lead"
// // // //       />
// // // //     </>
// // // //   );
// // // // }

// // // // /* --------------------------------------------------------------------------
// // // //    The print pipeline with requestAnimationFrame.
// // // //    -------------------------------------------------------------------------- */

// // // // // Browser print and the API's headless print job use the very same portal,
// // // // // component, stylesheet and public logo. No separate document layout exists.
// // // // function printDocumentPortal(node) {
// // // //   return createPortal(
// // // //     <>
// // // //       <style>{PRINT_CSS}</style>
// // // //       <div id="aviora-print-root" style={{ zoom: voucherZoom(node.props?.table) }}>
// // // //         {node}
// // // //       </div>
// // // //     </>,
// // // //     window.document.body,
// // // //   );
// // // // }

// // // // function tableVoucherNode(table, isAdmin) {
// // // //   return <TableVoucher table={table} isAdmin={isAdmin} />;
// // // // }

// // // // export function TableVoucherPrint({ table }) {
// // // //   return printDocumentPortal(tableVoucherNode(table, true));
// // // // }

// // // // function waitForLogo(image) {
// // // //   if (image.complete) return Promise.resolve(image.naturalWidth > 0);
// // // //   return new Promise(resolve => {
// // // //     const finish = () => {
// // // //       image.removeEventListener('load', finish);
// // // //       image.removeEventListener('error', finish);
// // // //       resolve(image.naturalWidth > 0);
// // // //     };
// // // //     image.addEventListener('load', finish);
// // // //     image.addEventListener('error', finish);
// // // //     if (image.complete) finish();
// // // //   });
// // // // }

// // // // export async function waitForTableVoucher(referenceId) {
// // // //   const root = document.getElementById('aviora-print-root');
// // // //   if (!root || !root.textContent.includes(referenceId)) return false;
// // // //   const logo = root.querySelector('img');
// // // //   if (!logo) return false;
// // // //   try {
// // // //     if (!(await waitForLogo(logo))) return false;
// // // //     if (!logo.naturalWidth || !logo.naturalHeight) return false;

// // // //     // Keep large original logos sharp at print size without attaching a multi-MB image.
// // // //     // The source file stays in the frontend. Only this disposable print DOM is optimized.
// // // //     const scale = 384 / Math.max(logo.naturalWidth, logo.naturalHeight);
// // // //     if (scale < 1) {
// // // //       const canvas = document.createElement('canvas');
// // // //       canvas.width = Math.max(1, Math.round(logo.naturalWidth * scale));
// // // //       canvas.height = Math.max(1, Math.round(logo.naturalHeight * scale));
// // // //       const ctx = canvas.getContext('2d');
// // // //       if (ctx) {
// // // //         ctx.imageSmoothingEnabled = true;
// // // //         ctx.imageSmoothingQuality = 'high';
// // // //         ctx.drawImage(logo, 0, 0, canvas.width, canvas.height);
// // // //         logo.src = canvas.toDataURL('image/png');
// // // //         if (!(await waitForLogo(logo))) return false;
// // // //       }
// // // //     }
// // // //     await document.fonts.ready;
// // // //     return root.isConnected && root.getBoundingClientRect().height > 0 && logo.naturalWidth > 0;
// // // //   } catch {
// // // //     return false;
// // // //   }
// // // // }

// // // // export function usePrintDocument() {
// // // //   const [printing, setPrinting] = useState(false);
// // // //   const [document_, setDocument] = useState(null);

// // // //   const print = useCallback((node) => {
// // // //     setDocument(node);
// // // //     setPrinting(true);

// // // //     // Two frames: one for React to commit the portal, one for the browser to
// // // //     // lay it out. Calling print() in the same tick prints an empty sheet.
// // // //     requestAnimationFrame(() => {
// // // //       requestAnimationFrame(async () => {
// // // //         // Wait briefly for the original logo, also on a cold mobile browser.
// // // //         const logo = window.document.querySelector('#aviora-print-root img');
// // // //         if (logo?.decode) {
// // // //           await Promise.race([
// // // //             logo.decode().catch(() => undefined),
// // // //             new Promise(resolve => window.setTimeout(resolve, 2500)),
// // // //           ]);
// // // //         }
// // // //         window.print();
// // // //         setPrinting(false);
// // // //         // Left mounted briefly so Safari, which returns from print()
// // // //         // asynchronously, still has the node.
// // // //         setTimeout(() => setDocument(null), 800);
// // // //       });
// // // //     });
// // // //   }, []);

// // // //   const portal = useMemo(
// // // //     () => document_ ? printDocumentPortal(document_) : null,
// // // //     [document_],
// // // //   );

// // // //   return { print, printing, portal };
// // // // }

// // // // /**
// // // //  * Action Buttons for triggering document print / PDF download.
// // // //  * Default guest button is renamed to "PDF Invoice" to match user expectations.
// // // //  */
// // // // export function DocumentButtons({
// // // //   voucher,
// // // //   invoice,
// // // //   isAdmin = false,
// // // //   compact = false,
// // // //   voucherLabel = 'PDF Invoice',
// // // // }) {
// // // //   const { print, printing, portal } = usePrintDocument();

// // // //   const size = compact ? 12 : 13;
// // // //   const base = compact
// // // //     ? 'px-2.5 py-1.5 rounded-lg text-[10px]'
// // // //     : 'px-3.5 py-2 rounded-xl text-[11px]';

// // // //   return (
// // // //     <>
// // // //       <div className="flex items-center gap-1.5">
// // // //         <button
// // // //           type="button"
// // // //           onClick={() => print(voucher)}
// // // //           disabled={printing}
// // // //           title="Open official invoice. Choose Save as PDF in the print dialog to download."
// // // //           className={`${base} bg-white border border-primary/30 text-deep-wood font-bold uppercase tracking-wider hover:bg-primary/5 transition-colors cursor-pointer shadow-xs flex items-center gap-1.5 disabled:opacity-50`}
// // // //         >
// // // //           {printing ? (
// // // //             <Loader2 size={size} className="animate-spin" />
// // // //           ) : (
// // // //             <FileText size={size} className="text-primary" />
// // // //           )}
// // // //           {voucherLabel}
// // // //         </button>

// // // //         {/* {isAdmin && invoice && (
// // // //           <button
// // // //             type="button"
// // // //             onClick={() => print(invoice)}
// // // //             disabled={printing}
// // // //             title="Print the certified tax invoice"
// // // //             className={`${base} bg-deep-wood hover:bg-deep-wood/90 text-sand font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-xs flex items-center gap-1.5 disabled:opacity-50`}
// // // //           >
// // // //             <Printer size={size} />
// // // //             Tax Invoice
// // // //           </button>
// // // //         )} */}
// // // //       </div>

// // // //       {portal}
// // // //     </>
// // // //   );
// // // // }

// // // // /** Convenience wrappers so callers do not assemble the templates themselves. */
// // // // function AdminStayDocuments({ booking, compact }) {
// // // //   const { print, printing, portal } = usePrintDocument();
// // // //   const [getDetails, { isFetching }] = roomsApi.endpoints.getAdminBooking.useLazyQuery();
// // // //   const [preparing, setPreparing] = useState(false);
// // // //   const open = async () => {
// // // //     if (preparing || printing || isFetching) return;
// // // //     setPreparing(true);
// // // //     try {
// // // //       const full = await getDetails(booking.referenceId, false).unwrap();
// // // //       if (!full || full.referenceId !== booking.referenceId) throw new Error('Invalid booking details');
// // // //       print(<StayVoucher booking={full} isAdmin />);
// // // //     } catch {
// // // //       print(<StayVoucher booking={booking} isAdmin summaryOnly />);
// // // //     } finally { setPreparing(false); }
// // // //   };
// // // //   const base = compact ? 'px-2.5 py-1.5 rounded-lg text-[10px]' : 'px-3.5 py-2 rounded-xl text-[11px]';
// // // //   return <><button type="button" onClick={open} disabled={preparing || printing || isFetching}
// // // //     title="Open the original invoice print preview. Choose Save as PDF to download."
// // // //     className={`${base} bg-white border border-primary/30 text-deep-wood font-bold uppercase tracking-wider hover:bg-primary/5 transition-colors cursor-pointer shadow-xs flex items-center gap-1.5 disabled:opacity-50`}>
// // // //     {preparing || printing || isFetching ? <Loader2 size={compact ? 12 : 13} className="animate-spin" /> : <FileText size={compact ? 12 : 13} className="text-primary" />} PDF Invoice
// // // //   </button>{portal}</>;
// // // // }

// // // // export function StayDocuments({ booking, isAdmin = false, compact = false }) {
// // // //   if (!booking) return null;
// // // //   if (isAdmin) return <AdminStayDocuments booking={booking} compact={compact} />;

// // // //   return (
// // // //     <DocumentButtons
// // // //       voucher={<StayVoucher booking={booking} />}
// // // //       invoice={<StayInvoice booking={booking} />}
// // // //       isAdmin={isAdmin}
// // // //       compact={compact}
// // // //       voucherLabel="PDF Invoice"
// // // //     />
// // // //   );
// // // // }

// // // // export function TableDocuments({ table, isAdmin = false, compact = false }) {
// // // //   if (!table) return null;

// // // //   return (
// // // //     <DocumentButtons
// // // //       voucher={tableVoucherNode(table, isAdmin)}
// // // //       invoice={<TableDocket table={table} />}
// // // //       isAdmin={isAdmin}
// // // //       compact={compact}
// // // //       voucherLabel="Table Voucher"
// // // //     />
// // // //   );
// // // // }


// // // import { useCallback, useMemo, useState } from 'react';
// // // import { createPortal } from 'react-dom';
// // // import { useSelector } from 'react-redux';
// // // import { FileText, Printer, Loader2 } from 'lucide-react';
// // // import { selectCurrentUser } from '../../features/auth/authSlice';
// // // import { roomsApi } from '../../features/rooms/roomsApi';

// // // /* --------------------------------------------------------------------------
// // //    Executive-Grade Printable Invoices & Documents for Aviora Resort.

// // //    Documents:
// // //      1. StayVoucher   - Guest Villa Booking Invoice & Confirmation Folio.
// // //      2. StayInvoice   - Certified Accounting Tax Invoice for Villa Stays.
// // //      3. TableVoucher  - Restaurant Dining Reservation Invoice & Confirmation Folio.
// // //      4. TableDocket   - Service Pass & Maitre d' Kitchen Docket.

// // //    Structure adheres strictly to the modern corporate invoice standard:
// // //      - Top Header with Official Logo, Resort Name & giant INVOICE title
// // //      - High-contrast Black Reference & Date block
// // //      - Clean 2-column FROM (Resort) and TO (Guest) dossiers
// // //      - Schedule Highlights Strip (Arrival, Departure, Duration, Allocation)
// // //      - Formal "Description of ... Services:" heading
// // //      - Itemized table with solid black header and light-bordered grid
// // //      - Right-aligned Financial Breakdown (Subtotal, Service Charge, Taxes, Total)
// // //      - Guest Special Requests & Dietary Advisory section
// // //      - Payment Arrangement block in solid black box (bottom-left)
// // //      - Official Authorized Signatory line & Verification Seal (bottom-center)
// // //      - Clean Contact Info with inline SVG icons (bottom-right)
// // //    -------------------------------------------------------------------------- */

// // // const money = (value, currency = 'LKR') =>
// // //   `${currency === 'LKR' ? 'Rs. ' : ''}${Number(value ?? 0).toLocaleString(undefined, {
// // //     minimumFractionDigits: 2,
// // //     maximumFractionDigits: 2,
// // //   })}`;

// // // const longDate = (iso) => {
// // //   if (!iso) return '—';
// // //   const d = new Date(iso);
// // //   if (Number.isNaN(d.getTime())) return iso;
// // //   return d.toLocaleDateString('en-GB', {
// // //     weekday: 'short',
// // //     day: 'numeric',
// // //     month: 'long',
// // //     year: 'numeric',
// // //   });
// // // };

// // // const stamp = (iso) => {
// // //   if (!iso) return '—';
// // //   const d = new Date(iso);
// // //   if (Number.isNaN(d.getTime())) return iso;
// // //   return d.toLocaleString('en-GB', {
// // //     day: 'numeric',
// // //     month: 'short',
// // //     year: 'numeric',
// // //     hour: '2-digit',
// // //     minute: '2-digit',
// // //   });
// // // };

// // // const shortDate = (iso) => {
// // //   if (!iso) return '—';
// // //   const d = new Date(iso);
// // //   if (Number.isNaN(d.getTime())) return iso;
// // //   return d.toLocaleDateString('en-GB', {
// // //     day: '2-digit',
// // //     month: '2-digit',
// // //     year: 'numeric',
// // //   });
// // // };

// // // /**
// // //  * Robust helper to resolve guest information from any shape of booking object.
// // //  */
// // // function resolveGuestDetails(booking, currentUser) {
// // //   const g = booking?.guest || booking?.guestInfo || booking?.user || {};

// // //   const fName = g.firstName || booking?.firstName || currentUser?.firstName || '';
// // //   const lName = g.lastName || booking?.lastName || currentUser?.lastName || '';
// // //   let name = `${fName} ${lName}`.trim();
// // //   if (!name) {
// // //     name =
// // //       g.fullName ||
// // //       g.name ||
// // //       g.guestName ||
// // //       booking?.guestName ||
// // //       booking?.fullName ||
// // //       currentUser?.name ||
// // //       'Valued Guest';
// // //   }

// // //   const email =
// // //     g.email ||
// // //     booking?.guestEmail ||
// // //     booking?.email ||
// // //     booking?.userEmail ||
// // //     currentUser?.email ||
// // //     'reservations@aviora.com';

// // //   const phone =
// // //     g.phone ||
// // //     g.telephone ||
// // //     g.phoneNumber ||
// // //     booking?.guestPhone ||
// // //     booking?.phone ||
// // //     booking?.telephone ||
// // //     booking?.phoneNumber ||
// // //     currentUser?.phone ||
// // //     currentUser?.phoneNumber ||
// // //     '+94 11 000 0000';

// // //   const country = g.country || booking?.country || currentUser?.country || '';

// // //   const bedConfig =
// // //     booking?.bedConfiguration ||
// // //     booking?.bedPreference ||
// // //     g.bedPreference ||
// // //     g.bedConfiguration ||
// // //     '1 King Bed';

// // //   const villaName =
// // //     booking?.villaName ||
// // //     booking?.villa?.name ||
// // //     booking?.roomName ||
// // //     'Canopy Forest Villa';

// // //   const ratePlanName =
// // //     booking?.ratePlanName ||
// // //     booking?.ratePlan?.name ||
// // //     booking?.ratePlan ||
// // //     'Flexible Standard Rate';

// // //   const specialRequests = g.specialRequests || booking?.specialRequests || '';

// // //   return {
// // //     name,
// // //     firstName: fName,
// // //     lastName: lName,
// // //     email,
// // //     phone,
// // //     country,
// // //     bedConfig,
// // //     villaName,
// // //     ratePlanName,
// // //     specialRequests,
// // //   };
// // // }

// // // function resolveDiningDetails(table, currentUser) {
// // //   const name =
// // //     table?.guestName ||
// // //     table?.name ||
// // //     table?.fullName ||
// // //     currentUser?.name ||
// // //     `${currentUser?.firstName || ''} ${currentUser?.lastName || ''}`.trim() ||
// // //     'Valued Guest';

// // //   const email =
// // //     table?.email ||
// // //     table?.guestEmail ||
// // //     currentUser?.email ||
// // //     'reservations@aviora.com';

// // //   const phone =
// // //     table?.phone ||
// // //     table?.telephone ||
// // //     table?.phoneNumber ||
// // //     currentUser?.phone ||
// // //     '+94 11 000 0000';

// // //   const venueName =
// // //     table?.venueName ||
// // //     table?.restaurantName ||
// // //     'The Pool Brasserie';

// // //   return {
// // //     name,
// // //     email,
// // //     phone,
// // //     venueName,
// // //   };
// // // }

// // // /* --------------------------------------------------------------------------
// // //    The print stylesheet.
// // //    Optimized for crisp A4 rendering, high-contrast monochrome printing,
// // //    and executive typography.
// // //    -------------------------------------------------------------------------- */
// // // const PRINT_CSS = `
// // //   @page {
// // //     size: A4;
// // //     margin: 10mm 12mm;
// // //   }

// // //   #aviora-print-root {
// // //     display: none;
// // //   }

// // //   @media print {
// // //     html, body {
// // //       background: #ffffff !important;
// // //       color: #000000 !important;
// // //       -webkit-print-color-adjust: exact !important;
// // //       print-color-adjust: exact !important;
// // //     }
// // //     body > *:not(#aviora-print-root) {
// // //       display: none !important;
// // //     }
// // //     #aviora-print-root {
// // //       display: block !important;
// // //       width: 100% !important;
// // //       margin: 0 !important;
// // //       padding: 0 !important;
// // //       -webkit-print-color-adjust: exact !important;
// // //       print-color-adjust: exact !important;
// // //     }
// // //     .avoid-break {
// // //       break-inside: avoid !important;
// // //       page-break-inside: avoid !important;
// // //     }
// // //   }

// // //   #aviora-print-root {
// // //     font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
// // //     color: #111827;
// // //     font-size: 8.8pt;
// // //     line-height: 1.42;
// // //     background-color: #ffffff;
// // //     max-width: 100%;
// // //     box-sizing: border-box;
// // //     overflow-wrap: anywhere;
// // //   }

// // //   #aviora-print-root table {
// // //     width: 100%;
// // //     border-collapse: collapse;
// // //   }

// // //   #aviora-print-root .num {
// // //     text-align: right;
// // //     font-variant-numeric: tabular-nums;
// // //   }

// // //   #aviora-print-root .border-box {
// // //     box-sizing: border-box;
// // //   }
// // // `;

// // // /* --------------------------------------------------------------------------
// // //    Shared Modular Sub-components for Invoices
// // //    -------------------------------------------------------------------------- */

// // // /**
// // //  * Top Header matching the reference structure:
// // //  * Left: Logo image + Company Name + Subtitle
// // //  * Right: Giant "INVOICE" Title
// // //  */
// // // function InvoiceHeader({ documentTitle = 'INVOICE', documentSubtitle = 'SANCTUARY OF GRANDEUR · SRI LANKA' }) {
// // //   return (
// // //     <div className="avoid-break" style={{ marginBottom: '8pt' }}>
// // //       <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
// // //         {/* Left: Brand Identity */}
// // //         <div style={{ display: 'flex', alignItems: 'center', gap: '10pt' }}>
// // //           <img
// // //             src="/assets/logo/Aviora Resort Logo - Without Background.png"
// // //             alt="Aviora Resort"
// // //             style={{
// // //               height: '42pt',
// // //               width: 'auto',
// // //               maxWidth: '65pt',
// // //               objectFit: 'contain',
// // //               display: 'block',
// // //             }}
// // //             onError={(e) => {
// // //               // Fallback monogram if image asset is unavailable
// // //               e.currentTarget.style.display = 'none';
// // //               const fb = e.currentTarget.nextSibling;
// // //               if (fb) fb.style.display = 'flex';
// // //             }}
// // //           />
// // //           {/* Fallback emblem */}
// // //           <div
// // //             style={{
// // //               display: 'none',
// // //               width: '36pt',
// // //               height: '36pt',
// // //               backgroundColor: '#000000',
// // //               color: '#ffffff',
// // //               borderRadius: '4pt',
// // //               alignItems: 'center',
// // //               justifyContent: 'center',
// // //               fontWeight: '900',
// // //               fontFamily: 'Georgia, serif',
// // //               fontSize: '14pt',
// // //             }}
// // //           >
// // //             AV
// // //           </div>

// // //           <div>
// // //             <div
// // //               style={{
// // //                 fontSize: '19pt',
// // //                 fontWeight: '800',
// // //                 letterSpacing: '-0.02em',
// // //                 lineHeight: 1.1,
// // //                 color: '#000000',
// // //               }}
// // //             >
// // //               Aviora Resort
// // //             </div>
// // //             <div
// // //               style={{
// // //                 fontSize: '6.5pt',
// // //                 letterSpacing: '0.22em',
// // //                 textTransform: 'uppercase',
// // //                 color: '#4b5563',
// // //                 fontWeight: '700',
// // //                 marginTop: '2pt',
// // //               }}
// // //             >
// // //               {documentSubtitle}
// // //             </div>
// // //           </div>
// // //         </div>

// // //         {/* Right: Giant Document Title */}
// // //         <div style={{ textAlign: 'right' }}>
// // //           <div
// // //             style={{
// // //               fontSize: '28pt',
// // //               fontWeight: '900',
// // //               letterSpacing: '0.04em',
// // //               lineHeight: 1,
// // //               color: '#000000',
// // //               textTransform: 'uppercase',
// // //             }}
// // //           >
// // //             {documentTitle}
// // //           </div>
// // //         </div>
// // //       </div>

// // //       {/* Horizontal Divider Line */}
// // //       <div
// // //         style={{
// // //           borderBottom: '1.5pt solid #000000',
// // //           marginTop: '8pt',
// // //           marginBottom: '10pt',
// // //         }}
// // //       />
// // //     </div>
// // //   );
// // // }

// // // /**
// // //  * Invoice Number, Date & Status Block matching reference image:
// // //  * Solid black box on the right with Invoice Number & Date.
// // //  * Credentials & License on the left.
// // //  */
// // // function InvoiceMetaBanner({ reference, date, status = 'Confirmed', labelPrefix = 'Invoice Number:' }) {
// // //   return (
// // //     <div
// // //       className="avoid-break"
// // //       style={{
// // //         display: 'flex',
// // //         justifyContent: 'space-between',
// // //         alignItems: 'flex-start',
// // //         marginBottom: '12pt',
// // //       }}
// // //     >
// // //       {/* Left: Resort Tax & License Credentials */}
// // //       <div style={{ fontSize: '7.8pt', color: '#4b5563', lineHeight: 1.5 }}>
// // //         <div>
// // //           <span style={{ fontWeight: '700', color: '#111827' }}>VAT / TIN Reg No: </span>
// // //           AVI-VAT-9400281
// // //         </div>
// // //         <div>
// // //           <span style={{ fontWeight: '700', color: '#111827' }}>SL Tourism License: </span>
// // //           SLTDA/SQ/2026/0842
// // //         </div>
// // //         <div>
// // //           <span style={{ fontWeight: '700', color: '#111827' }}>Folio Security Code: </span>
// // //           AVI-{reference}-SEC
// // //         </div>
// // //       </div>

// // //       {/* Right: Solid Black Badge */}
// // //       <div
// // //         style={{
// // //           backgroundColor: '#000000',
// // //           color: '#ffffff',
// // //           borderRadius: '4pt',
// // //           padding: '8pt 14pt',
// // //           textAlign: 'left',
// // //           minWidth: '175pt',
// // //           boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
// // //         }}
// // //       >
// // //         <div style={{ fontSize: '9pt', fontWeight: '700', marginBottom: '2pt', letterSpacing: '0.02em' }}>
// // //           {labelPrefix} <span style={{ fontFamily: 'monospace', fontSize: '9.5pt' }}>{reference}</span>
// // //         </div>
// // //         <div style={{ fontSize: '8pt', opacity: 0.95 }}>
// // //           Date: <span style={{ fontWeight: '600' }}>{date}</span>
// // //         </div>
// // //         <div style={{ fontSize: '8pt', opacity: 0.95, marginTop: '1pt' }}>
// // //           Status: <span style={{ fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{status}</span>
// // //         </div>
// // //       </div>
// // //     </div>
// // //   );
// // // }

// // // /**
// // //  * Two-column FROM / TO Dossier strictly matching reference structure.
// // //  */
// // // function InvoiceParties({ guest, reference }) {
// // //   return (
// // //     <div
// // //       className="avoid-break"
// // //       style={{
// // //         display: 'flex',
// // //         justifyContent: 'space-between',
// // //         gap: '24pt',
// // //         marginBottom: '12pt',
// // //       }}
// // //     >
// // //       {/* Left Column: FROM */}
// // //       <div style={{ flex: 1 }}>
// // //         <div
// // //           style={{
// // //             fontSize: '9.5pt',
// // //             fontWeight: '800',
// // //             color: '#000000',
// // //             textTransform: 'uppercase',
// // //             letterSpacing: '0.05em',
// // //             marginBottom: '4pt',
// // //           }}
// // //         >
// // //           FROM:
// // //         </div>
// // //         <div style={{ fontSize: '8.5pt', color: '#1f2937', lineHeight: 1.48 }}>
// // //           <div style={{ fontWeight: '700', color: '#000000' }}>Aviora Resort &amp; Lagoon Sanctuary</div>
// // //           <div>Bentota Coastal Reserve, Southern Province</div>
// // //           <div>Post Code: 80500, Sri Lanka</div>
// // //           <div>
// // //             <span style={{ fontWeight: '600' }}>Phone:</span> +94 11 000 0000 / +94 91 223 4567
// // //           </div>
// // //           <div>
// // //             <span style={{ fontWeight: '600' }}>Email:</span> reservations@aviora.com
// // //           </div>
// // //           <div>
// // //             <span style={{ fontWeight: '600' }}>Web:</span> www.avioraresort.com
// // //           </div>
// // //         </div>
// // //       </div>

// // //       {/* Right Column: TO */}
// // //       <div style={{ flex: 1 }}>
// // //         <div
// // //           style={{
// // //             fontSize: '9.5pt',
// // //             fontWeight: '800',
// // //             color: '#000000',
// // //             textTransform: 'uppercase',
// // //             letterSpacing: '0.05em',
// // //             marginBottom: '4pt',
// // //           }}
// // //         >
// // //           TO:
// // //         </div>
// // //         <div style={{ fontSize: '8.5pt', color: '#1f2937', lineHeight: 1.48 }}>
// // //           <div style={{ fontWeight: '700', fontSize: '9.5pt', color: '#000000' }}>{guest.name}</div>
// // //           <div>{guest.country ? `Region / Country: ${guest.country}` : 'Valued International Guest'}</div>
// // //           <div>
// // //             <span style={{ fontWeight: '600' }}>Phone:</span> {guest.phone}
// // //           </div>
// // //           <div>
// // //             <span style={{ fontWeight: '600' }}>Email:</span> {guest.email}
// // //           </div>
// // //           <div>
// // //             <span style={{ fontWeight: '600' }}>Guest Folio:</span> G-{reference}
// // //           </div>
// // //         </div>
// // //       </div>
// // //     </div>
// // //   );
// // // }

// // // /**
// // //  * Key Reservation / Stay Schedule Bar (Professional Enhancement)
// // //  */
// // // function StayScheduleBar({ checkIn, checkOut, nights, bedding, adults, children, villaName }) {
// // //   return (
// // //     <div
// // //       className="avoid-break"
// // //       style={{
// // //         display: 'flex',
// // //         border: '1px solid #d1d5db',
// // //         borderRadius: '3pt',
// // //         backgroundColor: '#f9fafb',
// // //         padding: '7pt 10pt',
// // //         marginBottom: '11pt',
// // //         fontSize: '8.2pt',
// // //       }}
// // //     >
// // //       <div style={{ flex: 1, borderRight: '1px solid #e5e7eb', paddingRight: '8pt' }}>
// // //         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
// // //           CHECK-IN (ARRIVAL)
// // //         </div>
// // //         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>{longDate(checkIn)}</div>
// // //         <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>From 14:00 onwards</div>
// // //       </div>

// // //       <div style={{ flex: 1, borderRight: '1px solid #e5e7eb', padding: '0 8pt' }}>
// // //         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
// // //           CHECK-OUT (DEPARTURE)
// // //         </div>
// // //         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>{longDate(checkOut)}</div>
// // //         <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>Until 12:00 noon</div>
// // //       </div>

// // //       <div style={{ flex: 1, borderRight: '1px solid #e5e7eb', padding: '0 8pt' }}>
// // //         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
// // //           STAY DURATION &amp; GUESTS
// // //         </div>
// // //         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>
// // //           {nights} Night{nights === 1 ? '' : 's'} Total
// // //         </div>
// // //         <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>
// // //           {adults || 1} Adult{(adults || 1) === 1 ? '' : 's'}
// // //           {children ? `, ${children} Child${children === 1 ? '' : 'ren'}` : ''}
// // //         </div>
// // //       </div>

// // //       <div style={{ flex: 1.1, paddingLeft: '8pt' }}>
// // //         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
// // //           VILLA &amp; BED ARRANGEMENT
// // //         </div>
// // //         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>{villaName}</div>
// // //         <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>{bedding}</div>
// // //       </div>
// // //     </div>
// // //   );
// // // }

// // // function DiningScheduleBar({ venueName, date, time, partySize, occasion }) {
// // //   return (
// // //     <div
// // //       className="avoid-break"
// // //       style={{
// // //         display: 'flex',
// // //         border: '1px solid #d1d5db',
// // //         borderRadius: '3pt',
// // //         backgroundColor: '#f9fafb',
// // //         padding: '7pt 10pt',
// // //         marginBottom: '11pt',
// // //         fontSize: '8.2pt',
// // //       }}
// // //     >
// // //       <div style={{ flex: 1, borderRight: '1px solid #e5e7eb', paddingRight: '8pt' }}>
// // //         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
// // //           DINING DATE
// // //         </div>
// // //         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>{longDate(date)}</div>
// // //       </div>

// // //       <div style={{ flex: 1, borderRight: '1px solid #e5e7eb', padding: '0 8pt' }}>
// // //         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
// // //           SITTING TIME
// // //         </div>
// // //         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>{time}</div>
// // //       </div>

// // //       <div style={{ flex: 1, borderRight: '1px solid #e5e7eb', padding: '0 8pt' }}>
// // //         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
// // //           PARTY SIZE (COVERS)
// // //         </div>
// // //         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>
// // //           {partySize} Guest{partySize === 1 ? '' : 's'}
// // //         </div>
// // //       </div>

// // //       <div style={{ flex: 1.2, paddingLeft: '8pt' }}>
// // //         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
// // //           VENUE &amp; OCCASION
// // //         </div>
// // //         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>{venueName}</div>
// // //         <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>{occasion || 'Fine Dining & Lagoon Atmosphere'}</div>
// // //       </div>
// // //     </div>
// // //   );
// // // }

// // // /**
// // //  * Bottom Section strictly matching reference image:
// // //  * Left: Solid black box for Payment Method
// // //  * Center: Authorized Signature & Official Seal
// // //  * Right: Contact details with icons
// // //  */
// // // function InvoiceFooterBlocks({
// // //   paymentMethod,
// // //   paymentAccount,
// // //   status = 'Confirmed',
// // //   currency = 'LKR',
// // //   reference,
// // //   signatoryTitle = 'Front Desk & Cashier Auditing',
// // // }) {
// // //   return (
// // //     <div
// // //       className="avoid-break"
// // //       style={{
// // //         display: 'flex',
// // //         justifyContent: 'space-between',
// // //         alignItems: 'flex-end',
// // //         marginTop: '14pt',
// // //         paddingTop: '8pt',
// // //       }}
// // //     >
// // //       {/* Left: Solid Black Payment Block */}
// // //       <div
// // //         style={{
// // //           backgroundColor: '#000000',
// // //           color: '#ffffff',
// // //           borderRadius: '3pt',
// // //           padding: '8pt 14pt',
// // //           fontSize: '8pt',
// // //           lineHeight: 1.5,
// // //           minWidth: '180pt',
// // //         }}
// // //       >
// // //         <div style={{ fontWeight: '700', fontSize: '8.5pt' }}>
// // //           Payment Method: <span style={{ fontWeight: '400' }}>{paymentMethod}</span>
// // //         </div>
// // //         {paymentAccount && (
// // //           <div style={{ fontSize: '7.8pt', opacity: 0.9 }}>
// // //             Account / Card: <span style={{ fontFamily: 'monospace' }}>{paymentAccount}</span>
// // //           </div>
// // //         )}
// // //         <div style={{ fontSize: '7.8pt', opacity: 0.9 }}>
// // //           Settlement Status: <span style={{ fontWeight: '700' }}>{status}</span> · {currency}
// // //         </div>
// // //       </div>

// // //       {/* Center: Official Authorized Signatory Line & Digital Seal */}
// // //       <div style={{ textAlign: 'center', minWidth: '130pt' }}>
// // //         <div
// // //           style={{
// // //             borderBottom: '1px solid #9ca3af',
// // //             width: '120pt',
// // //             margin: '0 auto 4pt',
// // //             height: '18pt',
// // //             display: 'flex',
// // //             alignItems: 'flex-end',
// // //             justifyContent: 'center',
// // //           }}
// // //         >
// // //           <span
// // //             style={{
// // //               fontFamily: 'Georgia, serif',
// // //               fontStyle: 'italic',
// // //               fontSize: '8pt',
// // //               color: '#374151',
// // //               letterSpacing: '0.04em',
// // //             }}
// // //           >
// // //             Aviora Front Desk
// // //           </span>
// // //         </div>
// // //         <div
// // //           style={{
// // //             fontSize: '6.5pt',
// // //             fontWeight: '700',
// // //             textTransform: 'uppercase',
// // //             letterSpacing: '0.08em',
// // //             color: '#4b5563',
// // //           }}
// // //         >
// // //           Authorized Signatory
// // //         </div>
// // //         <div style={{ fontSize: '6pt', color: '#6b7280' }}>{signatoryTitle}</div>
// // //       </div>

// // //       {/* Right: Contact Information with Inline SVG Icons (Matching Image 3!) */}
// // //       <div style={{ textAlign: 'right', fontSize: '8.2pt', color: '#111827', lineHeight: 1.6 }}>
// // //         <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '5pt' }}>
// // //           {/* Phone Icon */}
// // //           <svg
// // //             width="12"
// // //             height="12"
// // //             viewBox="0 0 24 24"
// // //             fill="none"
// // //             stroke="#000000"
// // //             strokeWidth="2.2"
// // //             strokeLinecap="round"
// // //             strokeLinejoin="round"
// // //           >
// // //             <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
// // //           </svg>
// // //           <span style={{ fontWeight: '600' }}>+94 11 000 0000</span>
// // //         </div>

// // //         <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '5pt' }}>
// // //           {/* Globe Icon */}
// // //           <svg
// // //             width="12"
// // //             height="12"
// // //             viewBox="0 0 24 24"
// // //             fill="none"
// // //             stroke="#000000"
// // //             strokeWidth="2.2"
// // //             strokeLinecap="round"
// // //             strokeLinejoin="round"
// // //           >
// // //             <circle cx="12" cy="12" r="10" />
// // //             <line x1="2" y1="12" x2="22" y2="12" />
// // //             <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
// // //           </svg>
// // //           <span style={{ fontWeight: '500' }}>www.avioraresort.com</span>
// // //         </div>

// // //         <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '5pt' }}>
// // //           {/* Mail Icon */}
// // //           <svg
// // //             width="12"
// // //             height="12"
// // //             viewBox="0 0 24 24"
// // //             fill="none"
// // //             stroke="#000000"
// // //             strokeWidth="2.2"
// // //             strokeLinecap="round"
// // //             strokeLinejoin="round"
// // //           >
// // //             <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
// // //             <polyline points="22,6 12,13 2,6" />
// // //           </svg>
// // //           <span style={{ color: '#4b5563' }}>reservations@aviora.com</span>
// // //         </div>
// // //       </div>
// // //     </div>
// // //   );
// // // }

// // // /* --------------------------------------------------------------------------
// // //    Document 1: StayVoucher / Guest Villa Booking Invoice
// // //    -------------------------------------------------------------------------- */

// // // export function StayVoucher({ booking, isAdmin = false, summaryOnly = false }) {
// // //   const currentUser = useSelector(selectCurrentUser);
// // //   const guest = resolveGuestDetails(booking, isAdmin ? null : currentUser);
// // //   const nights = Number(booking.nights) || 1;

// // //   const addons = Array.isArray(booking.addons) ? booking.addons : [];
// // //   const taxes = Array.isArray(booking.taxes) ? booking.taxes : [];
// // //   const total = Number(booking.finalTotal);
// // //   const cents = (value) => Math.round(Number(value) * 100);
// // //   const hasBreakdown = !summaryOnly && ['roomSubtotal', 'addonsTotal', 'discountAmount', 'netSubtotal', 'taxTotal', 'finalTotal'].every((k) => booking[k] != null && Number.isFinite(Number(booking[k]))) &&
// // //     addons.every((a) => a.lineTotal != null && Number.isFinite(Number(a.lineTotal))) && taxes.every((t) => t.taxAmount != null && Number.isFinite(Number(t.taxAmount))) &&
// // //     addons.reduce((sum, a) => sum + cents(a.lineTotal), 0) === cents(booking.addonsTotal) &&
// // //     taxes.reduce((sum, t) => sum + cents(t.taxAmount), 0) === cents(booking.taxTotal) &&
// // //     cents(booking.roomSubtotal) + cents(booking.addonsTotal) - cents(booking.discountAmount) === cents(booking.netSubtotal) &&
// // //     cents(booking.netSubtotal) + cents(booking.taxTotal) === cents(booking.finalTotal);
// // //   const roomBase = hasBreakdown ? Number(booking.roomSubtotal) : 0;
// // //   const unitNightRate = roomBase / nights;
// // //   const addonsTotal = hasBreakdown ? Number(booking.addonsTotal) : 0;
// // //   const subTotal = roomBase + addonsTotal;
// // //   const discount = hasBreakdown ? Number(booking.discountAmount) : 0;
// // //   const grandTotal = Number.isFinite(total) && booking.finalTotal != null ? total : null;

// // //   let rowCounter = 1;

// // //   return (
// // //     <>
// // //       {/* 1. Header */}
// // //       <InvoiceHeader documentTitle="INVOICE" documentSubtitle="SANCTUARY OF GRANDEUR · SRI LANKA" />

// // //       {/* 2. Reference & Date Block */}
// // //       <InvoiceMetaBanner
// // //         reference={booking.referenceId}
// // //         date={shortDate(booking.bookedAt || new Date().toISOString())}
// // //         status={booking.status || 'Confirmed'}
// // //         labelPrefix="Invoice Number:"
// // //       />

// // //       {/* 3. FROM & TO Dossier */}
// // //       <InvoiceParties guest={guest} reference={booking.referenceId} />

// // //       {/* 4. Stay Schedule Strip (Professional Enhancement) */}
// // //       <StayScheduleBar
// // //         checkIn={booking.checkIn}
// // //         checkOut={booking.checkOut}
// // //         nights={nights}
// // //         bedding={guest.bedConfig}
// // //         adults={booking.adults}
// // //         children={booking.children}
// // //         villaName={guest.villaName}
// // //       />

// // //       {/* 5. Section Heading strictly like Image 3 */}
// // //       <div
// // //         className="avoid-break"
// // //         style={{
// // //           fontSize: '10.5pt',
// // //           fontWeight: '800',
// // //           color: '#000000',
// // //           marginBottom: '5pt',
// // //         }}
// // //       >
// // //         Description of Accommodation &amp; Sanctuary Services:
// // //       </div>

// // //       {/* 6. Itemized Services Table */}
// // //       {hasBreakdown ? <>
// // //       <table className="avoid-break" style={{ width: '100%', marginBottom: '6pt' }}>
// // //         <thead>
// // //           <tr style={{ backgroundColor: '#000000', color: '#ffffff' }}>
// // //             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '6%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // //               No
// // //             </th>
// // //             <th style={{ padding: '6pt 8pt', textAlign: 'left', width: '46%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // //               Service Description
// // //             </th>
// // //             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '14%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // //               Duration
// // //             </th>
// // //             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // //               Rate / Night
// // //             </th>
// // //             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // //               Total
// // //             </th>
// // //           </tr>
// // //         </thead>
// // //         <tbody>
// // //           {/* Row 1: Reserved Villa */}
// // //           <tr>
// // //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
// // //               {rowCounter++}
// // //             </td>
// // //             <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // //               <div style={{ fontWeight: '700', color: '#000000', fontSize: '9pt' }}>{guest.villaName}</div>
// // //               <div style={{ fontSize: '7.6pt', color: '#4b5563', marginTop: '1pt' }}>
// // //                 Rate Plan: <span style={{ fontWeight: '600' }}>{guest.ratePlanName}</span> · {guest.bedConfig}
// // //               </div>
// // //               <div style={{ fontSize: '7.2pt', color: '#6b7280' }}>
// // //                 {shortDate(booking.checkIn)} to {shortDate(booking.checkOut)} ({nights} night{nights === 1 ? '' : 's'})
// // //               </div>
// // //             </td>
// // //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
// // //               {nights} Night{nights === 1 ? '' : 's'}
// // //             </td>
// // //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // //               {money(unitNightRate, booking.currency)}
// // //             </td>
// // //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
// // //               {money(roomBase, booking.currency)}
// // //             </td>
// // //           </tr>

// // //           {/* Additional Addons / Experiences (if any) */}
// // //           {addons.map((a) => (
// // //             <tr key={a.id || a.name}>
// // //               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
// // //                 {rowCounter++}
// // //               </td>
// // //               <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // //                 <div style={{ fontWeight: '700', color: '#000000', fontSize: '8.8pt' }}>{a.name}</div>
// // //                 <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>{a.chargeBasis || 'Curated sanctuary experience'}</div>
// // //               </td>
// // //               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
// // //                 {a.quantity > 1 ? `${a.quantity} Units` : '1 Experience'}
// // //               </td>
// // //               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // //                 {money(a.unitPrice, booking.currency)}
// // //               </td>
// // //               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
// // //                 {money(a.lineTotal, booking.currency)}
// // //               </td>
// // //             </tr>
// // //           ))}

// // //           {/* Promotional Discount (if any) */}
// // //           {discount > 0 && (
// // //             <tr>
// // //               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
// // //                 {rowCounter++}
// // //               </td>
// // //               <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // //                 <div style={{ fontWeight: '700', color: '#047857' }}>Promotional Privilege Savings</div>
// // //                 <div style={{ fontSize: '7.5pt', color: '#065f46' }}>
// // //                   Code Applied: {booking.promoCode || 'RESORT-PROMO'} ({booking.promoDiscountPct || 10}%)
// // //                 </div>
// // //               </td>
// // //               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', color: '#047857' }}>
// // //                 Special Rate
// // //               </td>
// // //               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', color: '#047857' }}>
// // //                 −{booking.promoDiscountPct || 10}%
// // //               </td>
// // //               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700', color: '#047857' }}>
// // //                 −{money(discount, booking.currency)}
// // //               </td>
// // //             </tr>
// // //           )}
// // //         </tbody>
// // //       </table>

// // //       {/* 7. Summary / Financial Breakdown (Right-aligned, matching Image 3!) */}
// // //       <div className="avoid-break" style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8pt' }}>
// // //         <table style={{ width: '45%', borderCollapse: 'collapse', fontSize: '8.8pt' }}>
// // //           <tbody>
// // //             <tr>
// // //               <td style={{ padding: '3.5pt 6pt', textAlign: 'right', fontWeight: '600', color: '#374151' }}>
// // //                 Sub Total:
// // //               </td>
// // //               <td className="num" style={{ padding: '3.5pt 6pt', width: '50%', fontWeight: '600' }}>
// // //                 {money(subTotal, booking.currency)}
// // //               </td>
// // //             </tr>

// // //             {discount > 0 && (
// // //               <tr>
// // //                 <td style={{ padding: '3pt 6pt', textAlign: 'right', color: '#047857', fontWeight: '600' }}>
// // //                   Promotional Discount:
// // //                 </td>
// // //                 <td className="num" style={{ padding: '3pt 6pt', color: '#047857', fontWeight: '600' }}>
// // //                   −{money(discount, booking.currency)}
// // //                 </td>
// // //               </tr>
// // //             )}

// // //             {taxes.map((tax, index) => (
// // //               <tr key={index}>
// // //                 <td style={{ padding: '3pt 6pt', textAlign: 'right', color: '#4b5563' }}>{tax.displayName || tax.code || 'Recorded tax'}:</td>
// // //                 <td className="num" style={{ padding: '3pt 6pt', color: '#4b5563' }}>{money(tax.taxAmount, booking.currency)}</td>
// // //               </tr>
// // //             ))}

// // //             <tr>
// // //               <td
// // //                 style={{
// // //                   padding: '6pt 6pt 4pt',
// // //                   textAlign: 'right',
// // //                   fontWeight: '800',
// // //                   fontSize: '10.5pt',
// // //                   borderTop: '1.5pt solid #000000',
// // //                   color: '#000000',
// // //                 }}
// // //               >
// // //                 Total:
// // //               </td>
// // //               <td
// // //                 className="num"
// // //                 style={{
// // //                   padding: '6pt 6pt 4pt',
// // //                   fontWeight: '800',
// // //                   fontSize: '11pt',
// // //                   borderTop: '1.5pt solid #000000',
// // //                   color: '#000000',
// // //                 }}
// // //               >
// // //                 {money(grandTotal, booking.currency)}
// // //               </td>
// // //             </tr>
// // //           </tbody>
// // //         </table>
// // //       </div>

// // //       </> : <div className="avoid-break" style={{ border: '1px solid #e5e7eb', padding: '10pt', marginBottom: '8pt' }}>
// // //         <div style={{ fontWeight: 700 }}>{guest.villaName} · {nights} night(s)</div>
// // //         <div style={{ marginTop: '5pt' }}>Recorded reservation total: <strong>{grandTotal == null ? 'Unavailable' : money(grandTotal, booking.currency)}</strong></div>
// // //         <div style={{ marginTop: '5pt', fontSize: '8pt' }}>Reservation summary only. Itemized charges are unavailable or require reconciliation. Do not use this summary as an itemized tax invoice.</div>
// // //       </div>}

// // //       {/* 8. Guest Special Requests Box (If any) */}
// // //       {guest.specialRequests && (
// // //         <div
// // //           className="avoid-break"
// // //           style={{
// // //             borderLeft: '2.5pt solid #000000',
// // //             backgroundColor: '#f9fafb',
// // //             padding: '5pt 8pt',
// // //             marginBottom: '7pt',
// // //             fontSize: '7.8pt',
// // //             color: '#1f2937',
// // //           }}
// // //         >
// // //           <span style={{ fontWeight: '700', textTransform: 'uppercase', fontSize: '7pt', letterSpacing: '0.05em' }}>
// // //             Guest Special Requests &amp; Preferences:{' '}
// // //           </span>
// // //           &ldquo;{guest.specialRequests}&rdquo;
// // //         </div>
// // //       )}

// // //       {/* 9. Thank You Notice & Terms */}
// // //       <div className="avoid-break" style={{ fontSize: '8pt', color: '#374151', lineHeight: 1.45, marginBottom: '6pt' }}>
// // //         <div>
// // //           Thank you for choosing Aviora Resort. Please present this invoice or photo identification upon arrival at Sanctuary Reception.
// // //         </div>
// // //         <div style={{ marginTop: '2pt', fontSize: '7.6pt', color: '#4b5563' }}>
// // //           <span style={{ fontWeight: '700' }}>Cancellation Policy: </span>
// // //           {booking.isRefundable !== false
// // //             ? booking.cancellationDeadline
// // //               ? `Complimentary cancellation permitted until ${stamp(booking.cancellationDeadline)}. Later changes incur full rate.`
// // //               : 'Complimentary cancellation permitted prior to check-in.'
// // //             : 'Non-refundable rate plan. Changes or cancellations are subject to full stay forfeiture.'}
// // //         </div>
// // //       </div>

// // //       {/* 10. Bottom Blocks (Matching Image 3!) */}
// // //       <InvoiceFooterBlocks
// // //         paymentMethod={
// // //           booking.payment?.method === 'card'
// // //             ? 'Credit / Debit Card'
// // //             : booking.payment?.method === 'resort' ? 'Pay at Resort' : 'Payment method unavailable'
// // //         }
// // //         paymentAccount={
// // //           booking.payment?.status === 'Paid' ? 'Receipt recorded' : 'Payment not confirmed'
// // //         }
// // //         status={booking.payment?.status || 'Payment not confirmed'}
// // //         currency={booking.currency || 'LKR'}
// // //         reference={booking.referenceId}
// // //         signatoryTitle="Front Desk & Cashier Auditing"
// // //       />
// // //     </>
// // //   );
// // // }

// // // /* --------------------------------------------------------------------------
// // //    Document 2: StayInvoice / Accounting Tax Invoice for Admin
// // //    -------------------------------------------------------------------------- */

// // // function StayInvoice({ booking }) {
// // //   const currentUser = useSelector(selectCurrentUser);
// // //   const guest = resolveGuestDetails(booking, currentUser);
// // //   const nights = Number(booking.nights) || 1;

// // //   const roomBase = Number(booking.roomSubtotal) || Number(booking.finalTotal) || 0;
// // //   const addons = booking.addons || [];
// // //   const discount = Number(booking.discountAmount) || 0;
// // //   const netSubtotal = Number(booking.netSubtotal) || (roomBase - discount);
// // //   const finalTotal = Number(booking.finalTotal) || netSubtotal;

// // //   let rowCounter = 1;

// // //   return (
// // //     <>
// // //       <InvoiceHeader documentTitle="TAX INVOICE" documentSubtitle="CERTIFIED CORPORATE TAX INVOICE · SRI LANKA" />

// // //       <InvoiceMetaBanner
// // //         reference={booking.referenceId}
// // //         date={shortDate(new Date().toISOString())}
// // //         status={booking.status || 'Settled'}
// // //         labelPrefix="Tax Invoice No:"
// // //       />

// // //       <InvoiceParties guest={guest} reference={booking.referenceId} />

// // //       <StayScheduleBar
// // //         checkIn={booking.checkIn}
// // //         checkOut={booking.checkOut}
// // //         nights={nights}
// // //         bedding={guest.bedConfig}
// // //         adults={booking.adults}
// // //         children={booking.children}
// // //         villaName={guest.villaName}
// // //       />

// // //       <div
// // //         className="avoid-break"
// // //         style={{
// // //           fontSize: '10.5pt',
// // //           fontWeight: '800',
// // //           color: '#000000',
// // //           marginBottom: '5pt',
// // //         }}
// // //       >
// // //         Itemized Hospitality &amp; Accommodation Charges:
// // //       </div>

// // //       <table className="avoid-break" style={{ width: '100%', marginBottom: '6pt' }}>
// // //         <thead>
// // //           <tr style={{ backgroundColor: '#000000', color: '#ffffff' }}>
// // //             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '6%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // //               No
// // //             </th>
// // //             <th style={{ padding: '6pt 8pt', textAlign: 'left', width: '46%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // //               Service Description
// // //             </th>
// // //             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '14%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // //               Duration
// // //             </th>
// // //             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // //               Unit Rate
// // //             </th>
// // //             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // //               Total
// // //             </th>
// // //           </tr>
// // //         </thead>
// // //         <tbody>
// // //           <tr>
// // //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
// // //               {rowCounter++}
// // //             </td>
// // //             <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // //               <div style={{ fontWeight: '700', color: '#000000' }}>{guest.villaName} — {guest.ratePlanName}</div>
// // //               <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>
// // //                 Folio stay: {shortDate(booking.checkIn)} to {shortDate(booking.checkOut)}
// // //               </div>
// // //             </td>
// // //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
// // //               {nights} Night{nights === 1 ? '' : 's'}
// // //             </td>
// // //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // //               {money(roomBase / nights, booking.currency)}
// // //             </td>
// // //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
// // //               {money(roomBase, booking.currency)}
// // //             </td>
// // //           </tr>

// // //           {addons.map((a) => (
// // //             <tr key={a.id || a.name}>
// // //               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
// // //                 {rowCounter++}
// // //               </td>
// // //               <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // //                 <div style={{ fontWeight: '700', color: '#000000' }}>{a.name}</div>
// // //                 <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>{a.chargeBasis}</div>
// // //               </td>
// // //               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
// // //                 {a.quantity || 1}
// // //               </td>
// // //               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // //                 {money(a.unitPrice, booking.currency)}
// // //               </td>
// // //               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
// // //                 {money(a.lineTotal, booking.currency)}
// // //               </td>
// // //             </tr>
// // //           ))}

// // //           {discount > 0 && (
// // //             <tr>
// // //               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
// // //                 {rowCounter++}
// // //               </td>
// // //               <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', color: '#047857' }}>
// // //                 Promotional Discount ({booking.promoCode})
// // //               </td>
// // //               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', color: '#047857' }}>—</td>
// // //               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', color: '#047857' }}>−{booking.promoDiscountPct}%</td>
// // //               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700', color: '#047857' }}>
// // //                 −{money(discount, booking.currency)}
// // //               </td>
// // //             </tr>
// // //           )}
// // //         </tbody>
// // //       </table>

// // //       {/* Tax Cascade Breakdown */}
// // //       <div className="avoid-break" style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8pt' }}>
// // //         <table style={{ width: '48%', borderCollapse: 'collapse', fontSize: '8.8pt' }}>
// // //           <tbody>
// // //             <tr>
// // //               <td style={{ padding: '3pt 6pt', textAlign: 'right', fontWeight: '600' }}>Net Subtotal:</td>
// // //               <td className="num" style={{ padding: '3pt 6pt', fontWeight: '600' }}>
// // //                 {money(netSubtotal, booking.currency)}
// // //               </td>
// // //             </tr>

// // //             {booking.taxes?.map((t) => (
// // //               <tr key={t.code || t.displayName}>
// // //                 <td style={{ padding: '2.5pt 6pt', textAlign: 'right', color: '#4b5563' }}>
// // //                   {t.displayName} ({t.percentage}%):
// // //                 </td>
// // //                 <td className="num" style={{ padding: '2.5pt 6pt', color: '#4b5563' }}>
// // //                   {money(t.taxAmount, booking.currency)}
// // //                 </td>
// // //               </tr>
// // //             ))}

// // //             <tr>
// // //               <td
// // //                 style={{
// // //                   padding: '6pt 6pt 4pt',
// // //                   textAlign: 'right',
// // //                   fontWeight: '800',
// // //                   fontSize: '10.5pt',
// // //                   borderTop: '1.5pt solid #000000',
// // //                   color: '#000000',
// // //                 }}
// // //               >
// // //                 Total Folio Balance:
// // //               </td>
// // //               <td
// // //                 className="num"
// // //                 style={{
// // //                   padding: '6pt 6pt 4pt',
// // //                   fontWeight: '800',
// // //                   fontSize: '11pt',
// // //                   borderTop: '1.5pt solid #000000',
// // //                   color: '#000000',
// // //                 }}
// // //               >
// // //                 {money(finalTotal, booking.currency)}
// // //               </td>
// // //             </tr>
// // //           </tbody>
// // //         </table>
// // //       </div>

// // //       <div className="avoid-break" style={{ fontSize: '7.8pt', color: '#4b5563', marginBottom: '8pt' }}>
// // //         This is an official certified tax invoice generated electronically by Aviora Central Financial Accounting. Valid without physical rubber seal.
// // //       </div>

// // //       <InvoiceFooterBlocks
// // //         paymentMethod={
// // //           booking.payment?.method === 'card'
// // //             ? 'Credit / Debit Card'
// // //             : booking.payment?.method === 'resort' ? 'Pay at Resort' : 'Payment method unavailable'
// // //         }
// // //         paymentAccount={booking.payment?.status === 'Paid' ? 'Receipt recorded' : 'Payment not confirmed'}
// // //         status={booking.payment?.status === "Paid" ? "Payment recorded" : booking.payment?.status === "Unverified" ? "Payment unverified" : "Payment not confirmed"}
// // //         currency={booking.currency || 'LKR'}
// // //         reference={booking.referenceId}
// // //         signatoryTitle="Corporate Financial Controller"
// // //       />
// // //     </>
// // //   );
// // // }

// // // /* --------------------------------------------------------------------------
// // //    Document 3: TableVoucher / Restaurant Dining Reservation Invoice
// // //    -------------------------------------------------------------------------- */

// // // function voucherZoom(table) {
// // //   if (!table) return 1;
// // //   const length = [table.guestName, table.email, table.venueName, table.occasion,
// // //     table.dietaryNotes, table.specialRequests].reduce((n, v) => n + (v?.length || 0), 0);
// // //   return length > 340 ? 0.9 : length > 220 ? 0.95 : 1;
// // // }

// // // function TableVoucher({ table, isAdmin = false }) {
// // //   const currentUser = useSelector(selectCurrentUser);
// // //   // Never use the signed-in employee as the guest on a printed voucher.
// // //   const dining = resolveDiningDetails(table, isAdmin ? null : currentUser);

// // //   // A paid voucher describes the completed payment, independently of table turnover.
// // //   const invoiceStatus = table.invoiceDate ? 'Completed' : table.status || 'Confirmed';
// // //   const guest = {
// // //     name: dining.name,
// // //     email: dining.email,
// // //     phone: dining.phone,
// // //     country: table.country || 'Valued Dining Guest',
// // //   };

// // //   return (
// // //     <>
// // //       {/* 1. Header */}
// // //       <InvoiceHeader documentTitle="INVOICE" documentSubtitle="RESTAURANT &amp; LAGOON DINING SANCTUARY · SRI LANKA" />

// // //       {/* 2. Reference & Date Block */}
// // //       <InvoiceMetaBanner
// // //         reference={table.referenceId}
// // //         date={table.invoiceDate
// // //           ? table.invoiceDate.split('-').reverse().join('/')
// // //           : shortDate(new Date().toISOString())}
// // //         status={invoiceStatus}
// // //         labelPrefix="Invoice Number:"
// // //       />

// // //       {/* 3. FROM & TO Dossier */}
// // //       <InvoiceParties guest={guest} reference={table.referenceId} />

// // //       {/* 4. Dining Schedule Strip (Professional Enhancement) */}
// // //       <DiningScheduleBar
// // //         venueName={dining.venueName}
// // //         date={table.date}
// // //         time={table.time}
// // //         partySize={table.partySize}
// // //         occasion={table.occasion}
// // //       />

// // //       {/* 5. Section Heading strictly like Image 3 */}
// // //       <div
// // //         className="avoid-break"
// // //         style={{
// // //           fontSize: '10.5pt',
// // //           fontWeight: '800',
// // //           color: '#000000',
// // //           marginBottom: '5pt',
// // //         }}
// // //       >
// // //         Description of Dining &amp; Table Reservation Services:
// // //       </div>

// // //       {/* 6. Itemized Services Table */}
// // //       <table className="avoid-break" style={{ width: '100%', marginBottom: '6pt' }}>
// // //         <thead>
// // //           <tr style={{ backgroundColor: '#000000', color: '#ffffff' }}>
// // //             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '6%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // //               No
// // //             </th>
// // //             <th style={{ padding: '6pt 8pt', textAlign: 'left', width: '46%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // //               Service Description
// // //             </th>
// // //             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '14%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // //               Sitting / Time
// // //             </th>
// // //             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // //               Party Size
// // //             </th>
// // //             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // //               Total
// // //             </th>
// // //           </tr>
// // //         </thead>
// // //         <tbody>
// // //           {/* Row 1: Restaurant Table Reservation */}
// // //           <tr>
// // //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
// // //               1
// // //             </td>
// // //             <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // //               <div style={{ fontWeight: '700', color: '#000000', fontSize: '9pt' }}>
// // //                 {dining.venueName} — Table Reservation
// // //               </div>
// // //               <div style={{ fontSize: '7.6pt', color: '#4b5563', marginTop: '1pt' }}>
// // //                 Dining Date: <span style={{ fontWeight: '600' }}>{longDate(table.date)}</span> · Sitting: {table.time}
// // //               </div>
// // //               <div style={{ fontSize: '7.2pt', color: '#6b7280' }}>
// // //                 {table.occasion ? `Occasion: ${table.occasion} · ` : ''}Atmosphere: Fine Dining &amp; Lagoon Deck
// // //               </div>
// // //             </td>
// // //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
// // //               {table.time}
// // //             </td>
// // //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // //               {table.partySize} Guest{table.partySize === 1 ? '' : 's'}
// // //             </td>
// // //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
// // //               Complimentary
// // //             </td>
// // //           </tr>

// // //           {/* Row 2: Guaranteed Table Service Cover */}
// // //           <tr>
// // //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
// // //               2
// // //             </td>
// // //             <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // //               <div style={{ fontWeight: '700', color: '#000000', fontSize: '8.8pt' }}>
// // //                 Chef&apos;s Culinary Cover &amp; Table Allocation
// // //               </div>
// // //               <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>
// // //                 Guaranteed table seating for {table.partySize} covers. Dining &amp; beverages settled directly at venue.
// // //               </div>
// // //             </td>
// // //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
// // //               During Sitting
// // //             </td>
// // //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // //               {table.partySize} Cover{table.partySize === 1 ? '' : 's'}
// // //             </td>
// // //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
// // //               Settled at Venue
// // //             </td>
// // //           </tr>
// // //         </tbody>
// // //       </table>

// // //       {/* 7. Summary / Financial Breakdown (Right-aligned, matching Image 3!) */}
// // //       <div className="avoid-break" style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8pt' }}>
// // //         <table style={{ width: '45%', borderCollapse: 'collapse', fontSize: '8.8pt' }}>
// // //           <tbody>
// // //             <tr>
// // //               <td style={{ padding: '3.5pt 6pt', textAlign: 'right', fontWeight: '600', color: '#374151' }}>
// // //                 Table Reservation Fee:
// // //               </td>
// // //               <td className="num" style={{ padding: '3.5pt 6pt', width: '50%', fontWeight: '600' }}>
// // //                 Rs. 0.00
// // //               </td>
// // //             </tr>

// // //             <tr>
// // //               <td style={{ padding: '3pt 6pt', textAlign: 'right', color: '#4b5563' }}>
// // //                 Advance Holding Deposit:
// // //               </td>
// // //               <td className="num" style={{ padding: '3pt 6pt', color: '#4b5563' }}>
// // //                 Rs. 0.00 (Waived)
// // //               </td>
// // //             </tr>

// // //             <tr>
// // //               <td
// // //                 style={{
// // //                   padding: '6pt 6pt 4pt',
// // //                   textAlign: 'right',
// // //                   fontWeight: '800',
// // //                   fontSize: '10.5pt',
// // //                   borderTop: '1.5pt solid #000000',
// // //                   color: '#000000',
// // //                 }}
// // //               >
// // //                 Total Due Online:
// // //               </td>
// // //               <td
// // //                 className="num"
// // //                 style={{
// // //                   padding: '6pt 6pt 4pt',
// // //                   fontWeight: '800',
// // //                   fontSize: '11pt',
// // //                   borderTop: '1.5pt solid #000000',
// // //                   color: '#000000',
// // //                 }}
// // //               >
// // //                 Rs. 0.00
// // //               </td>
// // //             </tr>
// // //           </tbody>
// // //         </table>
// // //       </div>

// // //       {/* 8. Dietary Requirements & Special Requests Box (If any) */}
// // //       {(table.dietaryNotes || table.specialRequests) && (
// // //         <div
// // //           className="avoid-break"
// // //           style={{
// // //             borderLeft: '2.5pt solid #000000',
// // //             backgroundColor: '#f9fafb',
// // //             padding: '5pt 8pt',
// // //             marginBottom: '7pt',
// // //             fontSize: '7.8pt',
// // //             color: '#1f2937',
// // //           }}
// // //         >
// // //           {table.dietaryNotes && (
// // //             <div style={{ marginBottom: table.specialRequests ? '3pt' : 0 }}>
// // //               <span style={{ fontWeight: '700', textTransform: 'uppercase', fontSize: '7pt', letterSpacing: '0.05em' }}>
// // //                 Dietary Requirements &amp; Allergen Advisory:{' '}
// // //               </span>
// // //               <span style={{ fontWeight: '600', color: '#991b1b' }}>{table.dietaryNotes}</span>
// // //             </div>
// // //           )}
// // //           {table.specialRequests && (
// // //             <div>
// // //               <span style={{ fontWeight: '700', textTransform: 'uppercase', fontSize: '7pt', letterSpacing: '0.05em' }}>
// // //                 Special Table Notes:{' '}
// // //               </span>
// // //               &ldquo;{table.specialRequests}&rdquo;
// // //             </div>
// // //           )}
// // //         </div>
// // //       )}

// // //       {/* 9. Thank You Notice & Terms */}
// // //       <div className="avoid-break" style={{ fontSize: '8pt', color: '#374151', lineHeight: 1.45, marginBottom: '6pt' }}>
// // //         <div>
// // //           Thank you for reserving a dining table at Aviora Resort. No advance deposit is taken; restaurant covers and refreshments are settled directly at the venue.
// // //         </div>
// // //         <div style={{ marginTop: '2pt', fontSize: '7.6pt', color: '#4b5563' }}>
// // //           <span style={{ fontWeight: '700' }}>Amendment Policy: </span>
// // //           {dining.venueName} requests {table.noticeHours || 4} hours notice for any amendments or cancellations.
// // //           {table.canCancel && table.cancellationDeadline && (
// // //             <span> (Complimentary cancellation allowed until {stamp(table.cancellationDeadline)}).</span>
// // //           )}
// // //         </div>
// // //       </div>

// // //       {/* 10. Bottom Blocks (Matching Image 3!) */}
// // //       <InvoiceFooterBlocks
// // //         paymentMethod="Settled Directly at Restaurant"
// // //         paymentAccount="No Online Deposit Required"
// // //         status={invoiceStatus}
// // //         currency="LKR"
// // //         reference={table.referenceId}
// // //         signatoryTitle="Maitre d' &amp; Restaurant Manager"
// // //       />
// // //     </>
// // //   );
// // // }

// // // /* --------------------------------------------------------------------------
// // //    Document 4: TableDocket / Kitchen & Service Pass Docket for Admin
// // //    -------------------------------------------------------------------------- */

// // // function TableDocket({ table }) {
// // //   const currentUser = useSelector(selectCurrentUser);
// // //   const dining = resolveDiningDetails(table, currentUser);

// // //   const guest = {
// // //     name: dining.name,
// // //     email: dining.email,
// // //     phone: dining.phone,
// // //     country: 'Resident / Dining Guest',
// // //   };

// // //   return (
// // //     <>
// // //       <InvoiceHeader documentTitle="SERVICE DOCKET" documentSubtitle="RESTAURANT SERVICE PASS &amp; KITCHEN BRIEFING" />

// // //       <InvoiceMetaBanner
// // //         reference={table.referenceId}
// // //         date={shortDate(new Date().toISOString())}
// // //         status={table.status || 'Active Pass'}
// // //         labelPrefix="Service Docket No:"
// // //       />

// // //       <InvoiceParties guest={guest} reference={table.referenceId} />

// // //       <DiningScheduleBar
// // //         venueName={dining.venueName}
// // //         date={table.date}
// // //         time={table.time}
// // //         partySize={table.partySize}
// // //         occasion={table.occasion}
// // //       />

// // //       <div
// // //         className="avoid-break"
// // //         style={{
// // //           fontSize: '10.5pt',
// // //           fontWeight: '800',
// // //           color: '#000000',
// // //           marginBottom: '5pt',
// // //         }}
// // //       >
// // //         Table Briefing &amp; Kitchen Pass Particulars:
// // //       </div>

// // //       <table className="avoid-break" style={{ width: '100%', marginBottom: '8pt' }}>
// // //         <thead>
// // //           <tr style={{ backgroundColor: '#000000', color: '#ffffff' }}>
// // //             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '6%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // //               No
// // //             </th>
// // //             <th style={{ padding: '6pt 8pt', textAlign: 'left', width: '46%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // //               Service Parameter
// // //             </th>
// // //             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '16%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // //               Scheduled Sitting
// // //             </th>
// // //             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '16%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // //               Cover Allocation
// // //             </th>
// // //             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '16%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// // //               Operational Status
// // //             </th>
// // //           </tr>
// // //         </thead>
// // //         <tbody>
// // //           <tr>
// // //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
// // //               1
// // //             </td>
// // //             <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // //               <div style={{ fontWeight: '700', color: '#000000' }}>{dining.venueName} Table Reservation</div>
// // //               <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>
// // //                 Guest: {dining.name} · Phone: {dining.phone}
// // //               </div>
// // //             </td>
// // //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
// // //               {table.time}
// // //             </td>
// // //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// // //               {table.partySize} Covers
// // //             </td>
// // //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
// // //               Ready for Pass
// // //             </td>
// // //           </tr>
// // //         </tbody>
// // //       </table>

// // //       {table.dietaryNotes && (
// // //         <div
// // //           className="avoid-break"
// // //           style={{
// // //             border: '1.5pt solid #000000',
// // //             backgroundColor: '#fef2f2',
// // //             padding: '7pt 10pt',
// // //             marginBottom: '8pt',
// // //             borderRadius: '2pt',
// // //           }}
// // //         >
// // //           <div style={{ fontSize: '7.5pt', fontWeight: '800', color: '#991b1b', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
// // //             CRITICAL DIETARY REQUIREMENTS &amp; ALLERGIES — BRIEF EXECUTIVE CHEF
// // //           </div>
// // //           <div style={{ fontSize: '9.5pt', fontWeight: '700', color: '#111827', marginTop: '2pt' }}>
// // //             {table.dietaryNotes}
// // //           </div>
// // //         </div>
// // //       )}

// // //       {table.specialRequests && (
// // //         <div
// // //           className="avoid-break"
// // //           style={{
// // //             borderLeft: '2.5pt solid #000000',
// // //             backgroundColor: '#f9fafb',
// // //             padding: '5pt 8pt',
// // //             marginBottom: '8pt',
// // //             fontSize: '8pt',
// // //           }}
// // //         >
// // //           <span style={{ fontWeight: '700' }}>Guest Service Notes: </span>
// // //           {table.specialRequests}
// // //         </div>
// // //       )}

// // //       <InvoiceFooterBlocks
// // //         paymentMethod="Direct Restaurant Settlement"
// // //         paymentAccount={table.stayReference ? `Linked Stay: ${table.stayReference}` : 'Non-resident Table'}
// // //         status="Confirmed for Service"
// // //         currency="LKR"
// // //         reference={table.referenceId}
// // //         signatoryTitle="Executive Chef / Restaurant Lead"
// // //       />
// // //     </>
// // //   );
// // // }

// // // /* --------------------------------------------------------------------------
// // //    The print pipeline with requestAnimationFrame.
// // //    -------------------------------------------------------------------------- */

// // // // Browser print and the API's headless print job use the very same portal,
// // // // component, stylesheet and public logo. No separate document layout exists.
// // // function printDocumentPortal(node) {
// // //   return createPortal(
// // //     <>
// // //       <style>{PRINT_CSS}</style>
// // //       <div id="aviora-print-root" style={{ zoom: voucherZoom(node.props?.table) }}>
// // //         {node}
// // //       </div>
// // //     </>,
// // //     window.document.body,
// // //   );
// // // }

// // // function tableVoucherNode(table, isAdmin) {
// // //   return <TableVoucher table={table} isAdmin={isAdmin} />;
// // // }

// // // export function TableVoucherPrint({ table }) {
// // //   return printDocumentPortal(tableVoucherNode(table, true));
// // // }

// // // function waitForLogo(image) {
// // //   if (image.complete) return Promise.resolve(image.naturalWidth > 0);
// // //   return new Promise(resolve => {
// // //     const finish = () => {
// // //       image.removeEventListener('load', finish);
// // //       image.removeEventListener('error', finish);
// // //       resolve(image.naturalWidth > 0);
// // //     };
// // //     image.addEventListener('load', finish);
// // //     image.addEventListener('error', finish);
// // //     if (image.complete) finish();
// // //   });
// // // }

// // // export async function waitForTableVoucher(referenceId) {
// // //   const root = document.getElementById('aviora-print-root');
// // //   if (!root || !root.textContent.includes(referenceId)) return false;
// // //   const logo = root.querySelector('img');
// // //   if (!logo) return false;
// // //   try {
// // //     if (!(await waitForLogo(logo))) return false;
// // //     if (!logo.naturalWidth || !logo.naturalHeight) return false;

// // //     // Keep large original logos sharp at print size without attaching a multi-MB image.
// // //     // The source file stays in the frontend. Only this disposable print DOM is optimized.
// // //     const scale = 384 / Math.max(logo.naturalWidth, logo.naturalHeight);
// // //     if (scale < 1) {
// // //       const canvas = document.createElement('canvas');
// // //       canvas.width = Math.max(1, Math.round(logo.naturalWidth * scale));
// // //       canvas.height = Math.max(1, Math.round(logo.naturalHeight * scale));
// // //       const ctx = canvas.getContext('2d');
// // //       if (ctx) {
// // //         ctx.imageSmoothingEnabled = true;
// // //         ctx.imageSmoothingQuality = 'high';
// // //         ctx.drawImage(logo, 0, 0, canvas.width, canvas.height);
// // //         logo.src = canvas.toDataURL('image/png');
// // //         if (!(await waitForLogo(logo))) return false;
// // //       }
// // //     }
// // //     await document.fonts.ready;
// // //     return root.isConnected && root.getBoundingClientRect().height > 0 && logo.naturalWidth > 0;
// // //   } catch {
// // //     return false;
// // //   }
// // // }

// // // export function usePrintDocument() {
// // //   const [printing, setPrinting] = useState(false);
// // //   const [document_, setDocument] = useState(null);

// // //   const print = useCallback((node) => {
// // //     setDocument(node);
// // //     setPrinting(true);

// // //     // Two frames: one for React to commit the portal, one for the browser to
// // //     // lay it out. Calling print() in the same tick prints an empty sheet.
// // //     requestAnimationFrame(() => {
// // //       requestAnimationFrame(async () => {
// // //         // Wait briefly for the original logo, also on a cold mobile browser.
// // //         const logo = window.document.querySelector('#aviora-print-root img');
// // //         if (logo?.decode) {
// // //           await Promise.race([
// // //             logo.decode().catch(() => undefined),
// // //             new Promise(resolve => window.setTimeout(resolve, 2500)),
// // //           ]);
// // //         }
// // //         window.print();
// // //         setPrinting(false);
// // //         // Left mounted briefly so Safari, which returns from print()
// // //         // asynchronously, still has the node.
// // //         setTimeout(() => setDocument(null), 800);
// // //       });
// // //     });
// // //   }, []);

// // //   const portal = useMemo(
// // //     () => document_ ? printDocumentPortal(document_) : null,
// // //     [document_],
// // //   );

// // //   return { print, printing, portal };
// // // }

// // // /**
// // //  * Action Buttons for triggering document print / PDF download.
// // //  * Default guest button is renamed to "PDF Invoice" to match user expectations.
// // //  */
// // // export function DocumentButtons({
// // //   voucher,
// // //   invoice,
// // //   isAdmin = false,
// // //   compact = false,
// // //   voucherLabel = 'PDF Invoice',
// // // }) {
// // //   const { print, printing, portal } = usePrintDocument();

// // //   const size = compact ? 12 : 13;
// // //   const base = compact
// // //     ? 'px-2.5 py-1.5 rounded-lg text-[10px]'
// // //     : 'px-3.5 py-2 rounded-xl text-[11px]';

// // //   return (
// // //     <>
// // //       <div className="flex items-center gap-1.5">
// // //         <button
// // //           type="button"
// // //           onClick={() => print(voucher)}
// // //           disabled={printing}
// // //           title="Open official invoice. Choose Save as PDF in the print dialog to download."
// // //           className={`${base} bg-white border border-primary/30 text-deep-wood font-bold uppercase tracking-wider hover:bg-primary/5 transition-colors cursor-pointer shadow-xs flex items-center gap-1.5 disabled:opacity-50`}
// // //         >
// // //           {printing ? (
// // //             <Loader2 size={size} className="animate-spin" />
// // //           ) : (
// // //             <FileText size={size} className="text-primary" />
// // //           )}
// // //           {voucherLabel}
// // //         </button>

// // //         {/* {isAdmin && invoice && (
// // //           <button
// // //             type="button"
// // //             onClick={() => print(invoice)}
// // //             disabled={printing}
// // //             title="Print the certified tax invoice"
// // //             className={`${base} bg-deep-wood hover:bg-deep-wood/90 text-sand font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-xs flex items-center gap-1.5 disabled:opacity-50`}
// // //           >
// // //             <Printer size={size} />
// // //             Tax Invoice
// // //           </button>
// // //         )} */}
// // //       </div>

// // //       {portal}
// // //     </>
// // //   );
// // // }

// // // /** Convenience wrappers so callers do not assemble the templates themselves. */
// // // function AdminStayDocuments({ booking, compact }) {
// // //   const { print, printing, portal } = usePrintDocument();
// // //   const [getDetails, { isFetching }] = roomsApi.endpoints.getAdminBooking.useLazyQuery();
// // //   const [preparing, setPreparing] = useState(false);
// // //   const open = async () => {
// // //     if (preparing || printing || isFetching) return;
// // //     setPreparing(true);
// // //     try {
// // //       const full = await getDetails(booking.referenceId, false).unwrap();
// // //       if (!full || full.referenceId !== booking.referenceId) throw new Error('Invalid booking details');
// // //       print(<StayVoucher booking={full} isAdmin />);
// // //     } catch {
// // //       print(<StayVoucher booking={booking} isAdmin summaryOnly />);
// // //     } finally { setPreparing(false); }
// // //   };
// // //   const base = compact ? 'px-2.5 py-1.5 rounded-lg text-[10px]' : 'px-3.5 py-2 rounded-xl text-[11px]';
// // //   return <><button type="button" onClick={open} disabled={preparing || printing || isFetching}
// // //     title="Open the original invoice print preview. Choose Save as PDF to download."
// // //     className={`${base} bg-white border border-primary/30 text-deep-wood font-bold uppercase tracking-wider hover:bg-primary/5 transition-colors cursor-pointer shadow-xs flex items-center gap-1.5 disabled:opacity-50`}>
// // //     {preparing || printing || isFetching ? <Loader2 size={compact ? 12 : 13} className="animate-spin" /> : <FileText size={compact ? 12 : 13} className="text-primary" />} PDF Invoice
// // //   </button>{portal}</>;
// // // }

// // // export function StayDocuments({ booking, isAdmin = false, compact = false }) {
// // //   if (!booking) return null;
// // //   if (isAdmin) return <AdminStayDocuments booking={booking} compact={compact} />;

// // //   return (
// // //     <DocumentButtons
// // //       voucher={<StayVoucher booking={booking} />}
// // //       invoice={<StayInvoice booking={booking} />}
// // //       isAdmin={isAdmin}
// // //       compact={compact}
// // //       voucherLabel="PDF Invoice"
// // //     />
// // //   );
// // // }

// // // export function TableDocuments({ table, isAdmin = false, compact = false }) {
// // //   if (!table) return null;

// // //   return (
// // //     <DocumentButtons
// // //       voucher={tableVoucherNode(table, isAdmin)}
// // //       invoice={<TableDocket table={table} />}
// // //       isAdmin={isAdmin}
// // //       compact={compact}
// // //       voucherLabel="Table Voucher"
// // //     />
// // //   );
// // // }


// // import { useCallback, useMemo, useState, useEffect, useId, useRef } from 'react';
// // import { createPortal } from 'react-dom';
// // import { useSelector } from 'react-redux';
// // import { FileText, Printer, Loader2 } from 'lucide-react';
// // import { selectCurrentUser } from '../../features/auth/authSlice';
// // import { roomsApi } from '../../features/rooms/roomsApi';

// // /* --------------------------------------------------------------------------
// //    Executive-Grade Printable Invoices & Documents for Aviora Resort.

// //    Documents:
// //      1. StayVoucher   - Guest Villa Booking Invoice & Confirmation Folio.
// //      2. StayInvoice   - Certified Accounting Tax Invoice for Villa Stays.
// //      3. TableVoucher  - Restaurant Dining Reservation Invoice & Confirmation Folio.
// //      4. TableDocket   - Service Pass & Maitre d' Kitchen Docket.

// //    Structure adheres strictly to the modern corporate invoice standard:
// //      - Top Header with Official Logo, Resort Name & giant INVOICE title
// //      - High-contrast Black Reference & Date block
// //      - Clean 2-column FROM (Resort) and TO (Guest) dossiers
// //      - Schedule Highlights Strip (Arrival, Departure, Duration, Allocation)
// //      - Formal "Description of ... Services:" heading
// //      - Itemized table with solid black header and light-bordered grid
// //      - Right-aligned Financial Breakdown (Subtotal, Service Charge, Taxes, Total)
// //      - Guest Special Requests & Dietary Advisory section
// //      - Payment Arrangement block in solid black box (bottom-left)
// //      - Official Authorized Signatory line & Verification Seal (bottom-center)
// //      - Clean Contact Info with inline SVG icons (bottom-right)
// //    -------------------------------------------------------------------------- */

// // const money = (value, currency = 'LKR') =>
// //   `${currency === 'LKR' ? 'Rs. ' : ''}${Number(value ?? 0).toLocaleString(undefined, {
// //     minimumFractionDigits: 2,
// //     maximumFractionDigits: 2,
// //   })}`;

// // const longDate = (iso) => {
// //   if (!iso) return '—';
// //   const d = new Date(iso);
// //   if (Number.isNaN(d.getTime())) return iso;
// //   return d.toLocaleDateString('en-GB', {
// //     weekday: 'short',
// //     day: 'numeric',
// //     month: 'long',
// //     year: 'numeric',
// //   });
// // };

// // const stamp = (iso) => {
// //   if (!iso) return '—';
// //   const d = new Date(iso);
// //   if (Number.isNaN(d.getTime())) return iso;
// //   return d.toLocaleString('en-GB', {
// //     day: 'numeric',
// //     month: 'short',
// //     year: 'numeric',
// //     hour: '2-digit',
// //     minute: '2-digit',
// //   });
// // };

// // const shortDate = (iso) => {
// //   if (!iso) return '—';
// //   const d = new Date(iso);
// //   if (Number.isNaN(d.getTime())) return iso;
// //   return d.toLocaleDateString('en-GB', {
// //     day: '2-digit',
// //     month: '2-digit',
// //     year: 'numeric',
// //   });
// // };

// // /**
// //  * Robust helper to resolve guest information from any shape of booking object.
// //  */
// // function resolveGuestDetails(booking, currentUser) {
// //   const g = booking?.guest || booking?.guestInfo || booking?.user || {};

// //   const fName = g.firstName || booking?.firstName || currentUser?.firstName || '';
// //   const lName = g.lastName || booking?.lastName || currentUser?.lastName || '';
// //   let name = `${fName} ${lName}`.trim();
// //   if (!name) {
// //     name =
// //       g.fullName ||
// //       g.name ||
// //       g.guestName ||
// //       booking?.guestName ||
// //       booking?.fullName ||
// //       currentUser?.name ||
// //       'Valued Guest';
// //   }

// //   const email =
// //     g.email ||
// //     booking?.guestEmail ||
// //     booking?.email ||
// //     booking?.userEmail ||
// //     currentUser?.email ||
// //     'Not provided';

// //   const phone =
// //     g.phone ||
// //     g.telephone ||
// //     g.phoneNumber ||
// //     booking?.guestPhone ||
// //     booking?.phone ||
// //     booking?.telephone ||
// //     booking?.phoneNumber ||
// //     currentUser?.phone ||
// //     currentUser?.phoneNumber ||
// //     'Not provided';

// //   const country = g.country || booking?.country || currentUser?.country || '';

// //   const bedConfig =
// //     booking?.bedConfiguration ||
// //     booking?.bedPreference ||
// //     g.bedPreference ||
// //     g.bedConfiguration ||
// //     'Not specified';

// //   const villaName =
// //     booking?.villaName ||
// //     booking?.villa?.name ||
// //     booking?.roomName ||
// //     'Not specified';

// //   const ratePlanName =
// //     booking?.ratePlanName ||
// //     booking?.ratePlan?.name ||
// //     booking?.ratePlan ||
// //     'Not specified';

// //   const specialRequests = g.specialRequests || booking?.specialRequests || '';

// //   return {
// //     name,
// //     firstName: fName,
// //     lastName: lName,
// //     email,
// //     phone,
// //     country,
// //     bedConfig,
// //     villaName,
// //     ratePlanName,
// //     specialRequests,
// //   };
// // }

// // function resolveDiningDetails(table, currentUser) {
// //   const name =
// //     table?.guestName ||
// //     table?.name ||
// //     table?.fullName ||
// //     currentUser?.name ||
// //     `${currentUser?.firstName || ''} ${currentUser?.lastName || ''}`.trim() ||
// //     'Valued Guest';

// //   const email =
// //     table?.email ||
// //     table?.guestEmail ||
// //     currentUser?.email ||
// //     'reservations@aviora.com';

// //   const phone =
// //     table?.phone ||
// //     table?.telephone ||
// //     table?.phoneNumber ||
// //     currentUser?.phone ||
// //     '+94 11 000 0000';

// //   const venueName =
// //     table?.venueName ||
// //     table?.restaurantName ||
// //     'The Pool Brasserie';

// //   return {
// //     name,
// //     email,
// //     phone,
// //     venueName,
// //   };
// // }

// // /* --------------------------------------------------------------------------
// //    The print stylesheet.
// //    Optimized for crisp A4 rendering, high-contrast monochrome printing,
// //    and executive typography.
// //    -------------------------------------------------------------------------- */
// // const PRINT_CSS = `
// //   @page {
// //     size: A4;
// //     margin: 10mm 12mm;
// //   }

// //   #aviora-print-root {
// //     display: none;
// //   }

// //   @media print {
// //     html, body {
// //       background: #ffffff !important;
// //       color: #000000 !important;
// //       -webkit-print-color-adjust: exact !important;
// //       print-color-adjust: exact !important;
// //     }
// //     body > *:not(#aviora-print-root) {
// //       display: none !important;
// //     }
// //     #aviora-print-root {
// //       display: block !important;
// //       width: 100% !important;
// //       margin: 0 !important;
// //       padding: 0 !important;
// //       -webkit-print-color-adjust: exact !important;
// //       print-color-adjust: exact !important;
// //     }
// //     .avoid-break {
// //       break-inside: avoid !important;
// //       page-break-inside: avoid !important;
// //     }
// //   }

// //   #aviora-print-root {
// //     font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
// //     color: #111827;
// //     font-size: 8.8pt;
// //     line-height: 1.42;
// //     background-color: #ffffff;
// //     max-width: 100%;
// //     box-sizing: border-box;
// //     overflow-wrap: anywhere;
// //   }

// //   #aviora-print-root table {
// //     width: 100%;
// //     border-collapse: collapse;
// //   }

// //   #aviora-print-root .num {
// //     text-align: right;
// //     font-variant-numeric: tabular-nums;
// //   }

// //   #aviora-print-root .border-box {
// //     box-sizing: border-box;
// //   }
// // `;

// // /* --------------------------------------------------------------------------
// //    Shared Modular Sub-components for Invoices
// //    -------------------------------------------------------------------------- */

// // /**
// //  * Top Header matching the reference structure:
// //  * Left: Logo image + Company Name + Subtitle
// //  * Right: Giant "INVOICE" Title
// //  */
// // function InvoiceHeader({ documentTitle = 'INVOICE', documentSubtitle = 'SANCTUARY OF GRANDEUR · SRI LANKA' }) {
// //   return (
// //     <div className="avoid-break av-room-header" style={{ marginBottom: '8pt' }}>
// //       <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
// //         {/* Left: Brand Identity */}
// //         <div style={{ display: 'flex', alignItems: 'center', gap: '10pt' }}>
// //           <img
// //             src="/assets/logo/Aviora Resort Logo - Without Background.png"
// //             alt="Aviora Resort"
// //             style={{
// //               height: '42pt',
// //               width: 'auto',
// //               maxWidth: '65pt',
// //               objectFit: 'contain',
// //               display: 'block',
// //             }}
// //             onError={(e) => {
// //               // Fallback monogram if image asset is unavailable
// //               e.currentTarget.style.display = 'none';
// //               const fb = e.currentTarget.nextSibling;
// //               if (fb) fb.style.display = 'flex';
// //             }}
// //           />
// //           {/* Fallback emblem */}
// //           <div
// //             style={{
// //               display: 'none',
// //               width: '36pt',
// //               height: '36pt',
// //               backgroundColor: '#000000',
// //               color: '#ffffff',
// //               borderRadius: '4pt',
// //               alignItems: 'center',
// //               justifyContent: 'center',
// //               fontWeight: '900',
// //               fontFamily: 'Georgia, serif',
// //               fontSize: '14pt',
// //             }}
// //           >
// //             AV
// //           </div>

// //           <div>
// //             <div
// //               style={{
// //                 fontSize: '19pt',
// //                 fontWeight: '800',
// //                 letterSpacing: '-0.02em',
// //                 lineHeight: 1.1,
// //                 color: '#000000',
// //               }}
// //             >
// //               Aviora Resort
// //             </div>
// //             <div
// //               style={{
// //                 fontSize: '6.5pt',
// //                 letterSpacing: '0.22em',
// //                 textTransform: 'uppercase',
// //                 color: '#4b5563',
// //                 fontWeight: '700',
// //                 marginTop: '2pt',
// //               }}
// //             >
// //               {documentSubtitle}
// //             </div>
// //           </div>
// //         </div>

// //         {/* Right: Giant Document Title */}
// //         <div style={{ textAlign: 'right' }}>
// //           <div
// //             style={{
// //               fontSize: '28pt',
// //               fontWeight: '900',
// //               letterSpacing: '0.04em',
// //               lineHeight: 1,
// //               color: '#000000',
// //               textTransform: 'uppercase',
// //             }}
// //           >
// //             {documentTitle}
// //           </div>
// //         </div>
// //       </div>

// //       {/* Horizontal Divider Line */}
// //       <div
// //         style={{
// //           borderBottom: '1.5pt solid #000000',
// //           marginTop: '8pt',
// //           marginBottom: '10pt',
// //         }}
// //       />
// //     </div>
// //   );
// // }

// // /**
// //  * Invoice Number, Date & Status Block matching reference image:
// //  * Solid black box on the right with Invoice Number & Date.
// //  * Credentials & License on the left.
// //  */
// // function InvoiceMetaBanner({ reference, date, status = 'Confirmed', labelPrefix = 'Invoice Number:' }) {
// //   return (
// //     <div
// //       className="avoid-break av-room-meta"
// //       style={{
// //         display: 'flex',
// //         justifyContent: 'space-between',
// //         alignItems: 'flex-start',
// //         marginBottom: '12pt',
// //       }}
// //     >
// //       {/* Left: Resort Tax & License Credentials */}
// //       <div style={{ fontSize: '7.8pt', color: '#4b5563', lineHeight: 1.5 }}>
// //         <div>
// //           <span style={{ fontWeight: '700', color: '#111827' }}>VAT / TIN Reg No: </span>
// //           AVI-VAT-9400281
// //         </div>
// //         <div>
// //           <span style={{ fontWeight: '700', color: '#111827' }}>SL Tourism License: </span>
// //           SLTDA/SQ/2026/0842
// //         </div>
// //         <div>
// //           <span style={{ fontWeight: '700', color: '#111827' }}>Folio Security Code: </span>
// //           AVI-{reference}-SEC
// //         </div>
// //       </div>

// //       {/* Right: Solid Black Badge */}
// //       <div
// //         style={{
// //           backgroundColor: '#000000',
// //           color: '#ffffff',
// //           borderRadius: '4pt',
// //           padding: '8pt 14pt',
// //           textAlign: 'left',
// //           minWidth: '175pt',
// //           boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
// //         }}
// //       >
// //         <div style={{ fontSize: '9pt', fontWeight: '700', marginBottom: '2pt', letterSpacing: '0.02em' }}>
// //           {labelPrefix} <span style={{ fontFamily: 'monospace', fontSize: '9.5pt' }}>{reference}</span>
// //         </div>
// //         <div style={{ fontSize: '8pt', opacity: 0.95 }}>
// //           Date: <span style={{ fontWeight: '600' }}>{date}</span>
// //         </div>
// //         <div style={{ fontSize: '8pt', opacity: 0.95, marginTop: '1pt' }}>
// //           Status: <span style={{ fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{status}</span>
// //         </div>
// //       </div>
// //     </div>
// //   );
// // }

// // /**
// //  * Two-column FROM / TO Dossier strictly matching reference structure.
// //  */
// // function InvoiceParties({ guest, reference }) {
// //   return (
// //     <div
// //       className="avoid-break av-room-party"
// //       style={{
// //         display: 'flex',
// //         justifyContent: 'space-between',
// //         gap: '24pt',
// //         marginBottom: '12pt',
// //       }}
// //     >
// //       {/* Left Column: FROM */}
// //       <div style={{ flex: 1 }}>
// //         <div
// //           style={{
// //             fontSize: '9.5pt',
// //             fontWeight: '800',
// //             color: '#000000',
// //             textTransform: 'uppercase',
// //             letterSpacing: '0.05em',
// //             marginBottom: '4pt',
// //           }}
// //         >
// //           FROM:
// //         </div>
// //         <div style={{ fontSize: '8.5pt', color: '#1f2937', lineHeight: 1.48 }}>
// //           <div style={{ fontWeight: '700', color: '#000000' }}>Aviora Resort &amp; Lagoon Sanctuary</div>
// //           <div>Bentota Coastal Reserve, Southern Province</div>
// //           <div>Post Code: 80500, Sri Lanka</div>
// //           <div>
// //             <span style={{ fontWeight: '600' }}>Phone:</span> +94 11 000 0000 / +94 91 223 4567
// //           </div>
// //           <div>
// //             <span style={{ fontWeight: '600' }}>Email:</span> reservations@aviora.com
// //           </div>
// //           <div>
// //             <span style={{ fontWeight: '600' }}>Web:</span> www.avioraresort.com
// //           </div>
// //         </div>
// //       </div>

// //       {/* Right Column: TO */}
// //       <div style={{ flex: 1 }}>
// //         <div
// //           style={{
// //             fontSize: '9.5pt',
// //             fontWeight: '800',
// //             color: '#000000',
// //             textTransform: 'uppercase',
// //             letterSpacing: '0.05em',
// //             marginBottom: '4pt',
// //           }}
// //         >
// //           TO:
// //         </div>
// //         <div style={{ fontSize: '8.5pt', color: '#1f2937', lineHeight: 1.48 }}>
// //           <div style={{ fontWeight: '700', fontSize: '9.5pt', color: '#000000' }}>{guest.name}</div>
// //           <div>{guest.country ? `Region / Country: ${guest.country}` : 'Valued International Guest'}</div>
// //           <div>
// //             <span style={{ fontWeight: '600' }}>Phone:</span> {guest.phone}
// //           </div>
// //           <div>
// //             <span style={{ fontWeight: '600' }}>Email:</span> {guest.email}
// //           </div>
// //           <div>
// //             <span style={{ fontWeight: '600' }}>Guest Folio:</span> G-{reference}
// //           </div>
// //         </div>
// //       </div>
// //     </div>
// //   );
// // }

// // /**
// //  * Key Reservation / Stay Schedule Bar (Professional Enhancement)
// //  */
// // function StayScheduleBar({ checkIn, checkOut, nights, bedding, adults, children, villaName }) {
// //   return (
// //     <div
// //       className="avoid-break av-room-schedule"
// //       style={{
// //         display: 'flex',
// //         border: '1px solid #d1d5db',
// //         borderRadius: '3pt',
// //         backgroundColor: '#f9fafb',
// //         padding: '7pt 10pt',
// //         marginBottom: '11pt',
// //         fontSize: '8.2pt',
// //       }}
// //     >
// //       <div style={{ flex: 1, borderRight: '1px solid #e5e7eb', paddingRight: '8pt' }}>
// //         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
// //           CHECK-IN (ARRIVAL)
// //         </div>
// //         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>{longDate(checkIn)}</div>
// //         <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>From 14:00 onwards</div>
// //       </div>

// //       <div style={{ flex: 1, borderRight: '1px solid #e5e7eb', padding: '0 8pt' }}>
// //         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
// //           CHECK-OUT (DEPARTURE)
// //         </div>
// //         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>{longDate(checkOut)}</div>
// //         <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>Until 12:00 noon</div>
// //       </div>

// //       <div style={{ flex: 1, borderRight: '1px solid #e5e7eb', padding: '0 8pt' }}>
// //         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
// //           STAY DURATION &amp; GUESTS
// //         </div>
// //         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>
// //           {nights} Night{nights === 1 ? '' : 's'} Total
// //         </div>
// //         <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>
// //           {adults || 1} Adult{(adults || 1) === 1 ? '' : 's'}
// //           {children ? `, ${children} Child${children === 1 ? '' : 'ren'}` : ''}
// //         </div>
// //       </div>

// //       <div style={{ flex: 1.1, paddingLeft: '8pt' }}>
// //         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
// //           VILLA &amp; BED ARRANGEMENT
// //         </div>
// //         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>{villaName}</div>
// //         <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>{bedding}</div>
// //       </div>
// //     </div>
// //   );
// // }

// // function DiningScheduleBar({ venueName, date, time, partySize, occasion }) {
// //   return (
// //     <div
// //       className="avoid-break"
// //       style={{
// //         display: 'flex',
// //         border: '1px solid #d1d5db',
// //         borderRadius: '3pt',
// //         backgroundColor: '#f9fafb',
// //         padding: '7pt 10pt',
// //         marginBottom: '11pt',
// //         fontSize: '8.2pt',
// //       }}
// //     >
// //       <div style={{ flex: 1, borderRight: '1px solid #e5e7eb', paddingRight: '8pt' }}>
// //         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
// //           DINING DATE
// //         </div>
// //         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>{longDate(date)}</div>
// //       </div>

// //       <div style={{ flex: 1, borderRight: '1px solid #e5e7eb', padding: '0 8pt' }}>
// //         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
// //           SITTING TIME
// //         </div>
// //         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>{time}</div>
// //       </div>

// //       <div style={{ flex: 1, borderRight: '1px solid #e5e7eb', padding: '0 8pt' }}>
// //         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
// //           PARTY SIZE (COVERS)
// //         </div>
// //         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>
// //           {partySize} Guest{partySize === 1 ? '' : 's'}
// //         </div>
// //       </div>

// //       <div style={{ flex: 1.2, paddingLeft: '8pt' }}>
// //         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
// //           VENUE &amp; OCCASION
// //         </div>
// //         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>{venueName}</div>
// //         <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>{occasion || 'Fine Dining & Lagoon Atmosphere'}</div>
// //       </div>
// //     </div>
// //   );
// // }

// // /**
// //  * Bottom Section strictly matching reference image:
// //  * Left: Solid black box for Payment Method
// //  * Center: Authorized Signature & Official Seal
// //  * Right: Contact details with icons
// //  */
// // function InvoiceFooterBlocks({
// //   paymentMethod,
// //   paymentAccount,
// //   status = 'Confirmed',
// //   currency = 'LKR',
// //   reference,
// //   signatoryTitle = 'Front Desk & Cashier Auditing',
// // }) {
// //   return (
// //     <div
// //       className="avoid-break av-room-footer"
// //       style={{
// //         display: 'flex',
// //         justifyContent: 'space-between',
// //         alignItems: 'flex-end',
// //         marginTop: '14pt',
// //         paddingTop: '8pt',
// //       }}
// //     >
// //       {/* Left: Solid Black Payment Block */}
// //       <div
// //         style={{
// //           backgroundColor: '#000000',
// //           color: '#ffffff',
// //           borderRadius: '3pt',
// //           padding: '8pt 14pt',
// //           fontSize: '8pt',
// //           lineHeight: 1.5,
// //           minWidth: '180pt',
// //         }}
// //       >
// //         <div style={{ fontWeight: '700', fontSize: '8.5pt' }}>
// //           Payment Method: <span style={{ fontWeight: '400' }}>{paymentMethod}</span>
// //         </div>
// //         {paymentAccount && (
// //           <div style={{ fontSize: '7.8pt', opacity: 0.9 }}>
// //             Account / Card: <span style={{ fontFamily: 'monospace' }}>{paymentAccount}</span>
// //           </div>
// //         )}
// //         <div style={{ fontSize: '7.8pt', opacity: 0.9 }}>
// //           Settlement Status: <span style={{ fontWeight: '700' }}>{status}</span> · {currency}
// //         </div>
// //       </div>

// //       {/* Center: Official Authorized Signatory Line & Digital Seal */}
// //       <div style={{ textAlign: 'center', minWidth: '130pt' }}>
// //         <div
// //           style={{
// //             borderBottom: '1px solid #9ca3af',
// //             width: '120pt',
// //             margin: '0 auto 4pt',
// //             height: '18pt',
// //             display: 'flex',
// //             alignItems: 'flex-end',
// //             justifyContent: 'center',
// //           }}
// //         >
// //           <span
// //             style={{
// //               fontFamily: 'Georgia, serif',
// //               fontStyle: 'italic',
// //               fontSize: '8pt',
// //               color: '#374151',
// //               letterSpacing: '0.04em',
// //             }}
// //           >
// //             Aviora Front Desk
// //           </span>
// //         </div>
// //         <div
// //           style={{
// //             fontSize: '6.5pt',
// //             fontWeight: '700',
// //             textTransform: 'uppercase',
// //             letterSpacing: '0.08em',
// //             color: '#4b5563',
// //           }}
// //         >
// //           Authorized Signatory
// //         </div>
// //         <div style={{ fontSize: '6pt', color: '#6b7280' }}>{signatoryTitle}</div>
// //       </div>

// //       {/* Right: Contact Information with Inline SVG Icons (Matching Image 3!) */}
// //       <div style={{ textAlign: 'right', fontSize: '8.2pt', color: '#111827', lineHeight: 1.6 }}>
// //         <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '5pt' }}>
// //           {/* Phone Icon */}
// //           <svg
// //             width="12"
// //             height="12"
// //             viewBox="0 0 24 24"
// //             fill="none"
// //             stroke="#000000"
// //             strokeWidth="2.2"
// //             strokeLinecap="round"
// //             strokeLinejoin="round"
// //           >
// //             <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
// //           </svg>
// //           <span style={{ fontWeight: '600' }}>+94 11 000 0000</span>
// //         </div>

// //         <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '5pt' }}>
// //           {/* Globe Icon */}
// //           <svg
// //             width="12"
// //             height="12"
// //             viewBox="0 0 24 24"
// //             fill="none"
// //             stroke="#000000"
// //             strokeWidth="2.2"
// //             strokeLinecap="round"
// //             strokeLinejoin="round"
// //           >
// //             <circle cx="12" cy="12" r="10" />
// //             <line x1="2" y1="12" x2="22" y2="12" />
// //             <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
// //           </svg>
// //           <span style={{ fontWeight: '500' }}>www.avioraresort.com</span>
// //         </div>

// //         <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '5pt' }}>
// //           {/* Mail Icon */}
// //           <svg
// //             width="12"
// //             height="12"
// //             viewBox="0 0 24 24"
// //             fill="none"
// //             stroke="#000000"
// //             strokeWidth="2.2"
// //             strokeLinecap="round"
// //             strokeLinejoin="round"
// //           >
// //             <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
// //             <polyline points="22,6 12,13 2,6" />
// //           </svg>
// //           <span style={{ color: '#4b5563' }}>reservations@aviora.com</span>
// //         </div>
// //       </div>
// //     </div>
// //   );
// // }

// // /* --------------------------------------------------------------------------
// //    Document 1: StayVoucher / Guest Villa Booking Invoice
// //    -------------------------------------------------------------------------- */

// // export function hasStayBreakdown(booking) {
// //   if (!booking || !Array.isArray(booking.addons) || !Array.isArray(booking.taxes)) return false;
// //   const { addons, taxes } = booking;
// //   const cents = (value) => Math.round(Number(value) * 100);
// //   return ['roomSubtotal', 'addonsTotal', 'discountAmount', 'netSubtotal', 'taxTotal', 'finalTotal'].every((k) => booking[k] != null && Number.isFinite(Number(booking[k]))) &&
// //     addons.every((a) => a?.lineTotal != null && Number.isFinite(Number(a.lineTotal))) && taxes.every((t) => t?.taxAmount != null && Number.isFinite(Number(t.taxAmount))) &&
// //     addons.reduce((sum, a) => sum + cents(a.lineTotal), 0) === cents(booking.addonsTotal) &&
// //     taxes.reduce((sum, t) => sum + cents(t.taxAmount), 0) === cents(booking.taxTotal) &&
// //     cents(booking.roomSubtotal) + cents(booking.addonsTotal) - cents(booking.discountAmount) === cents(booking.netSubtotal) &&
// //     cents(booking.netSubtotal) + cents(booking.taxTotal) === cents(booking.finalTotal);
// // }

// // export function StayVoucher({ booking, isAdmin = false, summaryOnly = false, settlement = null }) {
// //   const currentUser = useSelector(selectCurrentUser);
// //   const guest = resolveGuestDetails(booking, isAdmin ? null : currentUser);
// //   const nights = Number(booking.nights) || 1;

// //   const addons = Array.isArray(booking.addons) ? booking.addons : [];
// //   const taxes = Array.isArray(booking.taxes) ? booking.taxes : [];
// //   const total = Number(booking.finalTotal);
// //   const hasBreakdown = !summaryOnly && hasStayBreakdown(booking);
// //   const roomBase = hasBreakdown ? Number(booking.roomSubtotal) : 0;
// //   const unitNightRate = roomBase / nights;
// //   const addonsTotal = hasBreakdown ? Number(booking.addonsTotal) : 0;
// //   const subTotal = roomBase + addonsTotal;
// //   const discount = hasBreakdown ? Number(booking.discountAmount) : 0;
// //   const grandTotal = Number.isFinite(total) && booking.finalTotal != null ? total : null;

// //   let rowCounter = 1;

// //   return (
// //     <>
// //       {/* 1. Header */}
// //       <InvoiceHeader documentTitle={isAdmin ? "INVOICE" : "VOUCHER"} documentSubtitle="SANCTUARY OF GRANDEUR · SRI LANKA" />

// //       {/* 2. Reference & Date Block */}
// //       <InvoiceMetaBanner
// //         reference={booking.referenceId}
// //         date={shortDate(booking.bookedAt || new Date().toISOString())}
// //         status={booking.status || 'Confirmed'}
// //         labelPrefix={isAdmin ? "Invoice Number:" : "Booking reference:"}
// //       />

// //       {/* 3. FROM & TO Dossier */}
// //       <InvoiceParties guest={guest} reference={booking.referenceId} />

// //       {/* 4. Stay Schedule Strip (Professional Enhancement) */}
// //       <StayScheduleBar
// //         checkIn={booking.checkIn}
// //         checkOut={booking.checkOut}
// //         nights={nights}
// //         bedding={guest.bedConfig}
// //         adults={booking.adults}
// //         children={booking.children}
// //         villaName={guest.villaName}
// //       />

// //       {/* 5. Section Heading strictly like Image 3 */}
// //       <div
// //         className="avoid-break"
// //         style={{
// //           fontSize: '10.5pt',
// //           fontWeight: '800',
// //           color: '#000000',
// //           marginBottom: '5pt',
// //         }}
// //       >
// //         Description of Accommodation &amp; Sanctuary Services:
// //       </div>

// //       {/* 6. Itemized Services Table */}
// //       {hasBreakdown ? <>
// //       <table className="avoid-break av-room-items" style={{ width: '100%', marginBottom: '6pt' }}>
// //         <thead>
// //           <tr style={{ backgroundColor: '#000000', color: '#ffffff' }}>
// //             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '6%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// //               No
// //             </th>
// //             <th style={{ padding: '6pt 8pt', textAlign: 'left', width: '46%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// //               Service Description
// //             </th>
// //             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '14%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// //               Duration
// //             </th>
// //             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// //               Rate / Night
// //             </th>
// //             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// //               Total
// //             </th>
// //           </tr>
// //         </thead>
// //         <tbody>
// //           {/* Row 1: Reserved Villa */}
// //           <tr>
// //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
// //               {rowCounter++}
// //             </td>
// //             <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// //               <div style={{ fontWeight: '700', color: '#000000', fontSize: '9pt' }}>{guest.villaName}</div>
// //               <div style={{ fontSize: '7.6pt', color: '#4b5563', marginTop: '1pt' }}>
// //                 Rate Plan: <span style={{ fontWeight: '600' }}>{guest.ratePlanName}</span> · {guest.bedConfig}
// //               </div>
// //               <div style={{ fontSize: '7.2pt', color: '#6b7280' }}>
// //                 {shortDate(booking.checkIn)} to {shortDate(booking.checkOut)} ({nights} night{nights === 1 ? '' : 's'})
// //               </div>
// //             </td>
// //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
// //               {nights} Night{nights === 1 ? '' : 's'}
// //             </td>
// //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// //               {money(unitNightRate, booking.currency)}
// //             </td>
// //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
// //               {money(roomBase, booking.currency)}
// //             </td>
// //           </tr>

// //           {/* Additional Addons / Experiences (if any) */}
// //           {addons.map((a) => (
// //             <tr key={a.id || a.name}>
// //               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
// //                 {rowCounter++}
// //               </td>
// //               <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// //                 <div style={{ fontWeight: '700', color: '#000000', fontSize: '8.8pt' }}>{a.name}</div>
// //                 <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>{a.chargeBasis || 'Curated sanctuary experience'}</div>
// //               </td>
// //               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
// //                 {a.quantity > 1 ? `${a.quantity} Units` : '1 Experience'}
// //               </td>
// //               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// //                 {money(a.unitPrice, booking.currency)}
// //               </td>
// //               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
// //                 {money(a.lineTotal, booking.currency)}
// //               </td>
// //             </tr>
// //           ))}

// //           {/* Promotional Discount (if any) */}
// //           {discount > 0 && (
// //             <tr>
// //               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
// //                 {rowCounter++}
// //               </td>
// //               <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// //                 <div style={{ fontWeight: '700', color: '#047857' }}>Promotional Privilege Savings</div>
// //                 <div style={{ fontSize: '7.5pt', color: '#065f46' }}>
// //                   Code Applied: {booking.promoCode || 'RESORT-PROMO'} ({booking.promoDiscountPct || 10}%)
// //                 </div>
// //               </td>
// //               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', color: '#047857' }}>
// //                 Special Rate
// //               </td>
// //               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', color: '#047857' }}>
// //                 −{booking.promoDiscountPct || 10}%
// //               </td>
// //               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700', color: '#047857' }}>
// //                 −{money(discount, booking.currency)}
// //               </td>
// //             </tr>
// //           )}
// //         </tbody>
// //       </table>

// //       {/* 7. Summary / Financial Breakdown (Right-aligned, matching Image 3!) */}
// //       <div className="avoid-break" style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8pt' }}>
// //         <table className="av-room-totals" style={{ width: '45%', borderCollapse: 'collapse', fontSize: '8.8pt' }}>
// //           <tbody>
// //             <tr>
// //               <td style={{ padding: '3.5pt 6pt', textAlign: 'right', fontWeight: '600', color: '#374151' }}>
// //                 Sub Total:
// //               </td>
// //               <td className="num" style={{ padding: '3.5pt 6pt', width: '50%', fontWeight: '600' }}>
// //                 {money(subTotal, booking.currency)}
// //               </td>
// //             </tr>

// //             {discount > 0 && (
// //               <tr>
// //                 <td style={{ padding: '3pt 6pt', textAlign: 'right', color: '#047857', fontWeight: '600' }}>
// //                   Promotional Discount:
// //                 </td>
// //                 <td className="num" style={{ padding: '3pt 6pt', color: '#047857', fontWeight: '600' }}>
// //                   −{money(discount, booking.currency)}
// //                 </td>
// //               </tr>
// //             )}

// //             {taxes.map((tax, index) => (
// //               <tr key={index}>
// //                 <td style={{ padding: '3pt 6pt', textAlign: 'right', color: '#4b5563' }}>{tax.displayName || tax.code || 'Recorded tax'}:</td>
// //                 <td className="num" style={{ padding: '3pt 6pt', color: '#4b5563' }}>{money(tax.taxAmount, booking.currency)}</td>
// //               </tr>
// //             ))}

// //             <tr>
// //               <td
// //                 style={{
// //                   padding: '6pt 6pt 4pt',
// //                   textAlign: 'right',
// //                   fontWeight: '800',
// //                   fontSize: '10.5pt',
// //                   borderTop: '1.5pt solid #000000',
// //                   color: '#000000',
// //                 }}
// //               >
// //                 Total:
// //               </td>
// //               <td
// //                 className="num"
// //                 style={{
// //                   padding: '6pt 6pt 4pt',
// //                   fontWeight: '800',
// //                   fontSize: '11pt',
// //                   borderTop: '1.5pt solid #000000',
// //                   color: '#000000',
// //                 }}
// //               >
// //                 {money(grandTotal, booking.currency)}
// //               </td>
// //             </tr>
// //             {settlement?.rows.map(([label, value]) => (
// //               <tr key={label}>
// //                 <td style={{ padding: '2.5pt 6pt', textAlign: 'right', color: '#374151' }}>{label}:</td>
// //                 <td className="num" style={{ padding: '2.5pt 6pt', fontWeight: 700 }}>{value}</td>
// //               </tr>
// //             ))}
// //           </tbody>
// //         </table>
// //       </div>

// //       </> : <div className="avoid-break" style={{ border: '1px solid #e5e7eb', padding: '10pt', marginBottom: '8pt' }}>
// //         <div style={{ fontWeight: 700 }}>{guest.villaName} · {nights} night(s)</div>
// //         <div style={{ marginTop: '5pt' }}>Recorded reservation total: <strong>{grandTotal == null ? 'Unavailable' : money(grandTotal, booking.currency)}</strong></div>
// //         <div style={{ marginTop: '5pt', fontSize: '8pt' }}>Reservation summary only. Itemized charges are unavailable or require reconciliation. Do not use this summary as an itemized tax invoice.</div>
// //       </div>}

// //       {/* 8. Guest Special Requests Box (If any) */}
// //       {guest.specialRequests && (
// //         <div
// //           className="avoid-break"
// //           style={{
// //             borderLeft: '2.5pt solid #000000',
// //             backgroundColor: '#f9fafb',
// //             padding: '5pt 8pt',
// //             marginBottom: '7pt',
// //             fontSize: '7.8pt',
// //             color: '#1f2937',
// //           }}
// //         >
// //           <span style={{ fontWeight: '700', textTransform: 'uppercase', fontSize: '7pt', letterSpacing: '0.05em' }}>
// //             Guest Special Requests &amp; Preferences:{' '}
// //           </span>
// //           &ldquo;{guest.specialRequests}&rdquo;
// //         </div>
// //       )}

// //       {/* 9. Thank You Notice & Terms */}
// //       <div className="avoid-break" style={{ fontSize: '8pt', color: '#374151', lineHeight: 1.45, marginBottom: '6pt' }}>
// //         <div>
// //           {settlement ? 'Thank you for choosing Aviora Resort. Please retain your final invoice for your records.'
// //             : isAdmin ? 'Thank you for choosing Aviora Resort. Please present this invoice or photo identification upon arrival at Sanctuary Reception.'
// //             : 'Booking confirmation only. Your final invoice will be available after checkout.'}
// //         </div>
// //         <div style={{ marginTop: '2pt', fontSize: '7.6pt', color: '#4b5563' }}>
// //           <span style={{ fontWeight: '700' }}>Cancellation Policy: </span>
// //           {booking.isRefundable !== false
// //             ? booking.cancellationDeadline
// //               ? `Complimentary cancellation permitted until ${stamp(booking.cancellationDeadline)}. Later changes incur full rate.`
// //               : 'Complimentary cancellation permitted prior to check-in.'
// //             : 'Non-refundable rate plan. Changes or cancellations are subject to full stay forfeiture.'}
// //         </div>
// //       </div>

// //       {/* 10. Bottom Blocks (Matching Image 3!) */}
// //       <InvoiceFooterBlocks
// //         paymentMethod={settlement ? settlement.method :
// //           booking.payment?.method === 'card'
// //             ? 'Credit / Debit Card'
// //             : booking.payment?.method === 'resort' ? 'Pay at Resort' : 'Payment method unavailable'
// //         }
// //         paymentAccount={settlement ? null :
// //           booking.payment?.status === 'Paid' ? 'Receipt recorded' : 'Payment not confirmed'
// //         }
// //         status={settlement?.status || booking.payment?.status || 'Payment not confirmed'}
// //         currency={booking.currency || 'LKR'}
// //         reference={booking.referenceId}
// //         signatoryTitle="Front Desk & Cashier Auditing"
// //       />
// //     </>
// //   );
// // }

// // /* --------------------------------------------------------------------------
// //    Document 2: StayInvoice / Accounting Tax Invoice for Admin
// //    -------------------------------------------------------------------------- */

// // function StayInvoice({ booking }) {
// //   const currentUser = useSelector(selectCurrentUser);
// //   const guest = resolveGuestDetails(booking, currentUser);
// //   const nights = Number(booking.nights) || 1;

// //   const roomBase = Number(booking.roomSubtotal) || Number(booking.finalTotal) || 0;
// //   const addons = booking.addons || [];
// //   const discount = Number(booking.discountAmount) || 0;
// //   const netSubtotal = Number(booking.netSubtotal) || (roomBase - discount);
// //   const finalTotal = Number(booking.finalTotal) || netSubtotal;

// //   let rowCounter = 1;

// //   return (
// //     <>
// //       <InvoiceHeader documentTitle="TAX INVOICE" documentSubtitle="CERTIFIED CORPORATE TAX INVOICE · SRI LANKA" />

// //       <InvoiceMetaBanner
// //         reference={booking.referenceId}
// //         date={shortDate(new Date().toISOString())}
// //         status={booking.status || 'Settled'}
// //         labelPrefix="Tax Invoice No:"
// //       />

// //       <InvoiceParties guest={guest} reference={booking.referenceId} />

// //       <StayScheduleBar
// //         checkIn={booking.checkIn}
// //         checkOut={booking.checkOut}
// //         nights={nights}
// //         bedding={guest.bedConfig}
// //         adults={booking.adults}
// //         children={booking.children}
// //         villaName={guest.villaName}
// //       />

// //       <div
// //         className="avoid-break"
// //         style={{
// //           fontSize: '10.5pt',
// //           fontWeight: '800',
// //           color: '#000000',
// //           marginBottom: '5pt',
// //         }}
// //       >
// //         Itemized Hospitality &amp; Accommodation Charges:
// //       </div>

// //       <table className="avoid-break" style={{ width: '100%', marginBottom: '6pt' }}>
// //         <thead>
// //           <tr style={{ backgroundColor: '#000000', color: '#ffffff' }}>
// //             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '6%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// //               No
// //             </th>
// //             <th style={{ padding: '6pt 8pt', textAlign: 'left', width: '46%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// //               Service Description
// //             </th>
// //             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '14%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// //               Duration
// //             </th>
// //             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// //               Unit Rate
// //             </th>
// //             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// //               Total
// //             </th>
// //           </tr>
// //         </thead>
// //         <tbody>
// //           <tr>
// //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
// //               {rowCounter++}
// //             </td>
// //             <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// //               <div style={{ fontWeight: '700', color: '#000000' }}>{guest.villaName} — {guest.ratePlanName}</div>
// //               <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>
// //                 Folio stay: {shortDate(booking.checkIn)} to {shortDate(booking.checkOut)}
// //               </div>
// //             </td>
// //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
// //               {nights} Night{nights === 1 ? '' : 's'}
// //             </td>
// //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// //               {money(roomBase / nights, booking.currency)}
// //             </td>
// //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
// //               {money(roomBase, booking.currency)}
// //             </td>
// //           </tr>

// //           {addons.map((a) => (
// //             <tr key={a.id || a.name}>
// //               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
// //                 {rowCounter++}
// //               </td>
// //               <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// //                 <div style={{ fontWeight: '700', color: '#000000' }}>{a.name}</div>
// //                 <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>{a.chargeBasis}</div>
// //               </td>
// //               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
// //                 {a.quantity || 1}
// //               </td>
// //               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// //                 {money(a.unitPrice, booking.currency)}
// //               </td>
// //               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
// //                 {money(a.lineTotal, booking.currency)}
// //               </td>
// //             </tr>
// //           ))}

// //           {discount > 0 && (
// //             <tr>
// //               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
// //                 {rowCounter++}
// //               </td>
// //               <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', color: '#047857' }}>
// //                 Promotional Discount ({booking.promoCode})
// //               </td>
// //               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', color: '#047857' }}>—</td>
// //               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', color: '#047857' }}>−{booking.promoDiscountPct}%</td>
// //               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700', color: '#047857' }}>
// //                 −{money(discount, booking.currency)}
// //               </td>
// //             </tr>
// //           )}
// //         </tbody>
// //       </table>

// //       {/* Tax Cascade Breakdown */}
// //       <div className="avoid-break" style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8pt' }}>
// //         <table style={{ width: '48%', borderCollapse: 'collapse', fontSize: '8.8pt' }}>
// //           <tbody>
// //             <tr>
// //               <td style={{ padding: '3pt 6pt', textAlign: 'right', fontWeight: '600' }}>Net Subtotal:</td>
// //               <td className="num" style={{ padding: '3pt 6pt', fontWeight: '600' }}>
// //                 {money(netSubtotal, booking.currency)}
// //               </td>
// //             </tr>

// //             {booking.taxes?.map((t) => (
// //               <tr key={t.code || t.displayName}>
// //                 <td style={{ padding: '2.5pt 6pt', textAlign: 'right', color: '#4b5563' }}>
// //                   {t.displayName} ({t.percentage}%):
// //                 </td>
// //                 <td className="num" style={{ padding: '2.5pt 6pt', color: '#4b5563' }}>
// //                   {money(t.taxAmount, booking.currency)}
// //                 </td>
// //               </tr>
// //             ))}

// //             <tr>
// //               <td
// //                 style={{
// //                   padding: '6pt 6pt 4pt',
// //                   textAlign: 'right',
// //                   fontWeight: '800',
// //                   fontSize: '10.5pt',
// //                   borderTop: '1.5pt solid #000000',
// //                   color: '#000000',
// //                 }}
// //               >
// //                 Total Folio Balance:
// //               </td>
// //               <td
// //                 className="num"
// //                 style={{
// //                   padding: '6pt 6pt 4pt',
// //                   fontWeight: '800',
// //                   fontSize: '11pt',
// //                   borderTop: '1.5pt solid #000000',
// //                   color: '#000000',
// //                 }}
// //               >
// //                 {money(finalTotal, booking.currency)}
// //               </td>
// //             </tr>
// //           </tbody>
// //         </table>
// //       </div>

// //       <div className="avoid-break" style={{ fontSize: '7.8pt', color: '#4b5563', marginBottom: '8pt' }}>
// //         This is an official certified tax invoice generated electronically by Aviora Central Financial Accounting. Valid without physical rubber seal.
// //       </div>

// //       <InvoiceFooterBlocks
// //         paymentMethod={
// //           booking.payment?.method === 'card'
// //             ? 'Credit / Debit Card'
// //             : booking.payment?.method === 'resort' ? 'Pay at Resort' : 'Payment method unavailable'
// //         }
// //         paymentAccount={booking.payment?.status === 'Paid' ? 'Receipt recorded' : 'Payment not confirmed'}
// //         status={booking.payment?.status === "Paid" ? "Payment recorded" : booking.payment?.status === "Unverified" ? "Payment unverified" : "Payment not confirmed"}
// //         currency={booking.currency || 'LKR'}
// //         reference={booking.referenceId}
// //         signatoryTitle="Corporate Financial Controller"
// //       />
// //     </>
// //   );
// // }

// // /* --------------------------------------------------------------------------
// //    Document 3: TableVoucher / Restaurant Dining Reservation Invoice
// //    -------------------------------------------------------------------------- */

// // function voucherZoom(table) {
// //   if (!table) return 1;
// //   const length = [table.guestName, table.email, table.venueName, table.occasion,
// //     table.dietaryNotes, table.specialRequests].reduce((n, v) => n + (v?.length || 0), 0);
// //   return length > 340 ? 0.9 : length > 220 ? 0.95 : 1;
// // }

// // function TableVoucher({ table, isAdmin = false }) {
// //   const currentUser = useSelector(selectCurrentUser);
// //   // Never use the signed-in employee as the guest on a printed voucher.
// //   const dining = resolveDiningDetails(table, isAdmin ? null : currentUser);

// //   // A paid voucher describes the completed payment, independently of table turnover.
// //   const invoiceStatus = table.invoiceDate ? 'Completed' : table.status || 'Confirmed';
// //   const guest = {
// //     name: dining.name,
// //     email: dining.email,
// //     phone: dining.phone,
// //     country: table.country || 'Valued Dining Guest',
// //   };

// //   return (
// //     <>
// //       {/* 1. Header */}
// //       <InvoiceHeader documentTitle="INVOICE" documentSubtitle="RESTAURANT &amp; LAGOON DINING SANCTUARY · SRI LANKA" />

// //       {/* 2. Reference & Date Block */}
// //       <InvoiceMetaBanner
// //         reference={table.referenceId}
// //         date={table.invoiceDate
// //           ? table.invoiceDate.split('-').reverse().join('/')
// //           : shortDate(new Date().toISOString())}
// //         status={invoiceStatus}
// //         labelPrefix="Invoice Number:"
// //       />

// //       {/* 3. FROM & TO Dossier */}
// //       <InvoiceParties guest={guest} reference={table.referenceId} />

// //       {/* 4. Dining Schedule Strip (Professional Enhancement) */}
// //       <DiningScheduleBar
// //         venueName={dining.venueName}
// //         date={table.date}
// //         time={table.time}
// //         partySize={table.partySize}
// //         occasion={table.occasion}
// //       />

// //       {/* 5. Section Heading strictly like Image 3 */}
// //       <div
// //         className="avoid-break"
// //         style={{
// //           fontSize: '10.5pt',
// //           fontWeight: '800',
// //           color: '#000000',
// //           marginBottom: '5pt',
// //         }}
// //       >
// //         Description of Dining &amp; Table Reservation Services:
// //       </div>

// //       {/* 6. Itemized Services Table */}
// //       <table className="avoid-break" style={{ width: '100%', marginBottom: '6pt' }}>
// //         <thead>
// //           <tr style={{ backgroundColor: '#000000', color: '#ffffff' }}>
// //             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '6%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// //               No
// //             </th>
// //             <th style={{ padding: '6pt 8pt', textAlign: 'left', width: '46%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// //               Service Description
// //             </th>
// //             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '14%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// //               Sitting / Time
// //             </th>
// //             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// //               Party Size
// //             </th>
// //             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// //               Total
// //             </th>
// //           </tr>
// //         </thead>
// //         <tbody>
// //           {/* Row 1: Restaurant Table Reservation */}
// //           <tr>
// //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
// //               1
// //             </td>
// //             <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// //               <div style={{ fontWeight: '700', color: '#000000', fontSize: '9pt' }}>
// //                 {dining.venueName} — Table Reservation
// //               </div>
// //               <div style={{ fontSize: '7.6pt', color: '#4b5563', marginTop: '1pt' }}>
// //                 Dining Date: <span style={{ fontWeight: '600' }}>{longDate(table.date)}</span> · Sitting: {table.time}
// //               </div>
// //               <div style={{ fontSize: '7.2pt', color: '#6b7280' }}>
// //                 {table.occasion ? `Occasion: ${table.occasion} · ` : ''}Atmosphere: Fine Dining &amp; Lagoon Deck
// //               </div>
// //             </td>
// //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
// //               {table.time}
// //             </td>
// //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// //               {table.partySize} Guest{table.partySize === 1 ? '' : 's'}
// //             </td>
// //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
// //               Complimentary
// //             </td>
// //           </tr>

// //           {/* Row 2: Guaranteed Table Service Cover */}
// //           <tr>
// //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
// //               2
// //             </td>
// //             <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// //               <div style={{ fontWeight: '700', color: '#000000', fontSize: '8.8pt' }}>
// //                 Chef&apos;s Culinary Cover &amp; Table Allocation
// //               </div>
// //               <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>
// //                 Guaranteed table seating for {table.partySize} covers. Dining &amp; beverages settled directly at venue.
// //               </div>
// //             </td>
// //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
// //               During Sitting
// //             </td>
// //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// //               {table.partySize} Cover{table.partySize === 1 ? '' : 's'}
// //             </td>
// //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
// //               Settled at Venue
// //             </td>
// //           </tr>
// //         </tbody>
// //       </table>

// //       {/* 7. Summary / Financial Breakdown (Right-aligned, matching Image 3!) */}
// //       <div className="avoid-break" style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8pt' }}>
// //         <table style={{ width: '45%', borderCollapse: 'collapse', fontSize: '8.8pt' }}>
// //           <tbody>
// //             <tr>
// //               <td style={{ padding: '3.5pt 6pt', textAlign: 'right', fontWeight: '600', color: '#374151' }}>
// //                 Table Reservation Fee:
// //               </td>
// //               <td className="num" style={{ padding: '3.5pt 6pt', width: '50%', fontWeight: '600' }}>
// //                 Rs. 0.00
// //               </td>
// //             </tr>

// //             <tr>
// //               <td style={{ padding: '3pt 6pt', textAlign: 'right', color: '#4b5563' }}>
// //                 Advance Holding Deposit:
// //               </td>
// //               <td className="num" style={{ padding: '3pt 6pt', color: '#4b5563' }}>
// //                 Rs. 0.00 (Waived)
// //               </td>
// //             </tr>

// //             <tr>
// //               <td
// //                 style={{
// //                   padding: '6pt 6pt 4pt',
// //                   textAlign: 'right',
// //                   fontWeight: '800',
// //                   fontSize: '10.5pt',
// //                   borderTop: '1.5pt solid #000000',
// //                   color: '#000000',
// //                 }}
// //               >
// //                 Total Due Online:
// //               </td>
// //               <td
// //                 className="num"
// //                 style={{
// //                   padding: '6pt 6pt 4pt',
// //                   fontWeight: '800',
// //                   fontSize: '11pt',
// //                   borderTop: '1.5pt solid #000000',
// //                   color: '#000000',
// //                 }}
// //               >
// //                 Rs. 0.00
// //               </td>
// //             </tr>
// //           </tbody>
// //         </table>
// //       </div>

// //       {/* 8. Dietary Requirements & Special Requests Box (If any) */}
// //       {(table.dietaryNotes || table.specialRequests) && (
// //         <div
// //           className="avoid-break"
// //           style={{
// //             borderLeft: '2.5pt solid #000000',
// //             backgroundColor: '#f9fafb',
// //             padding: '5pt 8pt',
// //             marginBottom: '7pt',
// //             fontSize: '7.8pt',
// //             color: '#1f2937',
// //           }}
// //         >
// //           {table.dietaryNotes && (
// //             <div style={{ marginBottom: table.specialRequests ? '3pt' : 0 }}>
// //               <span style={{ fontWeight: '700', textTransform: 'uppercase', fontSize: '7pt', letterSpacing: '0.05em' }}>
// //                 Dietary Requirements &amp; Allergen Advisory:{' '}
// //               </span>
// //               <span style={{ fontWeight: '600', color: '#991b1b' }}>{table.dietaryNotes}</span>
// //             </div>
// //           )}
// //           {table.specialRequests && (
// //             <div>
// //               <span style={{ fontWeight: '700', textTransform: 'uppercase', fontSize: '7pt', letterSpacing: '0.05em' }}>
// //                 Special Table Notes:{' '}
// //               </span>
// //               &ldquo;{table.specialRequests}&rdquo;
// //             </div>
// //           )}
// //         </div>
// //       )}

// //       {/* 9. Thank You Notice & Terms */}
// //       <div className="avoid-break" style={{ fontSize: '8pt', color: '#374151', lineHeight: 1.45, marginBottom: '6pt' }}>
// //         <div>
// //           Thank you for reserving a dining table at Aviora Resort. No advance deposit is taken; restaurant covers and refreshments are settled directly at the venue.
// //         </div>
// //         <div style={{ marginTop: '2pt', fontSize: '7.6pt', color: '#4b5563' }}>
// //           <span style={{ fontWeight: '700' }}>Amendment Policy: </span>
// //           {dining.venueName} requests {table.noticeHours || 4} hours notice for any amendments or cancellations.
// //           {table.canCancel && table.cancellationDeadline && (
// //             <span> (Complimentary cancellation allowed until {stamp(table.cancellationDeadline)}).</span>
// //           )}
// //         </div>
// //       </div>

// //       {/* 10. Bottom Blocks (Matching Image 3!) */}
// //       <InvoiceFooterBlocks
// //         paymentMethod="Settled Directly at Restaurant"
// //         paymentAccount="No Online Deposit Required"
// //         status={invoiceStatus}
// //         currency="LKR"
// //         reference={table.referenceId}
// //         signatoryTitle="Maitre d' &amp; Restaurant Manager"
// //       />
// //     </>
// //   );
// // }

// // /* --------------------------------------------------------------------------
// //    Document 4: TableDocket / Kitchen & Service Pass Docket for Admin
// //    -------------------------------------------------------------------------- */

// // function TableDocket({ table }) {
// //   const currentUser = useSelector(selectCurrentUser);
// //   const dining = resolveDiningDetails(table, currentUser);

// //   const guest = {
// //     name: dining.name,
// //     email: dining.email,
// //     phone: dining.phone,
// //     country: 'Resident / Dining Guest',
// //   };

// //   return (
// //     <>
// //       <InvoiceHeader documentTitle="SERVICE DOCKET" documentSubtitle="RESTAURANT SERVICE PASS &amp; KITCHEN BRIEFING" />

// //       <InvoiceMetaBanner
// //         reference={table.referenceId}
// //         date={shortDate(new Date().toISOString())}
// //         status={table.status || 'Active Pass'}
// //         labelPrefix="Service Docket No:"
// //       />

// //       <InvoiceParties guest={guest} reference={table.referenceId} />

// //       <DiningScheduleBar
// //         venueName={dining.venueName}
// //         date={table.date}
// //         time={table.time}
// //         partySize={table.partySize}
// //         occasion={table.occasion}
// //       />

// //       <div
// //         className="avoid-break"
// //         style={{
// //           fontSize: '10.5pt',
// //           fontWeight: '800',
// //           color: '#000000',
// //           marginBottom: '5pt',
// //         }}
// //       >
// //         Table Briefing &amp; Kitchen Pass Particulars:
// //       </div>

// //       <table className="avoid-break" style={{ width: '100%', marginBottom: '8pt' }}>
// //         <thead>
// //           <tr style={{ backgroundColor: '#000000', color: '#ffffff' }}>
// //             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '6%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// //               No
// //             </th>
// //             <th style={{ padding: '6pt 8pt', textAlign: 'left', width: '46%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// //               Service Parameter
// //             </th>
// //             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '16%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// //               Scheduled Sitting
// //             </th>
// //             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '16%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// //               Cover Allocation
// //             </th>
// //             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '16%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
// //               Operational Status
// //             </th>
// //           </tr>
// //         </thead>
// //         <tbody>
// //           <tr>
// //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
// //               1
// //             </td>
// //             <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// //               <div style={{ fontWeight: '700', color: '#000000' }}>{dining.venueName} Table Reservation</div>
// //               <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>
// //                 Guest: {dining.name} · Phone: {dining.phone}
// //               </div>
// //             </td>
// //             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
// //               {table.time}
// //             </td>
// //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
// //               {table.partySize} Covers
// //             </td>
// //             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
// //               Ready for Pass
// //             </td>
// //           </tr>
// //         </tbody>
// //       </table>

// //       {table.dietaryNotes && (
// //         <div
// //           className="avoid-break"
// //           style={{
// //             border: '1.5pt solid #000000',
// //             backgroundColor: '#fef2f2',
// //             padding: '7pt 10pt',
// //             marginBottom: '8pt',
// //             borderRadius: '2pt',
// //           }}
// //         >
// //           <div style={{ fontSize: '7.5pt', fontWeight: '800', color: '#991b1b', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
// //             CRITICAL DIETARY REQUIREMENTS &amp; ALLERGIES — BRIEF EXECUTIVE CHEF
// //           </div>
// //           <div style={{ fontSize: '9.5pt', fontWeight: '700', color: '#111827', marginTop: '2pt' }}>
// //             {table.dietaryNotes}
// //           </div>
// //         </div>
// //       )}

// //       {table.specialRequests && (
// //         <div
// //           className="avoid-break"
// //           style={{
// //             borderLeft: '2.5pt solid #000000',
// //             backgroundColor: '#f9fafb',
// //             padding: '5pt 8pt',
// //             marginBottom: '8pt',
// //             fontSize: '8pt',
// //           }}
// //         >
// //           <span style={{ fontWeight: '700' }}>Guest Service Notes: </span>
// //           {table.specialRequests}
// //         </div>
// //       )}

// //       <InvoiceFooterBlocks
// //         paymentMethod="Direct Restaurant Settlement"
// //         paymentAccount={table.stayReference ? `Linked Stay: ${table.stayReference}` : 'Non-resident Table'}
// //         status="Confirmed for Service"
// //         currency="LKR"
// //         reference={table.referenceId}
// //         signatoryTitle="Executive Chef / Restaurant Lead"
// //       />
// //     </>
// //   );
// // }

// // /* --------------------------------------------------------------------------
// //    The print pipeline with requestAnimationFrame.
// //    -------------------------------------------------------------------------- */

// // // Browser print and the API's headless print job use the very same portal,
// // // component, stylesheet and public logo. No separate document layout exists.
// // function printDocumentPortal(node) {
// //   return createPortal(
// //     <>
// //       <style>{PRINT_CSS}</style>
// //       <div id="aviora-print-root" style={{ zoom: voucherZoom(node.props?.table) }}>
// //         {node}
// //       </div>
// //     </>,
// //     window.document.body,
// //   );
// // }

// // function tableVoucherNode(table, isAdmin) {
// //   return <TableVoucher table={table} isAdmin={isAdmin} />;
// // }

// // export function TableVoucherPrint({ table }) {
// //   return printDocumentPortal(tableVoucherNode(table, true));
// // }

// // function waitForLogo(image) {
// //   if (image.complete) return Promise.resolve(image.naturalWidth > 0);
// //   return new Promise(resolve => {
// //     const finish = () => {
// //       image.removeEventListener('load', finish);
// //       image.removeEventListener('error', finish);
// //       resolve(image.naturalWidth > 0);
// //     };
// //     image.addEventListener('load', finish);
// //     image.addEventListener('error', finish);
// //     if (image.complete) finish();
// //   });
// // }

// // export async function waitForTableVoucher(referenceId) {
// //   const root = document.getElementById('aviora-print-root');
// //   if (!root || !root.textContent.includes(referenceId)) return false;
// //   const logo = root.querySelector('img');
// //   if (!logo) return false;
// //   try {
// //     if (!(await waitForLogo(logo))) return false;
// //     if (!logo.naturalWidth || !logo.naturalHeight) return false;

// //     // Keep large original logos sharp at print size without attaching a multi-MB image.
// //     // The source file stays in the frontend. Only this disposable print DOM is optimized.
// //     const scale = 384 / Math.max(logo.naturalWidth, logo.naturalHeight);
// //     if (scale < 1) {
// //       const canvas = document.createElement('canvas');
// //       canvas.width = Math.max(1, Math.round(logo.naturalWidth * scale));
// //       canvas.height = Math.max(1, Math.round(logo.naturalHeight * scale));
// //       const ctx = canvas.getContext('2d');
// //       if (ctx) {
// //         ctx.imageSmoothingEnabled = true;
// //         ctx.imageSmoothingQuality = 'high';
// //         ctx.drawImage(logo, 0, 0, canvas.width, canvas.height);
// //         logo.src = canvas.toDataURL('image/png');
// //         if (!(await waitForLogo(logo))) return false;
// //       }
// //     }
// //     await document.fonts.ready;
// //     return root.isConnected && root.getBoundingClientRect().height > 0 && logo.naturalWidth > 0;
// //   } catch {
// //     return false;
// //   }
// // }

// // export function usePrintDocument() {
// //   const [printing, setPrinting] = useState(false);
// //   const [document_, setDocument] = useState(null);

// //   const print = useCallback((node) => {
// //     setDocument(node);
// //     setPrinting(true);

// //     // Two frames: one for React to commit the portal, one for the browser to
// //     // lay it out. Calling print() in the same tick prints an empty sheet.
// //     requestAnimationFrame(() => {
// //       requestAnimationFrame(async () => {
// //         // Wait briefly for the original logo, also on a cold mobile browser.
// //         const logo = window.document.querySelector('#aviora-print-root img');
// //         if (logo?.decode) {
// //           await Promise.race([
// //             logo.decode().catch(() => undefined),
// //             new Promise(resolve => window.setTimeout(resolve, 2500)),
// //           ]);
// //         }
// //         window.print();
// //         setPrinting(false);
// //         // Left mounted briefly so Safari, which returns from print()
// //         // asynchronously, still has the node.
// //         setTimeout(() => setDocument(null), 800);
// //       });
// //     });
// //   }, []);

// //   const portal = useMemo(
// //     () => document_ ? printDocumentPortal(document_) : null,
// //     [document_],
// //   );

// //   return { print, printing, portal };
// // }

// // /**
// //  * Action Buttons for triggering document print / PDF download.
// //  * Default guest button is renamed to "PDF Invoice" to match user expectations.
// //  */
// // export function DocumentButtons({
// //   voucher,
// //   invoice,
// //   isAdmin = false,
// //   compact = false,
// //   voucherLabel = 'PDF Invoice',
// // }) {
// //   const { print, printing, portal } = usePrintDocument();

// //   const size = compact ? 12 : 13;
// //   const base = compact
// //     ? 'px-2.5 py-1.5 rounded-lg text-[10px]'
// //     : 'px-3.5 py-2 rounded-xl text-[11px]';

// //   return (
// //     <>
// //       <div className="flex items-center gap-1.5">
// //         <button
// //           type="button"
// //           onClick={() => print(voucher)}
// //           disabled={printing}
// //           title="Open official invoice. Choose Save as PDF in the print dialog to download."
// //           className={`${base} bg-white border border-primary/30 text-deep-wood font-bold uppercase tracking-wider hover:bg-primary/5 transition-colors cursor-pointer shadow-xs flex items-center gap-1.5 disabled:opacity-50`}
// //         >
// //           {printing ? (
// //             <Loader2 size={size} className="animate-spin" />
// //           ) : (
// //             <FileText size={size} className="text-primary" />
// //           )}
// //           {voucherLabel}
// //         </button>

// //         {/* {isAdmin && invoice && (
// //           <button
// //             type="button"
// //             onClick={() => print(invoice)}
// //             disabled={printing}
// //             title="Print the certified tax invoice"
// //             className={`${base} bg-deep-wood hover:bg-deep-wood/90 text-sand font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-xs flex items-center gap-1.5 disabled:opacity-50`}
// //           >
// //             <Printer size={size} />
// //             Tax Invoice
// //           </button>
// //         )} */}
// //       </div>

// //       {portal}
// //     </>
// //   );
// // }

// // /** Convenience wrappers so callers do not assemble the templates themselves. */
// // function AdminStayDocuments({ booking, compact }) {
// //   const { print, printing, portal } = usePrintDocument();
// //   const [getDetails, { isFetching }] = roomsApi.endpoints.getAdminBooking.useLazyQuery();
// //   const [preparing, setPreparing] = useState(false);
// //   const open = async () => {
// //     if (preparing || printing || isFetching) return;
// //     setPreparing(true);
// //     try {
// //       const full = await getDetails(booking.referenceId, false).unwrap();
// //       if (!full || full.referenceId !== booking.referenceId) throw new Error('Invalid booking details');
// //       print(<StayVoucher booking={full} isAdmin />);
// //     } catch {
// //       print(<StayVoucher booking={booking} isAdmin summaryOnly />);
// //     } finally { setPreparing(false); }
// //   };
// //   const base = compact ? 'px-2.5 py-1.5 rounded-lg text-[10px]' : 'px-3.5 py-2 rounded-xl text-[11px]';
// //   return <><button type="button" onClick={open} disabled={preparing || printing || isFetching}
// //     title="Open the original invoice print preview. Choose Save as PDF to download."
// //     className={`${base} bg-white border border-primary/30 text-deep-wood font-bold uppercase tracking-wider hover:bg-primary/5 transition-colors cursor-pointer shadow-xs flex items-center gap-1.5 disabled:opacity-50`}>
// //     {preparing || printing || isFetching ? <Loader2 size={compact ? 12 : 13} className="animate-spin" /> : <FileText size={compact ? 12 : 13} className="text-primary" />} PDF Invoice
// //   </button>{portal}</>;
// // }

// // function RoomPdfPreview({ pdf, onClose }) {
// //   const modal = useRef(null);
// //   const frame = useRef(null);
// //   const link = useRef(null);
// //   useEffect(() => {
// //     const el = modal.current;
// //     const preview = frame.current;
// //     const anchor = link.current;
// //     const url = URL.createObjectURL(pdf.blob);
// //     preview.src = url;
// //     anchor.href = url;
// //     el.showModal();
// //     return () => {
// //       el.close();
// //       preview.removeAttribute("src");
// //       anchor.removeAttribute("href");
// //       URL.revokeObjectURL(url);
// //     };
// //   }, [pdf]);
// //   return createPortal(
// //     <dialog ref={modal} aria-label="Final room invoice"
// //       onCancel={(event) => { event.preventDefault(); onClose(); }}
// //       className="m-auto w-[96vw] max-w-4xl max-h-[96dvh] overflow-y-auto rounded-xl bg-white p-0 text-deep-wood shadow-xl backdrop:bg-black/55">
// //       <div className="flex flex-wrap items-center gap-2 p-3 text-sm">
// //         <strong className="mr-auto break-all">{pdf.referenceId} · Final invoice</strong>
// //         <a ref={link} download={pdf.filename}
// //           className="rounded-lg bg-primary px-3 py-2 font-semibold text-white">Download PDF</a>
// //         <button type="button" className="rounded-lg border px-3 py-2"
// //           onClick={() => {
// //             try { frame.current.contentWindow.focus(); frame.current.contentWindow.print(); }
// //             catch { link.current.click(); }
// //           }}>Print</button>
// //         <button type="button" className="rounded-lg border px-3 py-2" onClick={onClose}>Close</button>
// //       </div>
// //       <iframe ref={frame} title="Completed room invoice PDF" className="block h-[70vh] sm:h-[78vh] w-full border-0" />
// //       <p className="px-3 py-2 text-xs">If the preview does not appear on your device, choose Download PDF.</p>
// //     </dialog>, document.body,
// //   );
// // }

// // function FinalRoomInvoice({ booking, isAdmin, compact }) {
// //   const [load, { isLoading, reset }] = roomsApi.endpoints.openStayInvoice.useMutation();
// //   const [pdf, setPdf] = useState(null);
// //   const [error, setError] = useState('');
// //   const guard = useRef(false);
// //   const referenceId = booking.referenceId;
// //   const open = async () => {
// //     if (guard.current || booking.status !== 'Checked-Out') return;
// //     guard.current = true;
// //     setError('');
// //     try {
// //       const result = await load({ referenceId, isAdmin }).unwrap();
// //       const data = result?.pdfBase64;
// //       if (typeof data !== 'string' || !data.startsWith('JVBERi0') || data.length > 6666668)
// //         throw new Error('Invalid document');
// //       const bytes = Uint8Array.from(atob(data), c => c.charCodeAt(0));
// //       if (bytes.length < 100 || bytes.length > 5000000) throw new Error('Invalid size');
// //       setPdf({ referenceId, filename: `Aviora-Invoice-${referenceId}.pdf`,
// //         blob: new Blob([bytes], { type: 'application/pdf' }) });
// //     } catch (err) {
// //       setError(err?.status === 404 || err?.status === 409
// //         ? 'This invoice is not available. Refresh the reservation or contact reception.'
// //         : 'The PDF could not be opened. Please try again.');
// //     } finally {
// //       guard.current = false;
// //       reset();
// //     }
// //   };
// //   return <div className="inline-flex max-w-full flex-col items-start gap-1">
// //     <button type="button" disabled={isLoading} onClick={open} aria-busy={isLoading}
// //       aria-label={`Open final PDF invoice for ${referenceId}`}
// //       className={roomDocumentButton(compact)}>
// //       {isLoading ? <Loader2 size={13} className="animate-spin" /> : <FileText size={13} className="text-primary" />}
// //       {isLoading ? 'Preparing…' : 'PDF Invoice'}
// //     </button>
// //     {error && <span role="alert" className="max-w-[15rem] text-xs font-medium text-red-800">{error}</span>}
// //     {pdf && <RoomPdfPreview pdf={pdf} onClose={() => setPdf(null)} />}
// //   </div>;
// // }

// // function roomDocumentButton(compact) {
// //   return (compact ? 'px-2.5 py-1.5 rounded-lg text-[10px]' : 'px-3.5 py-2 rounded-xl text-[11px]') +
// //     ' inline-flex items-center justify-center gap-1.5 border border-primary/30 bg-white font-bold text-deep-wood uppercase tracking-wider shadow-xs transition-colors hover:bg-primary/5 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60';
// // }

// // function PendingRoomInvoice({ compact }) {
// //   const hint = 'Your final PDF invoice will be available after checkout.';
// //   const hintId = useId();
// //   const [open, setOpen] = useState(false);
// //   const wrapRef = useRef(null);

// //   useEffect(() => {
// //     if (!open) return;
// //     const handleOutside = (e) => {
// //       if (wrapRef.current && !wrapRef.current.contains(e.target)) {
// //         setOpen(false);
// //       }
// //     };
// //     document.addEventListener('pointerdown', handleOutside);
// //     return () => document.removeEventListener('pointerdown', handleOutside);
// //   }, [open]);

// //   return (
// //     <span
// //       ref={wrapRef}
// //       tabIndex={0}
// //       role="group"
// //       aria-label="PDF invoice unavailable"
// //       aria-describedby={hintId}
// //       onMouseEnter={() => setOpen(true)}
// //       onMouseLeave={() => setOpen(false)}
// //       onFocus={() => setOpen(true)}
// //       onBlur={() => setOpen(false)}
// //       onClick={() => setOpen((prev) => !prev)}
// //       onKeyDown={(e) => {
// //         if (e.key === 'Escape') setOpen(false);
// //       }}
// //       className="relative inline-flex max-w-full cursor-not-allowed items-center rounded-lg focus-visible:outline-2 focus-visible:outline-primary"
// //     >
// //       <button
// //         type="button"
// //         disabled
// //         aria-describedby={hintId}
// //         className={roomDocumentButton(compact) + ' pointer-events-none'}
// //       >
// //         <FileText size={12} /> PDF Invoice
// //       </button>

// //       <span
// //         role="tooltip"
// //         id={hintId}
// //         aria-hidden={!open}
// //         style={{ fontFamily: 'var(--font-body)' }}
// //         className={[
// //           'pointer-events-none absolute bottom-full right-0 z-30 mb-2.5 w-max max-w-[14.5rem]',
// //           'rounded-xl border border-primary/25 bg-white px-3.5 py-2.5 text-left',
// //           'text-xs font-medium normal-case tracking-normal leading-snug text-deep-wood/85 shadow-xl',
// //           'transition-all duration-200',
// //           open
// //             ? 'opacity-100 translate-y-0 scale-100'
// //             : 'opacity-0 translate-y-1 scale-95 invisible',
// //         ].join(' ')}
// //       >
// //         {hint}
// //         <span
// //           aria-hidden="true"
// //           className="absolute -bottom-1.5 right-5 h-3 w-3 rotate-45 border-r border-b border-primary/25 bg-white"
// //         />
// //       </span>
// //     </span>
// //   );
// // }

// // export function StayDocuments({ booking, isAdmin = false, compact = false }) {
// //   if (!booking) return null;
// //   if (booking.status === 'Checked-Out') return (
// //     <FinalRoomInvoice key={booking.referenceId} booking={booking} isAdmin={isAdmin} compact={compact} />
// //   );
// //   return isAdmin
// //     ? <AdminStayDocuments booking={booking} compact={compact} />
// //     : <PendingRoomInvoice compact={compact} />;
// // }

// // export function TableDocuments({ table, isAdmin = false, compact = false }) {
// //   if (!table) return null;

// //   return (
// //     <DocumentButtons
// //       voucher={tableVoucherNode(table, isAdmin)}
// //       invoice={<TableDocket table={table} />}
// //       isAdmin={isAdmin}
// //       compact={compact}
// //       voucherLabel="Table Voucher"
// //     />
// //   );
// // }



// import { useCallback, useMemo, useState, useEffect, useId, useRef } from 'react';
// import { createPortal } from 'react-dom';
// import { useSelector } from 'react-redux';
// import { FileText, Printer, Loader2 } from 'lucide-react';
// import { selectCurrentUser } from '../../features/auth/authSlice';
// import { roomsApi } from '../../features/rooms/roomsApi';

// /* --------------------------------------------------------------------------
//    Executive-Grade Printable Invoices & Documents for Aviora Resort.

//    Documents:
//      1. StayVoucher   - Guest Villa Booking Invoice & Confirmation Folio.
//      2. StayInvoice   - Certified Accounting Tax Invoice for Villa Stays.
//      3. TableVoucher  - Restaurant Dining Reservation Invoice & Confirmation Folio.
//      4. TableDocket   - Service Pass & Maitre d' Kitchen Docket.

//    Structure adheres strictly to the modern corporate invoice standard:
//      - Top Header with Official Logo, Resort Name & giant INVOICE title
//      - High-contrast Black Reference & Date block
//      - Clean 2-column FROM (Resort) and TO (Guest) dossiers
//      - Schedule Highlights Strip (Arrival, Departure, Duration, Allocation)
//      - Formal "Description of ... Services:" heading
//      - Itemized table with solid black header and light-bordered grid
//      - Right-aligned Financial Breakdown (Subtotal, Service Charge, Taxes, Total)
//      - Guest Special Requests & Dietary Advisory section
//      - Payment Arrangement block in solid black box (bottom-left)
//      - Official Authorized Signatory line & Verification Seal (bottom-center)
//      - Clean Contact Info with inline SVG icons (bottom-right)
//    -------------------------------------------------------------------------- */

// const money = (value, currency = 'LKR') =>
//   `${currency === 'LKR' ? 'Rs. ' : ''}${Number(value ?? 0).toLocaleString(undefined, {
//     minimumFractionDigits: 2,
//     maximumFractionDigits: 2,
//   })}`;

// const longDate = (iso) => {
//   if (!iso) return '—';
//   const d = new Date(iso);
//   if (Number.isNaN(d.getTime())) return iso;
//   return d.toLocaleDateString('en-GB', {
//     weekday: 'short',
//     day: 'numeric',
//     month: 'long',
//     year: 'numeric',
//   });
// };

// const stamp = (iso) => {
//   if (!iso) return '—';
//   const d = new Date(iso);
//   if (Number.isNaN(d.getTime())) return iso;
//   return d.toLocaleString('en-GB', {
//     day: 'numeric',
//     month: 'short',
//     year: 'numeric',
//     hour: '2-digit',
//     minute: '2-digit',
//   });
// };

// const shortDate = (iso) => {
//   if (!iso) return '—';
//   const d = new Date(iso);
//   if (Number.isNaN(d.getTime())) return iso;
//   return d.toLocaleDateString('en-GB', {
//     day: '2-digit',
//     month: '2-digit',
//     year: 'numeric',
//   });
// };

// /**
//  * Robust helper to resolve guest information from any shape of booking object.
//  */
// function resolveGuestDetails(booking, currentUser) {
//   const g = booking?.guest || booking?.guestInfo || booking?.user || {};

//   const fName = g.firstName || booking?.firstName || currentUser?.firstName || '';
//   const lName = g.lastName || booking?.lastName || currentUser?.lastName || '';
//   let name = `${fName} ${lName}`.trim();
//   if (!name) {
//     name =
//       g.fullName ||
//       g.name ||
//       g.guestName ||
//       booking?.guestName ||
//       booking?.fullName ||
//       currentUser?.name ||
//       'Valued Guest';
//   }

//   const email =
//     g.email ||
//     booking?.guestEmail ||
//     booking?.email ||
//     booking?.userEmail ||
//     currentUser?.email ||
//     'Not provided';

//   const phone =
//     g.phone ||
//     g.telephone ||
//     g.phoneNumber ||
//     booking?.guestPhone ||
//     booking?.phone ||
//     booking?.telephone ||
//     booking?.phoneNumber ||
//     currentUser?.phone ||
//     currentUser?.phoneNumber ||
//     'Not provided';

//   const country = g.country || booking?.country || currentUser?.country || '';

//   const bedConfig =
//     booking?.bedConfiguration ||
//     booking?.bedPreference ||
//     g.bedPreference ||
//     g.bedConfiguration ||
//     'Not specified';

//   const villaName =
//     booking?.villaName ||
//     booking?.villa?.name ||
//     booking?.roomName ||
//     'Not specified';

//   const ratePlanName =
//     booking?.ratePlanName ||
//     booking?.ratePlan?.name ||
//     booking?.ratePlan ||
//     'Not specified';

//   const specialRequests = g.specialRequests || booking?.specialRequests || '';

//   return {
//     name,
//     firstName: fName,
//     lastName: lName,
//     email,
//     phone,
//     country,
//     bedConfig,
//     villaName,
//     ratePlanName,
//     specialRequests,
//   };
// }

// function resolveDiningDetails(table, currentUser) {
//   const name =
//     table?.guestName ||
//     table?.name ||
//     table?.fullName ||
//     currentUser?.name ||
//     `${currentUser?.firstName || ''} ${currentUser?.lastName || ''}`.trim() ||
//     'Valued Guest';

//   const email =
//     table?.email ||
//     table?.guestEmail ||
//     currentUser?.email ||
//     'Not provided';

//   const phone =
//     table?.phone ||
//     table?.telephone ||
//     table?.phoneNumber ||
//     currentUser?.phone ||
//     'Not provided';

//   const venueName =
//     table?.venueName ||
//     table?.restaurantName ||
//     'Not specified';

//   return {
//     name,
//     email,
//     phone,
//     venueName,
//   };
// }

// /* --------------------------------------------------------------------------
//    The print stylesheet.
//    Optimized for crisp A4 rendering, high-contrast monochrome printing,
//    and executive typography.
//    -------------------------------------------------------------------------- */
// const PRINT_CSS = `
//   @page {
//     size: A4;
//     margin: 10mm 12mm;
//   }

//   #aviora-print-root {
//     display: none;
//   }

//   @media print {
//     html, body {
//       background: #ffffff !important;
//       color: #000000 !important;
//       -webkit-print-color-adjust: exact !important;
//       print-color-adjust: exact !important;
//     }
//     body > *:not(#aviora-print-root) {
//       display: none !important;
//     }
//     #aviora-print-root {
//       display: block !important;
//       width: 100% !important;
//       margin: 0 !important;
//       padding: 0 !important;
//       -webkit-print-color-adjust: exact !important;
//       print-color-adjust: exact !important;
//     }
//     .avoid-break {
//       break-inside: avoid !important;
//       page-break-inside: avoid !important;
//     }
//   }

//   #aviora-print-root {
//     font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
//     color: #111827;
//     font-size: 8.8pt;
//     line-height: 1.42;
//     background-color: #ffffff;
//     max-width: 100%;
//     box-sizing: border-box;
//     overflow-wrap: anywhere;
//   }

//   #aviora-print-root table {
//     width: 100%;
//     border-collapse: collapse;
//   }

//   #aviora-print-root .num {
//     text-align: right;
//     font-variant-numeric: tabular-nums;
//   }

//   #aviora-print-root .border-box {
//     box-sizing: border-box;
//   }
// `;

// /* --------------------------------------------------------------------------
//    Shared Modular Sub-components for Invoices
//    -------------------------------------------------------------------------- */

// /**
//  * Top Header matching the reference structure:
//  * Left: Logo image + Company Name + Subtitle
//  * Right: Giant "INVOICE" Title
//  */
// function InvoiceHeader({ documentTitle = 'INVOICE', documentSubtitle = 'SANCTUARY OF GRANDEUR · SRI LANKA' }) {
//   return (
//     <div className="avoid-break av-room-header" style={{ marginBottom: '8pt' }}>
//       <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
//         {/* Left: Brand Identity */}
//         <div style={{ display: 'flex', alignItems: 'center', gap: '10pt' }}>
//           <img
//             src="/assets/logo/Aviora Resort Logo - Without Background.png"
//             alt="Aviora Resort"
//             style={{
//               height: '42pt',
//               width: 'auto',
//               maxWidth: '65pt',
//               objectFit: 'contain',
//               display: 'block',
//             }}
//             onError={(e) => {
//               // Fallback monogram if image asset is unavailable
//               e.currentTarget.style.display = 'none';
//               const fb = e.currentTarget.nextSibling;
//               if (fb) fb.style.display = 'flex';
//             }}
//           />
//           {/* Fallback emblem */}
//           <div
//             style={{
//               display: 'none',
//               width: '36pt',
//               height: '36pt',
//               backgroundColor: '#000000',
//               color: '#ffffff',
//               borderRadius: '4pt',
//               alignItems: 'center',
//               justifyContent: 'center',
//               fontWeight: '900',
//               fontFamily: 'Georgia, serif',
//               fontSize: '14pt',
//             }}
//           >
//             AV
//           </div>

//           <div>
//             <div
//               style={{
//                 fontSize: '19pt',
//                 fontWeight: '800',
//                 letterSpacing: '-0.02em',
//                 lineHeight: 1.1,
//                 color: '#000000',
//               }}
//             >
//               Aviora Resort
//             </div>
//             <div
//               style={{
//                 fontSize: '6.5pt',
//                 letterSpacing: '0.22em',
//                 textTransform: 'uppercase',
//                 color: '#4b5563',
//                 fontWeight: '700',
//                 marginTop: '2pt',
//               }}
//             >
//               {documentSubtitle}
//             </div>
//           </div>
//         </div>

//         {/* Right: Giant Document Title */}
//         <div style={{ textAlign: 'right' }}>
//           <div
//             style={{
//               fontSize: '28pt',
//               fontWeight: '900',
//               letterSpacing: '0.04em',
//               lineHeight: 1,
//               color: '#000000',
//               textTransform: 'uppercase',
//             }}
//           >
//             {documentTitle}
//           </div>
//         </div>
//       </div>

//       {/* Horizontal Divider Line */}
//       <div
//         style={{
//           borderBottom: '1.5pt solid #000000',
//           marginTop: '8pt',
//           marginBottom: '10pt',
//         }}
//       />
//     </div>
//   );
// }

// /**
//  * Invoice Number, Date & Status Block matching reference image:
//  * Solid black box on the right with Invoice Number & Date.
//  * Credentials & License on the left.
//  */
// function InvoiceMetaBanner({ reference, date, status = 'Confirmed', labelPrefix = 'Invoice Number:' }) {
//   return (
//     <div
//       className="avoid-break av-room-meta"
//       style={{
//         display: 'flex',
//         justifyContent: 'space-between',
//         alignItems: 'flex-start',
//         marginBottom: '12pt',
//       }}
//     >
//       {/* Left: Resort Tax & License Credentials */}
//       <div style={{ fontSize: '7.8pt', color: '#4b5563', lineHeight: 1.5 }}>
//         <div>
//           <span style={{ fontWeight: '700', color: '#111827' }}>VAT / TIN Reg No: </span>
//           AVI-VAT-9400281
//         </div>
//         <div>
//           <span style={{ fontWeight: '700', color: '#111827' }}>SL Tourism License: </span>
//           SLTDA/SQ/2026/0842
//         </div>
//         <div>
//           <span style={{ fontWeight: '700', color: '#111827' }}>Folio Security Code: </span>
//           AVI-{reference}-SEC
//         </div>
//       </div>

//       {/* Right: Solid Black Badge */}
//       <div
//         style={{
//           backgroundColor: '#000000',
//           color: '#ffffff',
//           borderRadius: '4pt',
//           padding: '8pt 14pt',
//           textAlign: 'left',
//           minWidth: '175pt',
//           boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
//         }}
//       >
//         <div style={{ fontSize: '9pt', fontWeight: '700', marginBottom: '2pt', letterSpacing: '0.02em' }}>
//           {labelPrefix} <span style={{ fontFamily: 'monospace', fontSize: '9.5pt' }}>{reference}</span>
//         </div>
//         <div style={{ fontSize: '8pt', opacity: 0.95 }}>
//           Date: <span style={{ fontWeight: '600' }}>{date}</span>
//         </div>
//         <div style={{ fontSize: '8pt', opacity: 0.95, marginTop: '1pt' }}>
//           Status: <span style={{ fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{status}</span>
//         </div>
//       </div>
//     </div>
//   );
// }

// /**
//  * Two-column FROM / TO Dossier strictly matching reference structure.
//  */
// function InvoiceParties({ guest, reference }) {
//   return (
//     <div
//       className="avoid-break av-room-party"
//       style={{
//         display: 'flex',
//         justifyContent: 'space-between',
//         gap: '24pt',
//         marginBottom: '12pt',
//       }}
//     >
//       {/* Left Column: FROM */}
//       <div style={{ flex: 1 }}>
//         <div
//           style={{
//             fontSize: '9.5pt',
//             fontWeight: '800',
//             color: '#000000',
//             textTransform: 'uppercase',
//             letterSpacing: '0.05em',
//             marginBottom: '4pt',
//           }}
//         >
//           FROM:
//         </div>
//         <div style={{ fontSize: '8.5pt', color: '#1f2937', lineHeight: 1.48 }}>
//           <div style={{ fontWeight: '700', color: '#000000' }}>Aviora Resort &amp; Lagoon Sanctuary</div>
//           <div>Bentota Coastal Reserve, Southern Province</div>
//           <div>Post Code: 80500, Sri Lanka</div>
//           <div>
//             <span style={{ fontWeight: '600' }}>Phone:</span> +94 11 000 0000 / +94 91 223 4567
//           </div>
//           <div>
//             <span style={{ fontWeight: '600' }}>Email:</span> reservations@aviora.com
//           </div>
//           <div>
//             <span style={{ fontWeight: '600' }}>Web:</span> www.avioraresort.com
//           </div>
//         </div>
//       </div>

//       {/* Right Column: TO */}
//       <div style={{ flex: 1 }}>
//         <div
//           style={{
//             fontSize: '9.5pt',
//             fontWeight: '800',
//             color: '#000000',
//             textTransform: 'uppercase',
//             letterSpacing: '0.05em',
//             marginBottom: '4pt',
//           }}
//         >
//           TO:
//         </div>
//         <div style={{ fontSize: '8.5pt', color: '#1f2937', lineHeight: 1.48 }}>
//           <div style={{ fontWeight: '700', fontSize: '9.5pt', color: '#000000' }}>{guest.name}</div>
//           <div>{guest.country ? `Region / Country: ${guest.country}` : 'Valued International Guest'}</div>
//           <div>
//             <span style={{ fontWeight: '600' }}>Phone:</span> {guest.phone}
//           </div>
//           <div>
//             <span style={{ fontWeight: '600' }}>Email:</span> {guest.email}
//           </div>
//           <div>
//             <span style={{ fontWeight: '600' }}>Guest Folio:</span> G-{reference}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// /**
//  * Key Reservation / Stay Schedule Bar (Professional Enhancement)
//  */
// function StayScheduleBar({ checkIn, checkOut, nights, bedding, adults, children, villaName }) {
//   return (
//     <div
//       className="avoid-break av-room-schedule"
//       style={{
//         display: 'flex',
//         border: '1px solid #d1d5db',
//         borderRadius: '3pt',
//         backgroundColor: '#f9fafb',
//         padding: '7pt 10pt',
//         marginBottom: '11pt',
//         fontSize: '8.2pt',
//       }}
//     >
//       <div style={{ flex: 1, borderRight: '1px solid #e5e7eb', paddingRight: '8pt' }}>
//         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
//           CHECK-IN (ARRIVAL)
//         </div>
//         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>{longDate(checkIn)}</div>
//         <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>From 14:00 onwards</div>
//       </div>

//       <div style={{ flex: 1, borderRight: '1px solid #e5e7eb', padding: '0 8pt' }}>
//         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
//           CHECK-OUT (DEPARTURE)
//         </div>
//         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>{longDate(checkOut)}</div>
//         <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>Until 12:00 noon</div>
//       </div>

//       <div style={{ flex: 1, borderRight: '1px solid #e5e7eb', padding: '0 8pt' }}>
//         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
//           STAY DURATION &amp; GUESTS
//         </div>
//         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>
//           {nights} Night{nights === 1 ? '' : 's'} Total
//         </div>
//         <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>
//           {adults || 1} Adult{(adults || 1) === 1 ? '' : 's'}
//           {children ? `, ${children} Child${children === 1 ? '' : 'ren'}` : ''}
//         </div>
//       </div>

//       <div style={{ flex: 1.1, paddingLeft: '8pt' }}>
//         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
//           VILLA &amp; BED ARRANGEMENT
//         </div>
//         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>{villaName}</div>
//         <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>{bedding}</div>
//       </div>
//     </div>
//   );
// }

// function DiningScheduleBar({ venueName, date, time, partySize, occasion }) {
//   return (
//     <div
//       className="avoid-break av-room-schedule"
//       style={{
//         display: 'flex',
//         border: '1px solid #d1d5db',
//         borderRadius: '3pt',
//         backgroundColor: '#f9fafb',
//         padding: '7pt 10pt',
//         marginBottom: '11pt',
//         fontSize: '8.2pt',
//       }}
//     >
//       <div style={{ flex: 1, borderRight: '1px solid #e5e7eb', paddingRight: '8pt' }}>
//         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
//           DINING DATE
//         </div>
//         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>{longDate(date)}</div>
//       </div>

//       <div style={{ flex: 1, borderRight: '1px solid #e5e7eb', padding: '0 8pt' }}>
//         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
//           SITTING TIME
//         </div>
//         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>{time}</div>
//       </div>

//       <div style={{ flex: 1, borderRight: '1px solid #e5e7eb', padding: '0 8pt' }}>
//         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
//           PARTY SIZE (COVERS)
//         </div>
//         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>
//           {partySize} Guest{partySize === 1 ? '' : 's'}
//         </div>
//       </div>

//       <div style={{ flex: 1.2, paddingLeft: '8pt' }}>
//         <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
//           VENUE &amp; OCCASION
//         </div>
//         <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>{venueName}</div>
//         <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>{occasion || 'Fine Dining & Lagoon Atmosphere'}</div>
//       </div>
//     </div>
//   );
// }

// /**
//  * Bottom Section strictly matching reference image:
//  * Left: Solid black box for Payment Method
//  * Center: Authorized Signature & Official Seal
//  * Right: Contact details with icons
//  */
// function InvoiceFooterBlocks({
//   paymentMethod,
//   paymentAccount,
//   status = 'Confirmed',
//   currency = 'LKR',
//   reference,
//   signatoryTitle = 'Front Desk & Cashier Auditing',
// }) {
//   return (
//     <div
//       className="avoid-break av-room-footer"
//       style={{
//         display: 'flex',
//         justifyContent: 'space-between',
//         alignItems: 'flex-end',
//         marginTop: '14pt',
//         paddingTop: '8pt',
//       }}
//     >
//       {/* Left: Solid Black Payment Block */}
//       <div
//         style={{
//           backgroundColor: '#000000',
//           color: '#ffffff',
//           borderRadius: '3pt',
//           padding: '8pt 14pt',
//           fontSize: '8pt',
//           lineHeight: 1.5,
//           minWidth: '180pt',
//         }}
//       >
//         <div style={{ fontWeight: '700', fontSize: '8.5pt' }}>
//           Payment Method: <span style={{ fontWeight: '400' }}>{paymentMethod}</span>
//         </div>
//         {paymentAccount && (
//           <div style={{ fontSize: '7.8pt', opacity: 0.9 }}>
//             Account / Card: <span style={{ fontFamily: 'monospace' }}>{paymentAccount}</span>
//           </div>
//         )}
//         <div style={{ fontSize: '7.8pt', opacity: 0.9 }}>
//           Settlement Status: <span style={{ fontWeight: '700' }}>{status}</span> · {currency}
//         </div>
//       </div>

//       {/* Center: Official Authorized Signatory Line & Digital Seal */}
//       <div style={{ textAlign: 'center', minWidth: '130pt' }}>
//         <div
//           style={{
//             borderBottom: '1px solid #9ca3af',
//             width: '120pt',
//             margin: '0 auto 4pt',
//             height: '18pt',
//             display: 'flex',
//             alignItems: 'flex-end',
//             justifyContent: 'center',
//           }}
//         >
//           <span
//             style={{
//               fontFamily: 'Georgia, serif',
//               fontStyle: 'italic',
//               fontSize: '8pt',
//               color: '#374151',
//               letterSpacing: '0.04em',
//             }}
//           >
//             Aviora Front Desk
//           </span>
//         </div>
//         <div
//           style={{
//             fontSize: '6.5pt',
//             fontWeight: '700',
//             textTransform: 'uppercase',
//             letterSpacing: '0.08em',
//             color: '#4b5563',
//           }}
//         >
//           Authorized Signatory
//         </div>
//         <div style={{ fontSize: '6pt', color: '#6b7280' }}>{signatoryTitle}</div>
//       </div>

//       {/* Right: Contact Information with Inline SVG Icons (Matching Image 3!) */}
//       <div style={{ textAlign: 'right', fontSize: '8.2pt', color: '#111827', lineHeight: 1.6 }}>
//         <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '5pt' }}>
//           {/* Phone Icon */}
//           <svg
//             width="12"
//             height="12"
//             viewBox="0 0 24 24"
//             fill="none"
//             stroke="#000000"
//             strokeWidth="2.2"
//             strokeLinecap="round"
//             strokeLinejoin="round"
//           >
//             <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
//           </svg>
//           <span style={{ fontWeight: '600' }}>+94 11 000 0000</span>
//         </div>

//         <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '5pt' }}>
//           {/* Globe Icon */}
//           <svg
//             width="12"
//             height="12"
//             viewBox="0 0 24 24"
//             fill="none"
//             stroke="#000000"
//             strokeWidth="2.2"
//             strokeLinecap="round"
//             strokeLinejoin="round"
//           >
//             <circle cx="12" cy="12" r="10" />
//             <line x1="2" y1="12" x2="22" y2="12" />
//             <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
//           </svg>
//           <span style={{ fontWeight: '500' }}>www.avioraresort.com</span>
//         </div>

//         <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '5pt' }}>
//           {/* Mail Icon */}
//           <svg
//             width="12"
//             height="12"
//             viewBox="0 0 24 24"
//             fill="none"
//             stroke="#000000"
//             strokeWidth="2.2"
//             strokeLinecap="round"
//             strokeLinejoin="round"
//           >
//             <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
//             <polyline points="22,6 12,13 2,6" />
//           </svg>
//           <span style={{ color: '#4b5563' }}>reservations@aviora.com</span>
//         </div>
//       </div>
//     </div>
//   );
// }

// /* --------------------------------------------------------------------------
//    Document 1: StayVoucher / Guest Villa Booking Invoice
//    -------------------------------------------------------------------------- */

// export function hasStayBreakdown(booking) {
//   if (!booking || !Array.isArray(booking.addons) || !Array.isArray(booking.taxes)) return false;
//   const { addons, taxes } = booking;
//   const cents = (value) => Math.round(Number(value) * 100);
//   return ['roomSubtotal', 'addonsTotal', 'discountAmount', 'netSubtotal', 'taxTotal', 'finalTotal'].every((k) => booking[k] != null && Number.isFinite(Number(booking[k]))) &&
//     addons.every((a) => a?.lineTotal != null && Number.isFinite(Number(a.lineTotal))) && taxes.every((t) => t?.taxAmount != null && Number.isFinite(Number(t.taxAmount))) &&
//     addons.reduce((sum, a) => sum + cents(a.lineTotal), 0) === cents(booking.addonsTotal) &&
//     taxes.reduce((sum, t) => sum + cents(t.taxAmount), 0) === cents(booking.taxTotal) &&
//     cents(booking.roomSubtotal) + cents(booking.addonsTotal) - cents(booking.discountAmount) === cents(booking.netSubtotal) &&
//     cents(booking.netSubtotal) + cents(booking.taxTotal) === cents(booking.finalTotal);
// }

// export function StayVoucher({ booking, isAdmin = false, summaryOnly = false, settlement = null }) {
//   const currentUser = useSelector(selectCurrentUser);
//   const guest = resolveGuestDetails(booking, isAdmin ? null : currentUser);
//   const nights = Number(booking.nights) || 1;

//   const addons = Array.isArray(booking.addons) ? booking.addons : [];
//   const taxes = Array.isArray(booking.taxes) ? booking.taxes : [];
//   const total = Number(booking.finalTotal);
//   const hasBreakdown = !summaryOnly && hasStayBreakdown(booking);
//   const roomBase = hasBreakdown ? Number(booking.roomSubtotal) : 0;
//   const unitNightRate = roomBase / nights;
//   const addonsTotal = hasBreakdown ? Number(booking.addonsTotal) : 0;
//   const subTotal = roomBase + addonsTotal;
//   const discount = hasBreakdown ? Number(booking.discountAmount) : 0;
//   const grandTotal = Number.isFinite(total) && booking.finalTotal != null ? total : null;

//   let rowCounter = 1;

//   return (
//     <>
//       {/* 1. Header */}
//       <InvoiceHeader documentTitle={isAdmin ? "INVOICE" : "VOUCHER"} documentSubtitle="SANCTUARY OF GRANDEUR · SRI LANKA" />

//       {/* 2. Reference & Date Block */}
//       <InvoiceMetaBanner
//         reference={booking.referenceId}
//         date={shortDate(booking.bookedAt || new Date().toISOString())}
//         status={booking.status || 'Confirmed'}
//         labelPrefix={isAdmin ? "Invoice Number:" : "Booking reference:"}
//       />

//       {/* 3. FROM & TO Dossier */}
//       <InvoiceParties guest={guest} reference={booking.referenceId} />

//       {/* 4. Stay Schedule Strip (Professional Enhancement) */}
//       <StayScheduleBar
//         checkIn={booking.checkIn}
//         checkOut={booking.checkOut}
//         nights={nights}
//         bedding={guest.bedConfig}
//         adults={booking.adults}
//         children={booking.children}
//         villaName={guest.villaName}
//       />

//       {/* 5. Section Heading strictly like Image 3 */}
//       <div
//         className="avoid-break"
//         style={{
//           fontSize: '10.5pt',
//           fontWeight: '800',
//           color: '#000000',
//           marginBottom: '5pt',
//         }}
//       >
//         Description of Accommodation &amp; Sanctuary Services:
//       </div>

//       {/* 6. Itemized Services Table */}
//       {hasBreakdown ? <>
//       <table className="avoid-break av-room-items" style={{ width: '100%', marginBottom: '6pt' }}>
//         <thead>
//           <tr style={{ backgroundColor: '#000000', color: '#ffffff' }}>
//             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '6%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
//               No
//             </th>
//             <th style={{ padding: '6pt 8pt', textAlign: 'left', width: '46%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
//               Service Description
//             </th>
//             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '14%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
//               Duration
//             </th>
//             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
//               Rate / Night
//             </th>
//             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
//               Total
//             </th>
//           </tr>
//         </thead>
//         <tbody>
//           {/* Row 1: Reserved Villa */}
//           <tr>
//             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
//               {rowCounter++}
//             </td>
//             <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
//               <div style={{ fontWeight: '700', color: '#000000', fontSize: '9pt' }}>{guest.villaName}</div>
//               <div style={{ fontSize: '7.6pt', color: '#4b5563', marginTop: '1pt' }}>
//                 Rate Plan: <span style={{ fontWeight: '600' }}>{guest.ratePlanName}</span> · {guest.bedConfig}
//               </div>
//               <div style={{ fontSize: '7.2pt', color: '#6b7280' }}>
//                 {shortDate(booking.checkIn)} to {shortDate(booking.checkOut)} ({nights} night{nights === 1 ? '' : 's'})
//               </div>
//             </td>
//             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
//               {nights} Night{nights === 1 ? '' : 's'}
//             </td>
//             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
//               {money(unitNightRate, booking.currency)}
//             </td>
//             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
//               {money(roomBase, booking.currency)}
//             </td>
//           </tr>

//           {/* Additional Addons / Experiences (if any) */}
//           {addons.map((a) => (
//             <tr key={a.id || a.name}>
//               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
//                 {rowCounter++}
//               </td>
//               <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
//                 <div style={{ fontWeight: '700', color: '#000000', fontSize: '8.8pt' }}>{a.name}</div>
//                 <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>{a.chargeBasis || 'Curated sanctuary experience'}</div>
//               </td>
//               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
//                 {a.quantity > 1 ? `${a.quantity} Units` : '1 Experience'}
//               </td>
//               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
//                 {money(a.unitPrice, booking.currency)}
//               </td>
//               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
//                 {money(a.lineTotal, booking.currency)}
//               </td>
//             </tr>
//           ))}

//           {/* Promotional Discount (if any) */}
//           {discount > 0 && (
//             <tr>
//               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
//                 {rowCounter++}
//               </td>
//               <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
//                 <div style={{ fontWeight: '700', color: '#047857' }}>Promotional Privilege Savings</div>
//                 <div style={{ fontSize: '7.5pt', color: '#065f46' }}>
//                   Code Applied: {booking.promoCode || 'RESORT-PROMO'} ({booking.promoDiscountPct || 10}%)
//                 </div>
//               </td>
//               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', color: '#047857' }}>
//                 Special Rate
//               </td>
//               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', color: '#047857' }}>
//                 −{booking.promoDiscountPct || 10}%
//               </td>
//               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700', color: '#047857' }}>
//                 −{money(discount, booking.currency)}
//               </td>
//             </tr>
//           )}
//         </tbody>
//       </table>

//       {/* 7. Summary / Financial Breakdown (Right-aligned, matching Image 3!) */}
//       <div className="avoid-break" style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8pt' }}>
//         <table className="av-room-totals" style={{ width: '45%', borderCollapse: 'collapse', fontSize: '8.8pt' }}>
//           <tbody>
//             <tr>
//               <td style={{ padding: '3.5pt 6pt', textAlign: 'right', fontWeight: '600', color: '#374151' }}>
//                 Sub Total:
//               </td>
//               <td className="num" style={{ padding: '3.5pt 6pt', width: '50%', fontWeight: '600' }}>
//                 {money(subTotal, booking.currency)}
//               </td>
//             </tr>

//             {discount > 0 && (
//               <tr>
//                 <td style={{ padding: '3pt 6pt', textAlign: 'right', color: '#047857', fontWeight: '600' }}>
//                   Promotional Discount:
//                 </td>
//                 <td className="num" style={{ padding: '3pt 6pt', color: '#047857', fontWeight: '600' }}>
//                   −{money(discount, booking.currency)}
//                 </td>
//               </tr>
//             )}

//             {taxes.map((tax, index) => (
//               <tr key={index}>
//                 <td style={{ padding: '3pt 6pt', textAlign: 'right', color: '#4b5563' }}>{tax.displayName || tax.code || 'Recorded tax'}:</td>
//                 <td className="num" style={{ padding: '3pt 6pt', color: '#4b5563' }}>{money(tax.taxAmount, booking.currency)}</td>
//               </tr>
//             ))}

//             <tr>
//               <td
//                 style={{
//                   padding: '6pt 6pt 4pt',
//                   textAlign: 'right',
//                   fontWeight: '800',
//                   fontSize: '10.5pt',
//                   borderTop: '1.5pt solid #000000',
//                   color: '#000000',
//                 }}
//               >
//                 Total:
//               </td>
//               <td
//                 className="num"
//                 style={{
//                   padding: '6pt 6pt 4pt',
//                   fontWeight: '800',
//                   fontSize: '11pt',
//                   borderTop: '1.5pt solid #000000',
//                   color: '#000000',
//                 }}
//               >
//                 {money(grandTotal, booking.currency)}
//               </td>
//             </tr>
//             {settlement?.rows.map(([label, value]) => (
//               <tr key={label}>
//                 <td style={{ padding: '2.5pt 6pt', textAlign: 'right', color: '#374151' }}>{label}:</td>
//                 <td className="num" style={{ padding: '2.5pt 6pt', fontWeight: 700 }}>{value}</td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>

//       </> : <div className="avoid-break" style={{ border: '1px solid #e5e7eb', padding: '10pt', marginBottom: '8pt' }}>
//         <div style={{ fontWeight: 700 }}>{guest.villaName} · {nights} night(s)</div>
//         <div style={{ marginTop: '5pt' }}>Recorded reservation total: <strong>{grandTotal == null ? 'Unavailable' : money(grandTotal, booking.currency)}</strong></div>
//         <div style={{ marginTop: '5pt', fontSize: '8pt' }}>Reservation summary only. Itemized charges are unavailable or require reconciliation. Do not use this summary as an itemized tax invoice.</div>
//       </div>}

//       {/* 8. Guest Special Requests Box (If any) */}
//       {guest.specialRequests && (
//         <div
//           className="avoid-break"
//           style={{
//             borderLeft: '2.5pt solid #000000',
//             backgroundColor: '#f9fafb',
//             padding: '5pt 8pt',
//             marginBottom: '7pt',
//             fontSize: '7.8pt',
//             color: '#1f2937',
//           }}
//         >
//           <span style={{ fontWeight: '700', textTransform: 'uppercase', fontSize: '7pt', letterSpacing: '0.05em' }}>
//             Guest Special Requests &amp; Preferences:{' '}
//           </span>
//           &ldquo;{guest.specialRequests}&rdquo;
//         </div>
//       )}

//       {/* 9. Thank You Notice & Terms */}
//       <div className="avoid-break" style={{ fontSize: '8pt', color: '#374151', lineHeight: 1.45, marginBottom: '6pt' }}>
//         <div>
//           {settlement ? 'Thank you for choosing Aviora Resort. Please retain your final invoice for your records.'
//             : isAdmin ? 'Thank you for choosing Aviora Resort. Please present this invoice or photo identification upon arrival at Sanctuary Reception.'
//             : 'Booking confirmation only. Your final invoice will be available after checkout.'}
//         </div>
//         <div style={{ marginTop: '2pt', fontSize: '7.6pt', color: '#4b5563' }}>
//           <span style={{ fontWeight: '700' }}>Cancellation Policy: </span>
//           {booking.isRefundable !== false
//             ? booking.cancellationDeadline
//               ? `Complimentary cancellation permitted until ${stamp(booking.cancellationDeadline)}. Later changes incur full rate.`
//               : 'Complimentary cancellation permitted prior to check-in.'
//             : 'Non-refundable rate plan. Changes or cancellations are subject to full stay forfeiture.'}
//         </div>
//       </div>

//       {/* 10. Bottom Blocks (Matching Image 3!) */}
//       <InvoiceFooterBlocks
//         paymentMethod={settlement ? settlement.method :
//           booking.payment?.method === 'card'
//             ? 'Credit / Debit Card'
//             : booking.payment?.method === 'resort' ? 'Pay at Resort' : 'Payment method unavailable'
//         }
//         paymentAccount={settlement ? null :
//           booking.payment?.status === 'Paid' ? 'Receipt recorded' : 'Payment not confirmed'
//         }
//         status={settlement?.status || booking.payment?.status || 'Payment not confirmed'}
//         currency={booking.currency || 'LKR'}
//         reference={booking.referenceId}
//         signatoryTitle="Front Desk & Cashier Auditing"
//       />
//     </>
//   );
// }

// /* --------------------------------------------------------------------------
//    Document 2: StayInvoice / Accounting Tax Invoice for Admin
//    -------------------------------------------------------------------------- */

// function StayInvoice({ booking }) {
//   const currentUser = useSelector(selectCurrentUser);
//   const guest = resolveGuestDetails(booking, currentUser);
//   const nights = Number(booking.nights) || 1;

//   const roomBase = Number(booking.roomSubtotal) || Number(booking.finalTotal) || 0;
//   const addons = booking.addons || [];
//   const discount = Number(booking.discountAmount) || 0;
//   const netSubtotal = Number(booking.netSubtotal) || (roomBase - discount);
//   const finalTotal = Number(booking.finalTotal) || netSubtotal;

//   let rowCounter = 1;

//   return (
//     <>
//       <InvoiceHeader documentTitle="TAX INVOICE" documentSubtitle="CERTIFIED CORPORATE TAX INVOICE · SRI LANKA" />

//       <InvoiceMetaBanner
//         reference={booking.referenceId}
//         date={shortDate(new Date().toISOString())}
//         status={booking.status || 'Settled'}
//         labelPrefix="Tax Invoice No:"
//       />

//       <InvoiceParties guest={guest} reference={booking.referenceId} />

//       <StayScheduleBar
//         checkIn={booking.checkIn}
//         checkOut={booking.checkOut}
//         nights={nights}
//         bedding={guest.bedConfig}
//         adults={booking.adults}
//         children={booking.children}
//         villaName={guest.villaName}
//       />

//       <div
//         className="avoid-break"
//         style={{
//           fontSize: '10.5pt',
//           fontWeight: '800',
//           color: '#000000',
//           marginBottom: '5pt',
//         }}
//       >
//         Itemized Hospitality &amp; Accommodation Charges:
//       </div>

//       <table className="avoid-break" style={{ width: '100%', marginBottom: '6pt' }}>
//         <thead>
//           <tr style={{ backgroundColor: '#000000', color: '#ffffff' }}>
//             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '6%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
//               No
//             </th>
//             <th style={{ padding: '6pt 8pt', textAlign: 'left', width: '46%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
//               Service Description
//             </th>
//             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '14%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
//               Duration
//             </th>
//             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
//               Unit Rate
//             </th>
//             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
//               Total
//             </th>
//           </tr>
//         </thead>
//         <tbody>
//           <tr>
//             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
//               {rowCounter++}
//             </td>
//             <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
//               <div style={{ fontWeight: '700', color: '#000000' }}>{guest.villaName} — {guest.ratePlanName}</div>
//               <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>
//                 Folio stay: {shortDate(booking.checkIn)} to {shortDate(booking.checkOut)}
//               </div>
//             </td>
//             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
//               {nights} Night{nights === 1 ? '' : 's'}
//             </td>
//             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
//               {money(roomBase / nights, booking.currency)}
//             </td>
//             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
//               {money(roomBase, booking.currency)}
//             </td>
//           </tr>

//           {addons.map((a) => (
//             <tr key={a.id || a.name}>
//               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
//                 {rowCounter++}
//               </td>
//               <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
//                 <div style={{ fontWeight: '700', color: '#000000' }}>{a.name}</div>
//                 <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>{a.chargeBasis}</div>
//               </td>
//               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
//                 {a.quantity || 1}
//               </td>
//               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
//                 {money(a.unitPrice, booking.currency)}
//               </td>
//               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
//                 {money(a.lineTotal, booking.currency)}
//               </td>
//             </tr>
//           ))}

//           {discount > 0 && (
//             <tr>
//               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
//                 {rowCounter++}
//               </td>
//               <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', color: '#047857' }}>
//                 Promotional Discount ({booking.promoCode})
//               </td>
//               <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', color: '#047857' }}>—</td>
//               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', color: '#047857' }}>−{booking.promoDiscountPct}%</td>
//               <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700', color: '#047857' }}>
//                 −{money(discount, booking.currency)}
//               </td>
//             </tr>
//           )}
//         </tbody>
//       </table>

//       {/* Tax Cascade Breakdown */}
//       <div className="avoid-break" style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8pt' }}>
//         <table style={{ width: '48%', borderCollapse: 'collapse', fontSize: '8.8pt' }}>
//           <tbody>
//             <tr>
//               <td style={{ padding: '3pt 6pt', textAlign: 'right', fontWeight: '600' }}>Net Subtotal:</td>
//               <td className="num" style={{ padding: '3pt 6pt', fontWeight: '600' }}>
//                 {money(netSubtotal, booking.currency)}
//               </td>
//             </tr>

//             {booking.taxes?.map((t) => (
//               <tr key={t.code || t.displayName}>
//                 <td style={{ padding: '2.5pt 6pt', textAlign: 'right', color: '#4b5563' }}>
//                   {t.displayName} ({t.percentage}%):
//                 </td>
//                 <td className="num" style={{ padding: '2.5pt 6pt', color: '#4b5563' }}>
//                   {money(t.taxAmount, booking.currency)}
//                 </td>
//               </tr>
//             ))}

//             <tr>
//               <td
//                 style={{
//                   padding: '6pt 6pt 4pt',
//                   textAlign: 'right',
//                   fontWeight: '800',
//                   fontSize: '10.5pt',
//                   borderTop: '1.5pt solid #000000',
//                   color: '#000000',
//                 }}
//               >
//                 Total Folio Balance:
//               </td>
//               <td
//                 className="num"
//                 style={{
//                   padding: '6pt 6pt 4pt',
//                   fontWeight: '800',
//                   fontSize: '11pt',
//                   borderTop: '1.5pt solid #000000',
//                   color: '#000000',
//                 }}
//               >
//                 {money(finalTotal, booking.currency)}
//               </td>
//             </tr>
//           </tbody>
//         </table>
//       </div>

//       <div className="avoid-break" style={{ fontSize: '7.8pt', color: '#4b5563', marginBottom: '8pt' }}>
//         This is an official certified tax invoice generated electronically by Aviora Central Financial Accounting. Valid without physical rubber seal.
//       </div>

//       <InvoiceFooterBlocks
//         paymentMethod={
//           booking.payment?.method === 'card'
//             ? 'Credit / Debit Card'
//             : booking.payment?.method === 'resort' ? 'Pay at Resort' : 'Payment method unavailable'
//         }
//         paymentAccount={booking.payment?.status === 'Paid' ? 'Receipt recorded' : 'Payment not confirmed'}
//         status={booking.payment?.status === "Paid" ? "Payment recorded" : booking.payment?.status === "Unverified" ? "Payment unverified" : "Payment not confirmed"}
//         currency={booking.currency || 'LKR'}
//         reference={booking.referenceId}
//         signatoryTitle="Corporate Financial Controller"
//       />
//     </>
//   );
// }

// /* --------------------------------------------------------------------------
//    Document 3: TableVoucher / Restaurant Dining Reservation Invoice
//    -------------------------------------------------------------------------- */

// function voucherZoom(table) {
//   if (!table) return 1;
//   const length = [table.guestName, table.email, table.venueName, table.occasion,
//     table.dietaryNotes, table.specialRequests].reduce((n, v) => n + (v?.length || 0), 0);
//   return length > 340 ? 0.9 : length > 220 ? 0.95 : 1;
// }

// // Only the isolated print entry supplies these server-verified payment values.
// // A legacy receipt can establish the payment but cannot tell us how much cash changed hands.
// export function finalDiningPayment(table) {
//   if (!table || table.status !== 'Completed' || table.currency !== 'LKR' || !table.invoiceDate) return null;
//   const cents = v => typeof v === 'number' && v >= 0 && Number.isSafeInteger(Math.round(v * 100)) &&
//     Math.round(v * 100) / 100 === v ? Math.round(v * 100) : null;
//   const total = cents(table.amount);
//   const method = table.collectionMethod;
//   const received = table.amountTendered == null ? null : cents(table.amountTendered);
//   const cash = method === 'cash';
//   if (total == null || cents(table.amountPaid) !== total || table.balanceDue !== 0 ||
//       (total === 0 ? method !== 'waived' : !cash && method !== 'card') ||
//       (table.amountTendered != null && (received === null || received < total || (!cash && received !== total))) ||
//       (cash && received !== null ? cents(table.changeReturned) !== received - total : table.changeReturned != null))
//     return null;
//   const format = value => 'Rs. ' + (value / 100).toLocaleString('en-LK', {
//     minimumFractionDigits: 2, maximumFractionDigits: 2,
//   });
//   return {
//     total: format(total),
//     method: cash ? 'Cash at Resort' : method === 'card' ? 'Card at Resort' : 'No charge',
//     status: total === 0 ? 'No charge' : 'Paid',
//     rows: [
//       ...(received === null ? [] : [['Amount received', format(received)]]),
//       ...(cash && received !== null ? [['Change returned', format(received - total)]] : []),
//       ['Amount paid', format(total)],
//       ['Balance due', format(0)],
//     ],
//   };
// }

// export function TableVoucher({ table, isAdmin = false, settlement = null, final = false }) {
//   const currentUser = useSelector(selectCurrentUser);
//   // Never use the signed-in employee as the guest on a printed voucher.
//   const dining = resolveDiningDetails(table, isAdmin ? null : currentUser);

//   const invoiceStatus = table.status || 'Confirmed';
//   const payment = final ? finalDiningPayment(table) : settlement;
//   if (final && !payment) return null;
//   const guest = {
//     name: dining.name,
//     email: dining.email,
//     phone: dining.phone,
//     country: table.country || 'Valued Dining Guest',
//   };

//   return (
//     <>
//       {/* 1. Header */}
//       <InvoiceHeader documentTitle={payment && !payment.provisional ? "INVOICE" : "VOUCHER"} documentSubtitle="RESTAURANT &amp; LAGOON DINING SANCTUARY · SRI LANKA" />

//       {/* 2. Reference & Date Block */}
//       <InvoiceMetaBanner
//         reference={table.referenceId}
//         date={table.invoiceDate
//           ? table.invoiceDate.split('-').reverse().join('/')
//           : new Date().toLocaleDateString('en-GB', {timeZone: 'Asia/Colombo'})}
//         status={invoiceStatus}
//         labelPrefix={payment && !payment.provisional ? "Invoice Number:" : "Table reference:"}
//       />

//       {/* 3. FROM & TO Dossier */}
//       <InvoiceParties guest={guest} reference={table.referenceId} />

//       {/* 4. Dining Schedule Strip (Professional Enhancement) */}
//       <DiningScheduleBar
//         venueName={dining.venueName}
//         date={table.date}
//         time={table.time}
//         partySize={table.partySize}
//         occasion={table.occasion}
//       />

//       {/* 5. Section Heading strictly like Image 3 */}
//       <div
//         className="avoid-break"
//         style={{
//           fontSize: '10.5pt',
//           fontWeight: '800',
//           color: '#000000',
//           marginBottom: '5pt',
//         }}
//       >
//         Description of Dining &amp; Table Reservation Services:
//       </div>

//       {/* 6. Itemized Services Table */}
//       <table className="avoid-break av-room-items av-dining-items" style={{ width: '100%', marginBottom: '6pt' }}>
//         <thead>
//           <tr style={{ backgroundColor: '#000000', color: '#ffffff' }}>
//             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '6%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
//               No
//             </th>
//             <th style={{ padding: '6pt 8pt', textAlign: 'left', width: '46%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
//               Service Description
//             </th>
//             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '14%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
//               Sitting / Time
//             </th>
//             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
//               Party Size
//             </th>
//             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
//               Total
//             </th>
//           </tr>
//         </thead>
//         <tbody>
//           {/* Row 1: Restaurant Table Reservation */}
//           <tr>
//             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
//               1
//             </td>
//             <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
//               <div style={{ fontWeight: '700', color: '#000000', fontSize: '9pt' }}>
//                 {dining.venueName} — Table Reservation
//               </div>
//               <div style={{ fontSize: '7.6pt', color: '#4b5563', marginTop: '1pt' }}>
//                 Dining Date: <span style={{ fontWeight: '600' }}>{longDate(table.date)}</span> · Sitting: {table.time}
//               </div>
//               <div style={{ fontSize: '7.2pt', color: '#6b7280' }}>
//                 {table.occasion ? `Occasion: ${table.occasion} · ` : ''}Atmosphere: Fine Dining &amp; Lagoon Deck
//               </div>
//             </td>
//             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
//               {table.time}
//             </td>
//             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
//               {table.partySize} Guest{table.partySize === 1 ? '' : 's'}
//             </td>
//             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
//               Complimentary
//             </td>
//           </tr>

//           {/* Row 2: Guaranteed Table Service Cover */}
//           <tr>
//             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
//               2
//             </td>
//             <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
//               <div style={{ fontWeight: '700', color: '#000000', fontSize: '8.8pt' }}>
//                 {payment ? 'Dining & beverages' : 'Table allocation'}
//               </div>
//               <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>
//                 {payment ? 'Restaurant bill for this sitting, including applicable charges.' : 'Food and beverages are billed at the restaurant.'}
//               </div>
//             </td>
//             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
//               During Sitting
//             </td>
//             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
//               {table.partySize} Cover{table.partySize === 1 ? '' : 's'}
//             </td>
//             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
//               {payment?.total || "Pay at venue"}
//             </td>
//           </tr>
//         </tbody>
//       </table>

//       {/* Use the single bill recorded at the venue. No online reservation fee is collected. */}
//       {payment && (
//         <div className="avoid-break" data-aviora-final-dining={final ? table.referenceId : undefined}
//           style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8pt' }}>
//           <table className="av-room-totals" style={{ width: '53%', borderCollapse: 'collapse', fontSize: '8.8pt' }}>
//             <tbody>
//               {[
//                 ['Sub Total', payment.total],
//                 ['Table reservation fee', 'Rs. 0.00'],
//                 ['Total', payment.total],
//                 ...payment.rows,
//               ].map(([label, value]) => {
//                 const total = label === 'Total';
//                 const bold = total || label === 'Balance due' || label === 'Amount paid';
//                 return (
//                   <tr key={label} style={{
//                     borderTop: total ? '1.5pt solid black' : undefined,
//                     fontSize: total ? '10.5pt' : '8.8pt', fontWeight: bold ? 800 : 500,
//                     color: bold ? '#000' : '#374151',
//                   }}>
//                     <td style={{ padding: '3pt 6pt', textAlign: 'right' }}>{label}:</td>
//                     <td className="num" style={{ padding: '3pt 6pt', width: '48%' }}>{value}</td>
//                   </tr>
//                 );
//               })}
//             </tbody>
//           </table>
//         </div>
//       )}

//       {/* 8. Dietary Requirements & Special Requests Box (If any) */}
//       {(table.dietaryNotes || table.specialRequests) && (
//         <div
//           className="avoid-break"
//           style={{
//             borderLeft: '2.5pt solid #000000',
//             backgroundColor: '#f9fafb',
//             padding: '5pt 8pt',
//             marginBottom: '7pt',
//             fontSize: '7.8pt',
//             color: '#1f2937',
//           }}
//         >
//           {table.dietaryNotes && (
//             <div style={{ marginBottom: table.specialRequests ? '3pt' : 0 }}>
//               <span style={{ fontWeight: '700', textTransform: 'uppercase', fontSize: '7pt', letterSpacing: '0.05em' }}>
//                 Dietary Requirements &amp; Allergen Advisory:{' '}
//               </span>
//               <span style={{ fontWeight: '600', color: '#991b1b' }}>{table.dietaryNotes}</span>
//             </div>
//           )}
//           {table.specialRequests && (
//             <div>
//               <span style={{ fontWeight: '700', textTransform: 'uppercase', fontSize: '7pt', letterSpacing: '0.05em' }}>
//                 Special Table Notes:{' '}
//               </span>
//               &ldquo;{table.specialRequests}&rdquo;
//             </div>
//           )}
//         </div>
//       )}

//       {/* 9. Thank You Notice & Terms */}
//       <div className="avoid-break" style={{ fontSize: '8pt', color: '#374151', lineHeight: 1.45, marginBottom: '6pt' }}>
//         <div>
//           {final ? 'Thank you for dining at Aviora Resort. Please keep your final invoice for your records.'
//             : 'This voucher confirms your table reservation. The final invoice is issued when dining is complete.'}
//         </div>
//         {!payment && <div style={{ marginTop: '2pt', fontSize: '7.6pt', color: '#4b5563' }}>
//           <span style={{ fontWeight: '700' }}>Amendment Policy: </span>
//           {dining.venueName} requests {table.noticeHours ?? 4} hours notice for any amendments or cancellations.
//           {table.canCancel && table.cancellationDeadline && (
//             <span> (Complimentary cancellation allowed until {stamp(table.cancellationDeadline)}).</span>
//           )}
//         </div>}
//       </div>

//       <InvoiceFooterBlocks
//         paymentMethod={payment?.method || "Pay at restaurant"}
//         paymentAccount={null}
//         status={payment?.status || 'Reservation only'}
//         currency="LKR"
//         reference={table.referenceId}
//         signatoryTitle="Maitre d' &amp; Restaurant Manager"
//       />
//     </>
//   );
// }

// /* --------------------------------------------------------------------------
//    Document 4: TableDocket / Kitchen & Service Pass Docket for Admin
//    -------------------------------------------------------------------------- */

// function TableDocket({ table }) {
//   const currentUser = useSelector(selectCurrentUser);
//   const dining = resolveDiningDetails(table, currentUser);

//   const guest = {
//     name: dining.name,
//     email: dining.email,
//     phone: dining.phone,
//     country: 'Resident / Dining Guest',
//   };

//   return (
//     <>
//       <InvoiceHeader documentTitle="SERVICE DOCKET" documentSubtitle="RESTAURANT SERVICE PASS &amp; KITCHEN BRIEFING" />

//       <InvoiceMetaBanner
//         reference={table.referenceId}
//         date={shortDate(new Date().toISOString())}
//         status={table.status || 'Active Pass'}
//         labelPrefix="Service Docket No:"
//       />

//       <InvoiceParties guest={guest} reference={table.referenceId} />

//       <DiningScheduleBar
//         venueName={dining.venueName}
//         date={table.date}
//         time={table.time}
//         partySize={table.partySize}
//         occasion={table.occasion}
//       />

//       <div
//         className="avoid-break"
//         style={{
//           fontSize: '10.5pt',
//           fontWeight: '800',
//           color: '#000000',
//           marginBottom: '5pt',
//         }}
//       >
//         Table Briefing &amp; Kitchen Pass Particulars:
//       </div>

//       <table className="avoid-break" style={{ width: '100%', marginBottom: '8pt' }}>
//         <thead>
//           <tr style={{ backgroundColor: '#000000', color: '#ffffff' }}>
//             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '6%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
//               No
//             </th>
//             <th style={{ padding: '6pt 8pt', textAlign: 'left', width: '46%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
//               Service Parameter
//             </th>
//             <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '16%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
//               Scheduled Sitting
//             </th>
//             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '16%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
//               Cover Allocation
//             </th>
//             <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '16%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
//               Operational Status
//             </th>
//           </tr>
//         </thead>
//         <tbody>
//           <tr>
//             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
//               1
//             </td>
//             <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
//               <div style={{ fontWeight: '700', color: '#000000' }}>{dining.venueName} Table Reservation</div>
//               <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>
//                 Guest: {dining.name} · Phone: {dining.phone}
//               </div>
//             </td>
//             <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
//               {table.time}
//             </td>
//             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
//               {table.partySize} Covers
//             </td>
//             <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
//               Ready for Pass
//             </td>
//           </tr>
//         </tbody>
//       </table>

//       {table.dietaryNotes && (
//         <div
//           className="avoid-break"
//           style={{
//             border: '1.5pt solid #000000',
//             backgroundColor: '#fef2f2',
//             padding: '7pt 10pt',
//             marginBottom: '8pt',
//             borderRadius: '2pt',
//           }}
//         >
//           <div style={{ fontSize: '7.5pt', fontWeight: '800', color: '#991b1b', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
//             CRITICAL DIETARY REQUIREMENTS &amp; ALLERGIES — BRIEF EXECUTIVE CHEF
//           </div>
//           <div style={{ fontSize: '9.5pt', fontWeight: '700', color: '#111827', marginTop: '2pt' }}>
//             {table.dietaryNotes}
//           </div>
//         </div>
//       )}

//       {table.specialRequests && (
//         <div
//           className="avoid-break"
//           style={{
//             borderLeft: '2.5pt solid #000000',
//             backgroundColor: '#f9fafb',
//             padding: '5pt 8pt',
//             marginBottom: '8pt',
//             fontSize: '8pt',
//           }}
//         >
//           <span style={{ fontWeight: '700' }}>Guest Service Notes: </span>
//           {table.specialRequests}
//         </div>
//       )}

//       <InvoiceFooterBlocks
//         paymentMethod="Direct Restaurant Settlement"
//         paymentAccount={table.stayReference ? `Linked Stay: ${table.stayReference}` : 'Non-resident Table'}
//         status="Confirmed for Service"
//         currency="LKR"
//         reference={table.referenceId}
//         signatoryTitle="Executive Chef / Restaurant Lead"
//       />
//     </>
//   );
// }

// /* --------------------------------------------------------------------------
//    The print pipeline with requestAnimationFrame.
//    -------------------------------------------------------------------------- */

// // Browser print and the API's headless print job use the very same portal,
// // component, stylesheet and public logo. No separate document layout exists.
// function printDocumentPortal(node) {
//   return createPortal(
//     <>
//       <style>{PRINT_CSS}</style>
//       <div id="aviora-print-root" style={{ zoom: voucherZoom(node.props?.table) }}>
//         {node}
//       </div>
//     </>,
//     window.document.body,
//   );
// }

// function tableVoucherNode(table, isAdmin, settlement) {
//   return <TableVoucher table={table} isAdmin={isAdmin} settlement={settlement} />;
// }

// export function TableVoucherPrint({ table }) {
//   return printDocumentPortal(<TableVoucher table={table} isAdmin final />);
// }

// function waitForLogo(image) {
//   if (image.complete) return Promise.resolve(image.naturalWidth > 0);
//   return new Promise(resolve => {
//     const finish = () => {
//       image.removeEventListener('load', finish);
//       image.removeEventListener('error', finish);
//       resolve(image.naturalWidth > 0);
//     };
//     image.addEventListener('load', finish);
//     image.addEventListener('error', finish);
//     if (image.complete) finish();
//   });
// }

// export async function waitForTableVoucher(referenceId) {
//   const root = document.getElementById('aviora-print-root');
//   if (!root || !root.textContent.includes(referenceId) ||
//       root.querySelector('[data-aviora-final-dining]')?.getAttribute('data-aviora-final-dining') !== referenceId) return false;
//   const logo = root.querySelector('img');
//   if (!logo) return false;
//   try {
//     if (!(await waitForLogo(logo))) return false;
//     if (!logo.naturalWidth || !logo.naturalHeight) return false;

//     // Keep large original logos sharp at print size without attaching a multi-MB image.
//     // The source file stays in the frontend. Only this disposable print DOM is optimized.
//     const scale = 384 / Math.max(logo.naturalWidth, logo.naturalHeight);
//     if (scale < 1) {
//       const canvas = document.createElement('canvas');
//       canvas.width = Math.max(1, Math.round(logo.naturalWidth * scale));
//       canvas.height = Math.max(1, Math.round(logo.naturalHeight * scale));
//       const ctx = canvas.getContext('2d');
//       if (ctx) {
//         ctx.imageSmoothingEnabled = true;
//         ctx.imageSmoothingQuality = 'high';
//         ctx.drawImage(logo, 0, 0, canvas.width, canvas.height);
//         logo.src = canvas.toDataURL('image/png');
//         if (!(await waitForLogo(logo))) return false;
//       }
//     }
//     await document.fonts.ready;
//     return root.isConnected && root.getBoundingClientRect().height > 0 && logo.naturalWidth > 0;
//   } catch {
//     return false;
//   }
// }

// export function usePrintDocument() {
//   const [printing, setPrinting] = useState(false);
//   const [document_, setDocument] = useState(null);

//   const print = useCallback((node) => {
//     setDocument(node);
//     setPrinting(true);

//     // Two frames: one for React to commit the portal, one for the browser to
//     // lay it out. Calling print() in the same tick prints an empty sheet.
//     requestAnimationFrame(() => {
//       requestAnimationFrame(async () => {
//         // Wait briefly for the original logo, also on a cold mobile browser.
//         const logo = window.document.querySelector('#aviora-print-root img');
//         if (logo?.decode) {
//           await Promise.race([
//             logo.decode().catch(() => undefined),
//             new Promise(resolve => window.setTimeout(resolve, 2500)),
//           ]);
//         }
//         window.print();
//         setPrinting(false);
//         // Left mounted briefly so Safari, which returns from print()
//         // asynchronously, still has the node.
//         setTimeout(() => setDocument(null), 800);
//       });
//     });
//   }, []);

//   const portal = useMemo(
//     () => document_ ? printDocumentPortal(document_) : null,
//     [document_],
//   );

//   return { print, printing, portal };
// }

// /**
//  * Action Buttons for triggering document print / PDF download.
//  * Default guest button is renamed to "PDF Invoice" to match user expectations.
//  */
// export function DocumentButtons({
//   voucher,
//   invoice,
//   isAdmin = false,
//   compact = false,
//   voucherLabel = 'PDF Invoice',
// }) {
//   const { print, printing, portal } = usePrintDocument();

//   const size = compact ? 12 : 13;
//   const base = compact
//     ? 'px-2.5 py-1.5 rounded-lg text-[10px]'
//     : 'px-3.5 py-2 rounded-xl text-[11px]';

//   return (
//     <>
//       <div className="flex items-center gap-1.5">
//         <button
//           type="button"
//           onClick={() => print(voucher)}
//           disabled={printing}
//           title="Open official invoice. Choose Save as PDF in the print dialog to download."
//           className={`${base} bg-white border border-primary/30 text-deep-wood font-bold uppercase tracking-wider hover:bg-primary/5 transition-colors cursor-pointer shadow-xs flex items-center gap-1.5 disabled:opacity-50`}
//         >
//           {printing ? (
//             <Loader2 size={size} className="animate-spin" />
//           ) : (
//             <FileText size={size} className="text-primary" />
//           )}
//           {voucherLabel}
//         </button>

//         {/* {isAdmin && invoice && (
//           <button
//             type="button"
//             onClick={() => print(invoice)}
//             disabled={printing}
//             title="Print the certified tax invoice"
//             className={`${base} bg-deep-wood hover:bg-deep-wood/90 text-sand font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-xs flex items-center gap-1.5 disabled:opacity-50`}
//           >
//             <Printer size={size} />
//             Tax Invoice
//           </button>
//         )} */}
//       </div>

//       {portal}
//     </>
//   );
// }

// /** Convenience wrappers so callers do not assemble the templates themselves. */
// function AdminStayDocuments({ booking, compact }) {
//   const { print, printing, portal } = usePrintDocument();
//   const [getDetails, { isFetching }] = roomsApi.endpoints.getAdminBooking.useLazyQuery();
//   const [preparing, setPreparing] = useState(false);
//   const open = async () => {
//     if (preparing || printing || isFetching) return;
//     setPreparing(true);
//     try {
//       const full = await getDetails(booking.referenceId, false).unwrap();
//       if (!full || full.referenceId !== booking.referenceId) throw new Error('Invalid booking details');
//       print(<StayVoucher booking={full} isAdmin />);
//     } catch {
//       print(<StayVoucher booking={booking} isAdmin summaryOnly />);
//     } finally { setPreparing(false); }
//   };
//   const base = compact ? 'px-2.5 py-1.5 rounded-lg text-[10px]' : 'px-3.5 py-2 rounded-xl text-[11px]';
//   return <><button type="button" onClick={open} disabled={preparing || printing || isFetching}
//     title="Open the original invoice print preview. Choose Save as PDF to download."
//     className={`${base} bg-white border border-primary/30 text-deep-wood font-bold uppercase tracking-wider hover:bg-primary/5 transition-colors cursor-pointer shadow-xs flex items-center gap-1.5 disabled:opacity-50`}>
//     {preparing || printing || isFetching ? <Loader2 size={compact ? 12 : 13} className="animate-spin" /> : <FileText size={compact ? 12 : 13} className="text-primary" />} PDF Invoice
//   </button>{portal}</>;
// }

// function FinalPdfPreview({ pdf, onClose }) {
//   const modal = useRef(null);
//   const frame = useRef(null);
//   const link = useRef(null);
//   useEffect(() => {
//     const el = modal.current;
//     const preview = frame.current;
//     const anchor = link.current;
//     const url = URL.createObjectURL(pdf.blob);
//     preview.src = url;
//     anchor.href = url;
//     el.showModal();
//     return () => {
//       el.close();
//       preview.removeAttribute("src");
//       anchor.removeAttribute("href");
//       URL.revokeObjectURL(url);
//     };
//   }, [pdf]);
//   return createPortal(
//     <dialog ref={modal} aria-label="Final invoice"
//       onCancel={(event) => { event.preventDefault(); onClose(); }}
//       className="m-auto w-[96vw] max-w-4xl max-h-[96dvh] overflow-y-auto rounded-xl bg-white p-0 text-deep-wood shadow-xl backdrop:bg-black/55">
//       <div className="flex flex-wrap items-center gap-2 p-3 text-sm">
//         <strong className="mr-auto break-all">{pdf.referenceId} · Final invoice</strong>
//         <a ref={link} download={pdf.filename}
//           className="rounded-lg bg-primary px-3 py-2 font-semibold text-white">Download PDF</a>
//         <button type="button" className="rounded-lg border px-3 py-2"
//           onClick={() => {
//             try { frame.current.contentWindow.focus(); frame.current.contentWindow.print(); }
//             catch { link.current.click(); }
//           }}>Print</button>
//         <button type="button" className="rounded-lg border px-3 py-2" onClick={onClose}>Close</button>
//       </div>
//       <iframe ref={frame} title="Completed invoice PDF" className="block h-[70vh] sm:h-[78vh] w-full border-0" />
//       <p className="px-3 py-2 text-xs">If the preview does not appear on your device, choose Download PDF.</p>
//     </dialog>, document.body,
//   );
// }

// function FinalInvoiceButton({ booking, isAdmin, compact, dining = false }) {
//   const [load, { isLoading, reset }] = roomsApi.endpoints.openStayInvoice.useMutation();
//   const [pdf, setPdf] = useState(null);
//   const [error, setError] = useState('');
//   const guard = useRef(false);
//   const referenceId = booking.referenceId;
//   const open = async () => {
//     if (guard.current || booking.status !== (dining ? 'Completed' : 'Checked-Out')) return;
//     guard.current = true;
//     setError('');
//     try {
//       const result = await load({ referenceId, isAdmin, dining }).unwrap();
//       const data = result?.pdfBase64;
//       if (typeof data !== 'string' || !data.startsWith('JVBERi0') || data.length > 6666668)
//         throw new Error('Invalid document');
//       const bytes = Uint8Array.from(atob(data), c => c.charCodeAt(0));
//       if (bytes.length < 100 || bytes.length > 5000000) throw new Error('Invalid size');
//       setPdf({ referenceId, filename: `Aviora-Invoice-${referenceId}.pdf`,
//         blob: new Blob([bytes], { type: 'application/pdf' }) });
//     } catch (err) {
//       setError(err?.status === 404 || err?.status === 409
//         ? 'This invoice is not available. Refresh the reservation or contact reception.'
//         : 'The PDF could not be opened. Please try again.');
//     } finally {
//       guard.current = false;
//       reset();
//     }
//   };
//   return <div className="inline-flex max-w-full flex-col items-start gap-1">
//     <button type="button" disabled={isLoading} onClick={open} aria-busy={isLoading}
//       aria-label={`Open final PDF invoice for ${referenceId}`}
//       className={roomDocumentButton(compact)}>
//       {isLoading ? <Loader2 size={13} className="animate-spin" /> : <FileText size={13} className="text-primary" />}
//       {isLoading ? 'Preparing…' : 'PDF Invoice'}
//     </button>
//     {error && <span role="alert" className="max-w-[15rem] text-xs font-medium text-red-800">{error}</span>}
//     {pdf && <FinalPdfPreview pdf={pdf} onClose={() => setPdf(null)} />}
//   </div>;
// }

// function roomDocumentButton(compact) {
//   return (compact ? 'px-2.5 py-1.5 rounded-lg text-[10px]' : 'px-3.5 py-2 rounded-xl text-[11px]') +
//     ' inline-flex items-center justify-center gap-1.5 border border-primary/30 bg-white font-bold text-deep-wood uppercase tracking-wider shadow-xs transition-colors hover:bg-primary/5 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60';
// }

// function PendingInvoiceButton({ compact, dining = false, cancelled = false }) {
//   const hint = cancelled ? 'A final invoice is unavailable for this reservation.'
//     : dining ? 'Your final PDF invoice will be available once dining is complete.'
//     : 'Your final PDF invoice will be available after checkout.';
//   const hintId = useId();
//   const [open, setOpen] = useState(false);
//   const wrapRef = useRef(null);

//   useEffect(() => {
//     if (!open) return;
//     const handleOutside = (e) => {
//       if (wrapRef.current && !wrapRef.current.contains(e.target)) {
//         setOpen(false);
//       }
//     };
//     document.addEventListener('pointerdown', handleOutside);
//     return () => document.removeEventListener('pointerdown', handleOutside);
//   }, [open]);

//   return (
//     <span
//       ref={wrapRef}
//       tabIndex={0}
//       role="group"
//       aria-label="PDF invoice unavailable"
//       aria-describedby={hintId}
//       onMouseEnter={() => setOpen(true)}
//       onMouseLeave={() => setOpen(false)}
//       onFocus={() => setOpen(true)}
//       onBlur={() => setOpen(false)}
//       onClick={() => setOpen((prev) => !prev)}
//       onKeyDown={(e) => {
//         if (e.key === 'Escape') setOpen(false);
//       }}
//       className="relative inline-flex max-w-full cursor-not-allowed items-center rounded-lg focus-visible:outline-2 focus-visible:outline-primary"
//     >
//       <button
//         type="button"
//         disabled
//         aria-describedby={hintId}
//         className={roomDocumentButton(compact) + ' pointer-events-none'}
//       >
//         <FileText size={12} /> PDF Invoice
//       </button>

//       <span
//         role="tooltip"
//         id={hintId}
//         aria-hidden={!open}
//         style={{ fontFamily: 'var(--font-body)' }}
//         className={[
//           'pointer-events-none absolute bottom-full right-0 z-30 mb-2.5 w-max max-w-[14.5rem]',
//           'rounded-xl border border-primary/25 bg-white px-3.5 py-2.5 text-left',
//           'text-xs font-medium normal-case tracking-normal leading-snug text-deep-wood/85 shadow-xl',
//           'transition-all duration-200',
//           open
//             ? 'opacity-100 translate-y-0 scale-100'
//             : 'opacity-0 translate-y-1 scale-95 invisible',
//         ].join(' ')}
//       >
//         {hint}
//         <span
//           aria-hidden="true"
//           className="absolute -bottom-1.5 right-5 h-3 w-3 rotate-45 border-r border-b border-primary/25 bg-white"
//         />
//       </span>
//     </span>
//   );
// }

// export function StayDocuments({ booking, isAdmin = false, compact = false }) {
//   if (!booking) return null;
//   if (booking.status === 'Checked-Out') return (
//     <FinalInvoiceButton key={booking.referenceId} booking={booking} isAdmin={isAdmin} compact={compact} />
//   );
//   return isAdmin
//     ? <AdminStayDocuments booking={booking} compact={compact} />
//     : <PendingInvoiceButton compact={compact} />;
// }

// export function TableDocuments({ table, isAdmin = false, compact = false, settlement = null }) {
//   if (!table) return null;
//   if (!isAdmin) {
//     return table.status === 'Completed'
//       ? <FinalInvoiceButton key={table.referenceId} booking={table} isAdmin={false} compact={compact} dining />
//       : <PendingInvoiceButton compact={compact} dining cancelled={['Cancelled', 'No-Show'].includes(table.status)} />;
//   }

//   return (
//     <DocumentButtons
//       voucher={tableVoucherNode(table, isAdmin, settlement)}
//       invoice={<TableDocket table={table} />}
//       isAdmin={isAdmin}
//       compact={compact}
//       voucherLabel="Table Voucher"
//     />
//   );
// }


import { useCallback, useMemo, useState, useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useSelector } from 'react-redux';
import { FileText, Printer, Loader2 } from 'lucide-react';
import { selectCurrentUser } from '../../features/auth/authSlice';
import { roomsApi } from '../../features/rooms/roomsApi';

/* --------------------------------------------------------------------------
   Executive-Grade Printable Invoices & Documents for Aviora Resort.

   Documents:
     1. StayVoucher   - Guest Villa Booking Invoice & Confirmation Folio.
     2. StayInvoice   - Certified Accounting Tax Invoice for Villa Stays.
     3. TableVoucher  - Restaurant Dining Reservation Invoice & Confirmation Folio.
     4. TableDocket   - Service Pass & Maitre d' Kitchen Docket.

   Structure adheres strictly to the modern corporate invoice standard:
     - Top Header with Official Logo, Resort Name & giant INVOICE title
     - High-contrast Black Reference & Date block
     - Clean 2-column FROM (Resort) and TO (Guest) dossiers
     - Schedule Highlights Strip (Arrival, Departure, Duration, Allocation)
     - Formal "Description of ... Services:" heading
     - Itemized table with solid black header and light-bordered grid
     - Right-aligned Financial Breakdown (Subtotal, Service Charge, Taxes, Total)
     - Guest Special Requests & Dietary Advisory section
     - Payment Arrangement block in solid black box (bottom-left)
     - Official Authorized Signatory line & Verification Seal (bottom-center)
     - Clean Contact Info with inline SVG icons (bottom-right)
   -------------------------------------------------------------------------- */

const money = (value, currency = 'LKR') =>
  `${currency === 'LKR' ? 'Rs. ' : ''}${Number(value ?? 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const longDate = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

const stamp = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const shortDate = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

/**
 * Robust helper to resolve guest information from any shape of booking object.
 */
function resolveGuestDetails(booking, currentUser) {
  const g = booking?.guest || booking?.guestInfo || booking?.user || {};

  const fName = g.firstName || booking?.firstName || currentUser?.firstName || '';
  const lName = g.lastName || booking?.lastName || currentUser?.lastName || '';
  let name = `${fName} ${lName}`.trim();
  if (!name) {
    name =
      g.fullName ||
      g.name ||
      g.guestName ||
      booking?.guestName ||
      booking?.fullName ||
      currentUser?.name ||
      'Valued Guest';
  }

  const email =
    g.email ||
    booking?.guestEmail ||
    booking?.email ||
    booking?.userEmail ||
    currentUser?.email ||
    'Not provided';

  const phone =
    g.phone ||
    g.telephone ||
    g.phoneNumber ||
    booking?.guestPhone ||
    booking?.phone ||
    booking?.telephone ||
    booking?.phoneNumber ||
    currentUser?.phone ||
    currentUser?.phoneNumber ||
    'Not provided';

  const country = g.country || booking?.country || currentUser?.country || '';

  const bedConfig =
    booking?.bedConfiguration ||
    booking?.bedPreference ||
    g.bedPreference ||
    g.bedConfiguration ||
    'Not specified';

  const villaName =
    booking?.villaName ||
    booking?.villa?.name ||
    booking?.roomName ||
    'Not specified';

  const ratePlanName =
    booking?.ratePlanName ||
    booking?.ratePlan?.name ||
    booking?.ratePlan ||
    'Not specified';

  const specialRequests = g.specialRequests || booking?.specialRequests || '';

  return {
    name,
    firstName: fName,
    lastName: lName,
    email,
    phone,
    country,
    bedConfig,
    villaName,
    ratePlanName,
    specialRequests,
  };
}

function resolveDiningDetails(table, currentUser) {
  const name =
    table?.guestName ||
    table?.name ||
    table?.fullName ||
    currentUser?.name ||
    `${currentUser?.firstName || ''} ${currentUser?.lastName || ''}`.trim() ||
    'Valued Guest';

  const email =
    table?.email ||
    table?.guestEmail ||
    currentUser?.email ||
    'Not provided';

  const phone =
    table?.phone ||
    table?.telephone ||
    table?.phoneNumber ||
    currentUser?.phone ||
    'Not provided';

  const venueName =
    table?.venueName ||
    table?.restaurantName ||
    'Not specified';

  return {
    name,
    email,
    phone,
    venueName,
  };
}

/* --------------------------------------------------------------------------
   The print stylesheet.
   Optimized for crisp A4 rendering, high-contrast monochrome printing,
   and executive typography.
   -------------------------------------------------------------------------- */
const PRINT_CSS = `
  @page {
    size: A4;
    margin: 10mm 12mm;
  }

  #aviora-print-root {
    display: none;
  }

  @media print {
    html, body {
      background: #ffffff !important;
      color: #000000 !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body > *:not(#aviora-print-root) {
      display: none !important;
    }
    #aviora-print-root {
      display: block !important;
      width: 100% !important;
      margin: 0 !important;
      padding: 0 !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    .avoid-break {
      break-inside: avoid !important;
      page-break-inside: avoid !important;
    }
  }

  #aviora-print-root {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
    color: #111827;
    font-size: 8.8pt;
    line-height: 1.42;
    background-color: #ffffff;
    max-width: 100%;
    box-sizing: border-box;
    overflow-wrap: anywhere;
  }

  #aviora-print-root table {
    width: 100%;
    border-collapse: collapse;
  }

  #aviora-print-root .num {
    text-align: right;
    font-variant-numeric: tabular-nums;
  }

  #aviora-print-root .border-box {
    box-sizing: border-box;
  }
`;

/* --------------------------------------------------------------------------
   Shared Modular Sub-components for Invoices
   -------------------------------------------------------------------------- */

/**
 * Top Header matching the reference structure:
 * Left: Logo image + Company Name + Subtitle
 * Right: Giant "INVOICE" Title
 */
function InvoiceHeader({ documentTitle = 'INVOICE', documentSubtitle = 'SANCTUARY OF GRANDEUR · SRI LANKA' }) {
  return (
    <div className="avoid-break av-room-header" style={{ marginBottom: '8pt' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        {/* Left: Brand Identity */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10pt' }}>
          <img
            src="/assets/logo/Aviora Resort Logo - Without Background.png"
            alt="Aviora Resort"
            style={{
              height: '42pt',
              width: 'auto',
              maxWidth: '65pt',
              objectFit: 'contain',
              display: 'block',
            }}
            onError={(e) => {
              // Fallback monogram if image asset is unavailable
              e.currentTarget.style.display = 'none';
              const fb = e.currentTarget.nextSibling;
              if (fb) fb.style.display = 'flex';
            }}
          />
          {/* Fallback emblem */}
          <div
            style={{
              display: 'none',
              width: '36pt',
              height: '36pt',
              backgroundColor: '#000000',
              color: '#ffffff',
              borderRadius: '4pt',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: '900',
              fontFamily: 'Georgia, serif',
              fontSize: '14pt',
            }}
          >
            AV
          </div>

          <div>
            <div
              style={{
                fontSize: '19pt',
                fontWeight: '800',
                letterSpacing: '-0.02em',
                lineHeight: 1.1,
                color: '#000000',
              }}
            >
              Aviora Resort
            </div>
            <div
              style={{
                fontSize: '6.5pt',
                letterSpacing: '0.22em',
                textTransform: 'uppercase',
                color: '#4b5563',
                fontWeight: '700',
                marginTop: '2pt',
              }}
            >
              {documentSubtitle}
            </div>
          </div>
        </div>

        {/* Right: Giant Document Title */}
        <div style={{ textAlign: 'right' }}>
          <div
            style={{
              fontSize: '28pt',
              fontWeight: '900',
              letterSpacing: '0.04em',
              lineHeight: 1,
              color: '#000000',
              textTransform: 'uppercase',
            }}
          >
            {documentTitle}
          </div>
        </div>
      </div>

      {/* Horizontal Divider Line */}
      <div
        style={{
          borderBottom: '1.5pt solid #000000',
          marginTop: '8pt',
          marginBottom: '10pt',
        }}
      />
    </div>
  );
}

/**
 * Invoice Number, Date & Status Block matching reference image:
 * Solid black box on the right with Invoice Number & Date.
 * Credentials & License on the left.
 */
function InvoiceMetaBanner({ reference, date, status = 'Confirmed', labelPrefix = 'Invoice Number:' }) {
  return (
    <div
      className="avoid-break av-room-meta"
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: '12pt',
      }}
    >
      {/* Left: Resort Tax & License Credentials */}
      <div style={{ fontSize: '7.8pt', color: '#4b5563', lineHeight: 1.5 }}>
        <div>
          <span style={{ fontWeight: '700', color: '#111827' }}>VAT / TIN Reg No: </span>
          AVI-VAT-9400281
        </div>
        <div>
          <span style={{ fontWeight: '700', color: '#111827' }}>SL Tourism License: </span>
          SLTDA/SQ/2026/0842
        </div>
        <div>
          <span style={{ fontWeight: '700', color: '#111827' }}>Folio Security Code: </span>
          AVI-{reference}-SEC
        </div>
      </div>

      {/* Right: Solid Black Badge */}
      <div
        style={{
          backgroundColor: '#000000',
          color: '#ffffff',
          borderRadius: '4pt',
          padding: '8pt 14pt',
          textAlign: 'left',
          minWidth: '175pt',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        }}
      >
        <div style={{ fontSize: '9pt', fontWeight: '700', marginBottom: '2pt', letterSpacing: '0.02em' }}>
          {labelPrefix} <span style={{ fontFamily: 'monospace', fontSize: '9.5pt' }}>{reference}</span>
        </div>
        <div style={{ fontSize: '8pt', opacity: 0.95 }}>
          Date: <span style={{ fontWeight: '600' }}>{date}</span>
        </div>
        <div style={{ fontSize: '8pt', opacity: 0.95, marginTop: '1pt' }}>
          Status: <span style={{ fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{status}</span>
        </div>
      </div>
    </div>
  );
}

/**
 * Two-column FROM / TO Dossier strictly matching reference structure.
 */
function InvoiceParties({ guest, reference }) {
  return (
    <div
      className="avoid-break av-room-party"
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        gap: '24pt',
        marginBottom: '12pt',
      }}
    >
      {/* Left Column: FROM */}
      <div style={{ flex: 1 }}>
        <div
          style={{
            fontSize: '9.5pt',
            fontWeight: '800',
            color: '#000000',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            marginBottom: '4pt',
          }}
        >
          FROM:
        </div>
        <div style={{ fontSize: '8.5pt', color: '#1f2937', lineHeight: 1.48 }}>
          <div style={{ fontWeight: '700', color: '#000000' }}>Aviora Resort &amp; Lagoon Sanctuary</div>
          <div>Bentota Coastal Reserve, Southern Province</div>
          <div>Post Code: 80500, Sri Lanka</div>
          <div>
            <span style={{ fontWeight: '600' }}>Phone:</span> +94 11 000 0000 / +94 91 223 4567
          </div>
          <div>
            <span style={{ fontWeight: '600' }}>Email:</span> reservations@aviora.com
          </div>
          <div>
            <span style={{ fontWeight: '600' }}>Web:</span> www.avioraresort.com
          </div>
        </div>
      </div>

      {/* Right Column: TO */}
      <div style={{ flex: 1 }}>
        <div
          style={{
            fontSize: '9.5pt',
            fontWeight: '800',
            color: '#000000',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            marginBottom: '4pt',
          }}
        >
          TO:
        </div>
        <div style={{ fontSize: '8.5pt', color: '#1f2937', lineHeight: 1.48 }}>
          <div style={{ fontWeight: '700', fontSize: '9.5pt', color: '#000000' }}>{guest.name}</div>
          <div>{guest.country ? `Region / Country: ${guest.country}` : 'Valued International Guest'}</div>
          <div>
            <span style={{ fontWeight: '600' }}>Phone:</span> {guest.phone}
          </div>
          <div>
            <span style={{ fontWeight: '600' }}>Email:</span> {guest.email}
          </div>
          <div>
            <span style={{ fontWeight: '600' }}>Guest Folio:</span> G-{reference}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Key Reservation / Stay Schedule Bar (Professional Enhancement)
 */
function StayScheduleBar({ checkIn, checkOut, nights, bedding, adults, children, villaName }) {
  return (
    <div
      className="avoid-break av-room-schedule"
      style={{
        display: 'flex',
        border: '1px solid #d1d5db',
        borderRadius: '3pt',
        backgroundColor: '#f9fafb',
        padding: '7pt 10pt',
        marginBottom: '11pt',
        fontSize: '8.2pt',
      }}
    >
      <div style={{ flex: 1, borderRight: '1px solid #e5e7eb', paddingRight: '8pt' }}>
        <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          CHECK-IN (ARRIVAL)
        </div>
        <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>{longDate(checkIn)}</div>
        <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>From 14:00 onwards</div>
      </div>

      <div style={{ flex: 1, borderRight: '1px solid #e5e7eb', padding: '0 8pt' }}>
        <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          CHECK-OUT (DEPARTURE)
        </div>
        <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>{longDate(checkOut)}</div>
        <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>Until 12:00 noon</div>
      </div>

      <div style={{ flex: 1, borderRight: '1px solid #e5e7eb', padding: '0 8pt' }}>
        <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          STAY DURATION &amp; GUESTS
        </div>
        <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>
          {nights} Night{nights === 1 ? '' : 's'} Total
        </div>
        <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>
          {adults || 1} Adult{(adults || 1) === 1 ? '' : 's'}
          {children ? `, ${children} Child${children === 1 ? '' : 'ren'}` : ''}
        </div>
      </div>

      <div style={{ flex: 1.1, paddingLeft: '8pt' }}>
        <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          VILLA &amp; BED ARRANGEMENT
        </div>
        <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>{villaName}</div>
        <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>{bedding}</div>
      </div>
    </div>
  );
}

function DiningScheduleBar({ venueName, date, time, partySize, occasion }) {
  return (
    <div
      className="avoid-break av-room-schedule"
      style={{
        display: 'flex',
        border: '1px solid #d1d5db',
        borderRadius: '3pt',
        backgroundColor: '#f9fafb',
        padding: '7pt 10pt',
        marginBottom: '11pt',
        fontSize: '8.2pt',
      }}
    >
      <div style={{ flex: 1, borderRight: '1px solid #e5e7eb', paddingRight: '8pt' }}>
        <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          DINING DATE
        </div>
        <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>{longDate(date)}</div>
      </div>

      <div style={{ flex: 1, borderRight: '1px solid #e5e7eb', padding: '0 8pt' }}>
        <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          SITTING TIME
        </div>
        <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>{time}</div>
      </div>

      <div style={{ flex: 1, borderRight: '1px solid #e5e7eb', padding: '0 8pt' }}>
        <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          PARTY SIZE (COVERS)
        </div>
        <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>
          {partySize} Guest{partySize === 1 ? '' : 's'}
        </div>
      </div>

      <div style={{ flex: 1.2, paddingLeft: '8pt' }}>
        <div style={{ fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          VENUE &amp; OCCASION
        </div>
        <div style={{ fontWeight: '700', color: '#000000', marginTop: '1pt' }}>{venueName}</div>
        <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>{occasion || 'Fine Dining & Lagoon Atmosphere'}</div>
      </div>
    </div>
  );
}

/**
 * Bottom Section strictly matching reference image:
 * Left: Solid black box for Payment Method
 * Center: Authorized Signature & Official Seal
 * Right: Contact details with icons
 */
function InvoiceFooterBlocks({
  paymentMethod,
  paymentAccount,
  status = 'Confirmed',
  currency = 'LKR',
  reference,
  signatoryTitle = 'Front Desk & Cashier Auditing',
}) {
  return (
    <div
      className="avoid-break av-room-footer"
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginTop: '14pt',
        paddingTop: '8pt',
      }}
    >
      {/* Left: Solid Black Payment Block */}
      <div
        style={{
          backgroundColor: '#000000',
          color: '#ffffff',
          borderRadius: '3pt',
          padding: '8pt 14pt',
          fontSize: '8pt',
          lineHeight: 1.5,
          minWidth: '180pt',
        }}
      >
        <div style={{ fontWeight: '700', fontSize: '8.5pt' }}>
          Payment Method: <span style={{ fontWeight: '400' }}>{paymentMethod}</span>
        </div>
        {paymentAccount && (
          <div style={{ fontSize: '7.8pt', opacity: 0.9 }}>
            Account / Card: <span style={{ fontFamily: 'monospace' }}>{paymentAccount}</span>
          </div>
        )}
        <div style={{ fontSize: '7.8pt', opacity: 0.9 }}>
          Settlement Status: <span style={{ fontWeight: '700' }}>{status}</span> · {currency}
        </div>
      </div>

      {/* Center: Official Authorized Signatory Line & Digital Seal */}
      <div style={{ textAlign: 'center', minWidth: '130pt' }}>
        <div
          style={{
            borderBottom: '1px solid #9ca3af',
            width: '120pt',
            margin: '0 auto 4pt',
            height: '18pt',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
          }}
        >
          <span
            style={{
              fontFamily: 'Georgia, serif',
              fontStyle: 'italic',
              fontSize: '8pt',
              color: '#374151',
              letterSpacing: '0.04em',
            }}
          >
            Aviora Front Desk
          </span>
        </div>
        <div
          style={{
            fontSize: '6.5pt',
            fontWeight: '700',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: '#4b5563',
          }}
        >
          Authorized Signatory
        </div>
        <div style={{ fontSize: '6pt', color: '#6b7280' }}>{signatoryTitle}</div>
      </div>

      {/* Right: Contact Information with Inline SVG Icons (Matching Image 3!) */}
      <div style={{ textAlign: 'right', fontSize: '8.2pt', color: '#111827', lineHeight: 1.6 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '5pt' }}>
          {/* Phone Icon */}
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#000000"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
          </svg>
          <span style={{ fontWeight: '600' }}>+94 11 000 0000</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '5pt' }}>
          {/* Globe Icon */}
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#000000"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="2" y1="12" x2="22" y2="12" />
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
          </svg>
          <span style={{ fontWeight: '500' }}>www.avioraresort.com</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '5pt' }}>
          {/* Mail Icon */}
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#000000"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
            <polyline points="22,6 12,13 2,6" />
          </svg>
          <span style={{ color: '#4b5563' }}>reservations@aviora.com</span>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
   Document 1: StayVoucher / Guest Villa Booking Invoice
   -------------------------------------------------------------------------- */

export function hasStayBreakdown(booking) {
  if (!booking || !Array.isArray(booking.addons) || !Array.isArray(booking.taxes)) return false;
  const { addons, taxes } = booking;
  const cents = (value) => Math.round(Number(value) * 100);
  return ['roomSubtotal', 'addonsTotal', 'discountAmount', 'netSubtotal', 'taxTotal', 'finalTotal'].every((k) => booking[k] != null && Number.isFinite(Number(booking[k]))) &&
    addons.every((a) => a?.lineTotal != null && Number.isFinite(Number(a.lineTotal))) && taxes.every((t) => t?.taxAmount != null && Number.isFinite(Number(t.taxAmount))) &&
    addons.reduce((sum, a) => sum + cents(a.lineTotal), 0) === cents(booking.addonsTotal) &&
    taxes.reduce((sum, t) => sum + cents(t.taxAmount), 0) === cents(booking.taxTotal) &&
    cents(booking.roomSubtotal) + cents(booking.addonsTotal) - cents(booking.discountAmount) === cents(booking.netSubtotal) &&
    cents(booking.netSubtotal) + cents(booking.taxTotal) === cents(booking.finalTotal);
}

export function StayVoucher({ booking, isAdmin = false, summaryOnly = false, settlement = null }) {
  const currentUser = useSelector(selectCurrentUser);
  const guest = resolveGuestDetails(booking, isAdmin ? null : currentUser);
  const nights = Number(booking.nights) || 1;

  const addons = Array.isArray(booking.addons) ? booking.addons : [];
  const taxes = Array.isArray(booking.taxes) ? booking.taxes : [];
  const total = Number(booking.finalTotal);
  const hasBreakdown = !summaryOnly && hasStayBreakdown(booking);
  const roomBase = hasBreakdown ? Number(booking.roomSubtotal) : 0;
  const unitNightRate = roomBase / nights;
  const addonsTotal = hasBreakdown ? Number(booking.addonsTotal) : 0;
  const subTotal = roomBase + addonsTotal;
  const discount = hasBreakdown ? Number(booking.discountAmount) : 0;
  const grandTotal = Number.isFinite(total) && booking.finalTotal != null ? total : null;

  let rowCounter = 1;

  return (
    <>
      {/* 1. Header */}
      <InvoiceHeader documentTitle={isAdmin ? "INVOICE" : "VOUCHER"} documentSubtitle="SANCTUARY OF GRANDEUR · SRI LANKA" />

      {/* 2. Reference & Date Block */}
      <InvoiceMetaBanner
        reference={booking.referenceId}
        date={shortDate(booking.bookedAt || new Date().toISOString())}
        status={booking.status || 'Confirmed'}
        labelPrefix={isAdmin ? "Invoice Number:" : "Booking reference:"}
      />

      {/* 3. FROM & TO Dossier */}
      <InvoiceParties guest={guest} reference={booking.referenceId} />

      {/* 4. Stay Schedule Strip (Professional Enhancement) */}
      <StayScheduleBar
        checkIn={booking.checkIn}
        checkOut={booking.checkOut}
        nights={nights}
        bedding={guest.bedConfig}
        adults={booking.adults}
        children={booking.children}
        villaName={guest.villaName}
      />

      {/* 5. Section Heading strictly like Image 3 */}
      <div
        className="avoid-break"
        style={{
          fontSize: '10.5pt',
          fontWeight: '800',
          color: '#000000',
          marginBottom: '5pt',
        }}
      >
        Description of Accommodation &amp; Sanctuary Services:
      </div>

      {/* 6. Itemized Services Table */}
      {hasBreakdown ? <>
      <table className="avoid-break av-room-items" style={{ width: '100%', marginBottom: '6pt' }}>
        <thead>
          <tr style={{ backgroundColor: '#000000', color: '#ffffff' }}>
            <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '6%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
              No
            </th>
            <th style={{ padding: '6pt 8pt', textAlign: 'left', width: '46%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
              Service Description
            </th>
            <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '14%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
              Duration
            </th>
            <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
              Rate / Night
            </th>
            <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
              Total
            </th>
          </tr>
        </thead>
        <tbody>
          {/* Row 1: Reserved Villa */}
          <tr>
            <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
              {rowCounter++}
            </td>
            <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
              <div style={{ fontWeight: '700', color: '#000000', fontSize: '9pt' }}>{guest.villaName}</div>
              <div style={{ fontSize: '7.6pt', color: '#4b5563', marginTop: '1pt' }}>
                Rate Plan: <span style={{ fontWeight: '600' }}>{guest.ratePlanName}</span> · {guest.bedConfig}
              </div>
              <div style={{ fontSize: '7.2pt', color: '#6b7280' }}>
                {shortDate(booking.checkIn)} to {shortDate(booking.checkOut)} ({nights} night{nights === 1 ? '' : 's'})
              </div>
            </td>
            <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
              {nights} Night{nights === 1 ? '' : 's'}
            </td>
            <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
              {money(unitNightRate, booking.currency)}
            </td>
            <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
              {money(roomBase, booking.currency)}
            </td>
          </tr>

          {/* Additional Addons / Experiences (if any) */}
          {addons.map((a) => (
            <tr key={a.id || a.name}>
              <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
                {rowCounter++}
              </td>
              <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
                <div style={{ fontWeight: '700', color: '#000000', fontSize: '8.8pt' }}>{a.name}</div>
                <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>{a.chargeBasis || 'Curated sanctuary experience'}</div>
              </td>
              <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
                {a.quantity > 1 ? `${a.quantity} Units` : '1 Experience'}
              </td>
              <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
                {money(a.unitPrice, booking.currency)}
              </td>
              <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
                {money(a.lineTotal, booking.currency)}
              </td>
            </tr>
          ))}

          {/* Promotional Discount (if any) */}
          {discount > 0 && (
            <tr>
              <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
                {rowCounter++}
              </td>
              <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
                <div style={{ fontWeight: '700', color: '#047857' }}>Promotional Privilege Savings</div>
                <div style={{ fontSize: '7.5pt', color: '#065f46' }}>
                  Code Applied: {booking.promoCode || 'RESORT-PROMO'} ({booking.promoDiscountPct || 10}%)
                </div>
              </td>
              <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', color: '#047857' }}>
                Special Rate
              </td>
              <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', color: '#047857' }}>
                −{booking.promoDiscountPct || 10}%
              </td>
              <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700', color: '#047857' }}>
                −{money(discount, booking.currency)}
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* 7. Summary / Financial Breakdown (Right-aligned, matching Image 3!) */}
      <div className="avoid-break" style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8pt' }}>
        <table className="av-room-totals" style={{ width: '45%', borderCollapse: 'collapse', fontSize: '8.8pt' }}>
          <tbody>
            <tr>
              <td style={{ padding: '3.5pt 6pt', textAlign: 'right', fontWeight: '600', color: '#374151' }}>
                Sub Total:
              </td>
              <td className="num" style={{ padding: '3.5pt 6pt', width: '50%', fontWeight: '600' }}>
                {money(subTotal, booking.currency)}
              </td>
            </tr>

            {discount > 0 && (
              <tr>
                <td style={{ padding: '3pt 6pt', textAlign: 'right', color: '#047857', fontWeight: '600' }}>
                  Promotional Discount:
                </td>
                <td className="num" style={{ padding: '3pt 6pt', color: '#047857', fontWeight: '600' }}>
                  −{money(discount, booking.currency)}
                </td>
              </tr>
            )}

            {taxes.map((tax, index) => (
              <tr key={index}>
                <td style={{ padding: '3pt 6pt', textAlign: 'right', color: '#4b5563' }}>{tax.displayName || tax.code || 'Recorded tax'}:</td>
                <td className="num" style={{ padding: '3pt 6pt', color: '#4b5563' }}>{money(tax.taxAmount, booking.currency)}</td>
              </tr>
            ))}

            <tr>
              <td
                style={{
                  padding: '6pt 6pt 4pt',
                  textAlign: 'right',
                  fontWeight: '800',
                  fontSize: '10.5pt',
                  borderTop: '1.5pt solid #000000',
                  color: '#000000',
                }}
              >
                Total:
              </td>
              <td
                className="num"
                style={{
                  padding: '6pt 6pt 4pt',
                  fontWeight: '800',
                  fontSize: '11pt',
                  borderTop: '1.5pt solid #000000',
                  color: '#000000',
                }}
              >
                {money(grandTotal, booking.currency)}
              </td>
            </tr>
            {settlement?.rows.map(([label, value]) => (
              <tr key={label}>
                <td style={{ padding: '2.5pt 6pt', textAlign: 'right', color: '#374151' }}>{label}:</td>
                <td className="num" style={{ padding: '2.5pt 6pt', fontWeight: 700 }}>{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      </> : <div className="avoid-break" style={{ border: '1px solid #e5e7eb', padding: '10pt', marginBottom: '8pt' }}>
        <div style={{ fontWeight: 700 }}>{guest.villaName} · {nights} night(s)</div>
        <div style={{ marginTop: '5pt' }}>Recorded reservation total: <strong>{grandTotal == null ? 'Unavailable' : money(grandTotal, booking.currency)}</strong></div>
        <div style={{ marginTop: '5pt', fontSize: '8pt' }}>Reservation summary only. Itemized charges are unavailable or require reconciliation. Do not use this summary as an itemized tax invoice.</div>
      </div>}

      {/* 8. Guest Special Requests Box (If any) */}
      {guest.specialRequests && (
        <div
          className="avoid-break"
          style={{
            borderLeft: '2.5pt solid #000000',
            backgroundColor: '#f9fafb',
            padding: '5pt 8pt',
            marginBottom: '7pt',
            fontSize: '7.8pt',
            color: '#1f2937',
          }}
        >
          <span style={{ fontWeight: '700', textTransform: 'uppercase', fontSize: '7pt', letterSpacing: '0.05em' }}>
            Guest Special Requests &amp; Preferences:{' '}
          </span>
          &ldquo;{guest.specialRequests}&rdquo;
        </div>
      )}

      {/* 9. Thank You Notice & Terms */}
      <div className="avoid-break" style={{ fontSize: '8pt', color: '#374151', lineHeight: 1.45, marginBottom: '6pt' }}>
        <div>
          {settlement ? 'Thank you for choosing Aviora Resort. Please retain your final invoice for your records.'
            : isAdmin ? 'Thank you for choosing Aviora Resort. Please present this invoice or photo identification upon arrival at Sanctuary Reception.'
            : 'Booking confirmation only. Your final invoice will be available after checkout.'}
        </div>
        <div style={{ marginTop: '2pt', fontSize: '7.6pt', color: '#4b5563' }}>
          <span style={{ fontWeight: '700' }}>Cancellation Policy: </span>
          {booking.isRefundable !== false
            ? booking.cancellationDeadline
              ? `Complimentary cancellation permitted until ${stamp(booking.cancellationDeadline)}. Later changes incur full rate.`
              : 'Complimentary cancellation permitted prior to check-in.'
            : 'Non-refundable rate plan. Changes or cancellations are subject to full stay forfeiture.'}
        </div>
      </div>

      {/* 10. Bottom Blocks (Matching Image 3!) */}
      <InvoiceFooterBlocks
        paymentMethod={settlement ? settlement.method :
          booking.payment?.method === 'card'
            ? 'Credit / Debit Card'
            : booking.payment?.method === 'resort' ? 'Pay at Resort' : 'Payment method unavailable'
        }
        paymentAccount={settlement ? null :
          booking.payment?.status === 'Paid' ? 'Receipt recorded' : 'Payment not confirmed'
        }
        status={settlement?.status || booking.payment?.status || 'Payment not confirmed'}
        currency={booking.currency || 'LKR'}
        reference={booking.referenceId}
        signatoryTitle="Front Desk & Cashier Auditing"
      />
    </>
  );
}

/* --------------------------------------------------------------------------
   Document 2: StayInvoice / Accounting Tax Invoice for Admin
   -------------------------------------------------------------------------- */

function StayInvoice({ booking }) {
  const currentUser = useSelector(selectCurrentUser);
  const guest = resolveGuestDetails(booking, currentUser);
  const nights = Number(booking.nights) || 1;

  const roomBase = Number(booking.roomSubtotal) || Number(booking.finalTotal) || 0;
  const addons = booking.addons || [];
  const discount = Number(booking.discountAmount) || 0;
  const netSubtotal = Number(booking.netSubtotal) || (roomBase - discount);
  const finalTotal = Number(booking.finalTotal) || netSubtotal;

  let rowCounter = 1;

  return (
    <>
      <InvoiceHeader documentTitle="TAX INVOICE" documentSubtitle="CERTIFIED CORPORATE TAX INVOICE · SRI LANKA" />

      <InvoiceMetaBanner
        reference={booking.referenceId}
        date={shortDate(new Date().toISOString())}
        status={booking.status || 'Settled'}
        labelPrefix="Tax Invoice No:"
      />

      <InvoiceParties guest={guest} reference={booking.referenceId} />

      <StayScheduleBar
        checkIn={booking.checkIn}
        checkOut={booking.checkOut}
        nights={nights}
        bedding={guest.bedConfig}
        adults={booking.adults}
        children={booking.children}
        villaName={guest.villaName}
      />

      <div
        className="avoid-break"
        style={{
          fontSize: '10.5pt',
          fontWeight: '800',
          color: '#000000',
          marginBottom: '5pt',
        }}
      >
        Itemized Hospitality &amp; Accommodation Charges:
      </div>

      <table className="avoid-break" style={{ width: '100%', marginBottom: '6pt' }}>
        <thead>
          <tr style={{ backgroundColor: '#000000', color: '#ffffff' }}>
            <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '6%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
              No
            </th>
            <th style={{ padding: '6pt 8pt', textAlign: 'left', width: '46%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
              Service Description
            </th>
            <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '14%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
              Duration
            </th>
            <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
              Unit Rate
            </th>
            <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
              Total
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
              {rowCounter++}
            </td>
            <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
              <div style={{ fontWeight: '700', color: '#000000' }}>{guest.villaName} — {guest.ratePlanName}</div>
              <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>
                Folio stay: {shortDate(booking.checkIn)} to {shortDate(booking.checkOut)}
              </div>
            </td>
            <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
              {nights} Night{nights === 1 ? '' : 's'}
            </td>
            <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
              {money(roomBase / nights, booking.currency)}
            </td>
            <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
              {money(roomBase, booking.currency)}
            </td>
          </tr>

          {addons.map((a) => (
            <tr key={a.id || a.name}>
              <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
                {rowCounter++}
              </td>
              <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
                <div style={{ fontWeight: '700', color: '#000000' }}>{a.name}</div>
                <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>{a.chargeBasis}</div>
              </td>
              <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
                {a.quantity || 1}
              </td>
              <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
                {money(a.unitPrice, booking.currency)}
              </td>
              <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
                {money(a.lineTotal, booking.currency)}
              </td>
            </tr>
          ))}

          {discount > 0 && (
            <tr>
              <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
                {rowCounter++}
              </td>
              <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', color: '#047857' }}>
                Promotional Discount ({booking.promoCode})
              </td>
              <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', color: '#047857' }}>—</td>
              <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', color: '#047857' }}>−{booking.promoDiscountPct}%</td>
              <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700', color: '#047857' }}>
                −{money(discount, booking.currency)}
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Tax Cascade Breakdown */}
      <div className="avoid-break" style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8pt' }}>
        <table style={{ width: '48%', borderCollapse: 'collapse', fontSize: '8.8pt' }}>
          <tbody>
            <tr>
              <td style={{ padding: '3pt 6pt', textAlign: 'right', fontWeight: '600' }}>Net Subtotal:</td>
              <td className="num" style={{ padding: '3pt 6pt', fontWeight: '600' }}>
                {money(netSubtotal, booking.currency)}
              </td>
            </tr>

            {booking.taxes?.map((t) => (
              <tr key={t.code || t.displayName}>
                <td style={{ padding: '2.5pt 6pt', textAlign: 'right', color: '#4b5563' }}>
                  {t.displayName} ({t.percentage}%):
                </td>
                <td className="num" style={{ padding: '2.5pt 6pt', color: '#4b5563' }}>
                  {money(t.taxAmount, booking.currency)}
                </td>
              </tr>
            ))}

            <tr>
              <td
                style={{
                  padding: '6pt 6pt 4pt',
                  textAlign: 'right',
                  fontWeight: '800',
                  fontSize: '10.5pt',
                  borderTop: '1.5pt solid #000000',
                  color: '#000000',
                }}
              >
                Total Folio Balance:
              </td>
              <td
                className="num"
                style={{
                  padding: '6pt 6pt 4pt',
                  fontWeight: '800',
                  fontSize: '11pt',
                  borderTop: '1.5pt solid #000000',
                  color: '#000000',
                }}
              >
                {money(finalTotal, booking.currency)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="avoid-break" style={{ fontSize: '7.8pt', color: '#4b5563', marginBottom: '8pt' }}>
        This is an official certified tax invoice generated electronically by Aviora Central Financial Accounting. Valid without physical rubber seal.
      </div>

      <InvoiceFooterBlocks
        paymentMethod={
          booking.payment?.method === 'card'
            ? 'Credit / Debit Card'
            : booking.payment?.method === 'resort' ? 'Pay at Resort' : 'Payment method unavailable'
        }
        paymentAccount={booking.payment?.status === 'Paid' ? 'Receipt recorded' : 'Payment not confirmed'}
        status={booking.payment?.status === "Paid" ? "Payment recorded" : booking.payment?.status === "Unverified" ? "Payment unverified" : "Payment not confirmed"}
        currency={booking.currency || 'LKR'}
        reference={booking.referenceId}
        signatoryTitle="Corporate Financial Controller"
      />
    </>
  );
}

/* --------------------------------------------------------------------------
   Document 3: TableVoucher / Restaurant Dining Reservation Invoice
   -------------------------------------------------------------------------- */

function DiningLines({items, kitchen = false, showEstimate = false}) {
  if (!items?.length) return null;
  const price = value => 'Rs. ' + (value / 100).toLocaleString('en-LK', {
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  });
  const cell = { border: '1px solid #e5e7eb', padding: '5pt 6pt', overflowWrap: 'anywhere' };
  const heading = { ...cell, backgroundColor: '#000', color: '#fff', borderColor: '#000' };
  const number = { ...cell, textAlign: 'right', fontVariantNumeric: 'tabular-nums' };
  return <table className="av-room-items av-order-items" aria-label="Food and drinks"
    style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', fontSize: '8.6pt', marginBottom: '7pt' }}>
    <thead style={{display:'table-header-group'}}>
      <tr>
        <th scope="col" style={{...heading,width:'7%'}}>No</th>
        <th scope="col" style={{...heading,textAlign:'left'}}>Food &amp; beverages</th>
        <th scope="col" style={{...heading,width:'10%',textAlign:'right'}}>Qty</th>
        {!kitchen && <>
          <th scope="col" style={{...heading,width:'21%',textAlign:'right'}}>Unit price</th>
          <th scope="col" style={{...heading,width:'22%',textAlign:'right'}}>Total</th>
        </>}
      </tr>
    </thead>
    <tbody>
      {items.map((item,index) => {
        const cents = Math.round(item.unitPrice * 100);
        return <tr key={index} data-dining-line={index + 1} className="avoid-break">
          <td style={{...cell,textAlign:'center'}}>{index+1}</td>
          <td style={cell}>
            <strong>{item.name}</strong>
            {item.source === 'Staff' && <div style={{fontSize:'7.5pt',color:'#4b5563'}}>Added at table</div>}
          </td>
          <td style={number}>{item.quantity}</td>
          {!kitchen && <>
            <td style={number}>{price(cents)}</td>
            <td style={{...number,fontWeight:700}}>{price(cents*item.quantity)}</td>
          </>}
        </tr>;
      })}
    </tbody>
    {showEstimate && <tfoot style={{display:'table-row-group'}}><tr className="avoid-break">
      <th colSpan={4} style={number}>Order subtotal · payable at the restaurant</th>
      <td style={number}>{price(items.reduce((sum,i) => sum+Math.round(i.unitPrice*100)*i.quantity,0))}</td>
    </tr></tfoot>}
  </table>;
}

function voucherZoom(table) {
  if (!table) return 1;
  const length = [table.guestName, table.email, table.venueName, table.occasion,
    table.dietaryNotes, table.specialRequests].reduce((n, v) => n + (v?.length || 0), 0);
  return length > 340 ? 0.9 : length > 220 ? 0.95 : 1;
}

// Only the isolated print entry supplies these server-verified payment values.
// A legacy receipt can establish the payment but cannot tell us how much cash changed hands.
export function finalDiningPayment(table) {
  if (!table || table.status !== 'Completed' || table.currency !== 'LKR' || !table.invoiceDate) return null;
  const cents = v => typeof v === 'number' && v >= 0 && Number.isSafeInteger(Math.round(v * 100)) &&
    Math.round(v * 100) / 100 === v ? Math.round(v * 100) : null;
  const total = cents(table.amount);
  const lines = table.orderItems ?? [];
  if (!Array.isArray(lines) || lines.some(i => !i?.name || !Number.isInteger(i.quantity) ||
        i.quantity < 1 || i.quantity > 99 || cents(i.unitPrice) === null) ||
      (lines.length && lines.reduce((sum,i) => sum + cents(i.unitPrice) * i.quantity, 0) !== total))
    return null;
  const method = table.collectionMethod;
  const received = table.amountTendered == null ? null : cents(table.amountTendered);
  const cash = method === 'cash';
  if (total == null || cents(table.amountPaid) !== total || table.balanceDue !== 0 ||
      (total === 0 ? method !== 'waived' : !cash && method !== 'card') ||
      (table.amountTendered != null && (received === null || received < total || (!cash && received !== total))) ||
      (cash && received !== null ? cents(table.changeReturned) !== received - total : table.changeReturned != null))
    return null;
  const format = value => 'Rs. ' + (value / 100).toLocaleString('en-LK', {
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  });
  return {
    total: format(total),
    method: cash ? 'Cash at Resort' : method === 'card' ? 'Card at Resort' : 'No charge',
    status: total === 0 ? 'No charge' : 'Paid',
    rows: [
      ...(received === null ? [] : [['Amount received', format(received)]]),
      ...(cash && received !== null ? [['Change returned', format(received - total)]] : []),
      ['Amount paid', format(total)],
      ['Balance due', format(0)],
    ],
  };
}

export function TableVoucher({ table, isAdmin = false, settlement = null, final = false }) {
  const currentUser = useSelector(selectCurrentUser);
  // Never use the signed-in employee as the guest on a printed voucher.
  const dining = resolveDiningDetails(table, isAdmin ? null : currentUser);

  const invoiceStatus = table.status || 'Confirmed';
  const payment = final ? finalDiningPayment(table) : settlement;
  if (final && !payment) return null;
  const guest = {
    name: dining.name,
    email: dining.email,
    phone: dining.phone,
    country: table.country || 'Valued Dining Guest',
  };

  return (
    <>
      {/* 1. Header */}
      <InvoiceHeader documentTitle={payment && !payment.provisional ? "INVOICE" : "VOUCHER"} documentSubtitle="RESTAURANT &amp; LAGOON DINING SANCTUARY · SRI LANKA" />

      {/* 2. Reference & Date Block */}
      <InvoiceMetaBanner
        reference={table.referenceId}
        date={table.invoiceDate
          ? table.invoiceDate.split('-').reverse().join('/')
          : new Date().toLocaleDateString('en-GB', {timeZone: 'Asia/Colombo'})}
        status={invoiceStatus}
        labelPrefix={payment && !payment.provisional ? "Invoice Number:" : "Table reference:"}
      />

      {/* 3. FROM & TO Dossier */}
      <InvoiceParties guest={guest} reference={table.referenceId} />

      {/* 4. Dining Schedule Strip (Professional Enhancement) */}
      <DiningScheduleBar
        venueName={dining.venueName}
        date={table.date}
        time={table.time}
        partySize={table.partySize}
        occasion={table.occasion}
      />

      {/* 5. Section Heading strictly like Image 3 */}
      <div
        className="avoid-break"
        style={{
          fontSize: '10.5pt',
          fontWeight: '800',
          color: '#000000',
          marginBottom: '5pt',
        }}
      >
        Description of Dining &amp; Table Reservation Services:
      </div>

      {/* 6. Itemized Services Table */}
      <table className="avoid-break av-room-items av-dining-items" style={{ width: '100%', marginBottom: '6pt' }}>
        <thead>
          <tr style={{ backgroundColor: '#000000', color: '#ffffff' }}>
            <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '6%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
              No
            </th>
            <th style={{ padding: '6pt 8pt', textAlign: 'left', width: '46%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
              Service Description
            </th>
            <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '14%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
              Sitting / Time
            </th>
            <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
              Party Size
            </th>
            <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
              Total
            </th>
          </tr>
        </thead>
        <tbody>
          {/* Row 1: Restaurant Table Reservation */}
          <tr>
            <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
              1
            </td>
            <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
              <div style={{ fontWeight: '700', color: '#000000', fontSize: '9pt' }}>
                {dining.venueName} — Table Reservation
              </div>
              <div style={{ fontSize: '7.6pt', color: '#4b5563', marginTop: '1pt' }}>
                Dining Date: <span style={{ fontWeight: '600' }}>{longDate(table.date)}</span> · Sitting: {table.time}
              </div>
              <div style={{ fontSize: '7.2pt', color: '#6b7280' }}>
                {table.occasion ? `Occasion: ${table.occasion} · ` : ''}Atmosphere: Fine Dining &amp; Lagoon Deck
              </div>
            </td>
            <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
              {table.time}
            </td>
            <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
              {table.partySize} Guest{table.partySize === 1 ? '' : 's'}
            </td>
            <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
              Complimentary
            </td>
          </tr>

          {/* Keep the unitemized bill on reservations without food lines. */}
          {!table.orderItems?.length && <tr>
            <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
              2
            </td>
            <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
              <div style={{ fontWeight: '700', color: '#000000', fontSize: '8.8pt' }}>
                {payment ? 'Dining & beverages' : 'Table allocation'}
              </div>
              <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>
                {payment ? 'Restaurant bill for this sitting, including applicable charges.' : 'Food and beverages are billed at the restaurant.'}
              </div>
            </td>
            <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
              During Sitting
            </td>
            <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
              {table.partySize} Cover{table.partySize === 1 ? '' : 's'}
            </td>
            <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
              {payment?.total || "Pay at venue"}
            </td>
          </tr>}
        </tbody>
      </table>
      <DiningLines items={table.orderItems} showEstimate={!payment} />

      {/* Deposits are not charged for this reservation. */}
      {payment && (
        <div className="avoid-break" data-aviora-final-dining={final ? table.referenceId : undefined}
          style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8pt' }}>
          <table className="av-room-totals" style={{ width: '53%', borderCollapse: 'collapse', fontSize: '8.8pt' }}>
            <tbody>
              {[
                ['Sub Total', payment.total],
                ['Table reservation fee', 'Rs. 0.00'],
                ['Total', payment.total],
                ...payment.rows,
              ].map(([label, value]) => {
                const total = label === 'Total';
                const bold = total || label === 'Balance due' || label === 'Amount paid';
                return (
                  <tr key={label} style={{
                    borderTop: total ? '1.5pt solid black' : undefined,
                    fontSize: total ? '10.5pt' : '8.8pt', fontWeight: bold ? 800 : 500,
                    color: bold ? '#000' : '#374151',
                  }}>
                    <td style={{ padding: '3pt 6pt', textAlign: 'right' }}>{label}:</td>
                    <td className="num" style={{ padding: '3pt 6pt', width: '48%' }}>{value}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* 8. Dietary Requirements & Special Requests Box (If any) */}
      {(table.dietaryNotes || table.specialRequests) && (
        <div
          className="avoid-break"
          style={{
            borderLeft: '2.5pt solid #000000',
            backgroundColor: '#f9fafb',
            padding: '5pt 8pt',
            marginBottom: '7pt',
            fontSize: '7.8pt',
            color: '#1f2937',
          }}
        >
          {table.dietaryNotes && (
            <div style={{ marginBottom: table.specialRequests ? '3pt' : 0 }}>
              <span style={{ fontWeight: '700', textTransform: 'uppercase', fontSize: '7pt', letterSpacing: '0.05em' }}>
                Dietary Requirements &amp; Allergen Advisory:{' '}
              </span>
              <span style={{ fontWeight: '600', color: '#991b1b' }}>{table.dietaryNotes}</span>
            </div>
          )}
          {table.specialRequests && (
            <div>
              <span style={{ fontWeight: '700', textTransform: 'uppercase', fontSize: '7pt', letterSpacing: '0.05em' }}>
                Special Table Notes:{' '}
              </span>
              &ldquo;{table.specialRequests}&rdquo;
            </div>
          )}
        </div>
      )}

      {/* 9. Thank You Notice & Terms */}
      <div className="avoid-break" style={{ fontSize: '8pt', color: '#374151', lineHeight: 1.45, marginBottom: '6pt' }}>
        <div>
          {final ? 'Thank you for dining at Aviora Resort. Please keep your final invoice for your records.'
            : 'This voucher confirms your table reservation. The final invoice is issued when dining is complete.'}
        </div>
        {!payment && <div style={{ marginTop: '2pt', fontSize: '7.6pt', color: '#4b5563' }}>
          <span style={{ fontWeight: '700' }}>Amendment Policy: </span>
          {dining.venueName} requests {table.noticeHours ?? 4} hours notice for any amendments or cancellations.
          {table.canCancel && table.cancellationDeadline && (
            <span> (Complimentary cancellation allowed until {stamp(table.cancellationDeadline)}).</span>
          )}
        </div>}
      </div>

      <InvoiceFooterBlocks
        paymentMethod={payment?.method || "Pay at restaurant"}
        paymentAccount={null}
        status={payment?.status || 'Reservation only'}
        currency="LKR"
        reference={table.referenceId}
        signatoryTitle="Maitre d' &amp; Restaurant Manager"
      />
    </>
  );
}

/* --------------------------------------------------------------------------
   Document 4: TableDocket / Kitchen & Service Pass Docket for Admin
   -------------------------------------------------------------------------- */

function TableDocket({ table }) {
  const currentUser = useSelector(selectCurrentUser);
  const dining = resolveDiningDetails(table, currentUser);

  const guest = {
    name: dining.name,
    email: dining.email,
    phone: dining.phone,
    country: 'Resident / Dining Guest',
  };

  return (
    <>
      <InvoiceHeader documentTitle="SERVICE DOCKET" documentSubtitle="RESTAURANT SERVICE PASS &amp; KITCHEN BRIEFING" />

      <InvoiceMetaBanner
        reference={table.referenceId}
        date={shortDate(new Date().toISOString())}
        status={table.status || 'Active Pass'}
        labelPrefix="Service Docket No:"
      />

      <InvoiceParties guest={guest} reference={table.referenceId} />

      <DiningScheduleBar
        venueName={dining.venueName}
        date={table.date}
        time={table.time}
        partySize={table.partySize}
        occasion={table.occasion}
      />

      <div
        className="avoid-break"
        style={{
          fontSize: '10.5pt',
          fontWeight: '800',
          color: '#000000',
          marginBottom: '5pt',
        }}
      >
        Table Briefing &amp; Kitchen Pass Particulars:
      </div>

      <table className="avoid-break" style={{ width: '100%', marginBottom: '8pt' }}>
        <thead>
          <tr style={{ backgroundColor: '#000000', color: '#ffffff' }}>
            <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '6%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
              No
            </th>
            <th style={{ padding: '6pt 8pt', textAlign: 'left', width: '46%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
              Service Parameter
            </th>
            <th style={{ padding: '6pt 6pt', textAlign: 'center', width: '16%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
              Scheduled Sitting
            </th>
            <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '16%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
              Cover Allocation
            </th>
            <th style={{ padding: '6pt 8pt', textAlign: 'right', width: '16%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' }}>
              Operational Status
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' }}>
              1
            </td>
            <td style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
              <div style={{ fontWeight: '700', color: '#000000' }}>{dining.venueName} Table Reservation</div>
              <div style={{ fontSize: '7.5pt', color: '#6b7280' }}>
                Guest: {dining.name} · Phone: {dining.phone}
              </div>
            </td>
            <td style={{ textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' }}>
              {table.time}
            </td>
            <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt' }}>
              {table.partySize} Covers
            </td>
            <td className="num" style={{ border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' }}>
              Ready for Pass
            </td>
          </tr>
        </tbody>
      </table>

      <DiningLines items={table.orderItems?.filter(i => i.source !== "Bill")} kitchen />

      {table.dietaryNotes && (
        <div
          className="avoid-break"
          style={{
            border: '1.5pt solid #000000',
            backgroundColor: '#fef2f2',
            padding: '7pt 10pt',
            marginBottom: '8pt',
            borderRadius: '2pt',
          }}
        >
          <div style={{ fontSize: '7.5pt', fontWeight: '800', color: '#991b1b', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            CRITICAL DIETARY REQUIREMENTS &amp; ALLERGIES — BRIEF EXECUTIVE CHEF
          </div>
          <div style={{ fontSize: '9.5pt', fontWeight: '700', color: '#111827', marginTop: '2pt' }}>
            {table.dietaryNotes}
          </div>
        </div>
      )}

      {table.specialRequests && (
        <div
          className="avoid-break"
          style={{
            borderLeft: '2.5pt solid #000000',
            backgroundColor: '#f9fafb',
            padding: '5pt 8pt',
            marginBottom: '8pt',
            fontSize: '8pt',
          }}
        >
          <span style={{ fontWeight: '700' }}>Guest Service Notes: </span>
          {table.specialRequests}
        </div>
      )}

      <InvoiceFooterBlocks
        paymentMethod="Direct Restaurant Settlement"
        paymentAccount={table.stayReference ? `Linked Stay: ${table.stayReference}` : 'Non-resident Table'}
        status="Confirmed for Service"
        currency="LKR"
        reference={table.referenceId}
        signatoryTitle="Executive Chef / Restaurant Lead"
      />
    </>
  );
}

/* --------------------------------------------------------------------------
   The print pipeline with requestAnimationFrame.
   -------------------------------------------------------------------------- */

// Browser print and the API's headless print job use the very same portal,
// component, stylesheet and public logo. No separate document layout exists.
function printDocumentPortal(node) {
  return createPortal(
    <>
      <style>{PRINT_CSS}</style>
      <div id="aviora-print-root" style={{ zoom: voucherZoom(node.props?.table) }}>
        {node}
      </div>
    </>,
    window.document.body,
  );
}

function tableVoucherNode(table, isAdmin, settlement) {
  return <TableVoucher table={table} isAdmin={isAdmin} settlement={settlement} />;
}

export function TableVoucherPrint({ table }) {
  return printDocumentPortal(<TableVoucher table={table} isAdmin final />);
}

function waitForLogo(image) {
  if (image.complete) return Promise.resolve(image.naturalWidth > 0);
  return new Promise(resolve => {
    const finish = () => {
      image.removeEventListener('load', finish);
      image.removeEventListener('error', finish);
      resolve(image.naturalWidth > 0);
    };
    image.addEventListener('load', finish);
    image.addEventListener('error', finish);
    if (image.complete) finish();
  });
}

export async function waitForTableVoucher(referenceId) {
  const root = document.getElementById('aviora-print-root');
  if (!root || !root.textContent.includes(referenceId) ||
      root.querySelector('[data-aviora-final-dining]')?.getAttribute('data-aviora-final-dining') !== referenceId) return false;
  const logo = root.querySelector('img');
  if (!logo) return false;
  try {
    if (!(await waitForLogo(logo))) return false;
    if (!logo.naturalWidth || !logo.naturalHeight) return false;

    // Keep large original logos sharp at print size without attaching a multi-MB image.
    // The source file stays in the frontend. Only this disposable print DOM is optimized.
    const scale = 384 / Math.max(logo.naturalWidth, logo.naturalHeight);
    if (scale < 1) {
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(logo.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(logo.naturalHeight * scale));
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(logo, 0, 0, canvas.width, canvas.height);
        logo.src = canvas.toDataURL('image/png');
        if (!(await waitForLogo(logo))) return false;
      }
    }
    await document.fonts.ready;
    return root.isConnected && root.getBoundingClientRect().height > 0 && logo.naturalWidth > 0;
  } catch {
    return false;
  }
}

export function usePrintDocument() {
  const [printing, setPrinting] = useState(false);
  const [document_, setDocument] = useState(null);

  const print = useCallback((node) => {
    setDocument(node);
    setPrinting(true);

    // Two frames: one for React to commit the portal, one for the browser to
    // lay it out. Calling print() in the same tick prints an empty sheet.
    requestAnimationFrame(() => {
      requestAnimationFrame(async () => {
        // Wait briefly for the original logo, also on a cold mobile browser.
        const logo = window.document.querySelector('#aviora-print-root img');
        if (logo?.decode) {
          await Promise.race([
            logo.decode().catch(() => undefined),
            new Promise(resolve => window.setTimeout(resolve, 2500)),
          ]);
        }
        window.print();
        setPrinting(false);
        // Left mounted briefly so Safari, which returns from print()
        // asynchronously, still has the node.
        setTimeout(() => setDocument(null), 800);
      });
    });
  }, []);

  const portal = useMemo(
    () => document_ ? printDocumentPortal(document_) : null,
    [document_],
  );

  return { print, printing, portal };
}

/**
 * Action Buttons for triggering document print / PDF download.
 * Default guest button is renamed to "PDF Invoice" to match user expectations.
 */
export function DocumentButtons({
  voucher,
  invoice,
  isAdmin = false,
  compact = false,
  voucherLabel = 'PDF Invoice',
}) {
  const { print, printing, portal } = usePrintDocument();

  const size = compact ? 12 : 13;
  const base = compact
    ? 'px-2.5 py-1.5 rounded-lg text-[10px]'
    : 'px-3.5 py-2 rounded-xl text-[11px]';

  return (
    <>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => print(voucher)}
          disabled={printing}
          title="Open official invoice. Choose Save as PDF in the print dialog to download."
          className={`${base} bg-white border border-primary/30 text-deep-wood font-bold uppercase tracking-wider hover:bg-primary/5 transition-colors cursor-pointer shadow-xs flex items-center gap-1.5 disabled:opacity-50`}
        >
          {printing ? (
            <Loader2 size={size} className="animate-spin" />
          ) : (
            <FileText size={size} className="text-primary" />
          )}
          {voucherLabel}
        </button>

        {/* {isAdmin && invoice && (
          <button
            type="button"
            onClick={() => print(invoice)}
            disabled={printing}
            title="Print the certified tax invoice"
            className={`${base} bg-deep-wood hover:bg-deep-wood/90 text-sand font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-xs flex items-center gap-1.5 disabled:opacity-50`}
          >
            <Printer size={size} />
            Tax Invoice
          </button>
        )} */}
      </div>

      {portal}
    </>
  );
}

/** Convenience wrappers so callers do not assemble the templates themselves. */
function AdminStayDocuments({ booking, compact }) {
  const { print, printing, portal } = usePrintDocument();
  const [getDetails, { isFetching }] = roomsApi.endpoints.getAdminBooking.useLazyQuery();
  const [preparing, setPreparing] = useState(false);
  const open = async () => {
    if (preparing || printing || isFetching) return;
    setPreparing(true);
    try {
      const full = await getDetails(booking.referenceId, false).unwrap();
      if (!full || full.referenceId !== booking.referenceId) throw new Error('Invalid booking details');
      print(<StayVoucher booking={full} isAdmin />);
    } catch {
      print(<StayVoucher booking={booking} isAdmin summaryOnly />);
    } finally { setPreparing(false); }
  };
  const base = compact ? 'px-2.5 py-1.5 rounded-lg text-[10px]' : 'px-3.5 py-2 rounded-xl text-[11px]';
  return <><button type="button" onClick={open} disabled={preparing || printing || isFetching}
    title="Open the original invoice print preview. Choose Save as PDF to download."
    className={`${base} bg-white border border-primary/30 text-deep-wood font-bold uppercase tracking-wider hover:bg-primary/5 transition-colors cursor-pointer shadow-xs flex items-center gap-1.5 disabled:opacity-50`}>
    {preparing || printing || isFetching ? <Loader2 size={compact ? 12 : 13} className="animate-spin" /> : <FileText size={compact ? 12 : 13} className="text-primary" />} PDF Invoice
  </button>{portal}</>;
}

function FinalPdfPreview({ pdf, onClose }) {
  const modal = useRef(null);
  const frame = useRef(null);
  const link = useRef(null);
  useEffect(() => {
    const el = modal.current;
    const preview = frame.current;
    const anchor = link.current;
    const url = URL.createObjectURL(pdf.blob);
    preview.src = url;
    anchor.href = url;
    el.showModal();
    return () => {
      el.close();
      preview.removeAttribute("src");
      anchor.removeAttribute("href");
      URL.revokeObjectURL(url);
    };
  }, [pdf]);
  return createPortal(
    <dialog ref={modal} aria-label="Final invoice"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      className="m-auto w-[96vw] max-w-4xl max-h-[96dvh] overflow-y-auto rounded-xl bg-white p-0 text-deep-wood shadow-xl backdrop:bg-black/55">
      <div className="flex flex-wrap items-center gap-2 p-3 text-sm">
        <strong className="mr-auto break-all">{pdf.referenceId} · Final invoice</strong>
        <a ref={link} download={pdf.filename}
          className="rounded-lg bg-primary px-3 py-2 font-semibold text-white">Download PDF</a>
        <button type="button" className="rounded-lg border px-3 py-2"
          onClick={() => {
            try { frame.current.contentWindow.focus(); frame.current.contentWindow.print(); }
            catch { link.current.click(); }
          }}>Print</button>
        <button type="button" className="rounded-lg border px-3 py-2" onClick={onClose}>Close</button>
      </div>
      <iframe ref={frame} title="Completed invoice PDF" className="block h-[70vh] sm:h-[78vh] w-full border-0" />
      <p className="px-3 py-2 text-xs">If the preview does not appear on your device, choose Download PDF.</p>
    </dialog>, document.body,
  );
}

function FinalInvoiceButton({ booking, isAdmin, compact, dining = false }) {
  const [load, { isLoading, reset }] = roomsApi.endpoints.openStayInvoice.useMutation();
  const [pdf, setPdf] = useState(null);
  const [error, setError] = useState('');
  const guard = useRef(false);
  const referenceId = booking.referenceId;
  const open = async () => {
    if (guard.current || booking.status !== (dining ? 'Completed' : 'Checked-Out')) return;
    guard.current = true;
    setError('');
    try {
      const result = await load({ referenceId, isAdmin, dining }).unwrap();
      const data = result?.pdfBase64;
      if (typeof data !== 'string' || !data.startsWith('JVBERi0') || data.length > 6666668)
        throw new Error('Invalid document');
      const bytes = Uint8Array.from(atob(data), c => c.charCodeAt(0));
      if (bytes.length < 100 || bytes.length > 5000000) throw new Error('Invalid size');
      setPdf({ referenceId, filename: `Aviora-Invoice-${referenceId}.pdf`,
        blob: new Blob([bytes], { type: 'application/pdf' }) });
    } catch (err) {
      setError(err?.status === 404 || err?.status === 409
        ? 'This invoice is not available. Refresh the reservation or contact reception.'
        : 'The PDF could not be opened. Please try again.');
    } finally {
      guard.current = false;
      reset();
    }
  };
  return <div className="inline-flex max-w-full flex-col items-start gap-1">
    <button type="button" disabled={isLoading} onClick={open} aria-busy={isLoading}
      aria-label={`Open final PDF invoice for ${referenceId}`}
      className={roomDocumentButton(compact)}>
      {isLoading ? <Loader2 size={13} className="animate-spin" /> : <FileText size={13} className="text-primary" />}
      {isLoading ? 'Preparing…' : 'PDF Invoice'}
    </button>
    {error && <span role="alert" className="max-w-[15rem] text-xs font-medium text-red-800">{error}</span>}
    {pdf && <FinalPdfPreview pdf={pdf} onClose={() => setPdf(null)} />}
  </div>;
}

function roomDocumentButton(compact) {
  return (compact ? 'px-2.5 py-1.5 rounded-lg text-[10px]' : 'px-3.5 py-2 rounded-xl text-[11px]') +
    ' inline-flex items-center justify-center gap-1.5 border border-primary/30 bg-white font-bold text-deep-wood uppercase tracking-wider shadow-xs transition-colors hover:bg-primary/5 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60';
}

function PendingInvoiceButton({ compact, dining = false, cancelled = false }) {
  const hint = cancelled ? 'A final invoice is unavailable for this reservation.'
    : dining ? 'Your final PDF invoice will be available once dining is complete.'
    : 'Your final PDF invoice will be available after checkout.';
  const hintId = useId();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', handleOutside);
    return () => document.removeEventListener('pointerdown', handleOutside);
  }, [open]);

  return (
    <span
      ref={wrapRef}
      tabIndex={0}
      role="group"
      aria-label="PDF invoice unavailable"
      aria-describedby={hintId}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      onClick={() => setOpen((prev) => !prev)}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setOpen(false);
      }}
      className="relative inline-flex max-w-full cursor-not-allowed items-center rounded-lg focus-visible:outline-2 focus-visible:outline-primary"
    >
      <button
        type="button"
        disabled
        aria-describedby={hintId}
        className={roomDocumentButton(compact) + ' pointer-events-none'}
      >
        <FileText size={12} /> PDF Invoice
      </button>

      <span
        role="tooltip"
        id={hintId}
        aria-hidden={!open}
        style={{ fontFamily: 'var(--font-body)' }}
        className={[
          'pointer-events-none absolute bottom-full right-0 z-30 mb-2.5 w-max max-w-[14.5rem]',
          'rounded-xl border border-primary/25 bg-white px-3.5 py-2.5 text-left',
          'text-xs font-medium normal-case tracking-normal leading-snug text-deep-wood/85 shadow-xl',
          'transition-all duration-200',
          open
            ? 'opacity-100 translate-y-0 scale-100'
            : 'opacity-0 translate-y-1 scale-95 invisible',
        ].join(' ')}
      >
        {hint}
        <span
          aria-hidden="true"
          className="absolute -bottom-1.5 right-5 h-3 w-3 rotate-45 border-r border-b border-primary/25 bg-white"
        />
      </span>
    </span>
  );
}

export function StayDocuments({ booking, isAdmin = false, compact = false }) {
  if (!booking) return null;
  if (booking.status === 'Checked-Out') return (
    <FinalInvoiceButton key={booking.referenceId} booking={booking} isAdmin={isAdmin} compact={compact} />
  );
  return isAdmin
    ? <AdminStayDocuments booking={booking} compact={compact} />
    : <PendingInvoiceButton compact={compact} />;
}

export function TableDocuments({ table, isAdmin = false, compact = false, settlement = null }) {
  if (!table) return null;
  if (!isAdmin) {
    return table.status === 'Completed'
      ? <FinalInvoiceButton key={table.referenceId} booking={table} isAdmin={false} compact={compact} dining />
      : <PendingInvoiceButton compact={compact} dining cancelled={['Cancelled', 'No-Show'].includes(table.status)} />;
  }

  return (
    <DocumentButtons
      voucher={tableVoucherNode(table, isAdmin, settlement)}
      invoice={<TableDocket table={table} />}
      isAdmin={isAdmin}
      compact={compact}
      voucherLabel="Table Voucher"
    />
  );
}
