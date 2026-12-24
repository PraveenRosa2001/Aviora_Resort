// import { createSlice } from '@reduxjs/toolkit';
// import apiClient, { SESSION_KEY } from '../../services/apiClient';
// import { roomsApi } from '../rooms/roomsApi';

// /* ------------------------------------------------------------------ */
// /*  Session persistence helpers                                        */
// /* ------------------------------------------------------------------ */

// const saveSession = (user, token) => {
//   try {
//     localStorage.setItem(SESSION_KEY, JSON.stringify({ user, token }));
//   } catch (e) {
//     console.error('Failed to persist auth session', e);
//   }
// };

// const clearStoredSession = () => {
//   try {
//     localStorage.removeItem(SESSION_KEY);
//   } catch (e) {
//     console.error('Failed to clear auth session', e);
//   }
// };

// const loadSavedSession = () => {
//   try {
//     const saved = localStorage.getItem(SESSION_KEY);
//     if (saved) {
//       const parsed = JSON.parse(saved);
//       return {
//         user: parsed.user || null,
//         token: parsed.token || null,
//         isAuthenticated: !!(parsed.user && parsed.token),
//       };
//     }
//   } catch (e) {
//     console.error('Error reading auth session', e);
//   }
//   return { user: null, token: null, isAuthenticated: false };
// };

// const savedSession = loadSavedSession();

// /* ------------------------------------------------------------------ */
// /*  Slice                                                              */
// /* ------------------------------------------------------------------ */

// const initialState = {
//   user: savedSession.user,
//   token: savedSession.token,
//   isAuthenticated: savedSession.isAuthenticated,
//   loading: false,
//   error: null,
//   successMessage: null,
// };

// const authSlice = createSlice({
//   name: 'auth',
//   initialState,
//   reducers: {
//     clearAuthError: (state) => {
//       state.error = null;
//       state.successMessage = null;
//     },

//     loginStart: (state) => {
//       state.loading = true;
//       state.error = null;
//       state.successMessage = null;
//     },

//     // payload: { user, token, message }
//     loginSuccess: (state, action) => {
//       const { user, token, message } = action.payload;
//       state.loading = false;
//       state.isAuthenticated = true;
//       state.user = user;
//       state.token = token;
//       state.error = null;
//       state.successMessage = message ?? `Welcome back, ${user.name}!`;
//       saveSession(user, token);
//     },

//     loginFailure: (state, action) => {
//       state.loading = false;
//       state.error = action.payload;
//     },

//     // Used when GET /auth/me confirms the stored token is still valid
//     sessionRestored: (state, action) => {
//       state.user = action.payload;
//       state.isAuthenticated = true;
//       saveSession(action.payload, state.token);
//     },

//     logoutSuccess: (state) => {
//       state.user = null;
//       state.token = null;
//       state.isAuthenticated = false;
//       state.error = null;
//       state.successMessage = null;
//       state.loading = false;
//       clearStoredSession();
//     },

//     profileUpdated: (state, action) => {
//       state.loading = false;
//       state.user = action.payload;
//       state.error = null;
//       state.successMessage = 'Profile updated successfully.';
//       saveSession(action.payload, state.token);
//     },
//   },
// });

// export const {
//   clearAuthError,
//   loginStart,
//   loginSuccess,
//   loginFailure,
//   sessionRestored,
//   logoutSuccess,
//   profileUpdated,
// } = authSlice.actions;
// export const verifyAdminSession = async () => {
//   return await apiClient.get('/admin/session');
// };
// /* ------------------------------------------------------------------ */
// /*  Thunks - these talk to the ASP.NET Core API                        */
// /* ------------------------------------------------------------------ */

// // POST /api/auth/login
// // export const performLogin = (credentials) => async (dispatch) => {
// //   dispatch(loginStart());
// //   try {
// //     const data = await apiClient.post('/auth/login', {
// //       email: (credentials.email || '').trim(),
// //       password: credentials.password || '',
// //     });
// //     dispatch(
// //       loginSuccess({
// //         user: data.user,
// //         token: data.token,
// //         message: `Welcome back, ${data.user.name}!`,
// //       })
// //     );
// //   } catch (err) {
// //     dispatch(loginFailure(err.message));
// //   }
// // };

