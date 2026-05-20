import { useState, useCallback } from 'react'
import { Lead, PipelineStage, Note } from '../types'
import { SAMPLE_LEADS } from '../data'

const STORAGE_KEY = 'toyota_sales_leads'

function loadLeads(): Lead[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as Lead[]
  } catch {}
  return SAMPLE_LEADS
}

function saveLeads(leads: Lead[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(leads))
}

export function useLeads() {
  const [leads, setLeads] = useState<Lead[]>(loadLeads)

  const persist = useCallback((next: Lead[]) => {
    setLeads(next)
    saveLeads(next)
  }, [])

  const addLead = useCallback(
    (lead: Lead) => persist([...leads, lead]),
    [leads, persist]
  )

  const moveStage = useCallback(
    (id: string, stage: PipelineStage) => {
      persist(
        leads.map((l) =>
          l.id === id ? { ...l, stage, lastActivityAt: new Date().toISOString() } : l
        )
      )
    },
    [leads, persist]
  )

  const addNote = useCallback(
    (id: string, note: Note) => {
      persist(
        leads.map((l) =>
          l.id === id
            ? { ...l, notes: [...l.notes, note], lastActivityAt: new Date().toISOString() }
            : l
        )
      )
    },
    [leads, persist]
  )

  const updateLead = useCallback(
    (id: string, patch: Partial<Lead>) => {
      persist(
        leads.map((l) =>
          l.id === id ? { ...l, ...patch, lastActivityAt: new Date().toISOString() } : l
        )
      )
    },
    [leads, persist]
  )

  const resetToSample = useCallback(() => {
    persist(SAMPLE_LEADS)
  }, [persist])

  return { leads, addLead, moveStage, addNote, updateLead, resetToSample }
}
