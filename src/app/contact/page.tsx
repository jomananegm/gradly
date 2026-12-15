import { Suspense } from "react";
import { meta } from "@/lib/seo";
import { ContactView } from "@/views/Info";
export const metadata = meta("Contact", "Reach GRADLY on WhatsApp or Instagram.", "/contact");
export default function Page() { return <Suspense><ContactView /></Suspense>; }
