import { Suspense } from "react";
import { meta } from "@/lib/seo";
import { FaqView } from "@/views/Info";
export const metadata = meta("FAQ", "Ordering on WhatsApp, personalisation, sizing, delivery and batch orders.", "/faq");
export default function Page() { return <Suspense><FaqView /></Suspense>; }
