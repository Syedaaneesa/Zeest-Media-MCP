import { Suspense } from "react";
import LoginClient from "./LoginClient";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Login",

  description:
    "Sign in to your Zeest Media account to manage your press releases, orders, reports, and account settings.",

  alternates: {
    canonical: "https://zeestmedia.com/auth/login/",
    languages: {
      "en-US": "https://zeestmedia.com/auth/login/",
      "x-default": "https://zeestmedia.com/auth/login/",
    },
  },

  robots: {
    index: true,
    follow: true,
  },

  openGraph: {
    type: "website",
    title: "Login",
    description:
      "Sign in to your Zeest Media account to manage your press releases, orders, reports, and account settings.",
    url: "https://zeestmedia.com/auth/login/",
    siteName: "Zeest Media",
  },
};

export default function LoginPage() {
  return (
    <div className="w-full max-w-7xl mx-auto flex min-h-screen mt-20 items-center justify-center bg-background">
      <Suspense fallback={<div className="w-full max-w-7xl mx-auto flex min-h-screen mt-20 items-center justify-center bg-background">Loading...</div>}>
        <LoginClient />
      </Suspense>
    </div>
  );
}