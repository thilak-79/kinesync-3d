import { jsPDF } from 'jspdf';
import type { Session } from '../../types/session';
import { formatAngleDeg } from '../../utils/formatAngle';

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportSessionJson(session: Session) {
  const blob = new Blob([JSON.stringify(session, null, 2)], {
    type: 'application/json',
  });
  triggerDownload(blob, `${session.id}_results.json`);
}

export function exportSessionCsv(session: Session) {
  const header = [
    'timestamp_s',
    'phase',
    'rep_id',
    'left_knee_flexion_deg',
    'right_knee_flexion_deg',
    'quality_status',
  ].join(',');

  const rows = session.frames.map((f) =>
    [
      f.timestamp,
      f.phase,
      f.repetition_id ?? '',
      f.angles.left_knee_flexion ?? '',
      f.angles.right_knee_flexion ?? '',
      f.quality.status,
    ].join(','),
  );

  const blob = new Blob([[header, ...rows].join('\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  triggerDownload(blob, `${session.id}_frames.csv`);
}

export function exportSessionPdf(session: Session) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  let y = 18;

  doc.setFontSize(16);
  doc.text('KineSync 3D — Squat Biomechanics Report', 14, y);
  y += 8;

  if (session.source === 'synthetic') {
    doc.setFontSize(10);
    doc.setTextColor(180, 80, 0);
    doc.text(
      'SYNTHETIC DEMONSTRATION — NOT A REAL ATHLETE MEASUREMENT',
      14,
      y,
    );
    doc.setTextColor(0, 0, 0);
    y += 8;
  }

  doc.setFontSize(10);
  doc.text(`Session: ${session.id} | ${session.label}`, 14, y);
  y += 6;
  doc.text(
    `Athlete: ${session.athlete_code} | Exercise: ${session.exercise} | Date: ${session.recorded_at}`,
    14,
    y,
  );
  y += 6;
  doc.text(
    `Duration: ${session.duration_s.toFixed(2)} s | Completed Reps: ${session.completed_reps} | Quality: ${session.quality_status}`,
    14,
    y,
  );
  y += 10;

  doc.setFontSize(12);
  doc.text('Repetition Summary', 14, y);
  y += 6;
  doc.setFontSize(10);
  for (const rep of session.repetitions) {
    doc.text(
      `Rep ${rep.rep_id} (${rep.status}) — Duration: ${rep.duration_s.toFixed(2)} s | Peak L: ${formatAngleDeg(rep.left_peak_deg)} | Peak R: ${formatAngleDeg(rep.right_peak_deg)}`,
      14,
      y,
    );
    y += 6;
  }

  if (session.insights && session.insights.length > 0) {
    y += 4;
    doc.setFontSize(12);
    doc.text('Coaching Observations', 14, y);
    y += 6;
    doc.setFontSize(10);
    for (const insight of session.insights.slice(0, 5)) {
      const lines = doc.splitTextToSize(`• ${insight}`, 180);
      doc.text(lines, 14, y);
      y += lines.length * 5;
    }
  }

  if (session.limitations && session.limitations.length > 0) {
    y += 4;
    doc.setFontSize(12);
    doc.text('Limitations', 14, y);
    y += 6;
    doc.setFontSize(9);
    for (const lim of session.limitations.slice(0, 4)) {
      const lines = doc.splitTextToSize(`• ${lim}`, 180);
      doc.text(lines, 14, y);
      y += lines.length * 4.5;
    }
  }

  doc.save(`${session.id}_report.pdf`);
}
