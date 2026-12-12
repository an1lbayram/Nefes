import { DAY } from "./time";

export interface Milestone {
  id: string;
  afterMs: number;
  title: string;
  note: string;
}

export const MILESTONES: Milestone[] = [
  { id: "d1", afterMs: DAY, title: "İlk 24 saat", note: "Bir günü geride bıraktın. Bugün kendine küçük bir şey ısmarla." },
  { id: "d3", afterMs: 3 * DAY, title: "3 gün", note: "İlk günler genelde en yoğun günlerdir. Buraya kadar geldin." },
  { id: "w1", afterMs: 7 * DAY, title: "1 hafta", note: "Bir haftalık yeni rutinin var artık." },
  { id: "w2", afterMs: 14 * DAY, title: "2 hafta", note: "İki hafta. Günlerin şekli değişmeye başladı." },
  { id: "d25", afterMs: 25 * DAY, title: "25 gün", note: "Bir tedavi süresi kadar zaman geçti." },
  { id: "m1", afterMs: 30 * DAY, title: "1 ay", note: "Bir ay. Biriken tutara bir göz at." },
  { id: "m3", afterMs: 91 * DAY, title: "3 ay", note: "Üç ay. Bu artık senin yeni normalin." },
  { id: "m6", afterMs: 182 * DAY, title: "6 ay", note: "Yarım yıl." },
  { id: "y1", afterMs: 365 * DAY, title: "1 yıl", note: "Bir yıl. Kendini kutlamayı unutma." },
];

export function reachedMilestones(elapsedMs: number): Milestone[] {
  return MILESTONES.filter((m) => elapsedMs >= m.afterMs);
}

export function nextMilestone(elapsedMs: number): Milestone | null {
  return MILESTONES.find((m) => elapsedMs < m.afterMs) ?? null;
}
