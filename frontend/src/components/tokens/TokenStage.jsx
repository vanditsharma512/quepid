import { ServiceBackdrop } from '@/components/common/ServiceBackdrop'
import { TokenTicket } from './TokenTicket'
import { cn } from '@/lib/utils'

/**
 * A token presented on its service's animated stage: soft glow + the
 * service animation (ECG, steam, rising bars, clock rings) behind the ticket.
 */
export function TokenStage({ token, className, size = 'lg' }) {
  const category = token.category || token.organization?.category
  return (
    <div className={cn('relative isolate', className)}>
      <div aria-hidden="true" className="pointer-events-none absolute -inset-x-6 -inset-y-16 -z-10 overflow-hidden [mask-image:radial-gradient(62%_62%_at_50%_50%,black_35%,transparent)] sm:-inset-x-12 sm:-inset-y-20">
        <div className="absolute inset-0 bg-[radial-gradient(50%_50%_at_50%_50%,var(--color-brand-200),transparent)] opacity-70" />
        <ServiceBackdrop category={category} tone="light" className="scale-110" />
      </div>
      <TokenTicket token={token} size={size} />
    </div>
  )
}
