import type { Locale } from "./i18n";

/**
 * Daily notes for the home screen. Written by hand, kept plain, and free of
 * words that tend to trigger cravings. One note per calendar day.
 */
export const DAILY_NOTES: string[] = [
  "Bugün de kendin için güzel bir şey yaptın. Küçük adımlar zamanla büyür.",
  "Zor bir an gelirse geçer. Genelde birkaç dakika sürer.",
  "Kendine biraz yavaş davranmak da bu işin parçası.",
  "Sabah kahvesinin yeri değişebilir. Bugün başka bir köşede dene.",
  "Bugün bir bardak suyu fazladan iç. Basit ama işe yarar.",
  "Bir şeyi değiştirmek bir günde olmuyor. Sen her gün biraz yapıyorsun.",
  "Canın sıkıldığında kısa bir yürüyüş, düşündüğünden daha çok iyi gelir.",
  "Bugünün tek hedefi bugün. Yarını yarın düşünürsün.",
  "Yorgun hissetmen normal. Vücudun alışıyor.",
  "Biriken tutara bak. O para artık başka bir şeye gidebilir.",
  "Ellerin boş kalınca ne yapacağını bilmemek tuhaf gelebilir. Yanına bir şey al.",
  "Kötü bir gün geçirmek her şeyin bozulduğu anlamına gelmiyor.",
  "Bugün birine nasıl gittiğini anlat. Paylaşınca hafifliyor.",
  "Uykun dağınıksa erken yatmayı dene. Dinlenmiş bir kafa daha sabırlı olur.",
  "Neden başladığını hatırla. Bir kâğıda yazıp cüzdanına koymak işe yarayabilir.",
  "Yemekten sonraki ilk on dakika çoğu zaman en zoru. Kalk, masadan uzaklaş.",
  "Kendini başkalarıyla kıyaslama. Herkesin yolu farklı uzunlukta.",
  "Nefesini yavaşlat: dört saniye al, altı saniye ver. Birkaç tur yeter.",
  "Bugün ufak bir ödül hak ettin.",
  "Stresli anlar seni geri götürmek zorunda değil. Bir dakika dur, sonra karar ver.",
  "Değişim sessiz olur. Bir gün dönüp bakınca fark edersin.",
  "Sakız, su, yürüyüş. Basit şeyler en çok işe yarayanlar.",
  "İstek dalga gibi gelir ve gider. Onu izlemek zorundasın, takip etmek zorunda değilsin.",
  "Dün nasıl geçtiyse geçti. Bugün yeni bir sayfa.",
  "Yorulduğunda ALO 171'i aramak da bir adım. Orada seni dinleyen biri var.",
  "Kendine söylediğin şeylere dikkat et. Bir arkadaşına nasıl konuşursan kendine de öyle konuş.",
  "Alışkanlıklar yerlerine yenileri gelince gevşer. Bugün yeni bir küçük alışkanlık seç.",
  "Ağır bir gün olabilir. Yine de buradasın.",
];

export const DAILY_NOTES_EN: string[] = [
  "You did something good for yourself today too. Small steps grow over time.",
  "If a hard moment comes, it passes. It usually lasts a few minutes.",
  "Going a little easy on yourself is part of this too.",
  "Your morning coffee can move. Try a different corner today.",
  "Drink one extra glass of water today. Simple, but it helps.",
  "Change doesn't happen in a day. You're doing a little every day.",
  "When you feel restless, a short walk helps more than you'd think.",
  "Today's only goal is today. Tomorrow can wait until tomorrow.",
  "Feeling tired is normal. Your body is adjusting.",
  "Look at the money you've kept. It can go to something else now.",
  "Not knowing what to do with your hands can feel strange. Keep something with you.",
  "One bad day doesn't mean everything is undone.",
  "Tell someone how it's going today. Sharing makes it lighter.",
  "If your sleep is all over the place, try going to bed earlier. A rested mind is more patient.",
  "Remember why you started. Writing it on a note in your wallet can help.",
  "The first ten minutes after a meal are often the hardest. Get up and step away from the table.",
  "Don't compare yourself with others. Everyone's road is a different length.",
  "Slow your breathing: in for four seconds, out for six. A few rounds are enough.",
  "You've earned a small treat today.",
  "Stressful moments don't have to take you back. Pause for a minute, then decide.",
  "Change is quiet. One day you look back and notice it.",
  "Gum, water, a walk. The simple things work best.",
  "An urge comes and goes like a wave. You can watch it without following it.",
  "Yesterday went how it went. Today is a new page.",
  "When you're worn out, calling a quitline is a step too. Someone there will listen.",
  "Notice what you tell yourself. Speak to yourself the way you'd speak to a friend.",
  "Habits loosen when new ones take their place. Pick one small new habit today.",
  "It may be a heavy day. You're still here.",
];

export function noteForDay(date: Date, locale: Locale = "tr"): string {
  const notes = locale === "en" ? DAILY_NOTES_EN : DAILY_NOTES;
  const start = Date.UTC(date.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - start) / 86_400_000);
  return notes[(dayOfYear + date.getFullYear()) % notes.length];
}
