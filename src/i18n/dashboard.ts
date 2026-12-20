import type { Locale } from "./dictionary";
import type { UserRole } from "@/types/domain";

export interface SectionText { label: string; description: string }

/** Nepali dashboard text. English falls back to the role config itself. */
export const dashboardNe: Record<UserRole, { title: string; audience: string; summary: string; sections: Record<string, SectionText> }> = {
  TOURIST: {
    title: "पर्यटक कार्यक्षेत्र",
    audience: "यात्रुहरूका लागि",
    summary: "स्रोत र प्रमाणीकरण अवस्था देखिने गन्तव्यहरू खोज्नुहोस्, ठाउँहरू सुरक्षित गर्नुहोस् र यात्रा तयार गर्नुहोस्।",
    sections: {
      overview: { label: "ड्यासबोर्ड सिंहावलोकन", description: "तपाईंका सुरक्षित ठाउँहरू, यात्रा मस्यौदा र गन्तव्य अपडेटहरू एकै ठाउँमा।" },
      explore: { label: "गन्तव्यहरू अन्वेषण", description: "गन्तव्य सूची हेर्नुहोस् र विस्तृत अभिलेख खोल्नुहोस्।" },
      saved: { label: "सुरक्षित गन्तव्यहरू", description: "तपाईंको खाता र यो उपकरणमा सुरक्षित गरिएका ठाउँहरू।" },
      trips: { label: "मेरा यात्राहरू", description: "तपाईंका यात्रा योजनाहरू।" },
      planning: { label: "यात्रा योजना", description: "संरचित यात्रा रूपरेखा बनाउनुहोस् र सुरक्षित गर्नुहोस्।" },
      enquiries: { label: "मेरा सोधपुछहरू", description: "प्रमाणित स्थानीय व्यवसायहरूलाई पठाइएका सोधपुछ र तिनका जवाफहरू।" },
      nearby: { label: "नजिकका सुविधाहरू", description: "स्थानमा आधारित सुविधाहरूका लागि प्रमाणित व्यवसाय तथ्याङ्क चाहिन्छ।" },
      notifications: { label: "सूचनाहरू", description: "तपाईंका सुरक्षित ठाउँ, यात्रा र खातासम्बन्धी निर्णयहरू।" },
      settings: { label: "प्रोफाइल र सेटिङ", description: "खाता प्राथमिकताहरू।" },
    },
  },
  LOCAL_BUSINESS: {
    title: "स्थानीय व्यवसाय पोर्टल",
    audience: "पर्यटन व्यवसायहरूका लागि",
    summary: "होमस्टे, गाइड, रेस्टुरेन्ट र अनुभव प्रदायकहरूलाई संरचित, प्रमाणीकरणयोग्य डिजिटल उपस्थिति दिनुहोस्।",
    sections: {
      overview: { label: "व्यवसाय सिंहावलोकन", description: "प्रोफाइल पूर्णता, सूची अवस्था र सोधपुछ तयारी।" },
      profile: { label: "मेरो व्यवसाय प्रोफाइल", description: "समीक्षकहरूलाई व्यवसाय प्रमाणीकरण गर्न चाहिने जानकारी तयार गर्नुहोस्।" },
      services: { label: "सेवा र सूचीहरू", description: "सेवा, मूल्य, क्षमता र पहुँच जानकारी संरचित गर्नुहोस्।" },
      availability: { label: "उपलब्धता व्यवस्थापन", description: "पात्रो समन्वय र बुकिङ नियमहरू।" },
      enquiries: { label: "ग्राहक सोधपुछ", description: "तपाईंको प्रमाणित सूचीमा आएका पर्यटक सोधपुछको जवाफ दिनुहोस्।" },
      analytics: { label: "व्यवसाय विश्लेषण", description: "तपाईंका सूची, सेवा र सोधपुछका वास्तविक सङ्ख्याहरू।" },
      notifications: { label: "सूचनाहरू", description: "तपाईंको सूचीसम्बन्धी प्रमाणीकरण निर्णय र सोधपुछ अपडेटहरू।" },
      settings: { label: "प्रोफाइल सेटिङ", description: "टोली पहुँच र खाता नियन्त्रण।" },
    },
  },
  COMMUNITY_MEMBER: {
    title: "समुदाय प्रतिवेदन पोर्टल",
    audience: "स्थानीय समुदायहरूका लागि",
    summary: "गन्तव्य ज्ञान, सडक अवस्था, परिवर्तन र सांस्कृतिक कार्यक्रमहरू समीक्षायोग्य प्रक्रियामार्फत योगदान गर्नुहोस्।",
    sections: {
      overview: { label: "समुदाय सिंहावलोकन", description: "पेस गर्ने मार्गदर्शन र हालको समीक्षा प्रक्रिया।" },
      "submit-information": { label: "गन्तव्य जानकारी पेस गर्नुहोस्", description: "सुधार वा नयाँ गन्तव्य ज्ञान प्रमाणीकरणका लागि प्रस्ताव गर्नुहोस्।" },
      "road-conditions": { label: "सडक अवस्था प्रतिवेदन", description: "मिति र स्थानसहितको पहुँच जानकारी साझा गर्नुहोस्।" },
      "destination-changes": { label: "गन्तव्य परिवर्तन प्रतिवेदन", description: "बन्द, क्षति, नयाँ सुविधा वा परिवर्तन भएका व्यवस्था जनाउनुहोस्।" },
      "cultural-events": { label: "सांस्कृतिक कार्यक्रम पेस", description: "मिति र सम्पर्कसहित समुदाय-अनुमोदित कार्यक्रम जानकारी पेस गर्नुहोस्।" },
      "my-submissions": { label: "मेरा पेसहरू", description: "तपाईंले पेस गरेका अभिलेख र तिनको अवस्था।" },
      "submission-status": { label: "पेस अवस्था", description: "समीक्षा निर्णय र थप प्रमाणका अनुरोधहरू हेर्नुहोस्।" },
      notifications: { label: "सूचनाहरू", description: "तपाईंका पेसहरूमा समीक्षा निर्णय र प्रमाण अनुरोधहरू।" },
    },
  },
  TOURISM_AUTHORITY: {
    title: "पर्यटन प्राधिकरण ड्यासबोर्ड",
    audience: "प्राधिकरण र प्रशासकहरूका लागि",
    summary: "गन्तव्य अभिलेख, व्यवसाय प्रमाणीकरण, समुदाय प्रतिवेदन र पर्यटन बुद्धिमत्ता एउटै जवाफदेही कार्यक्षेत्रबाट समन्वय गर्नुहोस्।",
    sections: {
      overview: { label: "सिंहावलोकन", description: "सञ्चालन लाइनहरू र तथ्याङ्क गुणस्तर सङ्केतहरू।" },
      destinations: { label: "गन्तव्य व्यवस्थापन", description: "गन्तव्य अभिलेख, स्रोत र प्रमाणीकरण अवस्था समीक्षा गर्नुहोस्।" },
      businesses: { label: "व्यवसाय व्यवस्थापन", description: "स्थानीय व्यवसाय प्रमाणीकरण र सूची गुणस्तर व्यवस्थापन।" },
      "community-reports": { label: "समुदाय प्रतिवेदनहरू", description: "समुदाय योगदानकर्ताहरूका स्थानसहितका प्रतिवेदनहरू छान्नुहोस्।" },
      verification: { label: "प्रमाणीकरण लाइन", description: "लेखापरीक्षण अभिलेखसहित स्वीकृत, अस्वीकृत वा प्रमाण अनुरोध गर्नुहोस्।" },
      "audit-log": { label: "लेखापरीक्षण अभिलेख", description: "कर्ता, अघिल्लो र नयाँ अवस्थासहित हरेक प्रमाणीकरण निर्णय।" },
      notifications: { label: "सूचनाहरू", description: "समीक्षाका लागि पर्खिरहेका नयाँ पेसहरू।" },
      users: { label: "प्रयोगकर्ता व्यवस्थापन", description: "भूमिका तोक्ने व्यवस्था।" },
      analytics: { label: "विश्लेषण", description: "प्रमाणित प्लेटफर्म गतिविधिबाट पर्यटन बुद्धिमत्ता, कहिल्यै बनावटी तथ्याङ्क होइन।" },
      settings: { label: "प्रणाली सेटिङ", description: "प्लेटफर्म संरचना र एकीकरण स्वास्थ्य।" },
    },
  },
};

export function roleText(role: UserRole, locale: Locale) {
  return locale === "ne" ? dashboardNe[role] : null;
}

export function sectionText(role: UserRole, slug: string, locale: Locale): SectionText | null {
  if (locale !== "ne") return null;
  return dashboardNe[role].sections[slug] ?? null;
}
