// Right edge of the one ECG window and the cardiac overlay share these
// coordinates. A whole beat is slowed for illustration, not ECG measurement.
export const PULSE_MS = 9600;
const phases = [
 [718, 733, 'sa'],
 [733, 749, 'right-atrium'],
 [749, 772, 'left-atrium'],
 [772, 787, 'av'],
 [787, 799, 'his'],
 [799, 811, 'septal'],
 [811, 820, 'apex'],
 [820, 835, 'walls'],
 [883, 949, 'recovery'],
];

export function pulseFrame(elapsed) {
 const x = 700 + (Math.max(0,elapsed) % PULSE_MS) * 300 / PULSE_MS;
 const phase = phases.find(([start,end]) => x >= start && x < end);
 const fraction = phase ? (x - phase[0]) / (phase[1] - phase[0]) : 0;
 return {
  width:x-700,
  stage:phase?.[2] ?? null,
  intensity:phase ? Math.min(1, fraction * 7, (1 - fraction) * 6) : 0,
  recoveryY:272 - 147 * fraction,
 };
}
