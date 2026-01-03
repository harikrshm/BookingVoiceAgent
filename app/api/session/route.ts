import { NextRequest, NextResponse } from 'next/server'
import { deleteSession } from '@/lib/services/session.service'

/**
 * DELETE /api/session?sessionId=xxx
 * Delete a conversation session
 */
export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const sessionId = searchParams.get('sessionId')

    if (!sessionId) {
      return NextResponse.json(
        { error: 'sessionId parameter is required' },
        { status: 400 }
      )
    }

    await deleteSession(sessionId)

    return NextResponse.json({ 
      success: true,
      message: 'Session deleted successfully'
    })
  } catch (error) {
    console.error('Error deleting session:', error)
    const errorMessage = error instanceof Error ? error.message : 'Failed to delete session'
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    )
  }
}

