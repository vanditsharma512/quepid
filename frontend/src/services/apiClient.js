import { config } from '@/config/env'
export class ApiError extends Error { constructor(message,status,code){super(message);this.status=status;this.code=code;} }
let authToken=null
export const setAuthToken=t=>{authToken=t}
export const getAuthToken=()=>authToken
export async function request(path,{method='GET',body,guest,idempotencyKey,signal,anonymous=false}={}){
 const headers={Accept:'application/json'}
 if(body!==undefined)headers['Content-Type']='application/json'
 if(authToken&&!anonymous)headers.Authorization=`Bearer ${authToken}`
 if(guest)headers['X-Guest-Token']=guest
 if(idempotencyKey)headers['Idempotency-Key']=idempotencyKey
 let res;try{res=await fetch(`${config.apiUrl}${path}`,{method,headers,body:body===undefined?undefined:JSON.stringify(body),signal})}catch(e){if(e.name==='AbortError')throw e;throw new ApiError('Cannot reach Quepid. Check the Node.js server.',0,'network')}
 const result=await res.json().catch(()=>null)
 if(!res.ok||!result?.ok){if(res.status===401&&authToken&&!anonymous&&path!=='/auth/login'&&path!=='/auth/register')window.dispatchEvent(new Event('quepid:session-expired'));throw new ApiError(result?.error?.message||`Request failed (${res.status})`,res.status,result?.error?.code)}
 return result.data
}
export const http={get:(p,o)=>request(p,o),post:(p,body={},o)=>request(p,{...o,method:'POST',body}),patch:(p,body,o)=>request(p,{...o,method:'PATCH',body})}
export const qs=params=>{const s=new URLSearchParams(Object.entries(params||{}).filter(([,v])=>v!==undefined&&v!==null&&v!==''&&v!=='all')).toString();return s?'?'+s:''}
