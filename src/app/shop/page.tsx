import { Suspense } from "react";
import { meta } from "@/lib/seo";
import { ShopView } from "@/views/Shop";
export const metadata = meta("Shop all", "Hoodies, varsity jackets, sederi, sweat sets and tees from the Business Faculty edition. Filter by size, colour and major.", "/shop");
export default function Page() { return <Suspense><ShopView /></Suspense>; }
