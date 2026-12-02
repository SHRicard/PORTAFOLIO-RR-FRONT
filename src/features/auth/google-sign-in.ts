import {
  GoogleSignin,
  isErrorWithCode,
  isSuccessResponse,
  statusCodes,
} from '@react-native-google-signin/google-signin';

import { env } from '@/config/env';

export type GoogleSignInResult =
  | { kind: 'success'; idToken: string }
  | { kind: 'cancelled' }
  | { kind: 'error'; message: string };

let configured = false;

function ensureConfigured(): void {
  if (configured) return;
  GoogleSignin.configure({ webClientId: env.googleWebClientId });
  configured = true;
}

/** Abre el selector de cuentas de Google y devuelve el idToken para validarlo en el back. */
export async function signInWithGoogle(): Promise<GoogleSignInResult> {
  if (!env.googleWebClientId) {
    return { kind: 'error', message: 'falta EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID' };
  }
  ensureConfigured();

  try {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const response = await GoogleSignin.signIn();
    if (!isSuccessResponse(response)) return { kind: 'cancelled' };

    const { idToken } = response.data;
    // La sesión de Google no hace falta después: así el selector aparece siempre.
    await GoogleSignin.signOut();

    if (!idToken) return { kind: 'error', message: 'google no devolvió el token' };
    return { kind: 'success', idToken };
  } catch (error) {
    if (isErrorWithCode(error)) {
      if (error.code === statusCodes.SIGN_IN_CANCELLED) return { kind: 'cancelled' };
      if (error.code === statusCodes.IN_PROGRESS) return { kind: 'error', message: 'ya hay un inicio de sesión en curso' };
      if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        return { kind: 'error', message: 'google play services no disponible' };
      }
      return { kind: 'error', message: `google respondió ${error.code}` };
    }
    return { kind: 'error', message: 'error inesperado con google' };
  }
}
