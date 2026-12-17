import { Suspense } from "react";
import { meta } from "@/lib/seo";
import { FittingRoomView } from "@/views/FittingRoom";
export const metadata = meta("Fitting room", "Put a GRADLY outfit together, see it on your figure, save it and order it.", "/fitting-room");
export default function Page() { return <Suspense><FittingRoomView /></Suspense>; }
