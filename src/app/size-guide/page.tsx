import { Suspense } from "react";
import { meta } from "@/lib/seo";
import { SizeGuideView } from "@/views/Info";
export const metadata = meta("Size guide", "Measurements and fit advice for hoodies, jackets, sederi, sets and tees.", "/size-guide");
export default function Page() { return <Suspense><SizeGuideView /></Suspense>; }
