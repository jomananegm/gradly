import { meta } from "@/lib/seo";
import { FacultiesView } from "@/views/Faculty";
export const metadata = meta("Faculties", "Business is open first. Ask for your faculty and help decide which GRADLY edition comes next.", "/faculty");
export default function Page() { return <FacultiesView />; }
