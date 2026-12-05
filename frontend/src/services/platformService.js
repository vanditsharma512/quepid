import {markRead,notificationList} from './live'
export const platformService={notifications:notificationList,markRead:(_recipients,ids)=>markRead(ids)}
