import { Suspense } from "react";
import { meta } from "@/lib/seo";
import { OrderView } from "@/views/Order";
export const metadata = { ...meta("Your order", "Review your pieces and send the request on WhatsApp.", "/order"), robots: { index: false } };
export default function Page() { return <Suspense><OrderView /></Suspense>; }
