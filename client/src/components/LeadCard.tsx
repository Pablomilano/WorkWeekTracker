import { formatDistanceToNow, differenceInHours } from 'date-fns'
import { Phone, Mail, Clock, AlertTriangle, DollarSign } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Lead, PipelineStage, SOURCE_LABELS } from '@/types'
import { cn } from '@/lib/utils'

export function stageBadgeVariant(stage: PipelineStage): 'default' | 'secondary' | 'success' | 'destructive' | 'warning' | 'info' | 'purple' | 'outline' {
  switch (stage) {
    case 'new_lead': return 'info'
    case 'contacted': return 'secondary'
    case 'test_drive': return 'purple'
    case 'quote_sent': return 'warning'
    case 'negotiation': return 'default'
    case 'closed_won': return 'success'
    case 'closed_lost': return 'destructive'
  }
}

interface Props {
  lead: Lead
  onClick: () => void
}

export function LeadCard({ lead, onClick }: Props) {
  const hoursSinceActivity = differenceInHours(new Date(), new Date(lead.lastActivityAt))
  const isOverdue = hoursSinceActivity >= 48 && lead.stage !== 'closed_won' && lead.stage !== 'closed_lost'
  const isWarning = hoursSinceActivity >= 24 && hoursSinceActivity < 48 && lead.stage !== 'closed_won' && lead.stage !== 'closed_lost'

  return (
    <div
      onClick={onClick}
      className={cn(
        'bg-card rounded-lg border p-3 cursor-pointer hover:shadow-md transition-shadow space-y-2',
        isOverdue && 'border-red-300 bg-red-50',
        isWarning && 'border-amber-300 bg-amber-50'
      )}
    >
      <div className="flex items-start justify-between gap-1">
        <p className="font-medium text-sm leading-tight">{lead.customerName}</p>
        {isOverdue && <AlertTriangle className="h-3.5 w-3.5 text-red-500 shrink-0 mt-0.5" />}
      </div>

      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <span className="font-medium text-foreground">{lead.model}</span>
        {lead.budget && (
          <>
            <span>·</span>
            <DollarSign className="h-3 w-3" />
            <span>{(lead.budget / 1000).toFixed(0)}k</span>
          </>
        )}
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        <Badge variant="outline" className="text-xs px-1.5 py-0">{SOURCE_LABELS[lead.source]}</Badge>
        <span className="text-xs text-muted-foreground">→ {lead.assignedTo.split(' ')[0]}</span>
      </div>

      {lead.phone && (
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Phone className="h-3 w-3" />
          <span>{lead.phone}</span>
        </div>
      )}

      <div className={cn('flex items-center gap-1 text-xs', isOverdue ? 'text-red-600' : isWarning ? 'text-amber-600' : 'text-muted-foreground')}>
        <Clock className="h-3 w-3" />
        <span>
          {isOverdue ? 'Overdue: ' : ''}
          {formatDistanceToNow(new Date(lead.lastActivityAt), { addSuffix: true })}
        </span>
      </div>
    </div>
  )
}
