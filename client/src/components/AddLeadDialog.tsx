import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Lead, TOYOTA_MODELS, SALESPEOPLE, LeadSource, Salesperson, ToyotaModel, SOURCE_LABELS } from '@/types'

interface Props {
  open: boolean
  onClose: () => void
  onAdd: (lead: Lead) => void
}

export function AddLeadDialog({ open, onClose, onAdd }: Props) {
  const [form, setForm] = useState({
    customerName: '',
    phone: '',
    email: '',
    model: '' as ToyotaModel | '',
    assignedTo: '' as Salesperson | '',
    source: '' as LeadSource | '',
    budget: '',
    note: '',
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.customerName || !form.model || !form.assignedTo || !form.source) return

    const now = new Date().toISOString()
    const lead: Lead = {
      id: crypto.randomUUID(),
      customerName: form.customerName,
      phone: form.phone,
      email: form.email,
      model: form.model as ToyotaModel,
      stage: 'new_lead',
      assignedTo: form.assignedTo as Salesperson,
      createdAt: now,
      lastActivityAt: now,
      source: form.source as LeadSource,
      budget: form.budget ? Number(form.budget) : undefined,
      notes: form.note
        ? [{ id: crypto.randomUUID(), text: form.note, createdAt: now, author: form.assignedTo as Salesperson }]
        : [],
    }
    onAdd(lead)
    setForm({ customerName: '', phone: '', email: '', model: '', assignedTo: '', source: '', budget: '', note: '' })
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Lead</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-1.5">
              <Label htmlFor="customerName">Customer Name *</Label>
              <Input
                id="customerName"
                placeholder="Full name"
                value={form.customerName}
                onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                placeholder="04xx xxx xxx"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="customer@email.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Model of Interest *</Label>
              <Select value={form.model} onValueChange={(v) => setForm({ ...form, model: v as ToyotaModel })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select model" />
                </SelectTrigger>
                <SelectContent>
                  {TOYOTA_MODELS.map((m) => (
                    <SelectItem key={m} value={m}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Lead Source *</Label>
              <Select value={form.source} onValueChange={(v) => setForm({ ...form, source: v as LeadSource })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select source" />
                </SelectTrigger>
                <SelectContent>
                  {(Object.entries(SOURCE_LABELS) as [LeadSource, string][]).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Assign To *</Label>
              <Select value={form.assignedTo} onValueChange={(v) => setForm({ ...form, assignedTo: v as Salesperson })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select salesperson" />
                </SelectTrigger>
                <SelectContent>
                  {SALESPEOPLE.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="budget">Budget (AUD)</Label>
              <Input
                id="budget"
                type="number"
                placeholder="e.g. 45000"
                value={form.budget}
                onChange={(e) => setForm({ ...form, budget: e.target.value })}
              />
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label htmlFor="note">Initial Note</Label>
              <Textarea
                id="note"
                placeholder="Any relevant details about this lead..."
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button
              type="submit"
              className="bg-toyota-red hover:bg-red-700 text-white"
              disabled={!form.customerName || !form.model || !form.assignedTo || !form.source}
            >
              Add Lead
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
