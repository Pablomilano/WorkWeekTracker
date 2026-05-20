import { startOfWeek, endOfWeek, isWithinInterval } from 'date-fns'
import { Trophy, TrendingUp, Users, Car, Target } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Lead, SALESPEOPLE, TOYOTA_MODELS, ToyotaModel } from '@/types'
import { cn } from '@/lib/utils'

interface Props {
  leads: Lead[]
}

const WEEKLY_TARGETS = {
  closedWon: 3,
  testDrives: 5,
  newLeads: 8,
}

export function WeeklyScorecard({ leads }: Props) {
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 })
  const weekEnd = endOfWeek(new Date(), { weekStartsOn: 1 })
  const thisWeek = (lead: Lead) =>
    isWithinInterval(new Date(lead.lastActivityAt), { start: weekStart, end: weekEnd })

  const weekLeads = leads.filter(thisWeek)
  const allClosed = leads.filter((l) => l.stage === 'closed_won')
  const weekClosed = weekLeads.filter((l) => l.stage === 'closed_won')
  const weekTestDrives = weekLeads.filter((l) => l.stage === 'test_drive' || l.stage === 'quote_sent' || l.stage === 'negotiation' || l.stage === 'closed_won')
  const weekNew = leads.filter((l) => isWithinInterval(new Date(l.createdAt), { start: weekStart, end: weekEnd }))

  const conversionRate = leads.length > 0 ? Math.round((allClosed.length / leads.length) * 100) : 0

  // Per-salesperson stats
  const salesStats = SALESPEOPLE.map((sp) => {
    const spLeads = leads.filter((l) => l.assignedTo === sp)
    const spWeekClosed = spLeads.filter((l) => l.stage === 'closed_won' && thisWeek(l))
    const spWeekTestDrives = spLeads.filter((l) => ['test_drive', 'quote_sent', 'negotiation', 'closed_won'].includes(l.stage) && thisWeek(l))
    const spActive = spLeads.filter((l) => l.stage !== 'closed_won' && l.stage !== 'closed_lost')
    const spClosed = spLeads.filter((l) => l.stage === 'closed_won')
    const spRate = spLeads.length > 0 ? Math.round((spClosed.length / spLeads.length) * 100) : 0
    return { sp, spWeekClosed: spWeekClosed.length, spWeekTestDrives: spWeekTestDrives.length, spActive: spActive.length, spRate }
  }).sort((a, b) => b.spWeekClosed - a.spWeekClosed)

  // Model popularity
  const modelCounts: Partial<Record<ToyotaModel, { total: number; won: number }>> = {}
  leads.forEach((l) => {
    if (!modelCounts[l.model]) modelCounts[l.model] = { total: 0, won: 0 }
    modelCounts[l.model]!.total++
    if (l.stage === 'closed_won') modelCounts[l.model]!.won++
  })
  const topModels = (Object.entries(modelCounts) as [ToyotaModel, { total: number; won: number }][])
    .sort((a, b) => b[1].total - a[1].total)
    .slice(0, 6)

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Team summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard
          label="Closed This Week"
          value={weekClosed.length}
          target={WEEKLY_TARGETS.closedWon}
          icon={<Trophy className="h-4 w-4" />}
          color="text-green-600"
        />
        <MetricCard
          label="Test Drives This Week"
          value={weekTestDrives.length}
          target={WEEKLY_TARGETS.testDrives}
          icon={<Car className="h-4 w-4" />}
          color="text-purple-600"
        />
        <MetricCard
          label="New Leads This Week"
          value={weekNew.length}
          target={WEEKLY_TARGETS.newLeads}
          icon={<Users className="h-4 w-4" />}
          color="text-blue-600"
        />
        <MetricCard
          label="Overall Conversion"
          value={conversionRate}
          suffix="%"
          icon={<TrendingUp className="h-4 w-4" />}
          color="text-toyota-red"
        />
      </div>

      {/* Salesperson leaderboard */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Trophy className="h-4 w-4 text-amber-500" />
            Team Leaderboard — This Week
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {salesStats.map(({ sp, spWeekClosed, spWeekTestDrives, spActive, spRate }, i) => (
              <div key={sp} className="flex items-center gap-4">
                <span className={cn('text-sm font-bold w-5 text-center', i === 0 && 'text-amber-500', i === 1 && 'text-slate-400', i === 2 && 'text-amber-700')}>
                  #{i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">{sp}</span>
                    <div className="flex items-center gap-2">
                      <Badge variant="success" className="text-xs">{spWeekClosed} sold</Badge>
                      <Badge variant="purple" className="text-xs">{spWeekTestDrives} drives</Badge>
                      <Badge variant="outline" className="text-xs">{spActive} active</Badge>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Progress
                      value={Math.min((spWeekClosed / WEEKLY_TARGETS.closedWon) * 100, 100)}
                      className="h-1.5 flex-1"
                    />
                    <span className="text-xs text-muted-foreground w-10 text-right">{spRate}% CVR</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Model popularity */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Target className="h-4 w-4 text-toyota-red" />
            Most Enquired Models
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {topModels.map(([model, { total, won }]) => {
              const rate = total > 0 ? Math.round((won / total) * 100) : 0
              return (
                <div key={model} className="border rounded-lg p-3 space-y-1.5">
                  <p className="text-sm font-semibold">{model}</p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{total} enquiries</span>
                    <span className="text-green-600 font-medium">{won} sold</span>
                  </div>
                  <Progress value={rate} className="h-1.5" />
                  <p className="text-xs text-muted-foreground">{rate}% conversion</p>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function MetricCard({
  label,
  value,
  target,
  suffix = '',
  icon,
  color,
}: {
  label: string
  value: number
  target?: number
  suffix?: string
  icon: React.ReactNode
  color: string
}) {
  const pct = target ? Math.min((value / target) * 100, 100) : null
  return (
    <Card>
      <CardContent className="pt-4 pb-3">
        <div className={cn('flex items-center gap-2 mb-1', color)}>
          {icon}
          <span className="text-xs font-medium text-muted-foreground">{label}</span>
        </div>
        <p className={cn('text-3xl font-bold', color)}>
          {value}{suffix}
        </p>
        {target && (
          <div className="mt-2 space-y-1">
            <Progress value={pct!} className="h-1.5" />
            <p className="text-xs text-muted-foreground">
              {value}/{target} target
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
