// import { useEffect, useRef, useState } from "react";
// import { useDispatch } from "react-redux";
// import { AlertTriangle, Loader2 } from "lucide-react";
// import { signInWithGoogle } from "../../features/auth/authSlice";

// /* --------------------------------------------------------------------------
//    Google Sign-In.

//    Google Identity Services renders the button itself, inside an iframe that
//    this page cannot read. That is deliberate on Google's part and worth
//    understanding rather than fighting: the credential is produced in a context
//    the host page has no access to, so a script injected into this site cannot
//    lift a token out of it.

//    The practical consequence is that the button's appearance is configured,
//    not styled. `theme`, `shape`, `size` and `width` are the whole vocabulary -
//    there is no CSS reaching inside. The wrapper below handles the rest.

//    The token goes straight to POST /api/auth/google, which validates it WITH
//    GOOGLE before believing anything in it. Nothing this component reads out of
//    the credential is trusted, and it deliberately reads nothing.
//    -------------------------------------------------------------------------- */

// const SCRIPT_ID = "google-identity-services";
// const SCRIPT_SRC = "https://accounts.google.com/gsi/client";

// /** Loads the GIS script once, however many components ask for it. */
// function loadGoogleScript() {
//   if (typeof window === "undefined") return Promise.reject(new Error("no window"));
//   if (window.google?.accounts?.id) return Promise.resolve();

//   const existing = document.getElementById(SCRIPT_ID);

//   if (existing) {
//     return new Promise((resolve, reject) => {
//       existing.addEventListener("load", resolve);
//       existing.addEventListener("error", () => reject(new Error("script failed")));
//     });
//   }

//   return new Promise((resolve, reject) => {
//     const script = document.createElement("script");
//     script.id = SCRIPT_ID;
//     script.src = SCRIPT_SRC;
//     script.async = true;
//     script.defer = true;
//     script.onload = resolve;
//     script.onerror = () => reject(new Error("script failed"));
//     document.head.appendChild(script);
//   });
// }

// export default function GoogleSignInButton({
//   onSuccess,
//   onError,
//   label = "signin_with",
//   disabled = false,
// }) {
//   const dispatch = useDispatch();
//   const holder = useRef(null);

//   const [clientId, setClientId] = useState(
//     import.meta.env.VITE_GOOGLE_CLIENT_ID ?? "",
//   );
//   const [ready, setReady] = useState(false);
//   const [busy, setBusy] = useState(false);
//   const [error, setError] = useState("");

//   /* The server is the authority on whether this feature is available. Asking
//      it means the button cannot appear on a deployment where the API has no
//      client id configured - which would render fine and then fail with a 503
//      the moment somebody pressed it. */
//   useEffect(() => {
//     if (clientId) return;

//     let alive = true;

//     fetch(`${import.meta.env.VITE_API_BASE_URL}/auth/google/config`)
//       .then((r) => (r.ok ? r.json() : null))
//       .then((cfg) => {
//         if (alive && cfg?.enabled && cfg.clientId) setClientId(cfg.clientId);
//       })
//       .catch(() => {
//         // Silent. A missing config endpoint means no Google button, which is
//         // a complete and working state - password sign-in is untouched.
//       });

//     return () => {
//       alive = false;
//     };
//   }, [clientId]);

//   useEffect(() => {
//     if (!clientId || !holder.current) return;

//     let alive = true;

//     const handleCredential = async (response) => {
//       if (!alive) return;

//       setError("");
//       setBusy(true);

//       try {
//         // response.credential is the ID token. It is passed on untouched -
//         // this component does not decode it, and must not: anything read here
//         // would be unverified.
//         //
//         // authSlice uses plain thunks rather than createAsyncThunk, so this
//         // awaits the dispatch and catches - there is no .unwrap().
//         const result = await dispatch(signInWithGoogle(response.credential));

//         onSuccess?.(result);
//       } catch (err) {
//         const message =
//           err?.message ||
//           "That Google sign-in could not be completed.";

//         setError(message);
//         onError?.(message);
//       } finally {
//         if (alive) setBusy(false);
//       }
//     };

//     loadGoogleScript()
//       .then(() => {
//         if (!alive || !window.google?.accounts?.id || !holder.current) return;

//         window.google.accounts.id.initialize({
//           client_id: clientId,
//           callback: handleCredential,

//           // No One Tap. It appears unbidden over the page, and on a sign-in
//           // screen that already offers two ways in it is noise rather than
//           // convenience.
//           auto_select: false,
//           cancel_on_tap_outside: true,

