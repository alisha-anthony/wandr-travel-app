'use client'

import { useState } from 'react'
import { TravelTrip } from '@/lib/data'

interface HomePageProps {
  onTripCreate: (trip: TravelTrip) => void
}

const INTEREST_OPTIONS = [
  'hiking',
  'food',
  'culture',
  'photography',
  'history',
  'nature',
  'art',
  'beaches',
  'museums',
  'nightlife',
  'architecture',
  'wildlife',
]

export function HomePage({ onTripCreate }: HomePageProps) {
  const [formData, setFormData] = useState({
    destination: '',
    startDate: '',
    endDate: '',
    interests: [] as string[],
    budget: 'moderate' as 'budget' | 'moderate' | 'luxury',
    travelers: '2',
  })
  const [error, setError] = useState('')

  const handleInterestToggle = (interest: string) => {
    setFormData((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter((i) => i !== interest)
        : [...prev.interests, interest],
    }))
  }

  const handleCreateTrip = () => {
    if (!formData.destination || !formData.startDate) {
      setError('Please fill in destination and start date')
      return
    }

    const trip: TravelTrip = {
      id: Date.now().toString(),
      destination: formData.destination,
      startDate: formData.startDate,
      endDate: formData.endDate || formData.startDate,
      interests: formData.interests.length > 0 ? formData.interests : ['general travel'],
      budget: formData.budget,
      travelers: parseInt(formData.travelers),
    }

    onTripCreate(trip)
    setError('')
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h2 className="text-4xl font-black" style={{ color: '#2D2D2D' }}>Plan Your Trip</h2>
        <p className="text-lg" style={{ color: '#8B7B8B' }}>
          Create an itinerary and find travel companions with shared interests
        </p>
      </div>

      <div className="card-soft p-6 space-y-6" style={{ backgroundColor: '#FFFFFF' }}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold mb-2" style={{ color: '#FF6B9D' }}>Destination</label>
            <input
              type="text"
              placeholder="e.g., Tokyo, Japan"
              value={formData.destination}
              onChange={(e) =>
                setFormData({ ...formData, destination: e.target.value })
              }
              className="input-soft w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-2" style={{ color: '#FF6B9D' }}>Budget Level</label>
            <select
              value={formData.budget}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  budget: e.target.value as 'budget' | 'moderate' | 'luxury',
                })
              }
              className="input-soft w-full"
            >
              <option value="budget">Budget</option>
              <option value="moderate">Moderate</option>
              <option value="luxury">Luxury</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-bold mb-2" style={{ color: '#FF6B9D' }}>Start Date</label>
            <input
              type="date"
              value={formData.startDate}
              onChange={(e) =>
                setFormData({ ...formData, startDate: e.target.value })
              }
              className="input-soft w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-2" style={{ color: '#FF6B9D' }}>End Date</label>
            <input
              type="date"
              value={formData.endDate}
              onChange={(e) =>
                setFormData({ ...formData, endDate: e.target.value })
              }
              className="input-soft w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-2" style={{ color: '#FF6B9D' }}>Travelers</label>
            <select
              value={formData.travelers}
              onChange={(e) =>
                setFormData({ ...formData, travelers: e.target.value })
              }
              className="input-soft w-full"
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'person' : 'people'}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold mb-3" style={{ color: '#FF6B9D' }}>Interests</label>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {INTEREST_OPTIONS.map((interest) => {
              const isSelected = formData.interests.includes(interest);

              return (
                <button
                  key={interest}
                  onClick={() => handleInterestToggle(interest)}
                  className={`tag-soft ${isSelected ? 'selected' : ''}`}
                >
                  {interest.charAt(0).toUpperCase() + interest.slice(1)}
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="p-3 font-bold" style={{ backgroundColor: '#F5E6E6', borderWidth: '2.5px', borderColor: '#CC3333', color: '#CC3333' }}>
            {error}
          </div>
        )}

        <div className="flex gap-2 flex-wrap">
          <button
            onClick={handleCreateTrip}
            className="px-6 py-3 font-bold uppercase tracking-wide transition-all"
            style={{ borderWidth: '3px', borderColor: '#111', backgroundColor: '#111', color: '#EDE0CC', boxShadow: '5px 5px 0 #A8C5A0' }}
          >
            Create Trip
          </button>
        </div>
      </div>
    </div>
  )
}