// export const performLogin = (credentials) => async (dispatch) => {
//   dispatch(loginStart());
//   try {
//     const data = await apiClient.post('/auth/login', {
//       email: (credentials.email || '').trim(),
//       password: credentials.password || '',
//     });
//     // Invalidate and wipe any cached RTK Query state from prior accounts
//     dispatch(roomsApi.util.resetApiState());
//     dispatch(
//       loginSuccess({
//         user: data.user,
//         token: data.token,
//         message: `Welcome back, ${data.user.name}!`,
//       })
//     );
//   } catch (err) {
//     // 423 Locked and 429 Too Many Requests already carry a clear message
//     // from the API. Pass it through unchanged.
//     dispatch(loginFailure(err.message));
//   }
// };

// // POST /api/auth/google
// //
// // The ID token is passed through untouched - this never decodes it, and must
// // not: anything read client-side would be unverified. The server validates it
// // WITH GOOGLE (signature, expiry, issuer, audience) and everything about who
// // the user is comes from that validated payload.
// //
// // The response is the SAME shape as /auth/login: our own JWT and our own user
// // object. Nothing downstream can tell the two apart, which is the point -
// // ProtectedRoute, selectIsAdmin and every [Authorize] attribute keep working
// // untouched.
// export const signInWithGoogle = (idToken) => async (dispatch) => {
//   dispatch(loginStart());
//   try {
//     const data = await apiClient.post('/auth/google', { idToken });

//     dispatch(
//       loginSuccess({
//         user: data.user,
//         token: data.token,
//         message: `Welcome, ${data.user.name}!`,
//       })
//     );

//     return data;
//   } catch (err) {
//     // 401 unverifiable token, 403 unverified email or inactive account,
//     // 409 already linked elsewhere, 503 Google unreachable. Each carries a
//     // message written for the guest; passed through unchanged.
//     dispatch(loginFailure(err.message));
//     throw err;
//   }
// };

// // POST /api/auth/register
// // Name kept as registerUser so AuthPage.jsx needs no change.
// export const registerUser = (form) => async (dispatch) => {
//   dispatch(loginStart());
//   try {
//     const data = await apiClient.post('/auth/register', {
//       firstName: (form.firstName || '').trim(),
//       lastName: (form.lastName || '').trim(),
//       email: (form.email || '').trim(),
//       phone: (form.phone || '').trim(),
//       country: (form.country || '').trim(),
//       password: form.password || '',
//     });
//     // Invalidate and wipe any cached RTK Query state from prior accounts
//     dispatch(roomsApi.util.resetApiState());
//     dispatch(
//       loginSuccess({
//         user: data.user,
//         token: data.token,
//         message: `Account created successfully. Welcome to Aviora, ${data.user.firstName}!`,
//       })
//     );
//   } catch (err) {
//     dispatch(loginFailure(err.message));
//   }
// };

// // POST /api/auth/logout
// // Name kept as logout so UserDropdownMenu, MobileMenuOverlay and
// // AdminDashboard need no change.
// export const logout = () => (dispatch, getState) => {
//   const token = getState()?.auth?.token;
//   // Notify the server in the background with the current token so slow or
//   // offline responses never block or delay signing out in the UI.
//   apiClient
//     .post(
//       '/auth/logout',
//       undefined,
//       token ? { headers: { Authorization: `Bearer ${token}` } } : undefined,
//     )
//     .catch(() => {
//       // The JWT is stateless, so a failed call does not block signing out.
//     });
//   dispatch(logoutSuccess());
//   // Completely reset RTK Query cache so the next user sees only their own data
//   dispatch(roomsApi.util.resetApiState());
// };

