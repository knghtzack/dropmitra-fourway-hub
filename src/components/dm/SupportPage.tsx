import { Link } from "@tanstack/react-router";
import { ArrowLeft, Languages } from "lucide-react";
import { Shell } from "./Shell";
import { CustomerFooter } from "./CustomerFooter";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";

export type SupportKind = "refunds" | "help" | "contact" | "partner" | "rider";
export function SupportPage({ kind }: { kind: SupportKind }) {
  const { t, lang, setLang } = useLang();
  const content = {
    refunds: {
      title: t("रद्द करना और धनवापसी", "Cancellation & refunds"),
      sections: [
        [
          t("रद्द करने के 60 सेकंड", "60-second cancellation window"),
          t(
            "ऑर्डर बनने के पहले 60 सेकंड में, किसी भी दुकान के स्वीकार करने से पहले ही ग्राहक ऑर्डर रद्द कर सकता है।",
            "You can cancel within the first 60 seconds after placing the order, only before any shop accepts it.",
          ),
        ],
        [
          t("खाना बनना शुरू होने पर", "Once cooking starts"),
          t(
            "दुकान के स्वीकार करते ही खाना बनना शुरू हो जाता है। इसके बाद ग्राहक ऑर्डर रद्द नहीं कर सकता और सामान्य रद्दीकरण पर धनवापसी नहीं मिलती।",
            "Shop acceptance locks the order for preparation. Customer cancellation and ordinary cancellation refunds are no longer available.",
          ),
        ],
        [
          t("सामान उपलब्ध न होने पर", "If an item is unavailable"),
          t(
            "दुकान के मना करने पर संचालक आपकी सहमति से सामान बदलने या धनवापसी की व्यवस्था करेंगे।",
            "If the shop rejects an item, Admin will agree a replacement with you or arrange a refund.",
          ),
        ],
        [
          t("नमूना भुगतान", "Demo payments"),
          t(
            "अभी असली यूपीआई भुगतान या धनवापसी नहीं होती। दिखाई गई धनवापसी केवल नमूना रिकॉर्ड है।",
            "Real UPI payments and refunds are not connected yet. A displayed refund is only a demo record.",
          ),
        ],
      ],
    },
    help: {
      title: t("ऑर्डर कैसे करें", "How to order"),
      sections: [
        [
          t("सामान चुनें", "Choose items"),
          t(
            "खाना या राशन चुनें। दुकान और सामान देखें, फिर मनचाही मात्रा थैले में जोड़ें।",
            "Choose Food or Groceries, browse the shops and add your chosen quantities to the cart.",
          ),
        ],
        [
          t("थैला और बिल", "Review your cart"),
          t(
            "थैले के पहले पड़ाव में सामान, मात्रा और बिल जाँचें। फिर आगे बढ़ें।",
            "In cart step one, review items, quantities and the bill, then continue.",
          ),
        ],
        [
          t("पता और भुगतान", "Address and payment"),
          t(
            "नाम, मोबाइल नंबर, घर की पहचान और पता भरें। नक्शे पर घर चुनें, पहुँचाने का शुल्क जाँचें और उपलब्ध भुगतान विकल्प चुनें।",
            "Enter your name, phone, landmark and address. Choose your home on the map, check delivery charges and select an available payment option.",
          ),
        ],
        [
          t("ऑर्डर की स्थिति", "Track your order"),
          t(
            "नीचे ऑर्डर पर दबाकर स्थिति देखें। रद्द करने की सुविधा केवल पहले 60 सेकंड और दुकान के स्वीकार करने से पहले उपलब्ध है।",
            "Open Orders in the bottom menu to see progress. Cancellation is available only during the first 60 seconds and before shop acceptance.",
          ),
        ],
      ],
    },
    contact: {
      title: t("शिकायत और संपर्क", "Complaints & contact"),
      sections: [
        [
          t("ऑर्डर से जुड़ी शिकायत", "Order complaints"),
          t(
            "गलत, खराब या अधूरा सामान मिलने पर ऑर्डर संख्या, समस्या का विवरण और सामान की तस्वीर सुरक्षित रखें। सहायता टीम को यही जानकारी दें।",
            "For incorrect, damaged or missing items, keep your order number, a description of the issue and photos of the items ready for the support team.",
          ),
        ],
        [
          t("भुगतान से जुड़ी शिकायत", "Payment concerns"),
          t(
            "ऑर्डर संख्या और भुगतान की रसीद सुरक्षित रखें। अपना पासवर्ड या भुगतान का गुप्त कोड कभी साझा न करें।",
            "Keep your order number and payment receipt. Never share your password or payment PIN.",
          ),
        ],
        [
          t("सहायता से बातचीत", "Chat support"),
          t(
            "शिकायत और सहायता के लिए संदेश भेजें। अपना पासवर्ड या भुगतान का गुप्त कोड न भेजें।",
            "Send a message for complaints and assistance. Do not send passwords or payment PINs.",
          ),
        ],
      ],
    },
    partner: {
      title: t("दुकानदार बनकर जुड़ें", "Become a partner"),
      sections: [
        [
          t("दुकान की जानकारी", "Store details"),
          t(
            "अपनी दुकान का नाम, सामान की श्रेणी, संपर्क नंबर, पूरा पता और नक्शे की सही जगह तैयार रखें।",
            "Have your store name, product category, contact number, full address and exact map coordinates ready.",
          ),
        ],
        [
          t("जुड़ने के लिए संपर्क", "Partner enquiries"),
          t(
            "दुकान की जानकारी लेकर हमसे संदेश द्वारा बात करें।",
            "Chat with us about your store and product listing.",
          ),
        ],
      ],
    },
    rider: {
      title: t("सवार बनकर जुड़ें", "Become a rider"),
      sections: [
        [
          t("अपनी जानकारी तैयार रखें", "Prepare your details"),
          t(
            "अपना नाम, संपर्क नंबर और जिस इलाके में सामान पहुँचा सकते हैं उसकी जानकारी तैयार रखें।",
            "Have your name, contact number and the areas where you can deliver ready.",
          ),
        ],
        [
          t("जुड़ने के लिए संपर्क", "Rider enquiries"),
          t(
            "काम और उपलब्धता के बारे में हमसे संदेश द्वारा बात करें।",
            "Chat with us about delivery work and availability.",
          ),
        ],
      ],
    },
  }[kind];
  return (
    <Shell
      actions={
        <Button size="sm" variant="outline" onClick={() => setLang(lang === "hi" ? "en" : "hi")}>
          <Languages className="size-4" />
          {lang === "hi" ? "EN" : "हिं"}
        </Button>
      }
    >
      <Link
        to="/customer"
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-primary"
      >
        <ArrowLeft className="size-4" />
        {t("वापस", "Back")}
      </Link>
      <h1 className="font-display text-3xl font-bold">{content.title}</h1>
      <div className="mt-6 space-y-6">
        {content.sections.map(([title, text]) => (
          <section key={title}>
            <h2 className="text-lg font-bold">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
          </section>
        ))}
      </div>
      <Button asChild className="mt-6">
        <Link to="/support-chat">{t("सहायता से बातचीत करें", "Chat with support")}</Link>
      </Button>
      <CustomerFooter />
    </Shell>
  );
}
