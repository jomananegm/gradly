import { Suspense } from "react";
import { meta } from "@/lib/seo";
import { PolicyView } from "@/views/Info";
export const metadata = meta("Privacy", "What this site stores on your device and what it does not.", "/privacy");
export default function Page() { return <Suspense><PolicyView id="privacy" /></Suspense>; }
