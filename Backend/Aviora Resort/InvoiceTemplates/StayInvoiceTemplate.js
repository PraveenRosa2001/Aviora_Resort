//"use strict";
//const Fragment = Symbol('Fragment');
//let invoiceLogo = '';
//let invoiceCompany = {};
//const svgTags = new Set(['svg', 'path', 'circle', 'line', 'polyline', 'rect', 'g', 'ellipse', 'polygon']);
//const svgAttributes = { strokeWidth: 'stroke-width', strokeLinecap: 'stroke-linecap', strokeLinejoin: 'stroke-linejoin', fillRule: 'fill-rule', clipRule: 'clip-rule' };
//function append(parent, child) {
//    if (Array.isArray(child)) {
//        for (const item of child)
//            append(parent, item);
//        return;
//    }
//    if (child == null || typeof child === 'boolean')
//        return;
//    parent.append(child instanceof Node ? child : document.createTextNode(String(child)));
//}
//function h(tag, props, ...children) {
//    props = props || {};
//    if (tag === Fragment) {
//        const node = document.createDocumentFragment();
//        append(node, children);
//        return node;
//    }
//    if (typeof tag === 'function')
//        return tag(children.length ? { ...props, children } : props);
//    const node = svgTags.has(tag) ? document.createElementNS('http://www.w3.org/2000/svg', tag) : document.createElement(tag);
//    for (const [name, value] of Object.entries(props)) {
//        if (value == null || name === 'key')
//            continue;
//        if (name === 'style') {
//            for (const [k, v] of Object.entries(value))
//                node.style[k] = typeof v === 'number' && !['fontWeight', 'lineHeight', 'opacity', 'flex', 'zIndex', 'flexGrow', 'flexShrink', 'order'].includes(k) && v !== 0 ? `${v}px` : String(v);
//            continue;
//        }
//        if (name === 'onError' && tag === 'img') {
//            node.addEventListener('error', value);
//            continue;
//        }
//        if (name.startsWith('on'))
//            continue;
//        node.setAttribute(name === 'className' ? 'class' : (svgAttributes[name] || name), String(value));
//    }
//    append(node, children);
//    return node;
//}
//const money = (value, currency = 'LKR') => `${currency === 'LKR' ? 'Rs. ' : ''}${Number(value ?? 0).toLocaleString('en-LK', {
//    minimumFractionDigits: 2,
//    maximumFractionDigits: 2,
//})}`;
//const longDate = (iso) => {
//    if (!iso)
//        return '—';
//    const d = new Date(iso);
//    if (Number.isNaN(d.getTime()))
//        return iso;
//    return d.toLocaleDateString('en-GB', {
//        timeZone: 'Asia/Colombo',
//        weekday: 'short',
//        day: 'numeric',
//        month: 'long',
//        year: 'numeric',
//    });
//};
//const stamp = (iso) => {
//    if (!iso)
//        return '—';
//    const d = new Date(iso);
//    if (Number.isNaN(d.getTime()))
//        return iso;
//    return d.toLocaleString('en-GB', {
//        timeZone: 'Asia/Colombo',
//        day: 'numeric',
//        month: 'short',
//        year: 'numeric',
//        hour: '2-digit',
//        minute: '2-digit',
//    });
//};
//const shortDate = (iso) => {
//    if (!iso)
//        return '—';
//    const d = new Date(iso);
//    if (Number.isNaN(d.getTime()))
//        return iso;
//    return d.toLocaleDateString('en-GB', {
//        timeZone: 'Asia/Colombo',
//        day: '2-digit',
//        month: '2-digit',
//        year: 'numeric',
//    });
//};
///**
// * Robust helper to resolve guest information from any shape of booking object.
// */
//function resolveGuestDetails(booking, currentUser) {
//    const g = booking?.guest || booking?.guestInfo || booking?.user || {};
//    const fName = g.firstName || booking?.firstName || currentUser?.firstName || '';
//    const lName = g.lastName || booking?.lastName || currentUser?.lastName || '';
//    let name = `${fName} ${lName}`.trim();
//    if (!name) {
//        name =
//            g.fullName ||
//            g.name ||
//            g.guestName ||
//            booking?.guestName ||
//            booking?.fullName ||
//            currentUser?.name ||
//            'Valued Guest';
//    }
//    const email = g.email ||
//        booking?.guestEmail ||
//        booking?.email ||
//        booking?.userEmail ||
//        currentUser?.email ||
//        'Not provided';
//    const phone = g.phone ||
//        g.telephone ||
//        g.phoneNumber ||
//        booking?.guestPhone ||
//        booking?.phone ||
//        booking?.telephone ||
//        booking?.phoneNumber ||
//        currentUser?.phone ||
//        currentUser?.phoneNumber ||
//        'Not provided';
//    const country = g.country || booking?.country || currentUser?.country || '';
//    const bedConfig = booking?.bedConfiguration ||
//        booking?.bedPreference ||
//        g.bedPreference ||
//        g.bedConfiguration ||
//        'Not specified';
//    const villaName = booking?.villaName ||
//        booking?.villa?.name ||
//        booking?.roomName ||
//        'Not specified';
//    const ratePlanName = booking?.ratePlanName ||
//        booking?.ratePlan?.name ||
//        booking?.ratePlan ||
//        'Not specified';
//    const specialRequests = g.specialRequests || booking?.specialRequests || '';
//    return {
//        name,
//        firstName: fName,
//        lastName: lName,
//        email,
//        phone,
//        country,
//        bedConfig,
//        villaName,
//        ratePlanName,
//        specialRequests,
//    };
//}
//function resolveDiningDetails(table, currentUser) {
//    const name = table?.guestName ||
//        table?.name ||
//        table?.fullName ||
//        currentUser?.name ||
//        `${currentUser?.firstName || ''} ${currentUser?.lastName || ''}`.trim() ||
//        'Valued Guest';
//    const email = table?.email ||
//        table?.guestEmail ||
//        currentUser?.email ||
//        'Not provided';
//    const phone = table?.phone ||
//        table?.telephone ||
//        table?.phoneNumber ||
//        currentUser?.phone ||
//        'Not provided';
//    const venueName = table?.venueName ||
//        table?.restaurantName ||
//        'The Pool Brasserie';
//    return {
//        name,
//        email,
//        phone,
//        venueName,
//    };
//}
///* --------------------------------------------------------------------------
//   The print stylesheet.
//   Optimized for crisp A4 rendering, high-contrast monochrome printing,
//   and executive typography.
//   -------------------------------------------------------------------------- */
//const PRINT_CSS = `
//  @page {
//    size: A4;
//    margin: 10mm 12mm;
//  }

//  #aviora-print-root {
//    display: none;
//  }

//  @media print {
//    html, body {
//      background: #ffffff !important;
//      color: #000000 !important;
//      -webkit-print-color-adjust: exact !important;
//      print-color-adjust: exact !important;
//    }
//    body > *:not(#aviora-print-root) {
//      display: none !important;
//    }
//    #aviora-print-root {
//      display: block !important;
//      width: 100% !important;
//      margin: 0 !important;
//      padding: 0 !important;
//      -webkit-print-color-adjust: exact !important;
//      print-color-adjust: exact !important;
//    }
//    .avoid-break {
//      break-inside: avoid !important;
//      page-break-inside: avoid !important;
//    }
//  }

//  #aviora-print-root {
//    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
//    color: #111827;
//    font-size: 8.8pt;
//    line-height: 1.42;
//    background-color: #ffffff;
//    max-width: 100%;
//    box-sizing: border-box;
//  }

//  #aviora-print-root table {
//    width: 100%;
//    border-collapse: collapse;
//  }

//  #aviora-print-root .num {
//    text-align: right;
//    font-variant-numeric: tabular-nums;
//  }

