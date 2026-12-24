// import { useState, useEffect } from "react";
// import { useDispatch } from "react-redux";
// import AppRouter from "./routes/AppRouter";
// import MobileMenuOverlay from "./components/layout/MobileMenuOverlay";
// import LoadingScreen from "./components/common/LoadingScreen";
// import { restoreSession } from "./features/auth/authSlice";
// import { ToastProvider } from "./components/common/Toast";

// function App() {
//   const [isLoading, setIsLoading] = useState(true);
//   const dispatch = useDispatch();

//   // Ask the API whether the token in localStorage is still valid.
//   // Without this a stored session keeps showing as signed in even after the
//   // seven-day JWT has expired, and every protected call would then fail.
//   useEffect(() => {
//     dispatch(restoreSession());
//   }, [dispatch]);

//   return (
//     <ToastProvider>
//       <LoadingScreen onComplete={() => setIsLoading(false)} />
//       {!isLoading && (
//         <>
//           <AppRouter />
//           <MobileMenuOverlay />
//         </>
//       )}
//     </ToastProvider>
//   );
// }

// export default App;

// //Only see for toast message

// // import { useState } from "react";
// // import { ToastAlert } from "./components/common/Toast";

// // function App() {
// //   const [toast, setToast] = useState(null);

// //   const showToast = () => {
// //     setToast({
// //       message: "This is a test notification!",
// //       type: "success",
// //       title: "Success",
// //       duration: 4000,
// //     });
// //   };

// //   return (
// //     <div className="min-h-screen bg-gray-100 flex items-center justify-center">
// //       <button
// //         onClick={showToast}
// //         className="px-6 py-3 bg-black text-white rounded-xl"
// //       >
// //         Show Toast
// //       </button>

// //       <ToastAlert
// //         toast={toast}
// //         onClose={() => setToast(null)}
// //       />
// //     </div>
// //   );
// // }

// // export default App;


import { useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import AppRouter from "./routes/AppRouter";
import MobileMenuOverlay from "./components/layout/MobileMenuOverlay";
import LoadingScreen from "./components/common/LoadingScreen";
import { expireSession, logout, restoreSession, watchSession } from "./features/auth/authSlice";
import { endSignOutOverlay, selectIsSigningOutOverlay } from "./features/ui/uiSlice";
import { ToastProvider } from "./components/common/Toast";

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const { pathname } = useLocation();
  const { ready, restoreFailed, logoutPending, logoutFailed, user, expiresAt } = useSelector(state => state.auth);
  const isSigningOutOverlay = useSelector(selectIsSigningOutOverlay);
  const dispatch = useDispatch();

  useEffect(() => {
    const stop = watchSession(dispatch);
    dispatch(restoreSession());
    return stop;
  }, [dispatch]);

  useEffect(() => {
    if (!expiresAt) return;
    const recheck = () => {
      if (Date.now() >= expiresAt) dispatch(expireSession());
    };
    const timer = window.setTimeout(() => dispatch(expireSession()), Math.max(0, expiresAt - Date.now()));
    document.addEventListener("visibilitychange", recheck);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", recheck);
    };
  }, [dispatch, expiresAt]);

  const requiresSessionCheck = /^\/(admin|booking|signup|login|reset-password|dining|profile)(?:\/|$)/i.test(pathname);
  if (restoreFailed && requiresSessionCheck) return (
    <main className="mx-auto max-w-md px-5 py-16 text-center text-deep-wood" role="alert">
      <h1 className="text-xl font-bold">Unable to check your session</h1>
      <p className="my-4 text-sm">Check your connection and try again. This only checks your sign-in status.</p>
      <button type="button" className="min-h-[44px] rounded-xl bg-primary px-5 py-3 font-semibold text-white"
        onClick={() => dispatch(restoreSession())}>Retry session check</button>
    </main>
  );
  if (logoutFailed) return (
    <main role="alert" className="mx-auto mt-16 max-w-md p-6 text-center text-deep-wood">
      <h2 className="text-xl font-bold">Sign-out could not be confirmed</h2>
      <p className="my-4 text-sm">Reconnect and retry before leaving a shared device. If offline, clear site data for this site and the API.</p>
      <button type="button" className="rounded-xl bg-primary px-5 py-3 text-white" onClick={() => dispatch(logout())}>Retry sign-out</button>
    </main>
  );
  if (logoutPending && !isSigningOutOverlay) return <p className="p-8 text-center" role="status"></p>;
  return (
    <ToastProvider>
      <LoadingScreen onComplete={() => setIsLoading(false)} />
      {isSigningOutOverlay && !logoutFailed && (
        <LoadingScreen
          key="signout-loading"
          loadingText="Signing you out"
          completeText="Until next time"
          onComplete={() => dispatch(endSignOutOverlay())}
        />
      )}
      {!isLoading && !ready && <p className="p-8 text-center" role="status">Checking session…</p>}
      {!isLoading && !logoutPending && ready && (
        <>
          <AppRouter key={user?.id ?? 'public'} />
          <MobileMenuOverlay />
        </>
      )}
    </ToastProvider>
  );
}