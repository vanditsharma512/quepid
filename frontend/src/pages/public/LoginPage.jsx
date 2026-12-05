import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import { User, Users, Building2, ShieldCheck, Info } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Field, Input } from '@/components/ui/form-controls'
import { Logo } from '@/components/common'
import { ROLES, useAuth } from '@/context/AuthContext'

import { cn } from '@/lib/utils'

const ROLE_ICONS = { customer: User, staff: Users, admin: Building2, superadmin: ShieldCheck }

const schema = z.object({
  name: z.string().optional(),
  email: z.string().trim().min(1, 'Enter your email').email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
})

export function LoginPage() {
  const [params] = useSearchParams()
  const signup = params.get('mode') === 'signup'
  const [role, setRole] = useState(params.get('mode')==='business'?'admin':params.get('mode')==='signup'?'customer':params.get('role') && ROLES.some((r) => r.key === params.get('role')) ? params.get('role') : 'customer')
  const { signIn } = useAuth()
  const [failure,setFailure]=useState('')
  const [orgName,setOrgName]=useState('')
  const [category,setCategory]=useState('general')
  const business=params.get('mode')==='business'
  const registering=signup||business
  useEffect(()=>{if(business)setRole('admin');else if(signup)setRole('customer')},[business,signup])
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { name: '', email: '', password: '' } })

  const pickRole = (r) => {
    setRole(r)
    setFailure('')
  }

  const onSubmit=async(values)=>{setFailure('');try{if(registering&&(!values.name?.trim()||values.password.length<10))throw Error('Name and at least 10 password characters are required.');const actual=await signIn(business?{...values,organization:{name:orgName,category}}:values,business?'register-organization':signup?'register':'login');const home=ROLES.find(r=>r.key===actual).home;const next=params.get('next');navigate(next&&(next===home||next.startsWith(home+'/'))?next:home,{replace:true})}catch(e){setFailure(e.message)}}

  return (
    <div className="mx-auto grid max-w-5xl items-start gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1fr_1.05fr]">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
        <h1 className="text-[28px] font-semibold tracking-tight text-ink-900">{business ? 'Register your establishment' : signup ? 'Create your account' : 'Welcome back'}</h1>
        <p className="mt-2 text-[15px] text-ink-500">Choose your workspace. Your actual access is determined by your account.</p>
        <div role="radiogroup" aria-label="Role" className="mt-8 grid gap-3">
          {ROLES.filter(r=>!registering||r.key===(business?'admin':'customer')).map((r) => {
            const Icon = ROLE_ICONS[r.key]
            const active = r.key === role
            return (
              <button
                key={r.key}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => pickRole(r.key)}
                className={cn(
                  'flex items-center gap-4 rounded-xl border bg-surface px-4 py-3.5 text-left transition-[border-color,box-shadow]',
                  active ? 'border-brand-600 focus-glow' : 'border-ink-200 hover:border-ink-300',
                )}
              >
                <span className={cn('grid size-10 place-items-center rounded-lg', active ? 'bg-brand-700 text-white' : 'bg-ink-100 text-ink-600')}>
                  <Icon className="size-5" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-ink-900">{r.label}</span>
                  <span className="block text-[13px] text-ink-500">{r.description}</span>
                </span>
              </button>
            )
          })}
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.05 }}>
        <Card className="p-6 sm:p-8">
          <Logo to="/" />
          <form className="mt-8 space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
            {registering && (
              <Field label="Full name" required>
                {(p) => <Input {...p} {...register('name')} autoComplete="name" placeholder="Your name" />}
              </Field>
            )}
            <Field label="Email" error={errors.email?.message} required>
              {(p) => <Input {...p} type="email" autoComplete="email" {...register('email')} />}
            </Field>
            <Field label="Password" error={errors.password?.message} required>
              {(p) => <Input {...p} type="password" autoComplete={registering ? 'new-password' : 'current-password'} {...register('password')} />}
            </Field>
            {business&&<><Field label="Establishment name" required>{p=><Input {...p} required value={orgName} onChange={e=>setOrgName(e.target.value)}/>}</Field><Field label="Category">{p=><select {...p} className="w-full rounded-lg border border-ink-200 p-2" value={category} onChange={e=>setCategory(e.target.value)}>{['general','hospital','restaurant','bank'].map(x=><option key={x}>{x}</option>)}</select>}</Field></>}
            {failure&&<p role="alert" className="text-sm text-danger-700">{failure}</p>}
            <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
              {business?'Register organization':signup?'Create customer account':'Sign in'}
            </Button>
          </form>
          <div className="mt-6 flex gap-2.5 rounded-xl bg-ink-50 px-4 py-3 text-[13px] text-ink-600">
            <Info className="mt-0.5 size-4 shrink-0 text-ink-400" />
            <p>Your account permissions are determined by the server. Staff accounts are created by organization administrators.</p>
          </div>
          <p className="mt-6 text-center text-sm text-ink-500">
            <Link to="/login?mode=signup" className="text-brand-700 hover:underline">Create customer account</Link> · <Link to="/login?mode=business" className="text-brand-700 hover:underline">Register a business</Link> · <Link to="/login" className="text-brand-700 hover:underline">Sign in</Link><br/>Just need a token?{' '}
            <Link to="/join" className="font-medium text-brand-700 hover:underline">
              Join as a guest
            </Link>
          </p>
        </Card>
      </motion.div>
    </div>
  )
}
