import { newId } from "./doses";
import { MAX_NOTE_LENGTH, MAX_NOTES, MAX_REASON_LENGTH, MAX_REASONS, type AppState, type Note } from "./schema";

export type ReasonResult = { ok: true; state: AppState } | { ok: false; reason: "empty" | "too-long" | "full" | "duplicate" };

/** Collapses inner whitespace so "  my   kids " and "my kids" count as the same reason. */
function clean(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

/** Adds one of the person's own reasons for quitting, at the end of the list. */
export function addReason(state: AppState, text: string): ReasonResult {
  const value = clean(text);
  if (!value) return { ok: false, reason: "empty" };
  if (value.length > MAX_REASON_LENGTH) return { ok: false, reason: "too-long" };
  if (state.reasons.length >= MAX_REASONS) return { ok: false, reason: "full" };
  const key = value.toLocaleLowerCase("tr");
  if (state.reasons.some((r) => r.toLocaleLowerCase("tr") === key)) return { ok: false, reason: "duplicate" };
  return { ok: true, state: { ...state, reasons: [...state.reasons, value] } };
}

export function removeReason(state: AppState, index: number): AppState {
  return { ...state, reasons: state.reasons.filter((_, i) => i !== index) };
}

/** Moves a reason one place up (-1) or down (+1); out-of-range moves change nothing. */
export function moveReason(state: AppState, index: number, by: -1 | 1): AppState {
  const target = index + by;
  if (index < 0 || index >= state.reasons.length || target < 0 || target >= state.reasons.length) return state;
  const reasons = [...state.reasons];
  [reasons[index], reasons[target]] = [reasons[target], reasons[index]];
  return { ...state, reasons };
}

export type NoteResult = { ok: true; state: AppState; note: Note } | { ok: false; reason: "empty" | "too-long" };

/**
 * Adds a note for the doctor or pharmacist (a side effect, a question).
 * Newest last; the oldest are dropped past MAX_NOTES.
 */
export function addNote(state: AppState, text: string, at: number): NoteResult {
  const value = text.trim();
  if (!value) return { ok: false, reason: "empty" };
  if (value.length > MAX_NOTE_LENGTH) return { ok: false, reason: "too-long" };
  const note: Note = { id: newId("n"), at: Math.max(0, Math.round(at)), text: value };
  const notes = [...state.notes, note].sort((a, b) => a.at - b.at).slice(-MAX_NOTES);
  return { ok: true, state: { ...state, notes }, note };
}

export function removeNote(state: AppState, id: string): AppState {
  return { ...state, notes: state.notes.filter((n) => n.id !== id) };
}
