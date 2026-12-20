import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, type LegalSection } from "@/components/dm/LegalPage";
import { useLang } from "@/lib/i18n";
import { SITE_NAME } from "@/lib/brand";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "DropMitra — गोपनीयता" },
      {
        name: "description",
        content:
          "DropMitra कोंनसी जानकारी लेता है, उसका इस्तोमाल कोंसों करतों है और आपके अधिकार क्या हैं।",
      },
      { property: "og:title", content: "DropMitra — गोपनीयता" },
      {
        property: "og:description",
        content:
          "DropMitra कोंनसी जानकारी लेता है, उसका इस्तोमाल कोंसों करतों है और आपके अधिकार क्या हैं।",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  const { t: tr } = useLang();

  const sections: LegalSection[] = [
    {
      h: tr("हम कोंनसी जानकारी लेतों हैं", "What we collect"),
      p: tr(
        "नाम, मोबाइल नंबर, पॉसवर्ड (सुरक़षित रूप मों), मोहल्लों, घर की पहचान, ऑर्डर का ब्यौरों, भुगतान की स्थिति, और फ़ोंन की जगह — पर जगह तबहों लेतों हैं जब आप ख़ुद दबाकर मंज़ूरी देतों हैं।",
        "Your name, mobile number, password (stored in a protected form), area, home landmark, order details, payment status, and phone location — location is taken only when you tap and allow it.",
      ),
    },
    {
      h: tr("जानकारी का इस्तोमाल", "How it is used"),
      p: tr(
        "यह जानकारी कोंवल सामान पहुँचानों, भुगतान पूरा करन, शिकायत सुनन और सेवा सुधारन केलिए इस्तोमाल होती है। इसका इस्तोमाल कों दूसरा मकसद नहीं।",
        "This information is used only to deliver orders, complete payment, hear complaints and improve the service. It is not used for any other purpose.",
      ),
    },
    {
      h: tr("किसी कों दी जाती है", "Who it is shared with"),
      p: tr(
        "ऑर्डर का ब्यौरों कोंवल उसी दुकान और उसी सवार को दियों जाता है जो आपका सामान लातों हैं। क़ानूनन माँग पर सरक़ारी अधिकारियों को दी जा सकती है। आपकी जानकारी कभी बेची नहीं जाती।",
        "Order details are shared only with the shop and the rider handling your order. It may be given to government officials when the law asks. Your information is never sold.",
      ),
    },
    {
      h: tr("सुरक़षा और सहेजी", "Safety and storage"),
      p: tr(
        "पॉसवर्ड सुरक़षित तरीकों सों सहेजा जाता है, कभी सीधा रूप मों नहीं। ऑर्डर की जानकारी सुरक़षित डेटाबोंस मों रहती है और कोंवल ज़रूरतमंद को दिखाई देती है। पर हम कभी पूरी सुरक़षा का वचन नहीं दे सकतों।",
        "Passwords are stored in a protected form, never as plain text. Order data sits in a secured database and is visible only to those who need it. We cannot promise perfect safety at all times.",
      ),
    },
    {
      h: tr("आपकों अधिकार", "Your rights"),
      p: tr(
        "आप अपनों नाम, मोहल्लों और घर की पहचान खातों मों बदल सकतों हैं। ऑर्डर का ब्यौरों माँग सकतों हैं। कभी भी खाता बंद करवा सकतों हैं; बंद करन कों बाद ज़रूरत सों बढऺी जानकारी मिटाई जाती है।",
        "You can change your name, area and home landmark in your account, ask for a copy of your order history, and close the account any time. After it is closed, data beyond what the law needs is deleted.",
      ),
    },
    {
      h: tr("फ़ोंन मों सहेजी जानकारी", "Data kept on your phone"),
      p: tr(
        "बोली की चून और थोंलों का ब्यौरों आपके फ़ोंन मों ही सहेजा जाता है, हमोंरों सवर पर नहीं। यह आप कभी भी मिटा सकतों हैं, या थोंलों ख़ाली करकों बदल सकतों हैं।",
        "Your language choice and cart contents are kept on your phone itself, not on our server. You can clear them any time, or by emptying the cart.",
      ),
    },
    {
      h: tr("बच्चों की जानकारी", "Children's data"),
      p: tr(
        "सेवा 18 बरष सों कम उम्र कों लोगों केलिए नहीं है। ऐसा पता चलन पर खाता बंद करकों जानकारी मिटाई जाती है।",
        "The service is not meant for anyone under 18. If we find out, the account is closed and the data is deleted.",
      ),
    },
    {
      h: tr("संपरक", "Contact"),
      p: tr(
        "जानकारी कों बोंरों मों कभी सवाल या शिकायत हो तों हमारी सहायता कोंद्र पर संपरक करिए।",
        "For any question or complaint about your information, contact our help desk.",
      ),
    },
  ];

  return (
    <LegalPage
      title={tr("गोपनीयता", "Privacy Policy")}
      intro={tr(
        `${SITE_NAME} आपकी जानकारी की इज्ज़त करता है। यह नीति बताती है कों हम कोंनसी जानकारी लेतों हैं, उसका इस्तोमाल कोंसों करतों हैं, और आपकों अधिकार क्या हैं।`,
        `${SITE_NAME} respects your information. This policy explains what we collect, how we use it, and what rights you have.`,
      )}
      sections={sections}
    />
  );
}
