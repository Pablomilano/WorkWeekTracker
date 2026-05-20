export type PipelineStage =
  | 'new_lead'
  | 'contacted'
  | 'test_drive'
  | 'quote_sent'
  | 'negotiation'
  | 'closed_won'
  | 'closed_lost'

export type LeadSource = 'walk_in' | 'phone' | 'website' | 'referral' | 'social_media'

export const TOYOTA_MODELS = [
  'Corolla',
  'Camry',
  'RAV4',
  'Hilux',
  'Land Cruiser 200',
  'Land Cruiser Prado',
  'Fortuner',
  'Yaris',
  'HiAce',
  'Prius',
  'C-HR',
  'Kluger',
  'GR86',
  'GR Supra',
  'Tundra',
  'Tacoma',
  'Sequoia',
  'Sienna',
] as const

export type ToyotaModel = typeof TOYOTA_MODELS[number]

export const SALESPEOPLE = ['Alex Chen', 'Jordan Smith', 'Sam Taylor', 'Morgan Lee'] as const
export type Salesperson = typeof SALESPEOPLE[number]

export interface Note {
  id: string
  text: string
  createdAt: string
  author: string
}

export interface Lead {
  id: string
  customerName: string
  phone: string
  email: string
  model: ToyotaModel
  stage: PipelineStage
  assignedTo: Salesperson
  createdAt: string
  lastActivityAt: string
  notes: Note[]
  source: LeadSource
  budget?: number
}

export const STAGE_LABELS: Record<PipelineStage, string> = {
  new_lead: 'New Lead',
  contacted: 'Contacted',
  test_drive: 'Test Drive',
  quote_sent: 'Quote Sent',
  negotiation: 'Negotiation',
  closed_won: 'Closed Won',
  closed_lost: 'Closed Lost',
}

export const STAGE_ORDER: PipelineStage[] = [
  'new_lead',
  'contacted',
  'test_drive',
  'quote_sent',
  'negotiation',
  'closed_won',
  'closed_lost',
]

export const SOURCE_LABELS: Record<LeadSource, string> = {
  walk_in: 'Walk-in',
  phone: 'Phone',
  website: 'Website',
  referral: 'Referral',
  social_media: 'Social Media',
}
