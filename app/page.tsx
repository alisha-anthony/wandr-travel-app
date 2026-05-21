'use client'

import { useState } from 'react'
import { Navbar } from '@/components/Navbar'
import { HomePage } from '@/components/HomePage'
import { MatchPage } from '@/components/MatchPage'
import { MemoriesPage } from '@/components/MemoriesPage'
import { TravelTrip } from '@/lib/data'

export default function Page() {
  const [currentPage, setCurrentPage] = useState<'home' | 'match' | 'memories'>('home')
  const [apiKey, setApiKey] = useState(process.env.NEXT_PUBLIC_ANTHROPIC_API_KEY || '')
  const [currentTrip, setCurrentTrip] = useState<TravelTrip | null>(null)

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#EDE0CC' }}>
      <Navbar
        currentPage={currentPage}
        onPageChange={setCurrentPage}
      />

      <main className="max-w-7xl mx-auto px-4 py-8">
        {currentPage === 'home' && (
          <HomePage
            onTripCreate={setCurrentTrip}
          />
        )}
        {currentPage === 'match' && <MatchPage currentTrip={currentTrip} />}
        {currentPage === 'memories' && <MemoriesPage apiKey={apiKey} />}
      </main>
    </div>
  )
}
