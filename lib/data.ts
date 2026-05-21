export interface TravelTrip {
  id: string
  destination: string
  startDate: string
  endDate: string
  interests: string[]
  budget: 'budget' | 'moderate' | 'luxury'
  travelers: number
}

export interface TravelerProfile {
  id: string
  name: string
  age: number
  location: string
  bio: string
  interests: string[]
  budget: 'budget' | 'moderate' | 'luxury'
  travelsPerYear: number
  compatibility: number
}

export interface Memory {
  id: string
  location: string
  date: string
  description: string
  caption?: string
}

// Hardcoded traveler profiles for matching
export const TRAVELER_PROFILES: TravelerProfile[] = [
  {
    id: '1',
    name: 'Alex Chen',
    age: 28,
    location: 'San Francisco, CA',
    bio: 'Adventure seeker who loves hiking and local food',
    interests: ['hiking', 'food', 'culture', 'photography'],
    budget: 'moderate',
    travelsPerYear: 4,
    compatibility: 85,
  },
  {
    id: '2',
    name: 'Maya Rodriguez',
    age: 26,
    location: 'Austin, TX',
    bio: 'Digital nomad exploring off-the-beaten-path destinations',
    interests: ['culture', 'digital nomad', 'nature', 'art'],
    budget: 'budget',
    travelsPerYear: 8,
    compatibility: 72,
  },
  {
    id: '3',
    name: 'James Patterson',
    age: 32,
    location: 'New York, NY',
    bio: 'Urban explorer and museum enthusiast',
    interests: ['history', 'museums', 'food', 'architecture'],
    budget: 'luxury',
    travelsPerYear: 6,
    compatibility: 68,
  },
  {
    id: '4',
    name: 'Sofia Bergstrom',
    age: 24,
    location: 'Portland, OR',
    bio: 'Budget traveler with passion for sustainable tourism',
    interests: ['sustainability', 'nature', 'budget travel', 'wildlife'],
    budget: 'budget',
    travelsPerYear: 5,
    compatibility: 78,
  },
  {
    id: '5',
    name: 'Raj Patel',
    age: 30,
    location: 'Seattle, WA',
    bio: 'Tech worker who loves outdoor adventures and photography',
    interests: ['photography', 'hiking', 'technology', 'food'],
    budget: 'moderate',
    travelsPerYear: 3,
    compatibility: 81,
  },
]

// Hardcoded memory cards
export const DEFAULT_MEMORIES: Memory[] = [
  {
    id: '1',
    location: 'Bali, Indonesia',
    date: '2024-02-15',
    description: 'Sunrise at Mount Batur with friends, watched the clouds part revealing the valley below',
  },
  {
    id: '2',
    location: 'Barcelona, Spain',
    date: '2024-03-22',
    description: 'Gothic Quarter wandering, found a hidden tapas bar with locals singing',
  },
  {
    id: '3',
    location: 'Tokyo, Japan',
    date: '2024-04-10',
    description: 'Late night ramen in Shibuya, met travelers from 5 different countries',
  },
  {
    id: '4',
    location: 'Iceland',
    date: '2024-05-03',
    description: 'Chased the Northern Lights, finally caught them dancing across the sky',
  },
  {
    id: '5',
    location: 'Peru',
    date: '2024-06-18',
    description: 'Machu Picchu trek, exhausted but felt truly alive at the summit',
  },
]

export function calculateCompatibility(
  userInterests: string[],
  travelerInterests: string[]
): number {
  const commonInterests = userInterests.filter((interest) =>
    travelerInterests.some((t) => t.toLowerCase() === interest.toLowerCase())
  )
  return Math.round((commonInterests.length / Math.max(userInterests.length, 1)) * 100)
}

export function findCompatibleTravelers(
  userTrip: TravelTrip,
  travelers: TravelerProfile[] = TRAVELER_PROFILES
): TravelerProfile[] {
  return travelers
    .map((traveler) => ({
      ...traveler,
      compatibility: calculateCompatibility(userTrip.interests, traveler.interests),
    }))
    .sort((a, b) => b.compatibility - a.compatibility)
}
