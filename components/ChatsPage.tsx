'use client'

import { useState, useEffect, useRef } from 'react'
import { supabase } from '@/lib/supabase'

interface ChatsPageProps {
  currentUserId: string
  preSelectedTravelerId?: string
}

interface Profile {
  id: string
  name: string
  age: number
  location: string
  bio: string
  interests: string[]
  budget: 'budget' | 'moderate' | 'luxury'
}

interface Message {
  id: string
  sender_id: string
  receiver_id: string
  content: string
  timestamp: string
}

export function ChatsPage({ currentUserId, preSelectedTravelerId }: ChatsPageProps) {
  const [connections, setConnections] = useState<Profile[]>([])
  const [selectedTraveler, setSelectedTraveler] = useState<Profile | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [inputText, setInputText] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement | null>(null)

  // Pre-select traveler if navigated directly from MatchPage
  useEffect(() => {
    if (preSelectedTravelerId && connections.length > 0) {
      const traveler = connections.find(c => c.id === preSelectedTravelerId)
      if (traveler) {
        setSelectedTraveler(traveler)
      }
    }
  }, [preSelectedTravelerId, connections])

  // Scroll to bottom when messages update
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // 1. Fetch connected travelers
  useEffect(() => {
    const fetchConnections = async () => {
      try {
        setLoading(true)
        
        // Fetch connections where user_id = currentUserId
        const { data: connData, error: connError } = await supabase
          .from('connections')
          .select('traveler_id')
          .eq('user_id', currentUserId)

        if (connError) throw connError

        if (!connData || connData.length === 0) {
          setConnections([])
          setLoading(false)
          return
        }

        const travelerIds = connData.map(c => c.traveler_id)

        // Fetch traveler profiles
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .in('id', travelerIds)

        if (profileError) throw profileError
        setConnections(profileData || [])
      } catch (err) {
        console.error('Error fetching connections:', err)
      } finally {
        setLoading(false)
      }
    }

    if (currentUserId) {
      fetchConnections()
    }
  }, [currentUserId])

  // 2. Fetch messages for active conversation
  useEffect(() => {
    if (!selectedTraveler) return

    const fetchMessages = async () => {
      try {
        const { data, error } = await supabase
          .from('messages')
          .select('*')
          .or(`and(sender_id.eq.${currentUserId},receiver_id.eq.${selectedTraveler.id}),and(sender_id.eq.${selectedTraveler.id},receiver_id.eq.${currentUserId})`)
          .order('timestamp', { ascending: true })

        if (error) throw error
        setMessages(data || [])
      } catch (err) {
        console.error('Error fetching messages:', err)
      }
    }

    fetchMessages()

    // 3. Set up real-time subscription for messages
    const channel = supabase
      .channel('chat_messages')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (payload) => {
          const newMsg = payload.new as Message
          // Check if message belongs to active chat
          if (
            (newMsg.sender_id === currentUserId && newMsg.receiver_id === selectedTraveler.id) ||
            (newMsg.sender_id === selectedTraveler.id && newMsg.receiver_id === currentUserId)
          ) {
            setMessages(prev => {
              // Avoid duplicates
              if (prev.some(m => m.id === newMsg.id)) return prev
              return [...prev, newMsg]
            })
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [selectedTraveler, currentUserId])

  // 4. Send Message Handler
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputText.trim() || !selectedTraveler || sending) return

    const textToSend = inputText.trim()
    setInputText('')
    setSending(true)

    try {
      // Insert message to Supabase
      const { data, error } = await supabase
        .from('messages')
        .insert({
          sender_id: currentUserId,
          receiver_id: selectedTraveler.id,
          content: textToSend,
        })
        .select()
        .single()

      if (error) throw error

      setMessages(prev => [...prev, data])

      // Auto-reply generator for mock travelers (traveler_1, traveler_2, etc.)
      if (selectedTraveler.id.startsWith('traveler_')) {
        setTimeout(async () => {
          const mockResponses = [
            `Hey! That sounds super fun! I'd love to join you and grab some local food.`,
            `Wow, amazing! Let's coordinate and plan a hike together when we connect.`,
            `Totally agree! Let's share an itinerary draft, I love exploring off-the-beaten-path.`,
            `Count me in! I love museums and architecture. When are you thinking of going?`,
            `Excellent point! Let's sync up on budget levels, I'm down to travel soon!`
          ]
          const randomReply = mockResponses[Math.floor(Math.random() * mockResponses.length)]
          
          await supabase.from('messages').insert({
            sender_id: selectedTraveler.id,
            receiver_id: currentUserId,
            content: randomReply,
          })
        }, 1500)
      }
    } catch (err) {
      console.error('Error sending message:', err)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="card-soft p-6 flex flex-col md:flex-row gap-6 min-h-[600px]" style={{ backgroundColor: '#FFFFFF' }}>
      {/* Sidebar List */}
      <div className="w-full md:w-1/3 border-b-2 md:border-b-0 md:border-r-2 pb-6 md:pb-0 md:pr-6" style={{ borderColor: '#FFE4EE' }}>
        <h3 className="text-2xl font-black mb-4" style={{ color: '#FF6B9D' }}>WANDRers</h3>
        
        {loading ? (
          <div className="text-center py-8 text-sm font-bold" style={{ color: '#8B7B8B' }}>
            ⏳ Loading travelers...
          </div>
        ) : connections.length === 0 ? (
          <div className="text-center py-8 px-4" style={{ backgroundColor: '#FFF5F0', borderRadius: '16px' }}>
            <p className="font-bold mb-2" style={{ color: '#2D2D2D' }}>No connections yet!</p>
            <p className="text-xs" style={{ color: '#8B7B8B' }}>
              Head to "Find Travelers" and connect with compatible profiles.
            </p>
          </div>
        ) : (
          <div className="space-y-3 overflow-y-auto max-h-[480px]">
            {connections.map((traveler) => {
              const isSelected = selectedTraveler?.id === traveler.id
              return (
                <div
                  key={traveler.id}
                  onClick={() => setSelectedTraveler(traveler)}
                  className="p-4 cursor-pointer transition-all flex flex-col"
                  style={{
                    borderRadius: '16px',
                    backgroundColor: isSelected ? '#FFE4EE' : '#FFF5F0',
                    border: isSelected ? '2px solid #FF6B9D' : '2px solid transparent',
                    boxShadow: isSelected ? '0 4px 16px rgba(255, 107, 157, 0.2)' : 'none',
                  }}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-black text-lg" style={{ color: '#2D2D2D' }}>{traveler.name}</span>
                    <span className="text-xs font-bold px-2 py-0.5" style={{ backgroundColor: '#FFB5C8', color: '#FFFFFF', borderRadius: '20px' }}>
                      {traveler.age} y/o
                    </span>
                  </div>
                  <span className="text-xs font-medium" style={{ color: '#8B7B8B' }}>{traveler.location}</span>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Messaging Pane */}
      <div className="flex-1 flex flex-col justify-between min-h-[450px]">
        {selectedTraveler ? (
          <>
            {/* Active Header */}
            <div className="p-4 mb-4 border-b-2 flex justify-between items-center" style={{ borderColor: '#FFE4EE' }}>
              <div>
                <h4 className="text-xl font-black" style={{ color: '#2D2D2D' }}>{selectedTraveler.name}</h4>
                <p className="text-xs" style={{ color: '#8B7B8B' }}>{selectedTraveler.bio || 'WANDR Traveler'}</p>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold uppercase tracking-wider block" style={{ color: '#FF6B9D' }}>
                  {selectedTraveler.budget} budget
                </span>
              </div>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto pr-2 max-h-[350px] min-h-[250px] space-y-4 mb-4">
              {messages.length === 0 ? (
                <div className="text-center py-12 text-sm font-semibold italic" style={{ color: '#C9A8B8' }}>
                  Start of conversation. Say hello! 👋
                </div>
              ) : (
                messages.map((msg) => {
                  const isMe = msg.sender_id === currentUserId
                  return (
                    <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className="p-3 max-w-[75%] font-medium leading-relaxed"
                        style={{
                          borderRadius: isMe ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
                          background: isMe ? 'linear-gradient(135deg, #FFB5C8 0%, #FF6B9D 100%)' : '#FFF5F0',
                          color: isMe ? '#FFFFFF' : '#2D2D2D',
                          border: isMe ? 'none' : '2.5px solid #FFB5C8',
                          boxShadow: isMe ? '0 4px 16px rgba(255, 107, 157, 0.2)' : 'none',
                        }}
                      >
                        <p className="text-sm">{msg.content}</p>
                        <span className="block text-[10px] text-right mt-1 opacity-70">
                          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  )
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Footer */}
            <form onSubmit={handleSendMessage} className="flex gap-2 pt-4 border-t-2" style={{ borderColor: '#FFE4EE' }}>
              <input
                type="text"
                placeholder={`Message ${selectedTraveler.name}...`}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="input-soft flex-1 text-sm py-3"
              />
              <button
                type="submit"
                disabled={!inputText.trim() || sending}
                className="btn-soft px-6 py-3 text-sm disabled:opacity-50"
              >
                Send 🚀
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-[#FFF5F0] rounded-[24px]">
            <span className="text-6xl mb-4">💬</span>
            <h4 className="text-2xl font-black mb-2" style={{ color: '#2D2D2D' }}>WANDR Chatroom</h4>
            <p className="text-sm max-w-sm" style={{ color: '#8B7B8B' }}>
              Select a connected traveler from the sidebar list to view messages and coordinate your trips!
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
