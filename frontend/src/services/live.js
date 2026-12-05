import {http,qs} from './apiClient'
import {CATEGORIES} from '@/data/catalog'
const guestKey=id=>`quepid.guest.${id}`
export const getGuest=id=>sessionStorage.getItem(guestKey(id))||''
export const rememberGuest=(id,secret)=>{if(secret)sessionStorage.setItem(guestKey(id),secret)}
export const guestOpts=id=>({guest:getGuest(id),anonymous:!!getGuest(id)})
export const tokenView=t=>({...t,queue:{...t.queue,template:t.category==='hospital'?'hospital':t.category==='restaurant'&&t.service?.key==='dining'?'restaurant':'general'},prediction:t.prediction?{...t.prediction,ahead:t.peopleAhead,updatedAt:t.prediction.asOf}:null})
const queueView=(q,o,b)=>({...q,organization:o,branch:b,template:q.category==='hospital'?'hospital':q.category==='restaurant'&&q.services?.some(s=>s.key==='dining')?'restaurant':'general',remoteJoining:q.allowRemote,estimate:q.prediction,stats:{waiting:q.waiting,activeResources:q.availableResources},description:q.services?.map(s=>s.name).join(', ')})
export const categories=async()=> (await http.get('/categories')).map(c=>({...CATEGORIES.find(x=>x.key===c.key),...c,enabled:true}))
export const organizations=category=>http.get('/organizations'+qs({category}))
export const queues=async(filter={})=> (await organizations(filter.category)).flatMap(o=>o.branches.filter(b=>!filter.branchId||b.id===filter.branchId).flatMap(b=>b.queues.map(q=>queueView(q,{id:o.id,name:o.name,category:o.category,description:o.description},b)))).filter(q=>!filter.organizationId||q.organizationId===filter.organizationId)
export const getQueue=async id=>{const q=await http.get(`/queues/${id}/status`);const o=await http.get(`/organizations/${q.organizationId}`);const b=o.branches.find(x=>x.id===q.branchId);return queueView(q,{id:o.id,name:o.name,category:o.category},b)}
export const getToken=async id=>{const t=tokenView(await http.get(`/tokens/${id}`,guestOpts(id)));if(t.transferredTo&&getGuest(id))rememberGuest(t.transferredTo,getGuest(id));return t}
export const join=async(id,payload,key,anonymous=false)=>{const result=await http.post(`/queues/${id}/join`,payload,{idempotencyKey:key,anonymous});rememberGuest(result.token.id,result.guestCredential);return result}
export const tokenAction=(id,action,body={})=>http.post(`/tokens/${id}/${action}`,body,guestOpts(id))
export const tokenEvents=id=>http.get(`/tokens/${id}/events`,guestOpts(id))
export const tokenNotifications=id=>http.get(`/tokens/${id}/notifications`,guestOpts(id))
export const notificationView=n=>({...n,title:n.message||n.type,body:'',at:n.timestamp,read:n.status==='read'})
export const appointments=(id)=>http.get(id?`/staff/queues/${id}/appointments`:'/customer/appointments')
export const availability=({queueId,serviceId,resourceId,from,metadata,count=100})=>http.get('/appointments/availability'+qs({queueId,serviceId,resourceId,from,count,metadata:JSON.stringify(metadata||{})}))
export const staffQueues=()=>http.get('/staff/queues')
export const dashboard=id=>http.get(`/staff/queues/${id}/dashboard`)
export const orgConfig=id=>http.get(`/admin/organizations/${id}/config`)
export const notificationList=async()=> (await http.get('/customer/notifications')).map(notificationView)
export const markRead=ids=>http.post('/customer/notifications/read',{ids})
// Resolve a branch-local date/time to an ISO instant without assuming browser timezone.
export function localInstant(date,time,timezone='Asia/Kolkata'){
 const target=Date.parse(`${date}T${time}:00Z`);let guess=target
 const fmt=new Intl.DateTimeFormat('en-CA',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'})
 for(let i=0;i<3;i++){const p=Object.fromEntries(fmt.formatToParts(new Date(guess)).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));const actual=Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}Z`);guess+=target-actual}
 return new Date(guess).toISOString()
}
export function branchDate(date,timezone='Asia/Kolkata'){const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(date)).map(x=>[x.type,x.value]));return `${p.year}-${p.month}-${p.day}`}
export function branchTime(date,timezone='Asia/Kolkata'){return new Intl.DateTimeFormat('en-IN',{timeZone:timezone,dateStyle:'medium',timeStyle:'short'}).format(new Date(date))}

export async function dayAvailability(search,step,timezone,date){const out=[];let from=search.from;for(let i=0;i<15&&branchDate(from,timezone)===date;i++){const batch=await availability({...search,from,count:100});out.push(...batch);if(!batch.length)break;from=new Date(Date.parse(batch.at(-1).start)+step*60000).toISOString()}return out.filter(x=>branchDate(x.start,timezone)===date)}
