'use client'

import { MessageCard } from '@/components/MessageCard'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { AcceptMessageSchema } from '@/schemas/acceptMessageSchema'
import { ApiResponse } from '@/types/ApiResponse'
import { Message } from '@/types/Message'
import { zodResolver } from '@hookform/resolvers/zod'
import axios, { AxiosError } from 'axios'
import { Loader2, RefreshCcw, Link2 } from 'lucide-react'
import { useSession } from 'next-auth/react'
import React, { useCallback, useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'

function Page() {
  const { data: session } = useSession()

  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isSwitchLoading, setIsSwitchLoading] = useState(false)
  const [profileUrl, setProfileUrl] = useState('')

  const form = useForm({
    resolver: zodResolver(AcceptMessageSchema),
  })

  const { watch, setValue } = form
  const acceptMessages = watch('acceptMessages')

  const handleDeleteMessage = (id: string) => {
    setMessages((prev) => prev.filter((m) => m._id !== id))
  }

  const fetchMessages = useCallback(async () => {
    setIsLoading(true)
    try {
      const res = await axios.get<ApiResponse>('/api/get-messages')
      setMessages(res.data.messages || [])
    } catch {
      toast.error('Failed to fetch messages')
    } finally {
      setIsLoading(false)
    }
  }, [])

  const fetchAcceptMessages = useCallback(async () => {
    setIsSwitchLoading(true)
    try {
      const res = await axios.get<ApiResponse>('/api/accept-messages')
      setValue('acceptMessages', res.data.isAcceptingMessages as any)
    } catch {
      toast.error('Failed to fetch settings')
    } finally {
      setIsSwitchLoading(false)
    }
  }, [setValue])

  const toggleAccept = async () => {
    try {
      const res = await axios.post<ApiResponse>(
        '/api/accept-messages',
        { acceptMessages: !acceptMessages }
      )
      setValue('acceptMessages', !acceptMessages)
      toast.message(res.data.message)
    } catch {
      toast.error('Failed to update setting')
    }
  }

  useEffect(() => {
    if (!session?.user) return
    fetchMessages()
    fetchAcceptMessages()
  }, [session, fetchMessages, fetchAcceptMessages])

  useEffect(() => {
    if (!session?.user?.username) return
    const base = `${window.location.protocol}//${window.location.host}`
    setProfileUrl(`${base}/u/${session.user.username}`)
  }, [session])

  if (!session?.user) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center text-white">
        Please login
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900 px-4 py-10">
      <div className="max-w-7xl mx-auto bg-gray-100 rounded-2xl p-8 space-y-8">

        {/* HEADER CARD */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h1 className="text-3xl font-bold">
            Anonymous Inbox
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Messages sent to you privately
          </p>
        </div>

        {/* LINK + TOGGLE */}
        <div className="grid md:grid-cols-2 gap-6">

          {/* LINK CARD */}
          <div className="bg-white rounded-xl shadow-sm p-6 space-y-3">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Link2 className="w-4 h-4" />
              Your public link
            </div>

            <input
              readOnly
              value={profileUrl}
              onClick={() => window.open(profileUrl, '_blank')}
              className="w-full rounded-md border px-3 py-2 text-sm cursor-pointer"
            />

            <div className="flex gap-2">
              <Button
                onClick={() => {
                  navigator.clipboard.writeText(profileUrl)
                  toast.message('Link copied')
                }}
              >
                Copy
              </Button>
              <Button
                variant="secondary"
                onClick={() => window.open(profileUrl, '_blank')}
              >
                Open
              </Button>
            </div>
          </div>

          {/* TOGGLE CARD */}
          <div className="bg-white rounded-xl shadow-sm p-6 flex items-center justify-between">
            <div>
              <p className="font-medium">Accept Messages</p>
              <p className="text-sm text-gray-500">
                Control who can send you messages
              </p>
            </div>
            <Switch
              checked={acceptMessages}
              onCheckedChange={toggleAccept}
              disabled={isSwitchLoading}
            />
          </div>
        </div>

        {/* MESSAGES CARD */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">
              Incoming Messages
            </h2>
            <Button
              variant="outline"
              onClick={fetchMessages}
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCcw className="h-4 w-4" />
              )}
            </Button>
          </div>

          <Separator className="mb-6" />

          <div className="grid md:grid-cols-2 gap-6">
            {messages.length ? (
              messages.map((msg) => (
                <MessageCard
                  key={msg._id}
                  message={msg}
                  onMessageDelete={handleDeleteMessage}
                />
              ))
            ) : (
              <div className="col-span-full text-center py-16 text-gray-500">
                No messages yet — share your link ✨
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}

export default Page
