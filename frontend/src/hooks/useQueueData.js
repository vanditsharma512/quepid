import {useQuery} from '@tanstack/react-query'
import * as live from '@/services/live'
export const useLive=(key,fn,opts={})=>useQuery({queryKey:Array.isArray(key)?key:[key],queryFn:fn,refetchInterval:8000,refetchIntervalInBackground:false,...opts})
export const useCategories=()=>useLive('categories',live.categories,{staleTime:60000,refetchInterval:false})
export const useQueues=(filter,opts={})=>useLive(['queues',filter||{}],()=>live.queues(filter),opts)
export const useNotifications=(ids)=>useLive(['customer-notifications',ids],live.notificationList,{enabled:!!ids?.length})
