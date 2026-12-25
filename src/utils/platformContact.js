// بيانات التواصل الرسمية لمنصة أرزاق ARZAQ.
// تُستخدم هذه القيم في صفحات "من نحن" و"تواصل معنا" والتذييل
// وأي مكوّن يحتاج إلى إنشاء رابط تواصل مباشر مع فريق المنصة.
//
// عند تحديث بيانات التواصل العامة مستقبلاً، حدّث القيم هنا فقط
// لتبقى أرقام وروابط التواصل متطابقة في جميع أجزاء الواجهة العامة.

export const PLATFORM_WHATSAPP_NUMBER = "967785146275";
export const PLATFORM_WHATSAPP_DISPLAY = "+967 785 146 275";
export const PLATFORM_EMAIL = "arzaq.jobs@gmail.com";

// رابط محادثة مباشر مع فريق أرزاق، مع رسالة افتتاحية واضحة.
export function buildPlatformWhatsappLink(message = "السلام عليكم، أرغب بالتواصل مع فريق منصة أرزاق.") {
  const text = encodeURIComponent(message);
  return `https://wa.me/${PLATFORM_WHATSAPP_NUMBER}?text=${text}`;
}

// رابط مراسلة البريد الرسمي للمنصة.
export const PLATFORM_EMAIL_LINK = `mailto:${PLATFORM_EMAIL}`;
