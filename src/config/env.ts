// Las variables EXPO_PUBLIC_ se incrustan en el bundle al compilar: solo valores públicos.
// Se leen con el nombre completo (process.env.EXPO_PUBLIC_X) para que Expo las pueda reemplazar.
export const env = {
  apiUrl: process.env.EXPO_PUBLIC_API_URL ?? '',
  googleWebClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? '',
} as const;
