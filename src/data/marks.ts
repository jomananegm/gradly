import type { MarkId } from "@/lib/types";
/** One symbol per major or faculty as SVG paths, centred on 0,0 inside a 100 x 64 box. Drawn both as SVG and on the 3D garments. */
export const markPaths: Record<MarkId, string[]> = {
  finance: ["M-20 0a20 20 0 1 0 40 0a20 20 0 1 0 -40 0", "M-8.5 0a8.500 20 0 1 0 17 0a8.500 20 0 1 0-17 0", "M-20 0H20M-17-10H17M-17 10H17M0-20V20"],
  international: ["M-20 0a20 20 0 1 0 40 0a20 20 0 1 0 -40 0", "M0-27 5-5 27 0 5 5 0 27-5 5-27 0-5-5Z"],
  management: ["M-7 -14a7 7 0 1 0 14 0a7 7 0 1 0 -14 0", "M-24 14a6 6 0 1 0 12 0a6 6 0 1 0 -12 0", "M12 14a6 6 0 1 0 12 0a6 6 0 1 0 -12 0", "M-6 14a6 6 0 1 0 12 0a6 6 0 1 0 -12 0", "M0-7V8M0 0H-18V8M0 0H18V8"],
  bis: ["M0-21 18-10.500V10.500L0 21-18 10.500V-10.500Z", "M-6 0a6 6 0 1 0 12 0a6 6 0 1 0 -12 0", "M0-21V-6M18 10.500 5 3M-18 10.500-5 3"],
  mis: ["M-21-19H21V10H-21Z", "M-9 20H9M0 10V20", "M-12 3-4-6 3 0 12-11"],
  statistics: ["M-22 20H22M-14 20V11M-5 20V-5M5 20V-5M14 20V11", "M-23 4C-12 4-9-20 0-20S12 4 23 4"],
  engineering: ["M-8 0a8 8 0 1 0 16 0a8 8 0 1 0 -16 0", "M0-22V-14M0 14V22M-22 0H-14M14 0H22M-15.500-15.500-10-10M10 10 15.500 15.500M-15.500 15.500-10 10M10-10 15.500-15.500", "M-14 0a14 14 0 1 0 28 0a14 14 0 1 0 -28 0"],
  media: ["M-8-14a8 8 0 0 1 16 0v11a8 8 0 0 1-16 0Z", "M-15-4C-15 8-8 12 0 12S15 8 15-4M0 12V21M-9 21H9"],
  accounting: ["M-17-21H12l6 6V21H-17ZM-10-10H4M-10-1H-2M5-1h6M-10 8H-2M5 8h6"],
  marketing: ["M-19-6V7h8L10 19V-19L-11-6ZM-9 8l3 13h6l-3-9M17-9c5 5 5 13 0 18"],
  economics: ["M-20-21V20H21M-14-14C-8 4 4 11 18 13M-14 13C-2 10 8 0 14-17"],
  business: ["M-24-9 0-22 24-9ZM-23 20H23M-20 15H20M-17-5V12M-6-5V12M6-5V12M17-5V12"],
  medicine: ["M0-22V23M-9-15C4-19 13-11 2-6S-11 2 1 6 8 15-3 18"],
  pharmacy: ["M-20-3H20C20 11 12 17 0 17S-20 11-20-3ZM-10 22H10M3-5 15-22"],
  law: ["M0-21V20M-10 21H10M-19-14H19M-19-14-27 4H-11ZM19-14 11 4H27Z"],
  computing: ["M-11-14-24 0-11 14M11-14 24 0 11 14M5-19-5 19"],
  arts: ["M0-13C-7-19-16-19-24-17V15C-16 13-7 13 0 19 7 13 16 13 24 15V-17C16-19 7-19 0-13ZM0-13V19"],
  dentistry: ["M0-15C-9-23-21-19-19-5-18 4-15 8-14 17-13 23-7 23-6 16-5 8-3 5 0 5S5 8 6 16C7 23 13 23 14 17 15 8 18 4 19-5 21-19 9-23 0-15Z"],
};
export const orbitPath = "M-21 13C-52 25-57 17-34 4M22-13C52-25 57-17 34-4 21 4-2 12-21 13";
/** Round marks carry the GRADLY orbit. Open shapes read better without it. */
export const ringed = new Set<MarkId>(["finance", "international", "engineering", "bis"]);
