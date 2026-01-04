import { NextResponse } from "next/server";

// Endpoint temporal para debug de variables de entorno
export async function GET() {
  const envVars = {
    hasGoogleClientId: !!process.env.GOOGLE_CLIENT_ID,
    hasGoogleClientSecret: !!process.env.GOOGLE_CLIENT_SECRET,
    hasGoogleRedirectUri: !!process.env.GOOGLE_REDIRECT_URI,
    hasNextPublicAppUrl: !!process.env.NEXT_PUBLIC_APP_URL,
    googleClientIdLength: process.env.GOOGLE_CLIENT_ID?.length || 0,
    googleClientSecretLength: process.env.GOOGLE_CLIENT_SECRET?.length || 0,
    googleRedirectUri: process.env.GOOGLE_REDIRECT_URI || 'no configurado',
    nextPublicAppUrl: process.env.NEXT_PUBLIC_APP_URL || 'no configurado',
    nodeEnv: process.env.NODE_ENV,
  };

  return NextResponse.json(envVars, {
    headers: {
      'Cache-Control': 'no-store',
    },
  });
}