//  #aviora-print-root .border-box {
//    box-sizing: border-box;
//  }
//`;
///* --------------------------------------------------------------------------
//   Shared Modular Sub-components for Invoices
//   -------------------------------------------------------------------------- */
///**
// * Top Header matching the reference structure:
// * Left: Logo image + Company Name + Subtitle
// * Right: Giant "INVOICE" Title
// */
//function InvoiceHeader({ documentTitle = 'INVOICE', documentSubtitle = 'SANCTUARY OF GRANDEUR · SRI LANKA' }) {
//    return (h("div", { className: "avoid-break", style: { marginBottom: '8pt' } },
//        h("div", { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
//            h("div", { style: { display: 'flex', alignItems: 'center', gap: '10pt' } },
//                invoiceLogo && h("img", {
//                    src: invoiceLogo, alt: "Aviora Resort", style: {
//                        height: '42pt',
//                        width: 'auto',
//                        maxWidth: '65pt',
//                        objectFit: 'contain',
//                        display: 'block',
//                    }, onError: (e) => {
//                        // Fallback monogram if image asset is unavailable
//                        e.currentTarget.style.display = 'none';
//                        const fb = e.currentTarget.nextSibling;
//                        if (fb)
//                            fb.style.display = 'flex';
//                    }
//                }),
//                h("div", {
//                    style: {
//                        display: invoiceLogo ? 'none' : 'flex',
//                        width: '36pt',
//                        height: '36pt',
//                        backgroundColor: '#000000',
//                        color: '#ffffff',
//                        borderRadius: '4pt',
//                        alignItems: 'center',
//                        justifyContent: 'center',
//                        fontWeight: '900',
//                        fontFamily: 'Georgia, serif',
//                        fontSize: '14pt',
//                    }
//                }, "AV"),
//                h("div", null,
//                    h("div", {
//                        style: {
//                            fontSize: '19pt',
//                            fontWeight: '800',
//                            letterSpacing: '-0.02em',
//                            lineHeight: 1.1,
//                            color: '#000000',
//                        }
//                    }, "Aviora Resort"),
//                    h("div", {
//                        style: {
//                            fontSize: '6.5pt',
//                            letterSpacing: '0.22em',
//                            textTransform: 'uppercase',
//                            color: '#4b5563',
//                            fontWeight: '700',
//                            marginTop: '2pt',
//                        }
//                    }, documentSubtitle))),
//            h("div", { style: { textAlign: 'right' } },
//                h("div", {
//                    style: {
//                        fontSize: '28pt',
//                        fontWeight: '900',
//                        letterSpacing: '0.04em',
//                        lineHeight: 1,
//                        color: '#000000',
//                        textTransform: 'uppercase',
//                    }
//                }, documentTitle))),
//        h("div", {
//            style: {
//                borderBottom: '1.5pt solid #000000',
//                marginTop: '8pt',
//                marginBottom: '10pt',
//            }
//        })));
//}
///**
// * Invoice Number, Date & Status Block matching reference image:
// * Solid black box on the right with Invoice Number & Date.
// * Credentials & License on the left.
// */
//function InvoiceMetaBanner({ reference, date, status = 'Confirmed', labelPrefix = 'Invoice Number:' }) {
//    return (h("div", {
//        className: "avoid-break", style: {
//            display: 'flex',
//            justifyContent: 'space-between',
//            alignItems: 'flex-start',
//            marginBottom: '12pt',
//        }
//    },
//        h("div", { style: { fontSize: '7.8pt', color: '#4b5563', lineHeight: 1.5 } },
//            h("div", null,
//                h("span", { style: { fontWeight: '700', color: '#111827' } }, "VAT / TIN Reg No: "),
//                invoiceCompany.taxNumber || "Not configured"),
//            h("div", null,
//                h("span", { style: { fontWeight: '700', color: '#111827' } }, "SL Tourism License: "),
//                invoiceCompany.tourismLicense || "Not configured"),
//            h("div", null,
//                h("span", { style: { fontWeight: '700', color: '#111827' } }, "Folio Security Code: "),
//                "AVI-",
//                reference,
//                "-SEC")),
//        h("div", {
//            style: {
//                backgroundColor: '#000000',
//                color: '#ffffff',
//                borderRadius: '4pt',
//                padding: '8pt 14pt',
//                textAlign: 'left',
//                minWidth: '175pt',
//                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
//            }
//        },
//            h("div", { style: { fontSize: '9pt', fontWeight: '700', marginBottom: '2pt', letterSpacing: '0.02em' } },
//                labelPrefix,
//                " ",
//                h("span", { style: { fontFamily: 'monospace', fontSize: '9.5pt' } }, reference)),
//            h("div", { style: { fontSize: '8pt', opacity: 0.95 } },
//                "Date: ",
//                h("span", { style: { fontWeight: '600' } }, date)),
//            h("div", { style: { fontSize: '8pt', opacity: 0.95, marginTop: '1pt' } },
//                "Status: ",
//                h("span", { style: { fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' } }, status)))));
//}
///**
// * Two-column FROM / TO Dossier strictly matching reference structure.
// */
//function InvoiceParties({ guest, reference }) {
//    return (h("div", {
//        className: "avoid-break", style: {
//            display: 'flex',
//            justifyContent: 'space-between',
//            gap: '24pt',
//            marginBottom: '12pt',
//        }
//    },
//        h("div", { style: { flex: 1 } },
//            h("div", {
//                style: {
//                    fontSize: '9.5pt',
//                    fontWeight: '800',
//                    color: '#000000',
//                    textTransform: 'uppercase',
//                    letterSpacing: '0.05em',
//                    marginBottom: '4pt',
//                }
//            }, "FROM:"),
//            h("div", { style: { fontSize: '8.5pt', color: '#1f2937', lineHeight: 1.48 } },
//                h("div", { style: { fontWeight: '700', color: '#000000' } }, "Aviora Resort & Lagoon Sanctuary"),
//                h("div", null, "Bentota Coastal Reserve, Southern Province"),
//                h("div", null, "Post Code: 80500, Sri Lanka"),
//                h("div", null,
//                    h("span", { style: { fontWeight: '600' } }, "Phone:"),
//                    " +94 11 000 0000 / +94 91 223 4567"),
//                h("div", null,
//                    h("span", { style: { fontWeight: '600' } }, "Email:"),
//                    " reservations@aviora.com"),
//                h("div", null,
//                    h("span", { style: { fontWeight: '600' } }, "Web:"),
//                    " www.avioraresort.com"))),
//        h("div", { style: { flex: 1 } },
//            h("div", {
//                style: {
//                    fontSize: '9.5pt',
//                    fontWeight: '800',
//                    color: '#000000',
//                    textTransform: 'uppercase',
//                    letterSpacing: '0.05em',
//                    marginBottom: '4pt',
//                }
//            }, "TO:"),
//            h("div", { style: { fontSize: '8.5pt', color: '#1f2937', lineHeight: 1.48 } },
//                h("div", { style: { fontWeight: '700', fontSize: '9.5pt', color: '#000000' } }, guest.name),
//                h("div", null, guest.country ? `Region / Country: ${guest.country}` : 'Valued International Guest'),
//                h("div", null,
//                    h("span", { style: { fontWeight: '600' } }, "Phone:"),
//                    " ",
//                    guest.phone),
//                h("div", null,
//                    h("span", { style: { fontWeight: '600' } }, "Email:"),
//                    " ",
//                    guest.email),
//                h("div", null,
//                    h("span", { style: { fontWeight: '600' } }, "Guest Folio:"),
//                    " G-",
//                    reference)))));
//}
///**
// * Key Reservation / Stay Schedule Bar (Professional Enhancement)
// */
//function StayScheduleBar({ checkIn, checkOut, nights, bedding, adults, children, villaName }) {
//    return (h("div", {
//        className: "avoid-break", style: {
//            display: 'flex',
//            border: '1px solid #d1d5db',
//            borderRadius: '3pt',
//            backgroundColor: '#f9fafb',
//            padding: '7pt 10pt',
//            marginBottom: '11pt',
//            fontSize: '8.2pt',
//        }
//    },
//        h("div", { style: { flex: 1, borderRight: '1px solid #e5e7eb', paddingRight: '8pt' } },
//            h("div", { style: { fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' } }, "CHECK-IN (ARRIVAL)"),
//            h("div", { style: { fontWeight: '700', color: '#000000', marginTop: '1pt' } }, longDate(checkIn)),
//            h("div", { style: { fontSize: '7.5pt', color: '#6b7280' } }, "From 14:00 onwards")),
//        h("div", { style: { flex: 1, borderRight: '1px solid #e5e7eb', padding: '0 8pt' } },
//            h("div", { style: { fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' } }, "CHECK-OUT (DEPARTURE)"),
//            h("div", { style: { fontWeight: '700', color: '#000000', marginTop: '1pt' } }, longDate(checkOut)),
//            h("div", { style: { fontSize: '7.5pt', color: '#6b7280' } }, "Until 12:00 noon")),
//        h("div", { style: { flex: 1, borderRight: '1px solid #e5e7eb', padding: '0 8pt' } },
//            h("div", { style: { fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' } }, "STAY DURATION & GUESTS"),
//            h("div", { style: { fontWeight: '700', color: '#000000', marginTop: '1pt' } },
//                nights,
//                " Night",
//                nights === 1 ? '' : 's',
//                " Total"),
//            h("div", { style: { fontSize: '7.5pt', color: '#6b7280' } },
//                adults || 1,
//                " Adult",
//                (adults || 1) === 1 ? '' : 's',
//                children ? `, ${children} Child${children === 1 ? '' : 'ren'}` : '')),
//        h("div", { style: { flex: 1.1, paddingLeft: '8pt' } },
//            h("div", { style: { fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' } }, "VILLA & BED ARRANGEMENT"),
//            h("div", { style: { fontWeight: '700', color: '#000000', marginTop: '1pt' } }, villaName),
//            h("div", { style: { fontSize: '7.5pt', color: '#6b7280' } }, bedding))));
//}
//function DiningScheduleBar({ venueName, date, time, partySize, occasion }) {
//    return (h("div", {
//        className: "avoid-break", style: {
//            display: 'flex',
//            border: '1px solid #d1d5db',
//            borderRadius: '3pt',
//            backgroundColor: '#f9fafb',
//            padding: '7pt 10pt',
//            marginBottom: '11pt',
//            fontSize: '8.2pt',
//        }
//    },
//        h("div", { style: { flex: 1, borderRight: '1px solid #e5e7eb', paddingRight: '8pt' } },
//            h("div", { style: { fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' } }, "DINING DATE"),
//            h("div", { style: { fontWeight: '700', color: '#000000', marginTop: '1pt' } }, longDate(date))),
//        h("div", { style: { flex: 1, borderRight: '1px solid #e5e7eb', padding: '0 8pt' } },
//            h("div", { style: { fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' } }, "SITTING TIME"),
//            h("div", { style: { fontWeight: '700', color: '#000000', marginTop: '1pt' } }, time)),
//        h("div", { style: { flex: 1, borderRight: '1px solid #e5e7eb', padding: '0 8pt' } },
//            h("div", { style: { fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' } }, "PARTY SIZE (COVERS)"),
//            h("div", { style: { fontWeight: '700', color: '#000000', marginTop: '1pt' } },
//                partySize,
//                " Guest",
//                partySize === 1 ? '' : 's')),
//        h("div", { style: { flex: 1.2, paddingLeft: '8pt' } },
//            h("div", { style: { fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' } }, "VENUE & OCCASION"),
//            h("div", { style: { fontWeight: '700', color: '#000000', marginTop: '1pt' } }, venueName),
//            h("div", { style: { fontSize: '7.5pt', color: '#6b7280' } }, occasion || 'Fine Dining & Lagoon Atmosphere'))));
//}
///**
// * Bottom Section strictly matching reference image:
// * Left: Solid black box for Payment Method
// * Center: Authorized Signature & Official Seal
// * Right: Contact details with icons
// */
//function InvoiceFooterBlocks({ paymentMethod, paymentAccount, status = 'Confirmed', currency = 'LKR', reference, signatoryTitle = 'Front Desk & Cashier Auditing', }) {
//    return (h("div", {
//        className: "avoid-break", style: {
//            display: 'flex',
//            justifyContent: 'space-between',
//            alignItems: 'flex-end',
//            marginTop: '14pt',
//            paddingTop: '8pt',
//        }
//    },
//        h("div", {
//            style: {
//                backgroundColor: '#000000',
//                color: '#ffffff',
//                borderRadius: '3pt',
//                padding: '8pt 14pt',
//                fontSize: '8pt',
//                lineHeight: 1.5,
//                minWidth: '180pt',
//            }
//        },
//            h("div", { style: { fontWeight: '700', fontSize: '8.5pt' } },
//                "Payment Method: ",
//                h("span", { style: { fontWeight: '400' } }, paymentMethod)),
//            paymentAccount && (h("div", { style: { fontSize: '7.8pt', opacity: 0.9 } },
//                "Receipt Reference: ",
//                h("span", { style: { fontFamily: 'monospace' } }, paymentAccount))),
//            h("div", { style: { fontSize: '7.8pt', opacity: 0.9 } },
//                "Settlement Status: ",
//                h("span", { style: { fontWeight: '700' } }, status),
//                " \u00B7 ",
//                currency)),
//        h("div", { style: { textAlign: 'center', minWidth: '130pt' } },
//            h("div", {
//                style: {
//                    borderBottom: '1px solid #9ca3af',
//                    width: '120pt',
//                    margin: '0 auto 4pt',
//                    height: '18pt',
//                    display: 'flex',
//                    alignItems: 'flex-end',
//                    justifyContent: 'center',
//                }
//            },
//                h("span", {
//                    style: {
//                        fontFamily: 'Georgia, serif',
//                        fontStyle: 'italic',
//                        fontSize: '8pt',
//                        color: '#374151',
//                        letterSpacing: '0.04em',
//                    }
//                }, "Aviora Front Desk")),
//            h("div", {
//                style: {
//                    fontSize: '6.5pt',
//                    fontWeight: '700',
//                    textTransform: 'uppercase',
//                    letterSpacing: '0.08em',
//                    color: '#4b5563',
//                }
//            }, "Authorized Signatory"),
//            h("div", { style: { fontSize: '6pt', color: '#6b7280' } }, signatoryTitle)),
//        h("div", { style: { textAlign: 'right', fontSize: '8.2pt', color: '#111827', lineHeight: 1.6 } },
//            h("div", { style: { display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '5pt' } },
//                h("svg", { width: "12", height: "12", viewBox: "0 0 24 24", fill: "none", stroke: "#000000", strokeWidth: "2.2", strokeLinecap: "round", strokeLinejoin: "round" },
//                    h("path", { d: "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" })),
//                h("span", { style: { fontWeight: '600' } }, "+94 11 000 0000")),
//            h("div", { style: { display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '5pt' } },
//                h("svg", { width: "12", height: "12", viewBox: "0 0 24 24", fill: "none", stroke: "#000000", strokeWidth: "2.2", strokeLinecap: "round", strokeLinejoin: "round" },
//                    h("circle", { cx: "12", cy: "12", r: "10" }),
//                    h("line", { x1: "2", y1: "12", x2: "22", y2: "12" }),
//                    h("path", { d: "M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" })),
//                h("span", { style: { fontWeight: '500' } }, "www.avioraresort.com")),
//            h("div", { style: { display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '5pt' } },
//                h("svg", { width: "12", height: "12", viewBox: "0 0 24 24", fill: "none", stroke: "#000000", strokeWidth: "2.2", strokeLinecap: "round", strokeLinejoin: "round" },
//                    h("path", { d: "M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" }),
//                    h("polyline", { points: "22,6 12,13 2,6" })),
//                h("span", { style: { color: '#4b5563' } }, "reservations@aviora.com")))));
//}
///* --------------------------------------------------------------------------
//   Document 1: StayVoucher / Guest Villa Booking Invoice
//   -------------------------------------------------------------------------- */
//function StayVoucher({ booking }) {
//    const currentUser = null;
//    const guest = resolveGuestDetails(booking, currentUser);
//    const nights = Number(booking.nights) || 1;
//    const roomBase = Number(booking.roomSubtotal);
//    const unitNightRate = roomBase / nights;
//    const addons = booking.addons || [];
//    const addonsTotal = Number(booking.addonsTotal);
//    const subTotal = roomBase + addonsTotal;
//    const discount = Number(booking.discountAmount);
//    const taxes = booking.taxes || [];
//    const grandTotal = Number(booking.finalTotal);
//    let rowCounter = 1;
//    return (h(Fragment, null,
//        h(InvoiceHeader, { documentTitle: "INVOICE", documentSubtitle: "SANCTUARY OF GRANDEUR \u00B7 SRI LANKA" }),
//        h(InvoiceMetaBanner, { reference: booking.referenceId, date: shortDate(booking.bookedAt || new Date().toISOString()), status: booking.status || 'Confirmed', labelPrefix: "Invoice Number:" }),
//        h(InvoiceParties, { guest: guest, reference: booking.referenceId }),
//        h(StayScheduleBar, { checkIn: booking.checkIn, checkOut: booking.checkOut, nights: nights, bedding: guest.bedConfig, adults: booking.adults, children: booking.children, villaName: guest.villaName }),
//        h("div", {
//            className: "avoid-break", style: {
//                fontSize: '10.5pt',
//                fontWeight: '800',
//                color: '#000000',
//                marginBottom: '5pt',
//            }
//        }, "Description of Accommodation & Sanctuary Services:"),
//        h("table", { className: "avoid-break", style: { width: '100%', marginBottom: '6pt' } },
//            h("thead", null,
//                h("tr", { style: { backgroundColor: '#000000', color: '#ffffff' } },
//                    h("th", { style: { padding: '6pt 6pt', textAlign: 'center', width: '6%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' } }, "No"),
//                    h("th", { style: { padding: '6pt 8pt', textAlign: 'left', width: '46%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' } }, "Service Description"),
//                    h("th", { style: { padding: '6pt 6pt', textAlign: 'center', width: '14%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' } }, "Duration"),
//                    h("th", { style: { padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' } }, "Rate / Night"),
//                    h("th", { style: { padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' } }, "Total"))),
//            h("tbody", null,
//                h("tr", null,
//                    h("td", { style: { textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' } }, rowCounter++),
//                    h("td", { style: { border: '1px solid #e5e7eb', padding: '6pt 8pt' } },
//                        h("div", { style: { fontWeight: '700', color: '#000000', fontSize: '9pt' } }, guest.villaName),
//                        h("div", { style: { fontSize: '7.6pt', color: '#4b5563', marginTop: '1pt' } },
//                            "Rate Plan: ",
//                            h("span", { style: { fontWeight: '600' } }, guest.ratePlanName),
//                            " \u00B7 ",
//                            guest.bedConfig),
//                        h("div", { style: { fontSize: '7.2pt', color: '#6b7280' } },
//                            shortDate(booking.checkIn),
//                            " to ",
//                            shortDate(booking.checkOut),
//                            " (",
//                            nights,
//                            " night",
//                            nights === 1 ? '' : 's',
//                            ")")),
//                    h("td", { style: { textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' } },
//                        nights,
//                        " Night",
//                        nights === 1 ? '' : 's'),
//                    h("td", { className: "num", style: { border: '1px solid #e5e7eb', padding: '6pt 8pt' } }, money(unitNightRate, booking.currency)),
//                    h("td", { className: "num", style: { border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' } }, money(roomBase, booking.currency))),
//                addons.map((a) => (h("tr", { key: a.id || a.name },
//                    h("td", { style: { textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' } }, rowCounter++),
//                    h("td", { style: { border: '1px solid #e5e7eb', padding: '6pt 8pt' } },
//                        h("div", { style: { fontWeight: '700', color: '#000000', fontSize: '8.8pt' } }, a.name),
//                        h("div", { style: { fontSize: '7.5pt', color: '#6b7280' } }, a.chargeBasis || 'Curated sanctuary experience')),
//                    h("td", { style: { textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' } }, a.quantity > 1 ? `${a.quantity} Units` : '1 Experience'),
//                    h("td", { className: "num", style: { border: '1px solid #e5e7eb', padding: '6pt 8pt' } }, money(a.unitPrice, booking.currency)),
//                    h("td", { className: "num", style: { border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' } }, money(a.lineTotal, booking.currency))))),
//                discount > 0 && (h("tr", null,
//                    h("td", { style: { textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' } }, rowCounter++),
//                    h("td", { style: { border: '1px solid #e5e7eb', padding: '6pt 8pt' } },
//                        h("div", { style: { fontWeight: '700', color: '#047857' } }, "Promotional Privilege Savings"),
//                        h("div", { style: { fontSize: '7.5pt', color: '#065f46' } },
//                            "Code Applied: ",
//                            booking.promoCode || 'Recorded discount',
//                            " (",
//                            booking.promoDiscountPct || 0,
//                            "%)")),
//                    h("td", { style: { textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', color: '#047857' } }, "Special Rate"),
//                    h("td", { className: "num", style: { border: '1px solid #e5e7eb', padding: '6pt 8pt', color: '#047857' } },
//                        "\u2212",
//                        booking.promoDiscountPct || 0,
//                        "%"),
//                    h("td", { className: "num", style: { border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700', color: '#047857' } },
//                        "\u2212",
//                        money(discount, booking.currency)))))),
//        h("div", { className: "avoid-break", style: { display: 'flex', justifyContent: 'flex-end', marginBottom: '8pt' } },
//            h("table", { style: { width: '45%', borderCollapse: 'collapse', fontSize: '8.8pt' } },
//                h("tbody", null,
//                    h("tr", null,
//                        h("td", { style: { padding: '3.5pt 6pt', textAlign: 'right', fontWeight: '600', color: '#374151' } }, "Sub Total:"),
//                        h("td", { className: "num", style: { padding: '3.5pt 6pt', width: '50%', fontWeight: '600' } }, money(subTotal, booking.currency))),
//                    discount > 0 && (h("tr", null,
//                        h("td", { style: { padding: '3pt 6pt', textAlign: 'right', color: '#047857', fontWeight: '600' } }, "Promotional Discount:"),
//                        h("td", { className: "num", style: { padding: '3pt 6pt', color: '#047857', fontWeight: '600' } },
//                            "\u2212",
//                            money(discount, booking.currency)))),
//                    taxes.map((t, index) => (h("tr", { key: index },
//                        h("td", { style: { padding: '3pt 6pt', textAlign: 'right', color: '#4b5563' } },
//                            t.displayName || t.code || 'Recorded tax',
//                            ":"),
//                        h("td", { className: "num", style: { padding: '3pt 6pt', color: '#4b5563' } }, money(t.taxAmount, booking.currency))))),
//                    h("tr", null,
//                        h("td", {
//                            style: {
//                                padding: '6pt 6pt 4pt',
//                                textAlign: 'right',
//                                fontWeight: '800',
//                                fontSize: '10.5pt',
//                                borderTop: '1.5pt solid #000000',
//                                color: '#000000',
//                            }
//                        }, "Total:"),
//                        h("td", {
//                            className: "num", style: {
//                                padding: '6pt 6pt 4pt',
//                                fontWeight: '800',
//                                fontSize: '11pt',
//                                borderTop: '1.5pt solid #000000',
//                                color: '#000000',
//                            }
//                        }, money(grandTotal, booking.currency)))))),
//        h("div", { className: "avoid-break", style: { fontSize: '8pt', color: '#374151', lineHeight: 1.45, marginBottom: '6pt' } },
//            h("div", null, "Thank you for choosing Aviora Resort. Please retain this invoice for your records."),
//            h("div", { style: { marginTop: '2pt', fontSize: '7.6pt', color: '#4b5563' } },
//                h("span", { style: { fontWeight: '700' } }, "Cancellation Policy: "),
//                booking.isRefundable !== false
//                    ? booking.cancellationDeadline
//                        ? `Complimentary cancellation permitted until ${stamp(booking.cancellationDeadline)}. Later changes incur full rate.`
//                        : 'Complimentary cancellation permitted prior to check-in.'
//                    : 'Non-refundable rate plan. Changes or cancellations are subject to full stay forfeiture.')),
//        h(InvoiceFooterBlocks, { paymentMethod: booking.collectionMethod === 'cash' ? 'Cash at Resort' : booking.collectionMethod === 'card' ? 'Card at Resort' : booking.collectionMethod === 'waived' ? 'No charge' : booking.payment?.method === 'card' ? 'Credit / Debit Card' : 'Pay at Resort', paymentAccount: booking.receiptReference || (grandTotal === 0 ? 'No charge' : 'Receipt recorded'), status: grandTotal === 0 ? 'No charge' : 'Paid', currency: booking.currency || 'LKR', reference: booking.referenceId, signatoryTitle: "Front Desk & Cashier Auditing" })));
//}
//window.renderAvioraInvoice = async (payload) => {
//    invoiceLogo = payload.logo;
//    invoiceCompany = payload.company || {};
//    const style = document.createElement('style');
//    style.textContent = PRINT_CSS + '\nhtml,body{margin:0;padding:0;}';
//    document.head.append(style);
//    const root = document.createElement('div');
//    root.id = 'aviora-print-root';
//    root.append(StayVoucher({ booking: payload.booking }));
//    document.body.replaceChildren(root);
//    await Promise.all([...root.querySelectorAll('img')].map(async img => {
//        try { await img.decode(); } catch { img.style.display = 'none'; if (img.nextSibling) img.nextSibling.style.display = 'flex'; }
//    }));
//    await document.fonts.ready;
//    return true;
//};



