export { default } from "next-auth/middleware";

export const config = {
  // Protect everything under /app/*
  matcher: ["/app/:path*"],
};
