'use client'

import { useState } from 'react'
import { Calendar } from '@/components/ui/calendar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { format } from 'date-fns'

interface DateTimePickerProps {
  onSelect: (date: string, time: string) => void
  disabled?: boolean
}

export function DateTimePicker({ onSelect, disabled = false }: DateTimePickerProps) {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined)
  const [selectedTime, setSelectedTime] = useState('')

  const handleDateSelect = (date: Date | undefined) => {
    if (date) {
      setSelectedDate(date)
    }
  }

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedTime(e.target.value)
  }

  const handleConfirm = () => {
    if (selectedDate && selectedTime) {
      const dateStr = format(selectedDate, 'yyyy-MM-dd')
      onSelect(dateStr, selectedTime)
    }
  }

  return (
    <Card className="m-4">
      <CardHeader>
        <CardTitle className="text-lg">Select Date & Time</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="text-sm font-medium mb-2 block">Date</label>
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={handleDateSelect}
            disabled={disabled}
            className="rounded-md border"
          />
        </div>
        <div>
          <label className="text-sm font-medium mb-2 block">Time (IST)</label>
          <Input
            type="time"
            value={selectedTime}
            onChange={handleTimeChange}
            disabled={disabled}
            className="w-full"
          />
          <p className="text-xs text-muted-foreground mt-1">
            Available: Monday-Friday, 9:00 AM - 6:00 PM IST
          </p>
        </div>
        <Button
          onClick={handleConfirm}
          disabled={disabled || !selectedDate || !selectedTime}
          className="w-full"
        >
          Confirm Date & Time
        </Button>
      </CardContent>
    </Card>
  )
}

