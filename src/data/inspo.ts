import type { ColorId, DesignId } from "@/lib/types";
/** Designs supplied by GRADLY, shown as inspiration. start opens the designer with a similar setup. */
export interface Inspo { id: string; code: string; name: string; line: string; image: string; alt: string; start: { design?: DesignId; color: ColorId } }
export const inspo: Inspo[] = [
  { id: "cassette", code: "G-01", name: "90s Tape", line: "Cassettes and a campus skyline", image: "inspo/cassette", alt: "Ivory hoodie back with SENIOR in blue and red, cassettes and a campus drawing", start: { design: "retro", color: "ivory" } },
  { id: "cinema", code: "G-02", name: "Episode 12, the Finale", line: "Clapperboard, popcorn, the end", image: "inspo/cinema", alt: "Black hoodie back with a lilac clapperboard, popcorn and a TV that says The End", start: { design: "episode", color: "black" } },
  { id: "pennants", code: "G-03", name: "Pennants", line: "Three flags, one class", image: "inspo/pennants", alt: "Ivory hoodie back with three burgundy pennants", start: { design: "pennants", color: "ivory" } },
  { id: "throwback", code: "G-04", name: "Little Me", line: "Your childhood photo on the back", image: "inspo/throwback", alt: "Navy hoodie back with a space for a childhood photo above the word Seniors", start: { design: "photo", color: "navy" } },
  { id: "wasta", code: "G-05", name: "Desk Doodles", line: "Last row energy", image: "inspo/wasta", alt: "Burgundy hoodie back full of chalk doodles and class of 2026", start: { design: "doodle", color: "burgundy" } },
  { id: "gameover", code: "G-06", name: "Game Over", line: "Class of 2027 down the back", image: "inspo/gameover", alt: "Sky blue hoodie back with 2027 running down and a space for a photo", start: { design: "photo", color: "sky" } },
  { id: "campus", code: "G-07", name: "Not the Favourites", line: "Not forgotten either", image: "inspo/campus", alt: "Lilac hoodie back with a campus building and the word Seniors", start: { design: "retro", color: "lilac" } },
  { id: "film", code: "G-08", name: "The Long Film", line: "Film strips in chalk", image: "inspo/film", alt: "Black hoodie back with chalk film strips, a camera and a clapperboard", start: { design: "episode", color: "black" } },
  { id: "lastepisode", code: "G-09", name: "Senior in Purple", line: "Popcorn and a final scene", image: "inspo/lastepisode", alt: "Grey hoodie back with a purple clapperboard and popcorn", start: { design: "episode", color: "grey" } },
  { id: "rollcall", code: "G-10", name: "Roll Call", line: "The whole class on one back", image: "inspo/rollcall", alt: "Navy hoodie back with Seniors above many lines of small text", start: { design: "roll", color: "navy" } },
  { id: "leen", code: "G-11", name: "Your Name in Arabic", line: "Clean front, number on the sleeve", image: "inspo/leen", alt: "Grey hoodie front with an Arabic name on the chest and the number 10 on the sleeve", start: { color: "grey" } },
  { id: "signature", code: "G-12", name: "Just Senior", line: "Arabic handwriting on the chest", image: "inspo/signature", alt: "Black hoodie front with the word senior in Arabic handwriting", start: { color: "black" } },
  { id: "nickname", code: "G-13", name: "The Nickname", line: "The one only your friends use", image: "inspo/nickname", alt: "Sky blue hoodie front with a nickname and a signature down the sleeve", start: { color: "sky" } },
  { id: "initials", code: "G-14", name: "Initials and Class", line: "Two letters and 3B on the cuff", image: "inspo/initials", alt: "Navy hoodie front with two initials on the chest and 3B on the cuff", start: { color: "navy" } },
];
export const vibes = ["Retro", "Clean", "Playful", "Dramatic", "Y2K", "Cartoon", "Sporty", "Arabic type"];
export const phrases = ["Class dismissed", "Last semester", "خلاص اتخرجت", "We made it", "الترم الأخير", "One last lecture", "عدينا على خير", "Finally, graduated"];
export const swatches: [string, string][] = [["Navy", "#17213b"], ["Burgundy", "#642b3b"], ["Ivory", "#e9dcc3"], ["Black", "#17161a"], ["Grey", "#c9c9ce"], ["Sky", "#a9c1ea"], ["Lilac", "#a99bc6"], ["Olive", "#4f5a3a"], ["Pink", "#e8b7c4"], ["Green", "#1f6b4f"], ["Yellow", "#efc04f"], ["White", "#ffffff"]];
