export interface SlotAvailability {
  date: string
  slots: TimeSlot[]
}

export interface TimeSlot {
  id: string
  startTime: string // HH:mm format
  endTime: string // HH:mm format
  isAvailable: boolean
}

export interface SlotQuery {
  date: string // ISO date string
  startTime?: string // Optional start time filter
  endTime?: string // Optional end time filter
}

