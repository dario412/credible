import type { Metadata } from "next";
import { WaitlistAdmin } from "@/components/WaitlistAdmin";

export const metadata: Metadata = {
  title: "Waitlist — Credible",
  robots: {
    index: false,
    follow: false,
  },
};

export default function WaitlistAdminPage() {
  return <WaitlistAdmin />;
}
