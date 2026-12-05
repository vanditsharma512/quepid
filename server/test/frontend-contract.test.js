import test,{before,after} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createApp} from '../src/server.js';
import {JsonStore} from '../src/store.js';
import {demoPassword} from '../src/seed.js';
const moduleUrl=source=>'data:text/javascript;base64,'+Buffer.from(source).toString('base64');
let app,client,live,base,orgs,queue,staff,admin,customer,guest;
const frontend=new URL('../../frontend/src/',import.meta.url);
before(async()=>{
 app=await createApp({storage:'json',store:new JsonStore(null),secret:'test-secret-012345678901234567890123456789',demo:true,scheduler:false,mlUrl:''});
 await new Promise(resolve=>app.server.listen(0,'127.0.0.1',resolve));base='http://127.0.0.1:'+app.server.address().port+'/api';
 const config=moduleUrl(`export const config=${JSON.stringify({apiUrl:base})}`);
 const clientUrl=moduleUrl((await readFile(new URL('services/apiClient.js',frontend),'utf8')).replace('@/config/env',config));
 const liveUrl=moduleUrl((await readFile(new URL('services/live.js',frontend),'utf8')).replace("'./apiClient'",JSON.stringify(clientUrl)).replace('@/data/catalog',new URL('data/catalog.js',frontend).href));
 const memory=new Map();globalThis.sessionStorage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,String(v)),removeItem:k=>memory.delete(k)};globalThis.window=new EventTarget();
 client=await import(clientUrl);live=await import(liveUrl);
 orgs=await live.organizations();queue=(await live.queues({category:'general'}))[0];
 const login=async email=>(await client.http.post('/auth/login',{email,password:demoPassword})).accessToken;
 staff=await login('general.staff@queueless.test');admin=await login('general.admin@queueless.test');customer=await login('customer@queueless.test');
});
after(async()=>{await app?.close()});
test('actual frontend API adapter: discovery, private guest join, stable retry, enriched token and events',async()=>{
 assert.equal((await live.categories()).length,4);assert.ok(queue.services.length);assert.ok(queue.organization.name);assert.ok(queue.branch.timezone);
 assert.equal((await live.getQueue(queue.id)).id,queue.id);
 const payload={joinMethod:'remote',guestName:'Browser Guest',serviceId:queue.services[0].id,travelMinutes:15};
 const first=await live.join(queue.id,payload,'frontend-test-key-123',true);guest=first;const retry=await live.join(queue.id,payload,'frontend-test-key-123',true);
 assert.equal(first.token.id,retry.token.id);assert.equal(live.getGuest(first.token.id),first.guestCredential);
 const t=await live.getToken(first.token.id);assert.equal(t.organization.name,queue.organization.name);assert.equal(t.service.id,payload.serviceId);assert.equal(t.queue.id,queue.id);assert.ok(!('guestHash'in t));
 assert.ok((await live.tokenEvents(t.id)).length);await assert.rejects(client.http.get(`/tokens/${t.id}/events`,{guest:'wrong',anonymous:true}),e=>e.status===404);
 client.setAuthToken(staff);const code=await client.http.post(`/tokens/${t.id}/check-in-code`);assert.equal((await live.tokenAction(t.id,'check-in',{code:code.code})).status,'checked_in');
});
test('staff history, appointment and notification scope; authorized staff can see token, other branch cannot',async()=>{
 client.setAuthToken(staff);const rows=await client.http.get(`/staff/queues/${queue.id}/tokens`);assert.ok(rows.some(t=>t.id===guest.token.id));
 assert.ok(Array.isArray(await live.appointments(queue.id)));assert.ok(Array.isArray(await client.http.get(`/staff/queues/${queue.id}/notifications`)));
 const other=orgs.find(o=>o.category==='bank').branches[0].queues[0].id;for(const p of ['tokens','appointments','notifications'])await assert.rejects(client.http.get(`/staff/queues/${other}/${p}`),e=>e.status===404);
 assert.ok((await live.staffQueues()).every(q=>q.organization.id===queue.organizationId));
});
test('customer notifications read operation is ownership scoped; adapter preserves errors',async()=>{
 client.setAuthToken(customer);const result=await live.join(queue.id,{serviceId:queue.services[0].id,travelMinutes:10},'customer-frontend-key');
 const t=await live.getToken(result.token.id);assert.equal(t.id,result.token.id);
 const notices=await live.notificationList();assert.ok(notices.length>0);await live.markRead(notices.map(n=>n.id));assert.ok((await live.notificationList()).every(n=>n.read));
 const other=await client.http.post('/auth/register',{name:'Other customer',email:'frontend-other@example.test',password:'TestPassword123'});client.setAuthToken(other.accessToken);assert.deepEqual(await live.notificationList(),[]);assert.equal((await live.markRead(notices.map(n=>n.id))).count,0);await assert.rejects(client.http.get(`/tokens/${t.id}/events`),e=>e.status===404);
});
test('queue builder commits linked resources atomically and rejects cross-tenant/invalid input',async()=>{
 client.setAuthToken(admin);const c=await live.orgConfig(queue.organizationId),branch=c.branches[0],svc=c.services.find(s=>s.branchId===branch.id);const payload={queue:{branchId:branch.id,name:'Integrated queue',serviceIds:[svc.id],openTime:'00:00',closeTime:'23:59',bookingCutoffMinutes:0},resources:[{name:'Front desk',type:'counter'}]};
 const built=await client.http.post('/admin/queue-builder',payload);assert.equal(built.resources[0].branchId,branch.id);assert.deepEqual(built.resources[0].serviceIds,[svc.id]);const before=await live.orgConfig(queue.organizationId);
 await assert.rejects(client.http.post('/admin/queue-builder',{...payload,queue:{...payload.queue,name:'Rolled back'},resources:[{name:'First resource',type:'counter'},{name:'Broken resource',type:'invalid'}]}));const after=await live.orgConfig(queue.organizationId);assert.equal(after.queues.length,before.queues.length);assert.equal(after.resources.length,before.resources.length);
 await assert.rejects(live.orgConfig(orgs.find(o=>o.category==='bank').id),e=>e.status===404);
});
