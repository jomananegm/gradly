import { notFound } from "next/navigation";
import { faculties, getFaculty } from "@/data/taxonomy";
import { meta } from "@/lib/seo";
import { FacultyView } from "@/views/Faculty";
type P = { params: Promise<{ faculty: string }> };
export const generateStaticParams = () => faculties.map((f) => ({ faculty: f.slug }));
export async function generateMetadata({ params }: P) { const f = getFaculty((await params).faculty); return f ? meta(`${f.name} Faculty`, f.line, `/faculty/${f.slug}`) : {}; }
export default async function Page({ params }: P) { const { faculty } = await params; if (!getFaculty(faculty)) notFound(); return <FacultyView slug={faculty} />; }
