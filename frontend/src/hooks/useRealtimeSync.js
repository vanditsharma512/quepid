import {useEffect,useState} from 'react'
import {useQueryClient} from '@tanstack/react-query'
import {io} from 'socket.io-client'
import {config} from '@/config/env'
import {useAuth} from '@/context/AuthContext'
import {getGuest} from '@/services/live'
import {useLive} from './useQueueData'
import {http} from '@/services/apiClient'
// Public/discovery and global dashboard lists poll; scoped screens also use Socket.IO.
export function useRealtimeSync(){const q=useLive('health',()=>http.get('/health',{anonymous:true}),{retry:false,refetchInterval:10000});return q.isError?'offline':q.data?'polling':'connecting'}
export function useRoom(kind,id){const {accessToken}=useAuth(),qc=useQueryClient(),[status,setStatus]=useState('connecting');useEffect(()=>{if(!id)return;setStatus('connecting');const guestToken=kind==='token'?getGuest(id):undefined;const socket=io(config.socketUrl,{auth:{accessToken:guestToken?undefined:accessToken||undefined},reconnection:true});const update=()=>qc.invalidateQueries({predicate:q=>q.queryKey[0]!=='health'&&q.queryKey[0]!=='categories'});socket.on('connect',()=>{socket.emit('subscribe',{kind,id,guestToken},ack=>{setStatus(ack?.ok===false?'polling':'connected');update()})});socket.on('state:updated',update);socket.on('connect_error',()=>setStatus('polling'));socket.on('disconnect',()=>setStatus('polling'));return()=>socket.disconnect()},[kind,id,accessToken,qc,getGuest(id)]);return status}