"use strict";
const Fragment = Symbol('Fragment');
let invoiceLogo = '';
let invoiceCompany = {};
const svgTags = new Set(['svg', 'path', 'circle', 'line', 'polyline', 'rect', 'g', 'ellipse', 'polygon']);
const svgAttributes = { strokeWidth: 'stroke-width', strokeLinecap: 'stroke-linecap', strokeLinejoin: 'stroke-linejoin', fillRule: 'fill-rule', clipRule: 'clip-rule' };
function append(parent, child) {
    if (Array.isArray(child)) {
        for (const item of child)
            append(parent, item);
        return;
    }
    if (child == null || typeof child === 'boolean')
        return;
    parent.append(child instanceof Node ? child : document.createTextNode(String(child)));
}
function h(tag, props, ...children) {
    props = props || {};
    if (tag === Fragment) {
        const node = document.createDocumentFragment();
        append(node, children);
        return node;
    }
    if (typeof tag === 'function')
        return tag(children.length ? { ...props, children } : props);
    const node = svgTags.has(tag) ? document.createElementNS('http://www.w3.org/2000/svg', tag) : document.createElement(tag);
    for (const [name, value] of Object.entries(props)) {
        if (value == null || name === 'key')
            continue;
        if (name === 'style') {
            for (const [k, v] of Object.entries(value))
                node.style[k] = typeof v === 'number' && !['fontWeight', 'lineHeight', 'opacity', 'flex', 'zIndex', 'flexGrow', 'flexShrink', 'order'].includes(k) && v !== 0 ? `${v}px` : String(v);
            continue;
        }
        if (name === 'onError' && tag === 'img') {
            node.addEventListener('error', value);
            continue;
        }
        if (name.startsWith('on'))
            continue;
        node.setAttribute(name === 'className' ? 'class' : (svgAttributes[name] || name), String(value));
    }
    append(node, children);
    return node;
}
const money = (value, currency = 'LKR') => `${currency === 'LKR' ? 'Rs. ' : currency + ' '}${Number(value ?? 0).toLocaleString('en-LK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
})}`;
const longDate = (iso) => {
    if (!iso)
        return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime()))
        return iso;
    return d.toLocaleDateString('en-GB', {
        timeZone: 'Asia/Colombo',
        weekday: 'short',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
};
const stamp = (iso) => {
    if (!iso)
        return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime()))
        return iso;
    return d.toLocaleString('en-GB', {
        timeZone: 'Asia/Colombo',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};
const shortDate = (iso) => {
    if (!iso)
        return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime()))
        return iso;
    return d.toLocaleDateString('en-GB', {
        timeZone: 'Asia/Colombo',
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
    const email = g.email ||
        booking?.guestEmail ||
        booking?.email ||
        booking?.userEmail ||
        currentUser?.email ||
        'Not provided';
    const phone = g.phone ||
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
    const bedConfig = booking?.bedConfiguration ||
        booking?.bedPreference ||
        g.bedPreference ||
        g.bedConfiguration ||
        'Not specified';
    const villaName = booking?.villaName ||
        booking?.villa?.name ||
        booking?.roomName ||
        'Not specified';
    const ratePlanName = booking?.ratePlanName ||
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
    const name = table?.guestName ||
        table?.name ||
        table?.fullName ||
        currentUser?.name ||
        `${currentUser?.firstName || ''} ${currentUser?.lastName || ''}`.trim() ||
        'Valued Guest';
    const email = table?.email ||
        table?.guestEmail ||
        currentUser?.email ||
        'Not provided';
    const phone = table?.phone ||
        table?.telephone ||
        table?.phoneNumber ||
        currentUser?.phone ||
        'Not provided';
    const venueName = table?.venueName ||
        table?.restaurantName ||
        'The Pool Brasserie';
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

  #aviora-print-root tr { break-inside: avoid; }
  #aviora-print-root thead { display: table-header-group; }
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
    return (h("div", { className: "avoid-break", style: { marginBottom: '8pt' } },
        h("div", { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
            h("div", { style: { display: 'flex', alignItems: 'center', gap: '10pt' } },
                invoiceLogo && h("img", {
                    src: invoiceLogo, alt: "Aviora Resort", style: {
                        height: '42pt',
                        width: 'auto',
                        maxWidth: '65pt',
                        objectFit: 'contain',
                        display: 'block',
                    }, onError: (e) => {
                        // Fallback monogram if image asset is unavailable
                        e.currentTarget.style.display = 'none';
                        const fb = e.currentTarget.nextSibling;
                        if (fb)
                            fb.style.display = 'flex';
                    }
                }),
                h("div", {
                    style: {
                        display: invoiceLogo ? 'none' : 'flex',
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
                    }
                }, "AV"),
                h("div", null,
                    h("div", {
                        style: {
                            fontSize: '19pt',
                            fontWeight: '800',
                            letterSpacing: '-0.02em',
                            lineHeight: 1.1,
                            color: '#000000',
                        }
                    }, "Aviora Resort"),
                    h("div", {
                        style: {
                            fontSize: '6.5pt',
                            letterSpacing: '0.22em',
                            textTransform: 'uppercase',
                            color: '#4b5563',
                            fontWeight: '700',
                            marginTop: '2pt',
                        }
                    }, documentSubtitle))),
            h("div", { style: { textAlign: 'right' } },
                h("div", {
                    style: {
                        fontSize: '28pt',
                        fontWeight: '900',
                        letterSpacing: '0.04em',
                        lineHeight: 1,
                        color: '#000000',
                        textTransform: 'uppercase',
                    }
                }, documentTitle))),
        h("div", {
            style: {
                borderBottom: '1.5pt solid #000000',
                marginTop: '8pt',
                marginBottom: '10pt',
            }
        })));
}
/**
 * Invoice Number, Date & Status Block matching reference image:
 * Solid black box on the right with Invoice Number & Date.
 * Credentials & License on the left.
 */
function InvoiceMetaBanner({ reference, date, status = 'Confirmed', labelPrefix = 'Invoice Number:' }) {
    return (h("div", {
        className: "avoid-break", style: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: '12pt',
        }
    },
        h("div", { style: { fontSize: '7.8pt', color: '#4b5563', lineHeight: 1.5 } },
            h("div", null,
                h("span", { style: { fontWeight: '700', color: '#111827' } }, "VAT / TIN Reg No: "),
                invoiceCompany.taxNumber || "AVI-VAT-9400281"),
            h("div", null,
                h("span", { style: { fontWeight: '700', color: '#111827' } }, "SL Tourism License: "),
                invoiceCompany.tourismLicense || "SLTDA/SQ/2026/0842"),
            h("div", null,
                h("span", { style: { fontWeight: '700', color: '#111827' } }, "Folio Security Code: "),
                "AVI-",
                reference,
                "-SEC")),
        h("div", {
            style: {
                backgroundColor: '#000000',
                color: '#ffffff',
                borderRadius: '4pt',
                padding: '8pt 14pt',
                textAlign: 'left',
                minWidth: '175pt',
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            }
        },
            h("div", { style: { fontSize: '9pt', fontWeight: '700', marginBottom: '2pt', letterSpacing: '0.02em' } },
                labelPrefix,
                " ",
                h("span", { style: { fontFamily: 'monospace', fontSize: '9.5pt' } }, reference)),
            h("div", { style: { fontSize: '8pt', opacity: 0.95 } },
                "Date: ",
                h("span", { style: { fontWeight: '600' } }, date)),
            h("div", { style: { fontSize: '8pt', opacity: 0.95, marginTop: '1pt' } },
                "Status: ",
                h("span", { style: { fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' } }, status)))));
}
/**
 * Two-column FROM / TO Dossier strictly matching reference structure.
 */
function InvoiceParties({ guest, reference }) {
    return (h("div", {
        className: "avoid-break", style: {
            display: 'flex',
            justifyContent: 'space-between',
            gap: '24pt',
            marginBottom: '12pt',
        }
    },
        h("div", { style: { flex: 1 } },
            h("div", {
                style: {
                    fontSize: '9.5pt',
                    fontWeight: '800',
                    color: '#000000',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    marginBottom: '4pt',
                }
            }, "FROM:"),
            h("div", { style: { fontSize: '8.5pt', color: '#1f2937', lineHeight: 1.48 } },
                h("div", { style: { fontWeight: '700', color: '#000000' } }, "Aviora Resort & Lagoon Sanctuary"),
                h("div", null, "Bentota Coastal Reserve, Southern Province"),
                h("div", null, "Post Code: 80500, Sri Lanka"),
                h("div", null,
                    h("span", { style: { fontWeight: '600' } }, "Phone:"),
                    " +94 11 000 0000 / +94 91 223 4567"),
                h("div", null,
                    h("span", { style: { fontWeight: '600' } }, "Email:"),
                    " reservations@aviora.com"),
                h("div", null,
                    h("span", { style: { fontWeight: '600' } }, "Web:"),
                    " www.avioraresort.com"))),
        h("div", { style: { flex: 1 } },
            h("div", {
                style: {
                    fontSize: '9.5pt',
                    fontWeight: '800',
                    color: '#000000',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    marginBottom: '4pt',
                }
            }, "TO:"),
            h("div", { style: { fontSize: '8.5pt', color: '#1f2937', lineHeight: 1.48 } },
                h("div", { style: { fontWeight: '700', fontSize: '9.5pt', color: '#000000' } }, guest.name),
                h("div", null, guest.country ? `Region / Country: ${guest.country}` : 'Valued International Guest'),
                h("div", null,
                    h("span", { style: { fontWeight: '600' } }, "Phone:"),
                    " ",
                    guest.phone),
                h("div", null,
                    h("span", { style: { fontWeight: '600' } }, "Email:"),
                    " ",
                    guest.email),
                h("div", null,
                    h("span", { style: { fontWeight: '600' } }, "Guest Folio:"),
                    " G-",
                    reference)))));
}
/**
 * Key Reservation / Stay Schedule Bar (Professional Enhancement)
 */
function StayScheduleBar({ checkIn, checkOut, nights, bedding, adults, children, villaName }) {
    return (h("div", {
        className: "avoid-break", style: {
            display: 'flex',
            border: '1px solid #d1d5db',
            borderRadius: '3pt',
            backgroundColor: '#f9fafb',
            padding: '7pt 10pt',
            marginBottom: '11pt',
            fontSize: '8.2pt',
        }
    },
        h("div", { style: { flex: 1, borderRight: '1px solid #e5e7eb', paddingRight: '8pt' } },
            h("div", { style: { fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' } }, "CHECK-IN (ARRIVAL)"),
            h("div", { style: { fontWeight: '700', color: '#000000', marginTop: '1pt' } }, longDate(checkIn)),
            h("div", { style: { fontSize: '7.5pt', color: '#6b7280' } }, "From 14:00 onwards")),
        h("div", { style: { flex: 1, borderRight: '1px solid #e5e7eb', padding: '0 8pt' } },
            h("div", { style: { fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' } }, "CHECK-OUT (DEPARTURE)"),
            h("div", { style: { fontWeight: '700', color: '#000000', marginTop: '1pt' } }, longDate(checkOut)),
            h("div", { style: { fontSize: '7.5pt', color: '#6b7280' } }, "Until 12:00 noon")),
        h("div", { style: { flex: 1, borderRight: '1px solid #e5e7eb', padding: '0 8pt' } },
            h("div", { style: { fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' } }, "STAY DURATION & GUESTS"),
            h("div", { style: { fontWeight: '700', color: '#000000', marginTop: '1pt' } },
                nights,
                " Night",
                nights === 1 ? '' : 's',
                " Total"),
            h("div", { style: { fontSize: '7.5pt', color: '#6b7280' } },
                adults || 1,
                " Adult",
                (adults || 1) === 1 ? '' : 's',
                children ? `, ${children} Child${children === 1 ? '' : 'ren'}` : '')),
        h("div", { style: { flex: 1.1, paddingLeft: '8pt' } },
            h("div", { style: { fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' } }, "VILLA & BED ARRANGEMENT"),
            h("div", { style: { fontWeight: '700', color: '#000000', marginTop: '1pt' } }, villaName),
            h("div", { style: { fontSize: '7.5pt', color: '#6b7280' } }, bedding))));
}
function DiningScheduleBar({ venueName, date, time, partySize, occasion }) {
    return (h("div", {
        className: "avoid-break", style: {
            display: 'flex',
            border: '1px solid #d1d5db',
            borderRadius: '3pt',
            backgroundColor: '#f9fafb',
            padding: '7pt 10pt',
            marginBottom: '11pt',
            fontSize: '8.2pt',
        }
    },
        h("div", { style: { flex: 1, borderRight: '1px solid #e5e7eb', paddingRight: '8pt' } },
            h("div", { style: { fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' } }, "DINING DATE"),
            h("div", { style: { fontWeight: '700', color: '#000000', marginTop: '1pt' } }, longDate(date))),
        h("div", { style: { flex: 1, borderRight: '1px solid #e5e7eb', padding: '0 8pt' } },
            h("div", { style: { fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' } }, "SITTING TIME"),
            h("div", { style: { fontWeight: '700', color: '#000000', marginTop: '1pt' } }, time)),
        h("div", { style: { flex: 1, borderRight: '1px solid #e5e7eb', padding: '0 8pt' } },
            h("div", { style: { fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' } }, "PARTY SIZE (COVERS)"),
            h("div", { style: { fontWeight: '700', color: '#000000', marginTop: '1pt' } },
                partySize,
                " Guest",
                partySize === 1 ? '' : 's')),
        h("div", { style: { flex: 1.2, paddingLeft: '8pt' } },
            h("div", { style: { fontSize: '6.8pt', fontWeight: '700', color: '#4b5563', textTransform: 'uppercase', letterSpacing: '0.08em' } }, "VENUE & OCCASION"),
            h("div", { style: { fontWeight: '700', color: '#000000', marginTop: '1pt' } }, venueName),
            h("div", { style: { fontSize: '7.5pt', color: '#6b7280' } }, occasion || 'Fine Dining & Lagoon Atmosphere'))));
}
/**
 * Bottom Section strictly matching reference image:
 * Left: Solid black box for Payment Method
 * Center: Authorized Signature & Official Seal
 * Right: Contact details with icons
 */
function InvoiceFooterBlocks({ paymentMethod, paymentAccount, status = 'Confirmed', currency = 'LKR', reference, signatoryTitle = 'Front Desk & Cashier Auditing', }) {
    return (h("div", {
        className: "avoid-break", style: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            marginTop: '14pt',
            paddingTop: '8pt',
        }
    },
        h("div", {
            style: {
                backgroundColor: '#000000',
                color: '#ffffff',
                borderRadius: '3pt',
                padding: '8pt 14pt',
                fontSize: '8pt',
                lineHeight: 1.5,
                minWidth: '180pt',
            }
        },
            h("div", { style: { fontWeight: '700', fontSize: '8.5pt' } },
                "Payment Method: ",
                h("span", { style: { fontWeight: '400' } }, paymentMethod)),
            paymentAccount && (h("div", { style: { fontSize: '7.8pt', opacity: 0.9 } },
                "Receipt Reference: ",
                h("span", { style: { fontFamily: 'monospace' } }, paymentAccount))),
            h("div", { style: { fontSize: '7.8pt', opacity: 0.9 } },
                "Settlement Status: ",
                h("span", { style: { fontWeight: '700' } }, status),
                " \u00B7 ",
                currency)),
        h("div", { style: { textAlign: 'center', minWidth: '130pt' } },
            h("div", {
                style: {
                    borderBottom: '1px solid #9ca3af',
                    width: '120pt',
                    margin: '0 auto 4pt',
                    height: '18pt',
                    display: 'flex',
                    alignItems: 'flex-end',
                    justifyContent: 'center',
                }
            },
                h("span", {
                    style: {
                        fontFamily: 'Georgia, serif',
                        fontStyle: 'italic',
                        fontSize: '8pt',
                        color: '#374151',
                        letterSpacing: '0.04em',
                    }
                }, "Aviora Front Desk")),
            h("div", {
                style: {
                    fontSize: '6.5pt',
                    fontWeight: '700',
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                    color: '#4b5563',
                }
            }, "Authorized Signatory"),
            h("div", { style: { fontSize: '6pt', color: '#6b7280' } }, signatoryTitle)),
        h("div", { style: { textAlign: 'right', fontSize: '8.2pt', color: '#111827', lineHeight: 1.6 } },
            h("div", { style: { display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '5pt' } },
                h("svg", { width: "12", height: "12", viewBox: "0 0 24 24", fill: "none", stroke: "#000000", strokeWidth: "2.2", strokeLinecap: "round", strokeLinejoin: "round" },
                    h("path", { d: "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" })),
                h("span", { style: { fontWeight: '600' } }, "+94 11 000 0000")),
            h("div", { style: { display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '5pt' } },
                h("svg", { width: "12", height: "12", viewBox: "0 0 24 24", fill: "none", stroke: "#000000", strokeWidth: "2.2", strokeLinecap: "round", strokeLinejoin: "round" },
                    h("circle", { cx: "12", cy: "12", r: "10" }),
                    h("line", { x1: "2", y1: "12", x2: "22", y2: "12" }),
                    h("path", { d: "M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" })),
                h("span", { style: { fontWeight: '500' } }, "www.avioraresort.com")),
            h("div", { style: { display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '5pt' } },
                h("svg", { width: "12", height: "12", viewBox: "0 0 24 24", fill: "none", stroke: "#000000", strokeWidth: "2.2", strokeLinecap: "round", strokeLinejoin: "round" },
                    h("path", { d: "M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" }),
                    h("polyline", { points: "22,6 12,13 2,6" })),
                h("span", { style: { color: '#4b5563' } }, "reservations@aviora.com")))));
}
/* --------------------------------------------------------------------------
   Document 1: StayVoucher / Guest Villa Booking Invoice
   -------------------------------------------------------------------------- */
function StayVoucher({ booking }) {
    const currentUser = null;
    const guest = resolveGuestDetails(booking, currentUser);
    const nights = Number(booking.nights) || 1;
    const roomBase = Number(booking.roomSubtotal);
    const unitNightRate = roomBase / nights;
    const addons = booking.addons || [];
    const addonsTotal = Number(booking.addonsTotal);
    const subTotal = roomBase + addonsTotal;
    const discount = Number(booking.discountAmount);
    const taxes = booking.taxes || [];
    const grandTotal = Number(booking.finalTotal);
    const paymentLine = (label, amount, strong = false) => h("tr", null,
        h("td", { style: { padding: '2.5pt 6pt', textAlign: 'right', color: '#374151', fontWeight: strong ? '700' : '500' } }, label),
        h("td", { className: "num", style: { padding: '2.5pt 6pt', fontWeight: strong ? '700' : '500' } }, money(amount, booking.currency)));
    let rowCounter = 1;
    return (h(Fragment, null,
        h(InvoiceHeader, { documentTitle: "INVOICE", documentSubtitle: "SANCTUARY OF GRANDEUR \u00B7 SRI LANKA" }),
        h(InvoiceMetaBanner, { reference: booking.referenceId, date: shortDate(booking.bookedAt || new Date().toISOString()), status: booking.status || 'Confirmed', labelPrefix: "Invoice Number:" }),
        h(InvoiceParties, { guest: guest, reference: booking.referenceId }),
        h(StayScheduleBar, { checkIn: booking.checkIn, checkOut: booking.checkOut, nights: nights, bedding: guest.bedConfig, adults: booking.adults, children: booking.children, villaName: guest.villaName }),
        h("div", {
            className: "avoid-break", style: {
                fontSize: '10.5pt',
                fontWeight: '800',
                color: '#000000',
                marginBottom: '5pt',
            }
        }, "Description of Accommodation & Sanctuary Services:"),
        h("table", { style: { width: '100%', marginBottom: '6pt' } },
            h("thead", null,
                h("tr", { style: { backgroundColor: '#000000', color: '#ffffff' } },
                    h("th", { style: { padding: '6pt 6pt', textAlign: 'center', width: '6%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' } }, "No"),
                    h("th", { style: { padding: '6pt 8pt', textAlign: 'left', width: '46%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' } }, "Service Description"),
                    h("th", { style: { padding: '6pt 6pt', textAlign: 'center', width: '14%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' } }, "Duration"),
                    h("th", { style: { padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' } }, "Rate / Night"),
                    h("th", { style: { padding: '6pt 8pt', textAlign: 'right', width: '17%', fontSize: '8pt', fontWeight: '700', border: '1px solid #000000' } }, "Total"))),
            h("tbody", null,
                h("tr", null,
                    h("td", { style: { textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' } }, rowCounter++),
                    h("td", { style: { border: '1px solid #e5e7eb', padding: '6pt 8pt' } },
                        h("div", { style: { fontWeight: '700', color: '#000000', fontSize: '9pt' } }, guest.villaName),
                        h("div", { style: { fontSize: '7.6pt', color: '#4b5563', marginTop: '1pt' } },
                            "Rate Plan: ",
                            h("span", { style: { fontWeight: '600' } }, guest.ratePlanName),
                            " \u00B7 ",
                            guest.bedConfig),
                        h("div", { style: { fontSize: '7.2pt', color: '#6b7280' } },
                            shortDate(booking.checkIn),
                            " to ",
                            shortDate(booking.checkOut),
                            " (",
                            nights,
                            " night",
                            nights === 1 ? '' : 's',
                            ")")),
                    h("td", { style: { textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' } },
                        nights,
                        " Night",
                        nights === 1 ? '' : 's'),
                    h("td", { className: "num", style: { border: '1px solid #e5e7eb', padding: '6pt 8pt' } }, money(unitNightRate, booking.currency)),
                    h("td", { className: "num", style: { border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' } }, money(roomBase, booking.currency))),
                addons.map((a) => (h("tr", { key: a.id || a.name },
                    h("td", { style: { textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' } }, rowCounter++),
                    h("td", { style: { border: '1px solid #e5e7eb', padding: '6pt 8pt' } },
                        h("div", { style: { fontWeight: '700', color: '#000000', fontSize: '8.8pt' } }, a.name),
                        h("div", { style: { fontSize: '7.5pt', color: '#6b7280' } }, a.chargeBasis || 'Curated sanctuary experience')),
                    h("td", { style: { textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt' } }, a.quantity > 1 ? `${a.quantity} Units` : '1 Experience'),
                    h("td", { className: "num", style: { border: '1px solid #e5e7eb', padding: '6pt 8pt' } }, money(a.unitPrice, booking.currency)),
                    h("td", { className: "num", style: { border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700' } }, money(a.lineTotal, booking.currency))))),
                discount > 0 && (h("tr", null,
                    h("td", { style: { textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', fontWeight: '600' } }, rowCounter++),
                    h("td", { style: { border: '1px solid #e5e7eb', padding: '6pt 8pt' } },
                        h("div", { style: { fontWeight: '700', color: '#047857' } }, "Promotional Privilege Savings"),
                        h("div", { style: { fontSize: '7.5pt', color: '#065f46' } },
                            "Code Applied: ",
                            booking.promoCode || 'Recorded discount',
                            " (",
                            booking.promoDiscountPct || 0,
                            "%)")),
                    h("td", { style: { textAlign: 'center', border: '1px solid #e5e7eb', padding: '6pt 6pt', color: '#047857' } }, "Special Rate"),
                    h("td", { className: "num", style: { border: '1px solid #e5e7eb', padding: '6pt 8pt', color: '#047857' } },
                        "\u2212",
                        booking.promoDiscountPct || 0,
                        "%"),
                    h("td", { className: "num", style: { border: '1px solid #e5e7eb', padding: '6pt 8pt', fontWeight: '700', color: '#047857' } },
                        "\u2212",
                        money(discount, booking.currency)))))),
        h("div", { className: "avoid-break", style: { display: 'flex', justifyContent: 'flex-end', marginBottom: '8pt' } },
            h("table", { style: { width: '53%', borderCollapse: 'collapse', fontSize: '8.8pt' } },
                h("tbody", null,
                    h("tr", null,
                        h("td", { style: { padding: '3.5pt 6pt', textAlign: 'right', fontWeight: '600', color: '#374151' } }, "Sub Total:"),
                        h("td", { className: "num", style: { padding: '3.5pt 6pt', width: '50%', fontWeight: '600' } }, money(subTotal, booking.currency))),
                    discount > 0 && (h("tr", null,
                        h("td", { style: { padding: '3pt 6pt', textAlign: 'right', color: '#047857', fontWeight: '600' } }, "Promotional Discount:"),
                        h("td", { className: "num", style: { padding: '3pt 6pt', color: '#047857', fontWeight: '600' } },
                            "\u2212",
                            money(discount, booking.currency)))),
                    taxes.map((t, index) => (h("tr", { key: index },
                        h("td", { style: { padding: '3pt 6pt', textAlign: 'right', color: '#4b5563' } },
                            t.displayName || t.code || 'Recorded tax',
                            ":"),
                        h("td", { className: "num", style: { padding: '3pt 6pt', color: '#4b5563' } }, money(t.taxAmount, booking.currency))))),
                    h("tr", null,
                        h("td", {
                            style: {
                                padding: '6pt 6pt 4pt',
                                textAlign: 'right',
                                fontWeight: '800',
                                fontSize: '10.5pt',
                                borderTop: '1.5pt solid #000000',
                                color: '#000000',
                            }
                        }, "Total:"),
                        h("td", {
                            className: "num", style: {
                                padding: '6pt 6pt 4pt',
                                fontWeight: '800',
                                fontSize: '11pt',
                                borderTop: '1.5pt solid #000000',
                                color: '#000000',
                            }
                        }, money(grandTotal, booking.currency))),
                    booking.amountTendered != null && paymentLine("Amount received:", booking.amountTendered),
                    booking.changeReturned != null && booking.collectionMethod === 'cash' && paymentLine("Change returned:", booking.changeReturned),
                    paymentLine("Amount paid:", booking.amountPaid, true),
                    paymentLine("Balance due:", booking.balanceDue, true)))),
        h("div", { className: "avoid-break", style: { fontSize: '8pt', color: '#374151', lineHeight: 1.45, marginBottom: '6pt' } },
            h("div", null, "Thank you for choosing Aviora Resort. Please retain this invoice for your records."),
            h("div", { style: { marginTop: '2pt', fontSize: '7.6pt', color: '#4b5563' } },
                h("span", { style: { fontWeight: '700' } }, "Cancellation Policy: "),
                booking.isRefundable !== false
                    ? booking.cancellationDeadline
                        ? `Complimentary cancellation permitted until ${stamp(booking.cancellationDeadline)}. Later changes incur full rate.`
                        : 'Complimentary cancellation permitted prior to check-in.'
                    : 'Non-refundable rate plan. Changes or cancellations are subject to full stay forfeiture.')),
        h(InvoiceFooterBlocks, { paymentMethod: booking.collectionMethod === 'cash' ? 'Cash at Resort' : booking.collectionMethod === 'card' ? 'Card at Resort' : booking.collectionMethod === 'waived' ? 'No charge' : 'Recorded payment', paymentAccount: null, status: grandTotal === 0 ? 'No charge' : 'Paid', currency: booking.currency || 'LKR', reference: booking.referenceId, signatoryTitle: "Front Desk & Cashier Auditing" })));
}
window.renderAvioraInvoice = async (payload) => {
    if (!payload.booking || payload.booking.status !== 'Checked-Out' ||
        payload.booking.amountPaid !== payload.booking.finalTotal || payload.booking.balanceDue !== 0)
        throw new Error('Incomplete room settlement');
    invoiceLogo = payload.logo;
    invoiceCompany = payload.company || {};
    const style = document.createElement('style');
    style.textContent = PRINT_CSS + '\nhtml,body{margin:0;padding:0;}';
    document.head.append(style);
    const root = document.createElement('div');
    root.id = 'aviora-print-root';
    root.append(StayVoucher({ booking: payload.booking }));
    document.body.replaceChildren(root);
    await Promise.all([...root.querySelectorAll('img')].map(async img => {
        try { await img.decode(); } catch { img.style.display = 'none'; if (img.nextSibling) img.nextSibling.style.display = 'flex'; }
    }));
    await document.fonts.ready;
    return true;
};

