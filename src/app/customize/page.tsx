import { Suspense } from "react";
import { meta } from "@/lib/seo";
import { CustomizeView } from "@/views/Customize";
export const metadata = meta("Customize your Gradly", "Choose a piece, your faculty, major, crest, name and graduation year, and see it stitched live.", "/customize");
export default function Page() { return <Suspense><CustomizeView /></Suspense>; }
