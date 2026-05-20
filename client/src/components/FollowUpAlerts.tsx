import { differenceInHours, formatDistanceToNow } from 'date-fns'
import { AlertTriangle, Clock, ChevronRight } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Lead, STAGE_LABELS } from '@/types'
import { cn } from '@/lib/utils'

interface Props {
  leads: Lead[]
  onSelectLead: (lead: Lead) => void
}

export function FollowUpAlerts({ leads, onSelectLead }: Props) {
  const active = leads.filter((l) => l.stage !== 'closed_won' && l.stage !== 'closed_lost')

  const overdue = active
    .filter((l) => differenceInHours(new Date(), new Date(l.lastActivityAt)) >= 48)
    .sort((a, b) => new Date(a.lastActivityAt).getTime() - new Date(b.lastActivityAt).getTime())

  const dueSoon = active
    .filter((l) => {
      const h = differenceInHours(new Date(), new Date(l.lastActivityAt))
      return h >= 24 && h < 48
    })
    .sort((a, b) => new Date(a.lastActivityAt).getTime() - new Date(b.lastActivityAt).getTime())

  const upToDate = active
    .filter((l) => differenceInHours(new Date(), new Date(l.lastActivityAt)) < 24)
    .sort((a, b) => new Date(b.lastActivityAt).getTime() - new Date(a.lastActivityAt).getTime())

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-4 pb-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-500" />
              <div>
                <p className="text-2xl font-bold text-red-700">{overdue.length}</p>
                <p className="text-xs text-red-600">Overdue (&gt;48h)</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="pt-4 pb-3">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-amber-500" />
              <div>
                <p className="text-2xl font-bold text-amber-700">{dueSoon.length}</p>
                <p className="text-xs text-amber-600">Due soon (24–48h)</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-green-200 bg-green-50">
          <CardContent className="pt-4 pb-3">
            <div className="flex items-center gap-2">
              <div className="h-5 w-5 rounded-full bg-green-500 flex items-center justify-center">
                <span className="text-white text-xs font-bold">✓</span>
              </div>
              <div>
                <p className="text-2xl font-bold text-green-700">{upToDate.length}</p>
                <p className="text-xs text-green-600">Up to date (&lt;24h)</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {overdue.length > 0 && (
        <AlertSection
          title="Overdue — Contact Now"
          leads={overdue}
          variant="overdue"
          onSelect={onSelectLead}
        />
      )}
      {dueSoon.length > 0 && (
        <AlertSection
          title="Follow Up Soon"
          leads={dueSoon}
          variant="warning"
          onSelect={onSelectLead}
        />
      )}
      {upToDate.length > 0 && (
        <AlertSection
          title="Up to Date"
          leads={upToDate}
          variant="ok"
          onSelect={onSelectLead}
        />
      )}
    </div>
  )
}

function AlertSection({
  title,
  leads,
  variant,
  onSelect,
}: {
  title: string
  leads: Lead[]
  variant: 'overdue' | 'warning' | 'ok'
  onSelect: (l: Lead) => void
}) {
  return (
    <Card className={cn(variant === 'overdue' && 'border-red-200', variant === 'warning' && 'border-amber-200')}>
      <CardHeader className="pb-2">
        <CardTitle className={cn('text-sm', variant === 'overdue' && 'text-red-700', variant === 'warning' && 'text-amber-700')}>
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {leads.map((lead) => {
          const hours = differenceInHours(new Date(), new Date(lead.lastActivityAt))
          return (
            <div
              key={lead.id}
              onClick={() => onSelect(lead)}
              className={cn(
                'flex items-center justify-between p-2.5 rounded-lg cursor-pointer hover:bg-muted/60 transition-colors border',
                variant === 'overdue' && 'border-red-100 bg-red-50/50',
                variant === 'warning' && 'border-amber-100 bg-amber-50/50',
                variant === 'ok' && 'border-transparent'
              )}
            >
              <div className="min-w-0 flex-1">
                <p className="font-medium text-sm">{lead.customerName}</p>
                <p className="text-xs text-muted-foreground">
                  {lead.model} · {STAGE_LABELS[lead.stage]} · {lead.assignedTo.split(' ')[0]}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className={cn('text-xs font-medium', variant === 'overdue' && 'text-red-600', variant === 'warning' && 'text-amber-600', variant === 'ok' && 'text-green-600')}>
                  {hours < 1 ? 'just now' : formatDistanceToNow(new Date(lead.lastActivityAt), { addSuffix: true })}
                </span>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
