import {useNavigate} from 'react-router-dom'
import {ChevronDown,LogOut} from 'lucide-react'
import {Dropdown,MenuItem} from '@/components/ui/misc'
import {useAuth} from '@/context/AuthContext'
import {initials} from '@/lib/utils'
export function RoleSwitcher(){const {user,roleMeta,signOut}=useAuth(),nav=useNavigate();if(!user)return null;return <Dropdown width="w-64" trigger={({toggle})=><button onClick={toggle} className="flex items-center gap-2 rounded-lg p-1 hover:bg-ink-100"><span className="grid size-8 place-items-center rounded-full bg-ink-900 text-xs text-white">{initials(user.name)}</span><span className="hidden text-left md:block"><span className="block text-sm font-medium">{user.name}</span><span className="block text-xs text-ink-500">{roleMeta?.label}</span></span><ChevronDown className="size-4"/></button>}>{({close})=><><p className="p-3 text-xs text-ink-500">{user.email}</p><MenuItem icon={LogOut} onClick={async()=>{close();try{await signOut()}catch{}nav('/login')}}>Sign out / change account</MenuItem></>}</Dropdown>}
