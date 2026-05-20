import { useState } from 'react'
import { formatDistanceToNow } from 'date-fns'
import { Phone, Mail, Car, DollarSign, MessageSquare, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { Lead, PipelineStage, STAGE_LABELS, STAGE_ORDER, SOURCE_LABELS, Note } from '@/types'
import { stageBadgeVariant } from './LeadCard'

interface Props {
  lead: Lead | null
  onClose: () => void
  onMoveStage: (id: string, stage: PipelineStage) => void
  onAddNote: (id: string, note: Note) => void
  currentUser: string
}

export function LeadDetailDialog({ lead, onClose, onMoveStage, onAddNote, currentUser }: Props) {
  const [newNote, setNewNote] = useState('')
  const [movingTo, setMovingTo] = useState<PipelineStage | ''>('')

  if (!lead) return null

  function handleAddNote() {
    if (!newNote.trim() || !lead) return
    const note: Note = {
      id: crypto.randomUUID(),
      text: newNote.trim(),
      createdAt: new Date().toISOString(),
      author: currentUser,
    }
    onAddNote(lead.id, note)
    setNewNote('')
  }

  function handleMove() {
    if (!movingTo || !lead) return
    onMoveStage(lead.id, movingTo)
    setMovingTo('')
  }

  const availableStages = STAGE_ORDER.filter((s) => s !== lead.stage)

  return (
    <Dialog open={!!lead} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {lead.customerName}
            <Badge variant={stageBadgeVariant(lead.stage)} className="text-xs">
              {STAGE_LABELS[lead.stage]}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Contact info */}
          <div className="grid grid-cols-2 gap-2 text-sm">
            {lead.phone && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Phone className="h-3.5 w-3.5" />
                <a href={`tel:${lead.phone}`} className="hover:text-foreground">{lead.phone}</a>
              </div>
            )}
            {lead.email && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Mail className="h-3.5 w-3.5" />
                <a href={`mailto:${lead.email}`} className="hover:text-foreground truncate">{lead.email}</a>
              </div>
            )}
            <div className="flex items-center gap-2 text-muted-foreground">
              <Car className="h-3.5 w-3.5" />
              <span>{lead.model}</span>
            </div>
            {lead.budget && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <DollarSign className="h-3.5 w-3.5" />
                <span>${lead.budget.toLocaleString()}</span>
              </div>
            )}
          </div>

          <div className="flex gap-2 text-xs text-muted-foreground flex-wrap">
            <span>Source: <strong>{SOURCE_LABELS[lead.source]}</strong></span>
            <span>·</span>
            <span>Assigned: <strong>{lead.assignedTo}</strong></span>
            <span>·</span>
            <span>Created {formatDistanceToNow(new Date(lead.createdAt), { addSuffix: true })}</span>
          </div>

          <Separator />

          {/* Move stage */}
          <div>
            <p className="text-sm font-medium mb-2">Move to Stage</p>
            <div className="flex gap-2">
              <Select value={movingTo} onValueChange={(v) => setMovingTo(v as PipelineStage)}>
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Select new stage" />
                </SelectTrigger>
                <SelectContent>
                  {availableStages.map((s) => (
                    <SelectItem key={s} value={s}>{STAGE_LABELS[s]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                size="sm"
                className="bg-toyota-red hover:bg-red-700 text-white gap-1"
                onClick={handleMove}
                disabled={!movingTo}
              >
                Move <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          <Separator />

          {/* Notes */}
          <div>
            <p className="text-sm font-medium mb-2 flex items-center gap-1.5">
              <MessageSquare className="h-3.5 w-3.5" />
              Activity Notes
            </p>
            <div className="space-y-2 mb-3 max-h-48 overflow-y-auto">
              {lead.notes.length === 0 && (
                <p className="text-xs text-muted-foreground">No notes yet.</p>
              )}
              {[...lead.notes].reverse().map((note) => (
                <div key={note.id} className="bg-muted/50 rounded-md p-2.5">
                  <p className="text-sm">{note.text}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {note.author} · {formatDistanceToNow(new Date(note.createdAt), { addSuffix: true })}
                  </p>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Textarea
                placeholder="Add a note..."
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                rows={2}
                className="flex-1 text-sm"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleAddNote()
                }}
              />
              <Button size="sm" variant="outline" onClick={handleAddNote} disabled={!newNote.trim()} className="self-end">
                Add
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
