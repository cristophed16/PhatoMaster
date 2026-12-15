import {isMissedAttempt as missed,reasonFor} from './errorReasons.js';
import {accountTimeZone} from './accountTime.js';

/** A derived practice queue, not a second source of truth for attempts or FSRS. */
export const ERROR_REVIEW_GAPS = Object.freeze([1, 3, 7, 14]);
const DAY_MS = 86400000;
const formats = new Map();

export function reviewDay(at = new Date(), timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone) {
 const date = new Date(at);
 if (!Number.isFinite(date.getTime())) return null;
 if (!formats.has(timeZone)) formats.set(timeZone, new Intl.DateTimeFormat('en', {
  timeZone, calendar: 'gregory', numberingSystem: 'latn', year: 'numeric', month: '2-digit', day: '2-digit',
 }));
 const parts = Object.fromEntries(formats.get(timeZone).formatToParts(date).map(({type,value}) => [type,value]));
 return parts.year+'-'+parts.month+'-'+parts.day;
}

// Add to a date on an abstract Gregorian calendar; an overnight offset change is immaterial.
function plusDays(day, days) {
 return new Date(Date.parse(day+'T00:00:00Z')+days*DAY_MS).toISOString().slice(0,10);
}

export function errorReviewDayLabel(day, opts = {day:'numeric',month:'short'}) {
 return day ? new Intl.DateTimeFormat('es-PE', {...opts,timeZone:'UTC'}).format(new Date(day+'T00:00:00Z')) : '';
}

const cleanCorrect = a => a.correct === true && !missed(a) && a.written !== 'partial';
const rank = (a,b) => b.misses-a.misses || b.lastMissAt-a.lastMissAt || a.id.localeCompare(b.id);
// A miss the student was very sure about is a misconception, not a gap: review it first.
const firstConfident = (a,b) => Number(b.confidentMiss)-Number(a.confidentMiss);
const dueOrder = (a,b) => firstConfident(a,b) || Number(b.misses>1)-Number(a.misses>1) || a.dueDay.localeCompare(b.dueDay) || rank(a,b);
// Same signal as the Garden: a retrospective "verySure", else a declared probability of at least 80 %.
export const isConfidentMiss = a => {
 const level=a?.retrospectiveConfidence;
 if(['hesitant','sure','verySure'].includes(level))return level==='verySure';
 return Number.isFinite(a?.confidence)&&a.confidence>=80;
};

// observe(row, {before, attempt, timestamp}) runs after each attempt changes a row, in history order.
// before: null for a new row, otherwise whether the row had completed its cycle. Read-only.
export function getErrorBank(data, {now = new Date(), timeZone, observe} = {}) {
 timeZone ??= accountTimeZone(data);
 const today = reviewDay(now,timeZone), nowMs = new Date(now).getTime();
 const questions = new Map((data.questions || []).map(q => [q.id,q]));
 const attempts = new Map();
 for (const a of data.attempts || []) {
  const timestamp = Date.parse(a.at);
  if (questions.has(a.questionId) && Number.isFinite(timestamp) && timestamp <= nowMs) {
   const prev = attempts.get(a.id);
   // Sync deduplicates attempts too. For a malformed legacy duplicate, don't hide a miss.
   if (!prev || (!missed(prev.attempt) && missed(a))) attempts.set(a.id,{attempt:a,timestamp});
  }
 }
 const entries = new Map();
 for (const {attempt:a,timestamp} of [...attempts.values()].sort((a,b) => a.timestamp-b.timestamp ||
  Number(missed(a.attempt))-Number(missed(b.attempt)) || String(a.attempt.id).localeCompare(String(b.attempt.id)))) {
  if (!missed(a) && !cleanCorrect(a)) continue;
  let row = entries.get(a.questionId);
  if (!row && !missed(a)) continue;
  const day = reviewDay(timestamp,timeZone);
  const before = row ? row.dueDay === null : null;
  if (missed(a)) {
   const reason=reasonFor(a),reasonCounts={...row?.reasonCounts};
   if(reason)reasonCounts[reason]=(reasonCounts[reason]||0)+1;
   row = {...row,id:a.questionId,question:questions.get(a.questionId), misses:(row?.misses || 0)+1,
    lastMissDay:day,lastMissAt:timestamp,lastMissId:a.id,lastReason:reason,reasonCounts,todayRetried:false,
    confidentMiss:isConfidentMiss(a),
    streak:0,dueDay:plusDays(day, ERROR_REVIEW_GAPS[0])};
   entries.set(a.questionId,row);
   observe?.(row,{before,attempt:a,timestamp});
   continue;
  }
  if (day === row.lastMissDay) row.todayRetried = true;
  if (row.dueDay && day >= row.dueDay) {
   row.streak++;
   row.dueDay = row.streak < ERROR_REVIEW_GAPS.length ? plusDays(day,ERROR_REVIEW_GAPS[row.streak]) : null;
   observe?.(row,{before,attempt:a,timestamp});
  }
 }
 const records = [...entries.values()].sort(rank);
 return {
  today,
  todayErrors:records.filter(r => r.lastMissDay === today && !r.todayRetried).sort((a,b) => firstConfident(a,b) || rank(a,b)),
  todayCorrected:records.filter(r => r.lastMissDay === today && r.todayRetried),
  due:records.filter(r => r.dueDay && r.dueDay <= today).sort(dueOrder),
  scheduled:records.filter(r => r.dueDay && r.dueDay > today).sort((a,b) => a.dueDay.localeCompare(b.dueDay) || rank(a,b)),
  frequent:records.filter(r => r.misses > 1),
  // Pending misconceptions: due or missed today, last missed while very sure.
  confident:records.filter(r => r.confidentMiss && r.dueDay && (r.dueDay <= today || (r.lastMissDay === today && !r.todayRetried))).sort(firstConfident),
  records,
 };
}

export function errorBankQueue(bank, {kind = 'due', questionId = null, limit = 10} = {}) {
 const pool = kind === 'today' ? bank.todayErrors
  : kind === 'due' ? bank.due
  : kind === 'frequent' ? bank.frequent
  : kind === 'confident' ? bank.confident || []
  : kind === 'all' ? bank.records
  : [];
 return pool.filter(r => questionId === null || r.id === questionId).slice(0,Math.max(0,limit)).map(r => r.id);
}
