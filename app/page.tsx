'use client'

import { useState, useEffect } from 'react'
import { Navbar } from '@/components/Navbar'
import { HomePage } from '@/components/HomePage'
import { MatchPage } from '@/components/MatchPage'
import { MemoriesPage } from '@/components/MemoriesPage'
import { AuthPage } from '@/components/AuthPage'
import { ChatsPage } from '@/components/ChatsPage'
import { TravelTrip } from '@/lib/data'
import { supabase } from '@/lib/supabase'

export default function Page() {
  const [currentPage, setCurrentPage] = useState<'home' | 'match' | 'memories' | 'chats'>('home')
  const [session, setSession] = useState<any>(null)
  const [userProfile, setUserProfile] = useState<any>(null)
  const [currentTrip, setCurrentTrip] = useState<TravelTrip | null>(null)
  const [preSelectedChatTravelerId, setPreSelectedChatTravelerId] = useState<string | undefined>(undefined)
  const [authLoading, setAuthLoading] = useState(true)

  // 1. Manage Supabase Session & Auth Changes
  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
      setSession(initialSession)
      if (initialSession?.user) {
        fetchProfileAndTrip(initialSession.user.id)
      }
      setAuthLoading(false)
    })

    // Listen for auth events
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession)
      if (currentSession?.user) {
        fetchProfileAndTrip(currentSession.user.id)
      } else {
        setUserProfile(null)
        setCurrentTrip(null)
        setPreSelectedChatTravelerId(undefined)
      }
      setAuthLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  // 2. Fetch User Profile and Planned Trips
  const fetchProfileAndTrip = async (uid: string) => {
    try {
      // Fetch profile
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', uid)
        .single()
      setUserProfile(profile)

      // Fetch latest trip
      const { data: trips } = await supabase
        .from('trips')
        .select('*')
        .eq('user_id', uid)
        .order('id', { ascending: false })
        .limit(1)

      if (trips && trips.length > 0) {
        const t = trips[0]
        setCurrentTrip({
          id: t.id,
          destination: t.destination,
          startDate: t.start_date,
          endDate: t.end_date,
          interests: t.interests || [],
          budget: t.budget,
          travelers: t.travelers
        })
      }
    } catch (err) {
      console.error('Error fetching profile and trip:', err)
    }
  }

  // 3. Handle Trip Creation (Saves to Supabase trips table)
  const handleTripCreate = async (trip: Omit<TravelTrip, 'id'>) => {
    if (!session?.user) return
    try {
      const tripObj = {
        user_id: session.user.id,
        destination: trip.destination,
        start_date: trip.startDate,
        end_date: trip.endDate,
        interests: trip.interests,
        budget: trip.budget,
        travelers: trip.travelers
      }

      const { data, error } = await supabase
        .from('trips')
        .insert(tripObj)
        .select()
        .single()

      if (error) throw error

      setCurrentTrip({
        id: data.id,
        destination: data.destination,
        startDate: data.start_date,
        endDate: data.end_date,
        interests: data.interests || [],
        budget: data.budget,
        travelers: data.travelers
      })
    } catch (err) {
      console.error('Error saving trip to Supabase:', err)
    }
  }

  const handleNavigateToChat = (travelerId: string) => {
    setPreSelectedChatTravelerId(travelerId)
    setCurrentPage('chats')
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setSession(null)
    setUserProfile(null)
    setCurrentTrip(null)
    setPreSelectedChatTravelerId(undefined)
    setCurrentPage('home')
  }

  const handleAuthSuccess = (authData: any) => {
    setSession(authData.session)
    if (authData.session?.user) {
      fetchProfileAndTrip(authData.session.user.id)
    }
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#EDE0CC' }}>
        <div className="text-xl font-black tracking-wide" style={{ color: '#FF6B9D' }}>
          ⏳ loading WANDR...
        </div>
      </div>
    )
  }

  // Render Login/Signup if not authenticated
  if (!session) {
    return <AuthPage onAuthSuccess={handleAuthSuccess} />
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#EDE0CC' }}>
      <Navbar
        currentPage={currentPage}
        onPageChange={(page) => {
          if (page !== 'chats') setPreSelectedChatTravelerId(undefined)
          setCurrentPage(page)
        }}
        userName={userProfile?.name}
        onLogout={handleLogout}
      />

      <main className="max-w-7xl mx-auto px-4 py-8">
        {currentPage === 'home' && (
          <HomePage
            onTripCreate={handleTripCreate}
          />
        )}
        {currentPage === 'match' && (
          <MatchPage
            currentTrip={currentTrip}
            currentUserId={session.user.id}
            onNavigateToChat={handleNavigateToChat}
          />
        )}
        {currentPage === 'memories' && (
          <MemoriesPage
            currentUserId={session.user.id}
          />
        )}
        {currentPage === 'chats' && (
          <ChatsPage
            currentUserId={session.user.id}
            preSelectedTravelerId={preSelectedChatTravelerId}
          />
        )}
      </main>
    </div>
  )
}
