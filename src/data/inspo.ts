import type { ColorId, DesignId } from "@/lib/types";
/** Designs supplied by GRADLY, shown as inspiration. start opens the designer with a similar setup. */
export interface Inspo { id: string; code: string; name: string; line: string; image: string; alt: string; start: { design?: DesignId; color: ColorId } }
export const inspo: Inspo[] = [
  { id: "cassette", code: "G-01", name: "شريط التسعينات", line: "للي لسه بيقول زمان كان أحلى", image: "inspo/cassette", alt: "Ivory hoodie back with SENIOR in blue and red, cassettes and a campus drawing", start: { design: "retro", color: "ivory" } },
  { id: "cinema", code: "G-02", name: "الحلقة 12 والأخيرة", line: "المسلسل خلص يا جماعة", image: "inspo/cinema", alt: "Black hoodie back with a lilac clapperboard, popcorn and a TV that says The End", start: { design: "episode", color: "black" } },
  { id: "pennants", code: "G-03", name: "الرايات", line: "ارفع راسك فوق", image: "inspo/pennants", alt: "Ivory hoodie back with three burgundy pennants", start: { design: "pennants", color: "ivory" } },
  { id: "throwback", code: "G-04", name: "أنا وأنا صغير", line: "ماما هتعيط من أول نظرة", image: "inspo/throwback", alt: "Navy hoodie back with a space for a childhood photo above the word Seniors", start: { design: "photo", color: "navy" } },
  { id: "wasta", code: "G-05", name: "ممنوع الواسطة", line: "شخبطة آخر ديسك", image: "inspo/wasta", alt: "Burgundy hoodie back full of chalk doodles and class of 2026", start: { design: "doodle", color: "burgundy" } },
  { id: "gameover", code: "G-06", name: "Game over", line: "خلصنا اللعبة على الهارد", image: "inspo/gameover", alt: "Sky blue hoodie back with 2027 running down and a space for a photo", start: { design: "photo", color: "sky" } },
  { id: "campus", code: "G-07", name: "مش المفضلين", line: "بس مش هتتنسوا", image: "inspo/campus", alt: "Lilac hoodie back with a campus building and the word Seniors", start: { design: "retro", color: "lilac" } },
  { id: "film", code: "G-08", name: "فيلم طويل", line: "وإحنا أبطاله", image: "inspo/film", alt: "Black hoodie back with chalk film strips, a camera and a clapperboard", start: { design: "episode", color: "black" } },
  { id: "lastepisode", code: "G-09", name: "سنيور بالموف", line: "فشار وآخر حلقة", image: "inspo/lastepisode", alt: "Grey hoodie back with a purple clapperboard and popcorn", start: { design: "episode", color: "grey" } },
  { id: "rollcall", code: "G-10", name: "كشف الأسامي", line: "كل الدفعة على ضهر واحد", image: "inspo/rollcall", alt: "Navy hoodie back with Seniors above many lines of small text", start: { design: "roll", color: "navy" } },
  { id: "leen", code: "G-11", name: "اسمك بالعربي", line: "هادي من قدام", image: "inspo/leen", alt: "Grey hoodie front with an Arabic name on the chest and the number 10 on the sleeve", start: { color: "grey" } },
  { id: "signature", code: "G-12", name: "سنيور وبس", line: "الكلام خلص", image: "inspo/signature", alt: "Black hoodie front with the word senior in Arabic handwriting", start: { color: "black" } },
  { id: "nickname", code: "G-13", name: "اسم الدلع", line: "اللي محدش بيناديك غيره", image: "inspo/nickname", alt: "Sky blue hoodie front with a nickname and a signature down the sleeve", start: { color: "sky" } },
  { id: "initials", code: "G-14", name: "حروفك والفصل", line: "3B للأبد", image: "inspo/initials", alt: "Navy hoodie front with two initials on the chest and 3B on the cuff", start: { color: "navy" } },
];
export const vibes = ["ريترو", "هادي وشيك", "شقاوة", "دراما", "Y2K", "كرتون", "رياضي", "عربي بالكامل"];
export const phrases = ["خلاص اتخرجت", "الترم الأخير والله", "عدينا على خير", "شكراً للملازم", "مين ماسك الجروب؟", "اتخرجت بدعوات أمي", "مش هنشوفكم السنة الجاية", "كنت نايم في المحاضرة دي"];
export const swatches: [string, string][] = [["كحلي", "#17213b"], ["نبيتي", "#642b3b"], ["عاجي", "#e9dcc3"], ["أسود", "#17161a"], ["رمادي", "#c9c9ce"], ["لبني", "#a9c1ea"], ["موف", "#a99bc6"], ["زيتي", "#4f5a3a"], ["وردي", "#e8b7c4"], ["أخضر", "#1f6b4f"], ["أصفر", "#efc04f"], ["أبيض", "#ffffff"]];
