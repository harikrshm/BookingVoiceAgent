'use client'

import { Button } from '@/components/ui/button'
import { Topic } from '@/types/conversation.types'

interface TopicChipsProps {
  onSelect: (topic: Topic) => void
  disabled?: boolean
}

const TOPICS: Topic[] = [
  'KYC/Onboarding',
  'SIP/Mandates',
  'Statements/Tax Docs',
  'Withdrawals & Timelines',
  'Account Changes/Nominee',
]

export function TopicChips({ onSelect, disabled = false }: TopicChipsProps) {
  return (
    <div className="flex flex-wrap gap-2 p-4">
      {TOPICS.map((topic, index) => (
        <Button
          key={topic}
          variant="outline"
          onClick={() => onSelect(topic)}
          disabled={disabled}
          className="text-sm"
        >
          {index + 1}. {topic}
        </Button>
      ))}
    </div>
  )
}

