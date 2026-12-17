/** Measurements are placeholders in centimetres until the production samples are measured. */
export type ChartId = "tops" | "jackets" | "sederi" | "sets" | "tees";
const demo = "Placeholder measurements in cm, garment laid flat. To be replaced with production sample measurements.";
export const charts: Record<ChartId, { name: string; note: string; cols: string[]; rows: (string | number)[][] }> = {
  tops: { name: "Hoodies and crewnecks", note: demo, cols: ["Chest width", "Length", "Sleeve"], rows: [["XS", 56, 65, 58], ["S", 58, 67, 59], ["M", 61, 70, 60], ["L", 64, 72, 61], ["XL", 67, 74, 62], ["2XL", 70, 76, 63], ["3XL", 73, 78, 64]] },
  jackets: { name: "Varsity jackets", note: demo, cols: ["Chest width", "Length", "Sleeve"], rows: [["XS", 55, 62, 60], ["S", 57, 64, 61], ["M", 60, 66, 62], ["L", 63, 68, 63], ["XL", 66, 70, 64], ["2XL", 69, 72, 65], ["3XL", 72, 74, 66]] },
  sederi: { name: "Sederi", note: demo, cols: ["Chest width", "Waist width", "Length"], rows: [["XS", 43, 38, 54], ["S", 45, 40, 55], ["M", 48, 43, 57], ["L", 51, 46, 59], ["XL", 54, 49, 61], ["2XL", 57, 52, 63]] },
  sets: { name: "Sweat sets", note: demo, cols: ["Chest width", "Hoodie length", "Waist", "Inseam"], rows: [["XS", 56, 65, "62 to 70", 70], ["S", 58, 67, "66 to 76", 72], ["M", 61, 70, "72 to 82", 74], ["L", 64, 72, "78 to 90", 76], ["XL", 67, 74, "86 to 98", 77], ["2XL", 70, 76, "94 to 108", 78], ["3XL", 73, 78, "102 to 116", 78]] },
  tees: { name: "Tees", note: demo, cols: ["Chest width", "Length", "Sleeve"], rows: [["XS", 52, 67, 21], ["S", 54, 69, 22], ["M", 57, 71, 23], ["L", 60, 73, 24], ["XL", 63, 75, 25], ["2XL", 66, 77, 26], ["3XL", 69, 79, 27]] },
};
export const faq: { group: string; items: { q: string; a: string }[] }[] = [
  { group: "Ordering", items: [
    { q: "How do I place an order?", a: "Add your pieces, open Your order and send the request on WhatsApp. The message is written for you. We reply with the price, availability and delivery, and the order starts only after you both agree." },
    { q: "Does sending the WhatsApp message confirm my order?", a: "No. It is a pending request until GRADLY confirms it in the chat." },
    { q: "How much is it?", a: "It depends on the piece, the design and the quantity. Send your request and we reply with the price on WhatsApp before you commit to anything." },
    { q: "How do I pay?", a: "The site does not take payments. Payment options are shared on WhatsApp once your request is confirmed." } ] },
  { group: "Personalisation", items: [
    { q: "Can I add my name in Arabic?", a: "Yes. Type it in the name field and it shows in the preview. We send you a layout to approve before anything is stitched." },
    { q: "My major is not listed. What now?", a: "Choose the closest one and tell us in the WhatsApp chat, or ask for your faculty from its page. Requests decide what opens next." },
    { q: "Is the preview exactly what I will get?", a: "It shows the design, position and colour closely, but it is a concept preview. You approve a final layout before production." } ] },
  { group: "Sizing and delivery", items: [
    { q: "What size should I take?", a: "Hoodies and tees are cut oversized, so take your usual size for that look or one down for a regular fit. The size guide is on every product page." },
    { q: "How long does delivery take?", a: "We confirm delivery time and cost on WhatsApp for each request. We will publish standard times here once production is set." },
    { q: "Can I return a personalised piece?", a: "The returns policy is still a draft. Ask on WhatsApp before you confirm a personalised piece." } ] },
  { group: "Batch orders", items: [
    { q: "What is the minimum for a batch order?", a: "The planning tool starts at 10 pieces. The final minimum depends on the garment and design and is confirmed in your quote." },
    { q: "Can everyone have their own name and size?", a: "Yes. Send the size breakdown first. We collect the names in a list after the quote is agreed." } ] },
];
export const policies: Record<"shipping" | "returns" | "privacy", { title: string; intro: string; draft: boolean; sections: { h: string; p: string[]; list?: string[] }[] }> = {
  shipping: { title: "Shipping", intro: "How delivery works while GRADLY is in its pilot.", draft: true, sections: [
    { h: "Where we deliver", p: ["We plan to deliver inside Egypt. Coverage for your governorate is confirmed on WhatsApp."] },
    { h: "Cost and timing", p: ["We do not publish a delivery cost or date yet. Both are confirmed in the WhatsApp chat before your order is accepted, so you always know them before you commit."] },
    { h: "Batch deliveries", p: ["Batch orders can go to one address, such as your campus contact. The address and handover are agreed in the quote."] } ] },
  returns: { title: "Returns", intro: "A draft that GRADLY must finalise before launch, in line with Egyptian consumer protection law.", draft: true, sections: [
    { h: "Faulty or wrong items", p: ["If a piece arrives damaged, faulty or different from what was confirmed, message us on WhatsApp with your order details and photos."] },
    { h: "Exchanges and returns", p: ["The time limit, condition of the item and cost of return shipping are being finalised. They are confirmed on WhatsApp before your order is accepted."] },
    { h: "Personalised pieces", p: ["Pieces with a name, major or class year are made for one person. Any difference in how they can be returned will be stated clearly before you confirm."] } ] },
  privacy: { title: "Privacy", intro: "What this site stores, and what it does not.", draft: true, sections: [
    { h: "On your device", p: ["Your order list, the last major you chose and the contact details you type are saved in your browser so they are there when you come back. They are not sent to us until you press send in WhatsApp. Clearing your browser data removes them."] },
    { h: "Photos you add", p: ["Photos you choose in the designer or the idea box stay on your device while you work. If photo links are switched on, your pictures are uploaded when you press send, and anyone with the link can open them. Ask us to delete them at any time. For photos of children, only send pictures that you or your family own."] },
    { h: "Fitting room", p: ["Your photo, measurements and outfits stay on your device. The clothes are placed on your photo in your own browser, and nothing is uploaded. If AI pictures are open and you press Create my picture, that sends your photo to our private storage and to FASHN, the AI service that puts the clothes on it. FASHN says it does not train on customer pictures and removes the photo once the request is done.", "We keep your photo and the pictures made from it for 30 days, then delete them. Delete my data in the fitting room removes them right away. You must be 18 or older to use a photo. Only use a photo of yourself."] },
    { h: "When you message us", p: ["Your WhatsApp message contains what you selected, including your name, mobile number, university, major and city. WhatsApp's own privacy policy applies to that chat."] },
    { h: "Analytics", p: ["Google Analytics and Meta Pixel are supported but switched off. If GRADLY turns them on, this page will be updated and consent will be requested where required."] },
    { h: "Payments", p: ["This site does not collect card or payment details."] } ] },
};
