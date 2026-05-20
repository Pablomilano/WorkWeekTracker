import { Lead, PipelineStage, STAGE_LABELS, STAGE_ORDER } from '@/types'
import { LeadCard } from './LeadCard'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

const STAGE_COLORS: Record<PipelineStage, string> = {
  new_lead: 'border-t-blue-400',
  contacted: 'border-t-slate-400',
  test_drive: 'border-t-purple-400',
  quote_sent: 'border-t-amber-400',
  negotiation: 'border-t-orange-500',
  closed_won: 'border-t-green-500',
  closed_lost: 'border-t-red-400',
}

interface Props {
  leads: Lead[]
  onSelectLead: (lead: Lead) => void
  filterSalesperson: string
}

export function KanbanBoard({ leads, onSelectLead, filterSalesperson }: Props) {
  const filtered = filterSalesperson ? leads.filter((l) => l.assignedTo === filterSalesperson) : leads

  const byStage = (stage: PipelineStage) => filtered.filter((l) => l.stage === stage)

  return (
    <div className="flex gap-3 overflow-x-auto pb-4 min-h-[calc(100vh-220px)]">
      {STAGE_ORDER.map((stage) => {
        const cards = byStage(stage)
        return (
          <div
            key={stage}
            className={cn(
              'flex flex-col min-w-[220px] max-w-[240px] bg-muted/40 rounded-xl border-t-4',
              STAGE_COLORS[stage]
            )}
          >
            {/* Column header */}
            <div className="px-3 py-2.5 flex items-center justify-between">
              <span className="text-sm font-semibold">{STAGE_LABELS[stage]}</span>
              <Badge variant="outline" className="text-xs h-5 px-1.5">
                {cards.length}
              </Badge>
            </div>

            {/* Cards */}
            <div className="flex-1 px-2 pb-2 space-y-2 overflow-y-auto">
              {cards.length === 0 && (
                <div className="flex items-center justify-center h-16 text-xs text-muted-foreground border-2 border-dashed rounded-lg">
                  No leads
                </div>
              )}
              {cards.map((lead) => (
                <LeadCard key={lead.id} lead={lead} onClick={() => onSelectLead(lead)} />
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
