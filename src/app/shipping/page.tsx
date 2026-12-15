import { Suspense } from "react";
import { meta } from "@/lib/seo";
import { PolicyView } from "@/views/Info";
export const metadata = meta("Shipping", "How GRADLY delivery is confirmed.", "/shipping");
export default function Page() { return <Suspense><PolicyView id="shipping" /></Suspense>; }