//           // FedCM is where browsers are going as third-party cookies end.
//           // Opting in now means the button keeps working rather than
//           // silently failing in a future Chrome.
//           use_fedcm_for_prompt: true,
//         });

//         holder.current.innerHTML = "";

//         window.google.accounts.id.renderButton(holder.current, {
//           type: "standard",
//           theme: "outline",
//           size: "large",
//           shape: "pill",
//           text: label,
//           logo_alignment: "left",
//           width: holder.current.offsetWidth || 320,
//         });

//         setReady(true);
//       })
//       .catch(() => {
//         if (alive)
//           setError(
//             "Google sign-in could not load. Please use your email and password.",
//           );
//       });

//     return () => {
//       alive = false;
//     };
//   }, [clientId, dispatch, label, onSuccess, onError]);

//   // No client id anywhere: the feature is off. Render nothing rather than a
//   // dead button - password sign-in is complete on its own.
//   if (!clientId) return null;

//   return (
//     <div className="space-y-2">
//       <div className="relative">
//         {/* Google renders into this node. Its width is read at render time,
//             so the wrapper must have a width before the script runs. */}
//         <div
//           ref={holder}
//           className={[
//             "w-full min-h-[44px] flex justify-center transition-opacity",
//             ready && !busy && !disabled ? "opacity-100" : "opacity-60",
//             busy || disabled ? "pointer-events-none" : "",
//           ].join(" ")}
//         />

//         {/* Placeholder until the script lands, so the form does not jump. */}
//         {!ready && !error && (
//           <div className="absolute inset-0 flex items-center justify-center gap-2 rounded-full border border-outline-variant/40 bg-white text-deep-wood/50 text-xs font-semibold pointer-events-none">
//             <Loader2 size={13} className="animate-spin" />
//             Loading Google
//           </div>
//         )}

//         {busy && (
//           <div className="absolute inset-0 flex items-center justify-center gap-2 rounded-full bg-white/85 text-deep-wood text-xs font-bold">
//             <Loader2 size={14} className="animate-spin text-primary" />
//             Signing you in…
//           </div>
//         )}
//       </div>

//       {error && (
//         <p className="text-[11px] text-red-600 font-semibold flex items-start gap-1.5">
//           <AlertTriangle size={12} className="shrink-0 mt-0.5" />
//           {error}
//         </p>
//       )}
//     </div>
//   );
// }


// frontend/src/components/auth/GoogleSignInButton.jsx
import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { AlertTriangle, Loader2 } from "lucide-react";
import env from "../../config/env";
import { signInWithGoogle } from "../../features/auth/authSlice";

const SCRIPT_ID = "google-identity-services";
const SCRIPT_SRC = "https://accounts.google.com/gsi/client";
const TIMEOUT = 15000;
let scriptPromise;
let initializedApi;
let initializedId;
let activeButton;

// GIS has a single callback per page. A React render or Redux update must not
// replace that callback while the login request is still in progress.
function initializeGoogle(api, clientId) {
  if (initializedApi === api) {
    if (initializedId !== clientId) throw new Error("CLIENT_CHANGED");
    return;
  }
  api.initialize({
    client_id: clientId,
    callback: response => activeButton?.receive(response),
    auto_select: false,
    cancel_on_tap_outside: true,
    use_fedcm_for_prompt: true,
  });
  initializedApi = api;
  initializedId = clientId;
}

