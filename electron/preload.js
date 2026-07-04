// Intentionally minimal. The renderer needs no Node/Electron APIs — all
// storage (Dexie/IndexedDB), drawing (Canvas), audio (HTMLAudioElement,
// MediaRecorder), and PDF export (jsPDF) run entirely within the sandboxed
// web renderer with no bridged privileges.
