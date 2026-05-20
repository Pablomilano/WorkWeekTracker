import { useState } from 'react'
import { Plus, Kanban, Bell, BarChart3, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { KanbanBoard } from '@/components/KanbanBoard'
import { FollowUpAlerts } from '@/components/FollowUpAlerts'
import { WeeklyScorecard } from '@/components/WeeklyScorecard'
import { AddLeadDialog } from '@/components/AddLeadDialog'
import { LeadDetailDialog } from '@/components/LeadDetailDialog'
import { useLeads } from '@/hooks/useLeads'
import { Lead, SALESPEOPLE, PipelineStage } from '@/types'
import { differenceInHours } from 'date-fns'
import { cn } from '@/lib/utils'

type Tab = 'pipeline' | 'alerts' | 'scorecard'

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'pipeline', label: 'Pipeline', icon: <Kanban className="h-4 w-4" /> },
  { id: 'alerts', label: 'Follow-ups', icon: <Bell className="h-4 w-4" /> },
  { id: 'scorecard', label: 'Scorecard', icon: <BarChart3 className="h-4 w-4" /> },
]

export default function App() {
  const { leads, addLead, moveStage, addNote, resetToSample } = useLeads()
  const [tab, setTab] = useState<Tab>('pipeline')
  const [addOpen, setAddOpen] = useState(false)
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [filterSalesperson, setFilterSalesperson] = useState<string>('')

  const overdueCount = leads.filter(
    (l) =>
      l.stage !== 'closed_won' &&
      l.stage !== 'closed_lost' &&
      differenceInHours(new Date(), new Date(l.lastActivityAt)) >= 48
  ).length

  function handleMoveStage(id: string, stage: PipelineStage) {
    moveStage(id, stage)
    if (selectedLead?.id === id) {
      setSelectedLead((prev) => prev ? { ...prev, stage, lastActivityAt: new Date().toISOString() } : null)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-toyota-dark text-white sticky top-0 z-40">
        <div className="max-w-[1600px] mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* Toyota logo text */}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-toyota-red rounded-full flex items-center justify-center text-white font-bold text-xs">T</div>
              <div>
                <p className="text-sm font-bold leading-none">TOYOTA</p>
                <p className="text-xs text-gray-400 leading-none">Sales Workflow</p>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <nav className="flex items-center gap-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition-colors relative',
                  tab === t.id ? 'bg-white/15 text-white' : 'text-gray-400 hover:text-white hover:bg-white/10'
                )}
              >
                {t.icon}
                {t.label}
                {t.id === 'alerts' && overdueCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 w-4 bg-toyota-red rounded-full text-xs flex items-center justify-center font-bold">
                    {overdueCount}
                  </span>
                )}
              </button>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {tab === 'pipeline' && (
              <Select
                value={filterSalesperson}
                onValueChange={(v) => setFilterSalesperson(v === '__all__' ? '' : v)}
              >
                <SelectTrigger className="h-8 text-xs bg-white/10 border-white/20 text-white w-36 [&>svg]:text-white">
                  <SelectValue placeholder="All salespeople" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">All salespeople</SelectItem>
                  {SALESPEOPLE.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            <Button
              size="sm"
              className="bg-toyota-red hover:bg-red-700 text-white h-8 text-xs gap-1"
              onClick={() => setAddOpen(true)}
            >
              <Plus className="h-3.5 w-3.5" />
              Add Lead
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="h-8 w-8 text-gray-400 hover:text-white hover:bg-white/10"
              onClick={resetToSample}
              title="Reset to sample data"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-[1600px] mx-auto px-4 py-4">
        {tab === 'pipeline' && (
          <KanbanBoard
            leads={leads}
            onSelectLead={setSelectedLead}
            filterSalesperson={filterSalesperson}
          />
        )}
        {tab === 'alerts' && (
          <FollowUpAlerts leads={leads} onSelectLead={setSelectedLead} />
        )}
        {tab === 'scorecard' && (
          <WeeklyScorecard leads={leads} />
        )}
      </main>

      <AddLeadDialog open={addOpen} onClose={() => setAddOpen(false)} onAdd={addLead} />
      <LeadDetailDialog
        lead={selectedLead}
        onClose={() => setSelectedLead(null)}
        onMoveStage={handleMoveStage}
        onAddNote={addNote}
        currentUser="Alex Chen"
      />
    </div>
  )
}
