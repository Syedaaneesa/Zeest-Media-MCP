import Cart from "./CartComponent";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cart | Zeest Media",

  description:
    "Review the items in your cart before submitting your press release order with Zeest Media.",

  alternates: {
    canonical: "https://zeestmedia.com/cart/",
  },

  robots: {
    index: false,
    follow: true,
  },

  openGraph: {
    type: "website",
    title: "Cart | Zeest Media",
    description:
      "Review the items in your cart before submitting your press release order with Zeest Media.",
    url: "https://zeestmedia.com/cart/",
    siteName: "Zeest Media",
  },
};
const page = () => {
  return <Cart />;
};

export default page;