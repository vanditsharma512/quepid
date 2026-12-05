import crypto from 'node:crypto';
export const id=()=>crypto.randomUUID();
export const now=()=>new Date().toISOString();
export const plus=(iso,min)=>new Date(Date.parse(iso)+min*60000).toISOString();
export const mins=(a,b)=>Math.max(0,(Date.parse(a)-Date.parse(b))/60000);
export const sha=s=>crypto.createHash('sha256').update(String(s)).digest('hex');
export const random=()=>crypto.randomBytes(32).toString('base64url');
export class ApiError extends Error{constructor(status,code,message){super(message);Object.assign(this,{status,code});}}
export const fail=(status,code,message)=>{throw new ApiError(status,code,message);};
export function check(ok,message='Invalid input',status=400,code='VALIDATION'){if(!ok)fail(status,code,message);}
export const conflict=(ok,msg)=>check(ok,msg,409,'CONFLICT');
export function str(v,name,max=120){check(typeof v==='string'&&v.trim().length>0&&v.trim().length<=max,`${name} must be a nonempty string (max ${max})`);return v.trim();}
export function num(v,name,min,max,integer=true){check(typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max&&(!integer||Number.isInteger(v)),`${name} must be ${min}–${max}`);return v;}
export function bool(v,name){check(typeof v==='boolean',`${name} must be boolean`);return v;}
export function choice(v,options,name){check(options.includes(v),`${name} must be one of ${options.join(', ')}`);return v;}
export function obj(v,name='body'){check(v&&typeof v==='object'&&!Array.isArray(v),`${name} must be an object`);return v;}
export function get(s,c,k){const r=s[c].find(x=>x.id===k);if(!r)fail(404,'NOT_FOUND',`${c} record not found`);return r;}
export function add(s,c,v){const r={id:id(),createdAt:now(),...v};s[c].push(r);return r;}
export const terminal=new Set(['completed','cancelled','no_show','expired','transferred']);
export const active=t=>!terminal.has(t.status);
export function localParts(date,timezone){const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23',weekday:'short'}).formatToParts(new Date(date)).map(x=>[x.type,x.value]));return {date:`${parts.year}-${parts.month}-${parts.day}`,minute:Number(parts.hour)*60+Number(parts.minute),hour:Number(parts.hour),weekday:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].indexOf(parts.weekday)};}
export const clock=s=>{check(typeof s==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(s),'Time must be HH:MM');const [h,m]=s.split(':').map(Number);return h*60+m;};
export function validDate(v){check(typeof v==='string'&&Number.isFinite(Date.parse(v))&&/T.*(Z|[+-]\d\d:\d\d)$/.test(v),'Use ISO date/time with timezone');return new Date(v).toISOString();}
export const cleanUser=({passwordHash,...rest})=>rest;
export const cleanToken=({guestHash,contactHash,checkInHash,checkInExpiresAt,...rest})=>rest;
