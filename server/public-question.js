// Universal bank questions (ENAM, CRIMED) have stable ids and may hold a public discussion.
// Imported questions get random ids and are never public.
const PUBLIC_QID=/^(?:enam-[a-f0-9]{32}|crimed-2026-[a-z]{1,8}-\d{1,4})$/;
export const isPublicQuestion=qid=>typeof qid==='string'&&PUBLIC_QID.test(qid);
