// // import { StrictMode } from 'react';
// // import { createRoot } from 'react-dom/client';
// // import { Provider } from 'react-redux';
// // import { BrowserRouter } from 'react-router-dom';
// // import { store } from './app/store.js';
// // import './styles/globals.css';
// // import App from './App.jsx';

// // createRoot(document.getElementById('root')).render(
// //   <StrictMode>
// //     <Provider store={store}>
// //       <BrowserRouter>
// //         <App />
// //       </BrowserRouter>
// //     </Provider>
// //   </StrictMode>
// // );

// import { StrictMode } from 'react';
// import { createRoot } from 'react-dom/client';
// import { flushSync } from 'react-dom';
// import { Provider } from 'react-redux';
// import { BrowserRouter } from 'react-router-dom';
// import { store } from './app/store.js';
// import './styles/globals.css';
// import App from './App.jsx';
// import { TableVoucherPrint, waitForTableVoucher } from './components/documents/ReservationDocuments.jsx';

// const root = createRoot(document.getElementById('root'));

// if (window.__AVIORA_TABLE_PRINT__ === true && window.top === window.self) {
//   // Enabled by the API's isolated Playwright page before the React bundle starts.
//   // This branch never loads a session or fetches reservation data from a URL.
//   window.__avioraPrintTable = async (table) => {
//     if (!table?.referenceId || !table.invoiceDate || !table.venueName || !table.date ||
//         !table.time || !['Seated', 'Completed'].includes(table.status)) return false;
//     flushSync(() => {
//       root.render(
//         <Provider store={store}>
//           <TableVoucherPrint table={table} />
//         </Provider>
//       );
//     });
//     return waitForTableVoucher(table.referenceId);
//   };
// } else {
//   root.render(
//     <StrictMode>
//       <Provider store={store}>
//         <BrowserRouter>
//           <App />
//         </BrowserRouter>
//       </Provider>
//     </StrictMode>
//   );
// }

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import { store } from "./app/store.js";
import "./styles/globals.css";
import App from "./App.jsx";
import {
  TableVoucherPrint,
  waitForTableVoucher,
} from "./components/documents/ReservationDocuments.jsx";

const root = createRoot(document.getElementById("root"));

if (window.__AVIORA_TABLE_PRINT__ === true && window.top === window.self) {
  // Enabled by the API's isolated Playwright page before the React bundle starts.
  // This branch never loads a session or fetches reservation data from a URL.
  window.__avioraPrintTable = async (table) => {
    if (
      !table?.referenceId ||
      !table.invoiceDate ||
      !table.venueName ||
      !table.date ||
      !table.time ||
      !["Seated", "Completed"].includes(table.status)
    )
      return false;
    flushSync(() => {
      root.render(
        <Provider store={store}>
          <TableVoucherPrint table={table} />
        </Provider>,
      );
    });
    return waitForTableVoucher(table.referenceId);
  };
} else {
  root.render(
    <StrictMode>
      <Provider store={store}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </Provider>
    </StrictMode>,
  );
}
