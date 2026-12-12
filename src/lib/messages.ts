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

export function noteForDay(date: Date): string {
  const start = Date.UTC(date.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - start) / 86_400_000);
  return DAILY_NOTES[(dayOfYear + date.getFullYear()) % DAILY_NOTES.length];
}
