import { Suspense } from "react";
import { meta } from "@/lib/seo";
import { PolicyView } from "@/views/Info";
export const metadata = meta("Returns", "Returns and exchanges at GRADLY.", "/returns");
export default function Page() { return <Suspense><PolicyView id="returns" /></Suspense>; }
