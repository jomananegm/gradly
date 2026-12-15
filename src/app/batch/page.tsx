import { Suspense } from "react";
import { meta } from "@/lib/seo";
import { BatchView } from "@/views/Batch";
export const metadata = meta("Batch orders", "Plan one crest for your whole batch: choose the piece, fill in sizes and send the inquiry on WhatsApp.", "/batch");
export default function Page() { return <Suspense><BatchView /></Suspense>; }