// // GET /api/auth/me - runs once on app start to check the stored token
// export const restoreSession = () => async (dispatch, getState) => {
//   const { token } = getState().auth;
//   if (!token) return;

//   try {
//     const user = await apiClient.get('/auth/me');
//     dispatch(sessionRestored(user));
//   } catch (err) {
//     // Only sign out when the API actually rejected the token. A network error
//     // means the backend is not running, which should not clear the session.
//     if (err.status === 401 || err.status === 403) {
//       dispatch(logoutSuccess());
//       dispatch(roomsApi.util.resetApiState());
//     }
//   }
// };

// // PUT /api/auth/profile
// export const updateProfile = (payload) => async (dispatch) => {
//   dispatch(loginStart());
//   try {
//     const user = await apiClient.put('/auth/profile', {
//       firstName: payload.firstName,
//       lastName: payload.lastName,
//       phone: payload.phone ?? null,
//       country: payload.country ?? null,
//       avatar: payload.avatar ?? null,
//     });
//     dispatch(profileUpdated(user));
//   } catch (err) {
//     dispatch(loginFailure(err.message));
//   }
// };

// // POST /api/auth/forgot-password
// // Resolves to the API message. Always succeeds, whether or not the address
// // exists, so the endpoint cannot be used to discover registered emails.
// export const requestPasswordReset = async (email) => {
//   const data = await apiClient.post('/auth/forgot-password', {
//     email: (email || '').trim(),
//   });
//   return data.message;
// };

// // POST /api/auth/reset-password
// export const submitPasswordReset = async (token, newPassword) => {
//   const data = await apiClient.post('/auth/reset-password', {
//     token,
//     newPassword,
//   });
//   return data.message;
// };

// /* ------------------------------------------------------------------ */
// /*  Selectors                                                          */
// /* ------------------------------------------------------------------ */

// export const selectCurrentUser = (state) => state.auth.user;
// export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
// export const selectUserRole = (state) => state.auth.user?.role ?? null;
// export const selectIsAdmin = (state) => state.auth.user?.role === 'admin';
// export const selectAuthLoading = (state) => state.auth.loading;
// export const selectAuthError = (state) => state.auth.error;
// export const selectAuthSuccessMessage = (state) => state.auth.successMessage;
// export const selectSessionExpiresAt = (state) => state.auth.expiresAt ?? null;

// export default authSlice.reducer;

import { getView, setView } from "../../services/sessionView";
import { createSlice } from "@reduxjs/toolkit";
import apiClient from "../../services/apiClient";
import { roomsApi } from "../rooms/roomsApi";
import { startSignOutOverlay, endSignOutOverlay } from "../ui/uiSlice";

// Discard untrusted credentials and booking references left by previous releases.
for (const storage of ["localStorage", "sessionStorage"]) {
  for (const key of [
    "aviora_auth_session",
    "aviora_admin_clicked_reservations",
  ]) {
    try {
      window[storage].removeItem(key);
    } catch {
      /* storage is disabled */
    }
  }
}

const initialState = {
  user: null,
  expiresAt: null,
  isAuthenticated: false,
  ready: false,
  loading: false,
  error: null,
  successMessage: null,
  logoutPending: false,
  logoutFailed: false,
  restoreFailed: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
      state.successMessage = null;
    },
    loginStart(state) {
      state.loading = true;
      state.error = null;
      state.successMessage = null;
    },
    loginSuccess(state, { payload }) {
      return {
        ...initialState,
        ready: true,
        user: payload.user,
        expiresAt: payload.expiresAt,
        isAuthenticated: true,
        successMessage: payload.message,
      };
    },
    loginFailure(state, { payload }) {
      state.loading = false;
      state.error = payload;
    },
    checkingSession() {
      return { ...initialState };
    },
    sessionUnavailable() {
      return { ...initialState, ready: true, restoreFailed: true };
    },
    sessionRestored(state, { payload }) {
      return {
        ...initialState,
        ready: true,
        user: payload?.user || null,
        expiresAt: payload?.expiresAt || null,
        isAuthenticated: !!payload?.user,
      };
    },
    logoutSuccess() {
      return { ...initialState, ready: true };
    },
    signingOut() {
      return { ...initialState, ready: true, logoutPending: true };
    },
    logoutProblem() {
      return { ...initialState, ready: true, logoutFailed: true };
    },
    profileUpdated(state, { payload }) {
      if (payload.id !== state.user?.id) return;
      state.loading = false;
      state.user = payload;
      state.error = null;
      state.successMessage = "Profile updated successfully.";
    },
  },
});
export const {
  clearAuthError,
  loginStart,
  loginSuccess,
  loginFailure,
  sessionRestored,
  logoutSuccess,
  profileUpdated,
  signingOut,
  logoutProblem,
} = authSlice.actions;

