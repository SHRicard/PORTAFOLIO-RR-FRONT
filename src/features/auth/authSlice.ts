import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

/**
 * checking  → leyendo si hay una sesión guardada en el celular
 * signedOut → sin sesión: login con Google
 * enrolling → Google OK, falta la huella para guardar el token
 * locked    → hay sesión guardada: falta la huella para abrirla
 * unlocked  → panel
 */
export type AuthStatus = 'checking' | 'signedOut' | 'enrolling' | 'locked' | 'unlocked';

interface AuthState {
  status: AuthStatus;
  /** JWT en memoria: solo mientras el panel está abierto o justo antes de guardarlo con la huella. */
  token: string | null;
}

const initialState: AuthState = {
  status: 'checking',
  token: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    sessionChecked(state, action: PayloadAction<{ hasSession: boolean }>) {
      state.status = action.payload.hasSession ? 'locked' : 'signedOut';
      state.token = null;
    },
    googleVerified(state, action: PayloadAction<{ token: string }>) {
      state.status = 'enrolling';
      state.token = action.payload.token;
    },
    unlocked(state, action: PayloadAction<{ token: string }>) {
      state.status = 'unlocked';
      state.token = action.payload.token;
    },
    locked(state) {
      if (state.status !== 'unlocked') return;
      state.status = 'locked';
      state.token = null;
    },
    signedOut(state) {
      state.status = 'signedOut';
      state.token = null;
    },
  },
});

export const { sessionChecked, googleVerified, unlocked, locked, signedOut } = authSlice.actions;
export const authReducer = authSlice.reducer;
