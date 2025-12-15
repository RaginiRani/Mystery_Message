'use client'

import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import axios from "axios"
import { useParams } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"

const defaultMessages = [
  "What motivates you to keep going on tough days?",
  "If you could master any skill instantly, what would it be?",
  "What’s one thing that always makes you smile?",
];
 
const PublicProfilePage = () => {
  const {username} = useParams<{username: string}>()
  const [content, setContent] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [suggestions, setSuggestions] = useState<string[]>(defaultMessages);

  const [suggestLoading, setSuggestLoading] = useState(false)

  //send message
  const sendMessage = async() => {
    if(content.length < 10){
      toast.error('Message must be atleast 10 characters')
      return
    }
    try {
      setIsLoading(true)
      const res = await axios.post('/api/send-message',{
        username,
        content,
      })
      toast.success(res.data.message)
setContent("");


    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to Send message")
    } finally{
      setIsLoading(false)
    }
  }

  //suggest-message
  const getSuggestions = async () => {
  try {
    setSuggestLoading(true);

    const res = await fetch("/api/suggest-message", {
      method: "POST",
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error("Request failed");
    }

    setSuggestions(data.suggestions);

  } catch (error) {
    toast.error("Failed to fetch suggestions");
  } finally {
    setSuggestLoading(false);
  }
};



  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
  <div className="w-full max-w-xl bg-white rounded-2xl shadow-lg p-6 space-y-6">

    {/* Header */}
    <div className="text-center">
      <h1 className="text-3xl font-bold">Public Profile</h1>
      <p className="text-sm text-gray-500 mt-1">
        Send anonymous message to <span className="text-red-500">@{username}</span>
      </p>
    </div>

    {/* Textarea */}
    <textarea
      className="w-full h-28 border border-gray-300 rounded-xl p-4 resize-none focus:outline-none focus:ring-2 focus:ring-black"
      value={content}
      onChange={(e) => setContent(e.target.value)}
      placeholder="Write your anonymous message..."
    />

    {/* Send button */}
    <Button
      className="w-full h-12 text-lg"
      onClick={sendMessage}
      disabled={isLoading}
    >
      {isLoading ? "Sending..." : "Send Message"}
    </Button>

    <Separator />

    {/* Suggest Section */}
    <div className="space-y-3">
      <Button
        variant="outline"
        className="w-full h-12 bg-blue-950 text-white text-xl"
        onClick={getSuggestions}
        disabled={suggestLoading}
      >
        {suggestLoading ? "Generating..." : "Suggest Messages"}
      </Button>

      <p className="text-sm text-gray-600 text-center">
        Click a message to auto-fill
      </p>

      {/* Suggestions */}
      <div className="space-y-2">
        {suggestions.map((msg, idx) => (
          <div
            key={idx}
            onClick={() => setContent(msg)}
            className="cursor-pointer rounded-xl border p-3 text-sm hover:bg-gray-100 transition"
          >
            {msg}
          </div>
        ))}
      </div>
    </div>

  </div>
</div>

  )
}

export default PublicProfilePage