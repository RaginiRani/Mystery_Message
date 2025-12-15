'use client'
import { MessageCard } from '@/components/MessageCard';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';

import { AcceptMessageSchema } from '@/schemas/acceptMessageSchema';
import { ApiResponse } from '@/types/ApiResponse';
import { Message } from '@/types/Message';
import { zodResolver } from '@hookform/resolvers/zod';
import axios, { AxiosError } from 'axios';
import { Loader2, RefreshCcw } from 'lucide-react';
import { useSession } from 'next-auth/react';
import React, { useCallback, useEffect, useState } from 'react'
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';




function page() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSwitchLoading, setIsSwitchLoading] = useState(false);

  const handleDeleteMessage = (messageId: string) => {
    setMessages(messages.filter((message) => message._id !== messageId as any));
  };

  const { data: session } = useSession();

  const form = useForm({
    resolver: zodResolver(AcceptMessageSchema),
  });

  const {register, watch, setValue} = form;

  const acceptMessages = watch('acceptMessages')

  const fetchAcceptMessages = useCallback(async () => {
    setIsSwitchLoading(true);
    try {
      const response = await axios.get<ApiResponse>('/api/accept-messages');
      setValue('acceptMessages', response.data.isAcceptingMessages as any);
    } catch (error) {
      const axiosError = error as AxiosError<ApiResponse>;
     toast.error(
        axiosError.response?.data.message ??
        'Failed to fetch message settings'
      );

    } finally {
      setIsSwitchLoading(false);
    }
  }, [setValue]);

  const fetchMessages = useCallback(async(refresh: boolean = false) => {
    setIsLoading(true)
    setIsSwitchLoading(false)
    try {
      const response = await axios.get<ApiResponse>('/api/get-messages')
      setMessages(response.data.messages || [])
      if(refresh){
        toast("Refreshed Messages", {
          description: "Showing latest messages",
        });
      }
    } catch (error) {
      const axiosError = error as AxiosError<ApiResponse>;
     toast.error(
        axiosError.response?.data.message ??
        'Failed to fetch message settings'
      );
    } finally {
        setIsLoading(false);
        setIsSwitchLoading(false);
      }
  },[setIsLoading, setMessages])

  useEffect(() => {
    if(!session || !session.user) return
    fetchMessages()
    fetchAcceptMessages()

  }, [session, setValue, fetchAcceptMessages, fetchMessages])

  //handle switch change
  const handleSwitchChange = async() => {
    try {
      const response = await axios.post<ApiResponse>('/api/accept-messages',{
        acceptMessages: !acceptMessages
      })
      setValue('acceptMessages',!acceptMessages)
      toast.message(response.data.message)

    } catch (error) {
      const axiosError = error as AxiosError<ApiResponse>;
     toast.error(
        axiosError.response?.data.message ??
        'Failed to fetch message settings'
      )
    }
  }

  const username = session?.user?.username
const [profileUrl, setProfileUrl] = useState("")

useEffect(() => {
  if (!username) return

  const baseUrl = `${window.location.protocol}//${window.location.host}`
  setProfileUrl(`${baseUrl}/u/${username}`)
}, [username])

  const copyToClipboard = () => {
    navigator.clipboard.writeText(profileUrl)
    toast.message("URL Copied"+"Profile url has been copied to clipboard")
  }
  if(!session || !session.user){
    return <div>Please Login</div>
  }
  return (
    <div className="my-8 mx-4 md:mx-8 lg:mx-auto p-6 bg-white rounded w-full max-w-6xl">
      <h1 className="text-4xl font-bold mb-4">User Dashboard</h1>

      <div className="mb-4">
        <h2 className="text-lg font-semibold mb-2">Copy Your Unique Link</h2>{' '}
        <div className="flex items-center gap-2">
  <input
    type="text"
    value={profileUrl}
    readOnly
    onClick={() => window.open(profileUrl, "_blank")}
    className="cursor-pointer input input-bordered w-full p-2"
  />

  <Button onClick={copyToClipboard}>Copy</Button>

  <Button
    variant="secondary"
    onClick={() => window.open(profileUrl, "_blank")}
  >
    Open
  </Button>
</div>

      </div>

      <div className="mb-4">
        <Switch
          checked={acceptMessages}
          onCheckedChange={handleSwitchChange}
          disabled={isSwitchLoading}
        />

        <span className="ml-2">
          Accept Messages: {acceptMessages ? 'On' : 'Off'}
        </span>
      </div>
      <Separator />

      <Button
        className="mt-4"
        variant="outline"
        onClick={(e) => {
          e.preventDefault();
          fetchMessages(true);
        }}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <RefreshCcw className="h-4 w-4" />
        )}
      </Button>
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
        {messages.length > 0 ? (
          messages.map((message, index) => (
            <MessageCard
              key={message._id}
              message={message}
              onMessageDelete={handleDeleteMessage}
            />
          ))
        ) : (
          <p>No messages to display.</p>
        )}
      </div>
    </div>
  )
}

export default page