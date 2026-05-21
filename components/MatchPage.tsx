'use client'

import { TravelTrip, TravelerProfile, findCompatibleTravelers } from '@/lib/data'

interface MatchPageProps {
  currentTrip: TravelTrip | null
}

export function MatchPage({ currentTrip }: MatchPageProps) {
  if (!currentTrip) {
    return (
      <div className="space-y-6">
        <h2 className="text-3xl font-black tracking-tighter" style={{ color: '#111' }}>Find Travel Companions</h2>
        <div className="p-6 text-center py-8" style={{ backgroundColor: '#FFFFFF', border: '3px solid #111', boxShadow: '6px 6px 0 #111' }}>
          <p className="text-lg font-semibold" style={{ color: '#111' }}>
            Create a trip first to see compatible travelers!
          </p>
        </div>
      </div>
    )
  }

  const compatibleTravelers = findCompatibleTravelers(currentTrip)

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-3xl font-black tracking-tighter" style={{ color: '#111' }}>Find Travel Companions</h2>
        <p className="text-lg font-semibold" style={{ color: '#CC3333' }}>
          {currentTrip.destination} • {currentTrip.startDate}
        </p>
        <p style={{ color: '#666' }}>
          {compatibleTravelers.length} compatible travelers found
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {compatibleTravelers.map((traveler) => (
          <div
            key={traveler.id}
            className="p-6 flex flex-col space-y-3 cursor-pointer"
            style={{ backgroundColor: '#FFFFFF', border: '3px solid #111', boxShadow: '6px 6px 0 #111' }}
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-black" style={{ color: '#111' }}>{traveler.name}</h3>
                <p className="text-sm" style={{ color: '#666' }}>
                  {traveler.age} • {traveler.location}
                </p>
              </div>
              <div className="px-3 py-1 font-bold text-sm" style={{ backgroundColor: '#CC3333', color: '#FFFFFF', border: '2.5px solid #111' }}>
                {traveler.compatibility}%
              </div>
            </div>

            <p className="text-sm leading-relaxed" style={{ color: '#111' }}>{traveler.bio}</p>

            <div className="pt-3" style={{ borderTop: '2.5px solid #111' }}>
              <p className="text-xs font-bold mb-2" style={{ color: '#111' }}>INTERESTS</p>
              <div className="flex flex-wrap gap-1">
                {traveler.interests.map((interest) => (
                  <span
                    key={interest}
                    className="text-xs px-2 py-1"
                    style={{ backgroundColor: '#E8D5A3', borderWidth: '2px', borderColor: '#111', color: '#111' }}
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-3 space-y-1 text-sm" style={{ borderTop: '2.5px solid #111' }}>
              <div className="flex justify-between">
                <span className="font-bold" style={{ color: '#111' }}>Budget:</span>
                <span className="uppercase font-semibold" style={{ color: '#CC3333' }}>
                  {traveler.budget}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-bold" style={{ color: '#111' }}>Travels/Year:</span>
                <span style={{ color: '#111' }}>{traveler.travelsPerYear}</span>
              </div>
            </div>

            <button className="px-6 py-3 font-bold uppercase tracking-wide w-full transition-all" style={{ borderWidth: '2.5px', borderColor: '#111', backgroundColor: '#E8C4C4', color: '#111', boxShadow: '4px 4px 0 #111' }}>Connect</button>
          </div>
        ))}
      </div>
    </div>
  )
}