function loadGoogleScript() {
  const ready = window.google?.accounts?.id;
  if (ready) return Promise.resolve(ready);
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise((resolve, reject) => {
    const existing = document.getElementById(SCRIPT_ID) ||
      document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    const script = existing || document.createElement("script");
    function done() {
      clearTimeout(timer);
      script.removeEventListener("load", done);
      script.removeEventListener("error", done);
      const api = window.google?.accounts?.id;
      if (api) resolve(api);
      else {
        if (script.id === SCRIPT_ID) script.remove();
        reject(new Error("GIS_UNAVAILABLE"));
      }
    }
    const timer = setTimeout(done, TIMEOUT);
    script.addEventListener("load", done);
    script.addEventListener("error", done);
    if (!existing) {
      script.id = SCRIPT_ID;
      script.src = SCRIPT_SRC;
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
  }).catch(error => {
    scriptPromise = undefined;
    throw error;
  });
  return scriptPromise;
}

export default function GoogleSignInButton({
  onSuccess, onError, label = "signin_with", disabled = false,
}) {
  const dispatch = useDispatch();
  const holder = useRef(null);
  const latest = useRef({ disabled, onSuccess, onError });
  const sending = useRef(false);
  const [attempt, setAttempt] = useState(0);
  const [stage, setStage] = useState("loading");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    latest.current = { disabled, onSuccess, onError };
  }, [disabled, onSuccess, onError]);

  useEffect(() => {
    const node = holder.current;
    if (!node) return;
    const controller = new AbortController();
    let live = true;
    const owner = {
      async receive(response) {
        if (!live || sending.current || latest.current.disabled) return;
        const credential = response?.credential;
        if (typeof credential !== "string" || !credential.trim()) {
          setError("Google did not return a sign-in credential. Please try again.");
          return;
        }
        sending.current = true;
        setBusy(true);
        setError("");
        let session;
        try {
          // The thunk sends only { idToken } and verifies the new cookie via /auth/session.
          session = await dispatch(signInWithGoogle(credential));
        } catch (failure) {
          if (live) {
            const message = failure?.message || "Google sign-in failed. Please try again.";
            setError(message);
            latest.current.onError?.(message);
          }
          return;
        } finally {
          sending.current = false;
          if (live) setBusy(false);
        }
        if (live && session?.user) latest.current.onSuccess?.(session);
      },
    };

    async function start() {
      setStage("loading");
      setError("");
      const timer = setTimeout(() => controller.abort(), TIMEOUT);
      try {
        // Read the same public web client ID used by this API's token validator.
        const response = await fetch(env.apiBaseUrl + "/auth/google/config", {
          method: "GET", cache: "no-store", credentials: "omit", redirect: "error",
          signal: controller.signal, headers: { Accept: "application/json" },
        });
        if (!live) return;
        if (!response.ok) throw new Error("CONFIG_UNAVAILABLE");
        const config = await response.json();
        clearTimeout(timer);
        if (!live) return;
        if (config?.enabled === false) {
          setStage("off");
          return;
        }
        const clientId = typeof config?.clientId === "string" ? config.clientId.trim() : "";
        if (config?.enabled !== true || !/^[a-zA-Z0-9_-]+\.apps\.googleusercontent\.com$/.test(clientId))
          throw new Error("CONFIG_INVALID");
        const api = await loadGoogleScript();
        if (!live) return;
        initializeGoogle(api, clientId);
        activeButton = owner;
        node.replaceChildren();
        api.renderButton(node, {
          type: "standard", theme: "outline", size: "large", shape: "pill",
          text: label, logo_alignment: "left",
          width: Math.max(200, Math.min(400, Math.floor(node.offsetWidth || 320))),
        });
        setStage("ready");
      } catch (reason) {
        if (!live) return;
        if (activeButton === owner) activeButton = undefined;
        setStage(reason?.message === "CLIENT_CHANGED" ? "reload" : "failed");
        setError(reason?.message === "CLIENT_CHANGED"
          ? "Google sign-in settings changed. Refresh this page before continuing."
          : "Google sign-in could not load. Retry or sign in with your password.");
      } finally {
        clearTimeout(timer);
      }
    }

    start();
    return () => {
      live = false;
      controller.abort();
      if (activeButton === owner) activeButton = undefined;
      node.replaceChildren();
    };
  }, [attempt, dispatch, label]);

  const blocked = busy || disabled || stage !== "ready";
  return (
    <div className="space-y-2 min-w-0" aria-busy={busy || stage === "loading"}>
      <div className="relative">
        <div ref={holder} aria-disabled={blocked}
          className={"w-full flex justify-center transition-opacity " +
            (stage === "ready" ? "min-h-[44px] " : "") +
            (blocked ? "pointer-events-none opacity-50" : "opacity-100")} />
        {stage === "loading" && (
          <p role="status" className="flex items-center justify-center gap-2 min-h-[44px] text-xs text-deep-wood/75">
            <Loader2 size={14} className="animate-spin" /> Loading Google…
          </p>
        )}
        {busy && (
          <div role="status" className="absolute inset-0 flex items-center justify-center gap-2 rounded-full bg-white/90 text-xs font-bold text-deep-wood">
            <Loader2 size={14} className="animate-spin text-primary" /> Signing you in…
          </div>
        )}
      </div>
      {stage === "off" && (
        <p role="status" className="text-center text-xs text-deep-wood/75">
          Google sign-in is unavailable. Please sign in with your email and password.
        </p>
      )}
      {error && (
        <p role="alert" className="flex items-start gap-2 text-xs text-red-700 break-words">
          <AlertTriangle size={14} className="shrink-0 mt-0.5" />{error}
        </p>
      )}
      {stage === "failed" && (
        <button type="button" disabled={disabled || busy} onClick={() => setAttempt(n => n + 1)}
          className="min-h-[44px] w-full text-primary text-xs font-bold underline">
          Retry loading Google
        </button>
      )}
    </div>
  );
}
