import { auth } from "@/lib/auth";

// Next 16: "proxy" substitui "middleware" e roda no runtime Node.js,
// sem o limite de 1 MB das Edge Functions na Vercel.
export default auth;

// Só o painel admin precisa de login.
export const config = {
  matcher: ["/admin/:path*"],
};
