import Dexie from "dexie";

/**
 * Local-only IndexedDB store (via Dexie). Everything here stays on the
 * user's machine — there is no server, no sync, no account. Autosave
 * writes on every change so nothing is ever lost.
 */
export const db = new Dexie("teduh-quietly-falling-apart");

db.version(1).stores({
  // keyed by prompt number (1-20). One row per prompt holds all three
  // response modes at once so a page can mix writing, drawing, and voice.
  responses: "promptNumber",
});

/**
 * @param {number} promptNumber
 * @returns {Promise<{promptNumber:number, text?:string, drawingDataUrl?:string, voiceBlob?:Blob, updatedAt?:number}|undefined>}
 */
export async function getResponse(promptNumber) {
  return db.responses.get(promptNumber);
}

/**
 * Merge-saves a partial response for a prompt. Safe to call frequently —
 * every keystroke, every stroke, every recording.
 */
export async function saveResponse(promptNumber, partial) {
  const existing = (await db.responses.get(promptNumber)) || { promptNumber };
  const next = { ...existing, ...partial, promptNumber, updatedAt: Date.now() };
  await db.responses.put(next);
  return next;
}

export async function getAllResponses() {
  return db.responses.toArray();
}
