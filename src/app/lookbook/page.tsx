import { Suspense } from "react";
import { meta } from "@/lib/seo";
import { LookbookView } from "@/views/Lookbook";
export const metadata = meta("Lookbook", "The first GRADLY lookbook. Shop any piece straight from the photo.", "/lookbook");
export default function Page() { return <Suspense><LookbookView /></Suspense>; }
