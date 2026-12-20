import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, type LegalSection } from "@/components/dm/LegalPage";
import { useLang } from "@/lib/i18n";
import { SITE_NAME } from "@/lib/brand";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "DropMitra — नियम और सर्तें" },
      {
        name: "description",
        content:
          "DropMitra इस्तोमाल करन सों पहलों पढ लीजिए: खाता, ऑर्डर, मूल्य, पहुँचाना, वापसी और ज़िम्मेदारी के नियम।",
      },
      { property: "og:title", content: "DropMitra — नियम और सर्तें" },
      {
        property: "og:description",
        content:
          "DropMitra इस्तोमाल करन सों पहलों पढ लीजिए: खाता, ऑर्डर, मूल्य, पहुँचाना, वापसी और ज़िम्मेदारी के नियम।",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  const { t: tr } = useLang();

  const sections: LegalSection[] = [
    {
      h: tr("सेवा का परिचय", "About the service"),
      p: tr(
        `${SITE_NAME} मोहल्ले की दुकानों और ग्राहकों को जोडऺने वाला मंच है। यहाँ आप खाना और किराना सामान मँगवा सकते हैं। ${SITE_NAME} ख़ुद खाना नहीं बनाता और न ही किराना बेचता है; सामान मोहल्ले की दुकानें बेचती हैं और पहुँचाने वाले सवतंत्र सवार पहुँचाते हैं।`,
        `${SITE_NAME} is a marketplace that connects neighbourhood shops with customers. You can order food and grocery items here. ${SITE_NAME} does not cook food or sell groceries itself; the items are sold by local shops and delivered by independent riders.`,
      ),
    },
    {
      h: tr("खाता और आपकी ज़िम्मेदारी", "Accounts and your responsibility"),
      p: tr(
        "सेवा इस्तोमाल करन केलिए एक खाता बनाना ज़रूरी है। मोबाइल नंबर सही भरिए, क्योँक सामान और सहायता इसी नंबर पर मिलती है। पॉसवर्ड की सुरक़षा की ज़िम्मेदारी आपकी है — कसी को न बताइए। खाता कभी रोका जा सकता है, जब गलत नंबर, नकल या दूसरे का खाता इस्तोमाल किया गया हो।",
        "An account is needed to use the service. Give a correct mobile number, because that is where the order and any help reach you. Keeping your password safe is your responsibility — do not share it. An account may be stopped if a wrong number, a copycat account, or someone else's account is used.",
      ),
    },
    {
      h: tr("ऑर्डर, मूल्य और भुगतान", "Orders, prices and payment"),
      p: tr(
        "दुकान का बताया गया मूल्य, पैकिंग का शुलक, पहुँचाने का शुलक और न्यूनतम ऑर्डर मूल्य आपको ऑर्डर रखन सों पहलों दिखाया जाता है। भुगतान यूपीआई सों या सामान मिलन पर नकद किया जा सकता है। बारिश, गर्मी या व्यस्त समय मों पहुँचाने का शुलक बदल सकता है, पर बदलाव ऑर्डर रखन सों पहलों दिखाया जाएगा।",
        "The shop's price, packing charge, delivery fee and the minimum order value are shown before you place the order. Payment can be made by UPI or in cash when the items arrive. The delivery fee may change in rain, heat or busy hours, but the change is shown before you order.",
      ),
    },
    {
      h: tr("पहुँचाना और वापसी", "Delivery and refunds"),
      p: tr(
        "पहुँचाने का समय एक अनुमान है। ग्राहक केवल पहले 60 सेकंड में और दुकान के स्वीकार करने से पहले ऑर्डर रद्द कर सकता है। खाना बनना शुरू होने पर सामान्य रद्दीकरण और धनवापसी उपलब्ध नहीं है। सामान उपलब्ध न होने पर संचालक आपकी सहमति से सामान बदलने या धनवापसी की व्यवस्था करेंगे। अभी सभी भुगतान और धनवापसी नमूना हैं।",
        "Delivery time is an estimate. Customer cancellation is available only within the first 60 seconds and before shop acceptance. Once cooking begins, ordinary cancellation and refunds are unavailable. If an item is unavailable, Admin will arrange an agreed replacement or refund. Payments and refunds are currently simulations.",
      ),
    },
    {
      h: tr("दुकान और सवार", "Shops and riders"),
      p: tr(
        "सामान की बनावट, मूल्य और पकाने की ज़िम्मेदारी दुकान की है। सवार सवतंत्र होते हैं; उनका व्यवहार शिकायत भरन पर क़ाररवाई होगी। दुकान और सवार कों बीच हिसाब का झगडऺा ग्राहक की ज़िम्मेदारी नहीं।",
        "Quality, price and cooking are the shop's responsibility. Riders are independent; misbehaviour reported against them is acted on. Disputes between a shop and a rider over an order are not the customer's responsibility.",
      ),
    },
    {
      h: tr("यह सब मना है", "What is not allowed"),
      p: tr(
        "क़ानूनन मना हुआ सामान का ऑर्डर, झूठी परची या फोटो, दूसरों का नुकसान, धोखे सों भुगतान, या सेवा का व्यवसायिक दुरुपयोग मना है। ऐसा करन पर खाता बंद किया जा सकता है और क़ानूनन क़ाररवाई होगी।",
        "Ordering items banned by law, fake receipts or photos, harming others, payment by fraud, or commercial misuse of the service is not allowed. Doing so can close the account and may lead to legal action.",
      ),
    },
    {
      h: tr("ज़िम्मेदारी की सीमा", "Limit of our responsibility"),
      p: tr(
        "दुकान कों सामान या सवार की चूक सों हुआ नुकसान केलिए हम उतनी ही ज़िम्मेदारी लेतों हैं जितना क़ानून माँगता है। कसी भी ऑर्डर पर हमारी अधिकतम ज़िम्मेदारी उसी ऑर्डर कों मूल्य तक सीमित है।",
        "For loss caused by a shop's items or a rider's mistake, we take only the responsibility the law asks for. Our maximum liability for any order is limited to the value of that order.",
      ),
    },
    {
      h: tr("नियमों मों बदलाव", "Changes to these terms"),
      p: tr(
        "ये नियम समय-समय बदल सकतों हैं। नए नियम इसी पन्नों पर दिखाए जाएँगों और बदलाव कों बाद दियों गए नए ऑर्डर पर लागू होंगों।",
        "These terms may change from time to time. New terms will be shown on this page and will apply to orders placed after the change.",
      ),
    },
    {
      h: tr("संपरक", "Contact"),
      p: tr(
        "शिकायत या सहायता के लिए संपर्क पृष्ठ से सहायता बातचीत खोलें और संदेश भेजें।",
        "For complaints or assistance, open support chat from the contact page and send a message.",
      ),
    },
  ];

  return (
    <LegalPage
      title={tr("नियम और सर्तें", "Terms of Service")}
      intro={tr(
        `${SITE_NAME} खाना और किराना घर तक पहुँचाने वाला सेवा है। यह सेवा इस्तोमाल करन सों पहलों कृपया ये नियम पढ लीजिए। खाता बनाकर या ऑर्डर रखकर आप इन नियमों सों सहमत होतों हैं।`,
        `${SITE_NAME} brings food and groceries to your door. Please read these terms before using the service. By creating an account or placing an order you agree to them.`,
      )}
      sections={sections}
    />
  );
}
