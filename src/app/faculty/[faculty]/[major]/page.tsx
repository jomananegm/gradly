import { notFound } from "next/navigation";
import { faculties, getFaculty, getMajor } from "@/data/taxonomy";
import { meta } from "@/lib/seo";
import { MajorView } from "@/views/Faculty";
type P = { params: Promise<{ faculty: string; major: string }> };
export const dynamicParams = false;
/** Only open faculties get major pages. */
export const generateStaticParams = () => faculties.filter((f) => f.status === "open").flatMap((f) => f.majors.map((m) => ({ faculty: f.slug, major: m.slug })));
export async function generateMetadata({ params }: P) { const { faculty, major } = await params; const f = getFaculty(faculty), m = getMajor(faculty, major); return f && m ? meta(`${m.name}, ${f.name} Faculty`, `${m.line} Hoodies, jackets and sets stitched with the ${m.name} crest.`, `/faculty/${faculty}/${major}`) : {}; }
export default async function Page({ params }: P) { const { faculty, major } = await params; if (!getMajor(faculty, major)) notFound(); return <MajorView faculty={faculty} major={major} />; }
