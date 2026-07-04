import { jsPDF } from "jspdf";
import { getAllResponses } from "../db/db.js";
import { PROMPTS } from "../scenes/sceneData.js";

/**
 * Compiles every written/drawn response into a single PDF the person can
 * keep for themselves — one page per prompt that has any content. Voice
 * responses aren't included (a PDF can't hold audio); they stay in the
 * local database.
 */
export async function exportPagesToPdf() {
  const responses = await getAllResponses();
  const byPrompt = new Map(responses.map((r) => [r.promptNumber, r]));

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 56;
  let wroteAnyPage = false;

  for (const prompt of PROMPTS) {
    const entry = byPrompt.get(prompt.n);
    if (!entry || (!entry.text && !entry.drawingDataUrl)) continue;

    if (wroteAnyPage) doc.addPage();
    wroteAnyPage = true;

    doc.setFont("times", "italic");
    doc.setFontSize(11);
    doc.text(`${String(prompt.n).padStart(2, "0")} / 20`, margin, margin);

    doc.setFont("times", "italic");
    doc.setFontSize(20);
    const questionLines = doc.splitTextToSize(prompt.question, pageWidth - margin * 2);
    doc.text(questionLines, margin, margin + 34);

    let cursorY = margin + 34 + questionLines.length * 26 + 20;

    if (entry.text) {
      doc.setFont("times", "normal");
      doc.setFontSize(13);
      const bodyLines = doc.splitTextToSize(entry.text, pageWidth - margin * 2);
      doc.text(bodyLines, margin, cursorY);
      cursorY += bodyLines.length * 17 + 24;
    }

    if (entry.drawingDataUrl) {
      const imgWidth = pageWidth - margin * 2;
      const imgHeight = (imgWidth * 9) / 16;
      const pageHeight = doc.internal.pageSize.getHeight();
      if (cursorY + imgHeight > pageHeight - margin) {
        doc.addPage();
        cursorY = margin;
      }
      doc.addImage(entry.drawingDataUrl, "PNG", margin, cursorY, imgWidth, imgHeight);
    }
  }

  if (!wroteAnyPage) {
    doc.setFont("times", "italic");
    doc.setFontSize(16);
    doc.text("No pages yet — come back whenever you're ready.", margin, margin + 40);
  }

  doc.save("teduh-my-pages.pdf");
}
