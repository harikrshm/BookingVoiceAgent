'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CheckCircle2 } from 'lucide-react'

interface BookingConfirmationProps {
  bookingCode: string
  date: string
  time: string
  topic: string
}

export function BookingConfirmation({ bookingCode, date, time, topic }: BookingConfirmationProps) {
  return (
    <Card className="m-4 border-green-500">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-green-600">
          <CheckCircle2 className="h-5 w-5" />
          Booking Confirmed!
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <div>
          <span className="font-semibold">Booking Code:</span>{' '}
          <span className="font-mono text-lg">{bookingCode}</span>
        </div>
        <div>
          <span className="font-semibold">Date:</span> {date}
        </div>
        <div>
          <span className="font-semibold">Time:</span> {time} IST
        </div>
        <div>
          <span className="font-semibold">Topic:</span> {topic}
        </div>
        <p className="text-sm text-muted-foreground mt-4">
          Please save your booking code for future reference.
        </p>
      </CardContent>
    </Card>
  )
}

