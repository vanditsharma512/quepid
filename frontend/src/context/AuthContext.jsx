import {createContext,useContext,useEffect,useState,useCallback} from 'react'
import {useQueryClient} from '@tanstack/react-query'
import {http,setAuthToken} from '@/services/apiClient'
const AuthContext=createContext(null),KEY='quepid.auth.v03'
export const ROLES=[{key:'customer',label:'Customer',home:'/app',description:'Join queues and track tokens'},{key:'staff',label:'Staff',home:'/staff',description:'Run the live queue console'},{key:'admin',label:'Organization admin',home:'/admin',description:'Configure queues and view analytics'},{key:'superadmin',label:'Platform super admin',home:'/platform',description:'Approve organizations'}]
const roleFor=r=>({org_admin:'admin',super_admin:'superadmin',customer:'customer',staff:'staff'})[r]
export function AuthProvider({children}){
 const qc=useQueryClient(),[user,setUser]=useState(null),[loading,setLoading]=useState(true),[accessToken,setAccessToken]=useState(null)
 const clear=useCallback(()=>{setAuthToken(null);setAccessToken(null);setUser(null);sessionStorage.removeItem(KEY);qc.clear()},[qc])
 useEffect(()=>{let alive=true;const saved=sessionStorage.getItem(KEY);if(!saved){setLoading(false);return}setAuthToken(saved);http.get('/auth/me').then(u=>{if(alive){setUser(u);setAccessToken(saved)}}).catch(()=>{if(alive)clear()}).finally(()=>{if(alive)setLoading(false)});return()=>{alive=false}},[clear])
 useEffect(()=>{window.addEventListener('quepid:session-expired',clear);return()=>window.removeEventListener('quepid:session-expired',clear)},[clear])
 const signIn=async(values,mode='login')=>{const result=await http.post('/auth/'+mode,values,{anonymous:true});qc.clear();setAuthToken(result.accessToken);setAccessToken(result.accessToken);sessionStorage.setItem(KEY,result.accessToken);setUser(result.user);return roleFor(result.user.role)}
 const signOut=async()=>{try{await http.post('/auth/logout')}finally{clear()}}
 const role=roleFor(user?.role)
 return <AuthContext.Provider value={{user,role,accessToken,loading,signIn,signOut,recipientIds:user?[user.id]:[],roleMeta:ROLES.find(r=>r.key===role)}}>{children}</AuthContext.Provider>
}
export function useAuth(){return useContext(AuthContext)}
