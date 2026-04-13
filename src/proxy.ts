import { auth } from "@/lib/auth";

export default function proxy(req: any, ctx: any) {
  return (auth as any)(req, ctx);
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|login|register).*)"],
};
