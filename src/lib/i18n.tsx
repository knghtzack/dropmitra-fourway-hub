import { useSyncExternalStore } from "react";

export type Lang = "hi" | "en";
const KEY = "dm-lang";
const subs = new Set<() => void>();
let current: Lang | null = null;

function read(): Lang {
  if (current) return current;
  if (typeof window === "undefined") return "hi";
  current = window.localStorage.getItem(KEY) === "en" ? "en" : "hi";
  return current;
}

export function setLang(l: Lang) {
  current = l;
  window.localStorage.setItem(KEY, l);
  subs.forEach((f) => f());
}

export function useLang() {
  const lang = useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    read,
    () => "hi" as Lang,
  );
  const t = (hi: string, en: string) => (lang === "en" ? en : hi);
  return { lang, setLang, t };
}

// Display names for demo data (stored values stay unchanged). [hindi, english]
const DATA: Record<string, [string, string]> = {
  "Main Bazar": ["मेन बाज़ार", "Main Bazar"],
  "Station Road": ["स्टेशन रोड", "Station Road"],
  "Block Chowk": ["ब्लॉक चौक", "Block Chowk"],
  "Nawab Chowk": ["नवाब चौक", "Nawab Chowk"],
  Barmasia: ["बरमसिया", "Barmasia"],
  "Sharma Bhojnalaya": ["शर्मा भोजनालय", "Sharma Bhojnalaya"],
  "Raju Chinese Corner": ["राजू चाइनीज़ कॉर्नर", "Raju Chinese Corner"],
  "Gupta Kirana Store": ["गुप्ता किराना स्टोर", "Gupta Grocery Store"],
  Thali: ["थाली", "Thali"],
  Nashta: ["नाश्ता", "Snacks"],
  Chinese: ["चाइनीज़", "Chinese"],
  "Aata & Chawal": ["आटा और चावल", "Flour & Rice"],
  Masala: ["मसाले", "Spices"],
  "Daily Need": ["रोज़ की ज़रूरत", "Daily Needs"],
  "Biscuit & Snacks": ["बिस्कुट और नमकीन", "Biscuits & Snacks"],
  "Veg Thali (Dal, Chawal, Sabzi, 4 Roti)": [
    "शाकाहारी थाली (दाल, चावल, सब्ज़ी, 4 रोटी)",
    "Veg Thali (Dal, Rice, Curry, 4 Roti)",
  ],
  "Chicken Thali": ["चिकन थाली", "Chicken Thali"],
  "Litti Chokha (4 pc)": ["लिट्टी चोखा (4 नग)", "Litti Chokha (4 pc)"],
  "Samosa (2 pc)": ["समोसा (2 नग)", "Samosa (2 pc)"],
  "Veg Chowmein": ["शाकाहारी चाउमीन", "Veg Chowmein"],
  "Chilli Chicken": ["चिली चिकन", "Chilli Chicken"],
  "Egg Roll": ["अंडा रोल", "Egg Roll"],
  "Aashirvaad Aata 5kg": ["आशीर्वाद आटा 5 किलो", "Aashirvaad Atta 5kg"],
  "Sona Masoori Chawal 5kg": ["सोना मसूरी चावल 5 किलो", "Sona Masoori Rice 5kg"],
  "Haldi Powder 200g": ["हल्दी पाउडर 200 ग्राम", "Turmeric Powder 200g"],
  "Dhaniya Powder 200g": ["धनिया पाउडर 200 ग्राम", "Coriander Powder 200g"],
  "Chini 1kg": ["चीनी 1 किलो", "Sugar 1kg"],
  "Surf Excel 1kg": ["सर्फ़ एक्सेल 1 किलो", "Surf Excel 1kg"],
  "Parle-G (Family Pack)": ["पारले-जी (फ़ैमिली पैक)", "Parle-G (Family Pack)"],
  "Odomos Cream": ["ओडोमॉस क्रीम", "Odomos Cream"],
  AWAITING_PARTNER_CONFIRM: ["दुकान की पुष्टि का इंतज़ार", "Waiting for shop to confirm"],
  LOCKED_PREPARING: ["बन रहा है / पैक हो रहा है", "Being prepared / packed"],
  READY_FOR_PICKUP: ["सवार के लिए तैयार", "Ready for rider"],
  OUT_FOR_DELIVERY: ["सवार रास्ते में है", "Rider on the way"],
  DELIVERED: ["पहुँच गया", "Delivered"],
  REJECTED_BY_PARTNER: [
    "दुकान ने मना किया — संचालक फ़ोन करेंगे",
    "Shop declined — admin will call",
  ],
  CANCELLED: ["रद्द / पैसा वापस", "Cancelled / Refunded"],
  UPI_PREPAID: ["यूपीआई से अभी भुगतान", "Pay now with UPI"],
  GROCERY_COD: ["सामान मिलने पर नकद", "Cash on delivery"],
  SPLIT_UPI_COD: ["खाना यूपीआई से + राशन नकद", "Food by UPI + groceries in cash"],
};

export function useTx() {
  const { lang } = useLang();
  return (s: string) => {
    const d = DATA[s];
    return d ? (lang === "en" ? d[1] : d[0]) : s;
  };
}
