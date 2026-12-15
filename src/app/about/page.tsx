import { Suspense } from "react";
import { meta } from "@/lib/seo";
import { AboutView } from "@/views/Info";
export const metadata = meta("About", "Academic identity meets collegiate streetwear, made in Egypt for the people who earned it.", "/about");
export default function Page() { return <Suspense><AboutView /></Suspense>; }
