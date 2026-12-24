// import { configureStore } from '@reduxjs/toolkit';
// import uiReducer from '../features/ui/uiSlice';
// import bookingReducer from '../features/booking/bookingSlice';
// import roomsReducer from '../features/rooms/roomsSlice';
// import galleryReducer from '../features/gallery/gallerySlice';
// import authReducer from '../features/auth/authSlice';
// import { roomsApi } from '../features/rooms/roomsApi';

// export const store = configureStore({
//   reducer: {
//     ui:      uiReducer,
//     booking: bookingReducer,
//     rooms:   roomsReducer,
//     gallery: galleryReducer,
//     auth:    authReducer,
//     [roomsApi.reducerPath]: roomsApi.reducer,
//   },
//   middleware: (getDefaultMiddleware) =>
//     getDefaultMiddleware().concat(roomsApi.middleware),
// });

// export default store;


import { setupListeners } from '@reduxjs/toolkit/query';
import { combineReducers, configureStore } from '@reduxjs/toolkit';
import ui from '../features/ui/uiSlice';
import booking from '../features/booking/bookingSlice';
import rooms from '../features/rooms/roomsSlice';
import gallery from '../features/gallery/gallerySlice';
import auth from '../features/auth/authSlice';
import { roomsApi } from '../features/rooms/roomsApi';

const root = combineReducers({ ui, booking, rooms, gallery, auth, [roomsApi.reducerPath]: roomsApi.reducer });
function reducer(state, action) {
  // Also clear personal forms and open dialogs on logout, expiry or an account switch.
  if (action.type === 'auth/signingOut' || action.type === 'auth/logoutSuccess' ||
      (action.type === 'auth/loginSuccess' && state?.auth.user && state.auth.user.id !== action.payload.user.id)) {
    return root(undefined, action);
  }
  return root(state, action);
}
export const store = configureStore({
  reducer,
  devTools: import.meta.env.DEV,
  middleware: getDefaultMiddleware => getDefaultMiddleware().concat(roomsApi.middleware),
});
setupListeners(store.dispatch);
export default store;