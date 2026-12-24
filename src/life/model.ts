export type RecordKind = 'water' | 'workout' | 'task' | 'settings' | 'plan';
export interface LifeRecord { id: string; kind: RecordKind; date: string; value: Record<string, unknown>; }
export const dayKey = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
export function shiftDay(delta: number, from = new Date()) { const d = new Date(from); d.setDate(d.getDate()+delta); return dayKey(d); }
export function waterTotal(records: LifeRecord[], date: string) { return records.filter(r=>r.kind==='water'&&r.date===date).reduce((s,r)=>s+Number(r.value.oz||0),0); }
export function waterGoal(records: LifeRecord[]) { return Math.max(8, Number(records.find(r=>r.id==='hydration-goal')?.value.oz)||80); }
export function pendingTasks(records: LifeRecord[], date: string) { return records.filter(r=>r.kind==='task'&&r.date<=date&&!r.value.done).sort((a,b)=>a.date.localeCompare(b.date)||String(a.value.time??'').localeCompare(String(b.value.time??''))); }
export function weeklyWorkouts(records: LifeRecord[], now = new Date()) { const start=shiftDay(-6,now); return new Set(records.filter(r=>r.kind==='workout'&&r.date>=start&&r.date<=dayKey(now)).map(r=>r.date)).size; }
export function workoutPRs(records: LifeRecord[]) { const prs=new Map<string,number>(); for(const r of records.filter(x=>x.kind==='workout')) {const name=String(r.value.exercise||'').trim();if(name)prs.set(name,Math.max(prs.get(name)||0,Number(r.value.weight||0)));} return [...prs.entries()].sort((a,b)=>b[1]-a[1]); }
export function newRecord(kind: RecordKind, date: string, value: Record<string,unknown>): LifeRecord { return {id:crypto.randomUUID(),kind,date,value}; }
export const sortRecent = (a:LifeRecord,b:LifeRecord) => b.date.localeCompare(a.date)||String(b.value.created??'').localeCompare(String(a.value.created??''));