let generation = 0;
let channel;
try {
  if (typeof BroadcastChannel !== "undefined")
    channel = new BroadcastChannel("aviora-account");
} catch {
  /* private browsing can disable this API */
}
function notifyTabs() {
  try {
    channel?.postMessage("session-changed");
  } catch {
    /* already closed */
  }
}
export const watchSession = (dispatch) => {
  const onExpired = () => dispatch(expireSession());
  const onChange = () => {
    dispatch(expireSession());
    // Prevent old forms or private print previews from being visible during navigation.
    document.documentElement.style.visibility = "hidden";
    window.location.reload();
  };
  const onVisible = () => {
    if (document.visibilityState === "visible" && getView()) {
      // The normal error interceptor clears expired or superseded sessions.
      void apiClient.get("/auth/check", { timeout: 8000 }).catch(() => {});
    }
  };
  document.addEventListener("visibilitychange", onVisible);
  window.addEventListener("aviora:changed", onChange);
  const onPage = (event) => {
    if (event.persisted) onChange();
  };
  window.addEventListener("aviora:expired", onExpired);
  window.addEventListener("pageshow", onPage);
  channel?.addEventListener("message", onChange);
  return () => {
    document.removeEventListener("visibilitychange", onVisible);
    window.removeEventListener("aviora:changed", onChange);
    window.removeEventListener("aviora:expired", onExpired);
    window.removeEventListener("pageshow", onPage);
    channel?.removeEventListener("message", onChange);
  };
};

function clearPrivateData(dispatch) {
  for (const query of dispatch(roomsApi.util.getRunningQueriesThunk()))
    query.abort();
  dispatch(roomsApi.util.resetApiState());
}
export const expireSession = () => (dispatch, getState) => {
  if (!getState().auth.isAuthenticated) return;
  ++generation;
  setView(null);
  dispatch(logoutSuccess());
  clearPrivateData(dispatch);
};
const readSession = async () => {
  const started = Date.now();
  const data = await apiClient.get("/auth/session", { timeout: 12000 });
  const expiresAt = started + Number(data?.expiresIn || 0) * 1000;
  return data?.user?.id &&
    /^[a-f0-9]{32}$/.test(data.viewId || "") &&
    Number.isFinite(expiresAt) &&
    expiresAt > Date.now()
    ? { user: data.user, expiresAt, viewId: data.viewId }
    : null;
};
export const restoreSession = () => async (dispatch, getState) => {
  if (getState().auth.ready && !getState().auth.restoreFailed) return;
  if (getState().auth.restoreFailed)
    dispatch(authSlice.actions.checkingSession());
  const attempt = ++generation;
  try {
    const data = await readSession();
    if (attempt === generation) {
      setView(data?.viewId);
      dispatch(sessionRestored(data));
    }
  } catch {
    if (attempt === generation) {
      setView(null);
      dispatch(authSlice.actions.sessionUnavailable());
    }
  }
};

export const verifyAdminSession = () => apiClient.get("/admin/session");

