import {Navigate,useLocation} from 'react-router-dom'
import {DashboardLayout} from './DashboardLayout'
import {NAV} from '@/routes/navigation'
import {useAuth,ROLES} from '@/context/AuthContext'
export function RequireRole({role,children}){const {role:current,loading}=useAuth(),location=useLocation();if(loading)return <p className="p-8 text-ink-500">Checking session…</p>;if(!current)return <Navigate to={`/login?next=${encodeURIComponent(location.pathname+location.search)}&role=${role}`} replace/>;if(current!==role)return <Navigate to={ROLES.find(r=>r.key===current)?.home||'/'} replace/>;return children}
const Shell=({role})=><RequireRole role={role}><DashboardLayout nav={NAV[role]} contextLabel={NAV[role].label}/></RequireRole>
export const CustomerLayout=()=> <Shell role="customer"/>
export const StaffLayout=()=> <Shell role="staff"/>
export const AdminLayout=()=> <Shell role="admin"/>
export const SuperAdminLayout=()=> <Shell role="superadmin"/>