const signIn =
  (path, credentials, welcome, rethrow = false) =>
  async (dispatch, getState) => {
    if (getState().auth.logoutPending || getState().auth.logoutFailed) return;
    const attempt = ++generation;
    dispatch(loginStart());
    let signInAccepted = false;
    try {
      const data = await apiClient.post(path, credentials);
      signInAccepted = true;
      // Confirm the browser accepted the cookie before showing a signed-in screen.
      const current = await readSession();
      if (!current || current.user.id !== data.userId)
        throw new Error(
          "Unable to start a secure session. Check cookies and the website address.",
        );
      if (attempt !== generation) return;
      setView(current.viewId);
      clearPrivateData(dispatch);
      dispatch(loginSuccess({ ...current, message: welcome(current.user) }));
      notifyTabs();
      return current;
    } catch (error) {
      if (attempt === generation) {
        // A successful POST may already have issued the cookie. Retry a read only.
        if (signInAccepted && error.status !== undefined)
          dispatch(authSlice.actions.sessionUnavailable());
        else dispatch(loginFailure(error.message));
      }
      if (rethrow) throw error;
    }
  };
export const performLogin = (form) =>
  signIn(
    "/auth/login",
    {
      email: (form.email || "").trim(),
      password: form.password || "",
    },
    (user) => `Welcome back, ${user.name}!`,
  );
export const signInWithGoogle = (idToken) =>
  signIn("/auth/google", { idToken }, (user) => `Welcome, ${user.name}!`, true);
export const requestSignupCode = async (email) => {
  const data = await apiClient.post(
    "/auth/signup-code",
    { email: email.trim() },
    { timeout: 30000 },
  );
  if (!/^[A-F0-9]{64}$/.test(data?.challenge || ""))
    throw new Error("Please request a new code.");
  return data.challenge;
};
export const registerUser = (form) =>
  signIn(
    "/auth/register",
    {
      challenge: form.challenge,
      emailCode: form.emailCode,
      firstName: (form.firstName || "").trim(),
      lastName: (form.lastName || "").trim(),
      email: (form.email || "").trim(),
      phone: (form.phone || "").trim(),
      country: (form.country || "").trim(),
      password: form.password || "",
    },
    (user) =>
      `Account created successfully. Welcome to Aviora, ${user.firstName}!`,
  );

export const logout =
  ({ showTransition = true } = {}) =>
  async (dispatch, getState) => {
    if (getState().auth.logoutPending) return;
    ++generation;
    if (showTransition) dispatch(startSignOutOverlay());
    dispatch(signingOut());
    clearPrivateData(dispatch);
    try {
      await apiClient.post("/auth/logout", {});
      setView(null);
      dispatch(logoutSuccess());
      notifyTabs();
    } catch {
      dispatch(endSignOutOverlay());
      dispatch(logoutProblem());
    }
  };

export const updateProfile = (form) => async (dispatch) => {
  const current = generation;
  dispatch(loginStart());
  try {
    const user = await apiClient.put("/auth/profile", {
      firstName: form.firstName,
      lastName: form.lastName,
      phone: form.phone ?? null,
      country: form.country ?? null,
      avatar: form.avatar ?? null,
    });
    if (current === generation) dispatch(profileUpdated(user));
  } catch (error) {
    if (current === generation) dispatch(loginFailure(error.message));
  }
};
export const requestPasswordReset = async (email) =>
  (
    await apiClient.post("/auth/forgot-password", {
      email: (email || "").trim(),
    })
  ).message;
export const submitPasswordReset = async (token, newPassword) =>
  (await apiClient.post("/auth/reset-password", { token, newPassword }))
    .message;

export const selectCurrentUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectUserRole = (state) => state.auth.user?.role ?? null;
export const selectIsAdmin = (state) => state.auth.user?.role === "admin";
export const selectAuthLoading = (state) => state.auth.loading;
export const selectAuthError = (state) => state.auth.error;
export const selectAuthSuccessMessage = (state) => state.auth.successMessage;
export const selectSessionExpiresAt = (state) => state.auth.expiresAt ?? null;
export default authSlice.reducer;
