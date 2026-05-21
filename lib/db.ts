import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import { TravelTrip, TravelerProfile, Memory } from './data'

const DB_DIR = path.join(process.cwd(), 'data')
const DB_FILE = path.join(DB_DIR, 'db.json')

export interface User {
  id: string
  email: string
  passwordHash: string
  name: string
  age: number
  location: string
  bio: string
  travelsPerYear: number
  interests: string[]
  budget: 'budget' | 'moderate' | 'luxury'
}

export interface Connection {
  id: string
  userId: string
  travelerId: string
  status: 'connected'
  createdAt: string
}

export interface Message {
  id: string
  senderId: string
  receiverId: string
  content: string
  timestamp: string
}

interface DatabaseSchema {
  users: User[]
  trips: TravelTrip[]
  memories: Memory[]
  connections: Connection[]
  messages: Message[]
}

const DEFAULT_TRAVELER_PROFILES = [
  {
    id: 'traveler_1',
    email: 'alex@wandr.com',
    passwordHash: '',
    name: 'Alex Chen',
    age: 28,
    location: 'San Francisco, CA',
    bio: 'Adventure seeker who loves hiking and local food',
    interests: ['hiking', 'food', 'culture', 'photography'],
    budget: 'moderate' as const,
    travelsPerYear: 4,
  },
  {
    id: 'traveler_2',
    email: 'maya@wandr.com',
    passwordHash: '',
    name: 'Maya Rodriguez',
    age: 26,
    location: 'Austin, TX',
    bio: 'Digital nomad exploring off-the-beaten-path destinations',
    interests: ['culture', 'nature', 'art'],
    budget: 'budget' as const,
    travelsPerYear: 8,
  },
  {
    id: 'traveler_3',
    email: 'james@wandr.com',
    passwordHash: '',
    name: 'James Patterson',
    age: 32,
    location: 'New York, NY',
    bio: 'Urban explorer and museum enthusiast',
    interests: ['history', 'museums', 'food', 'architecture'],
    budget: 'luxury' as const,
    travelsPerYear: 6,
  },
  {
    id: 'traveler_4',
    email: 'sofia@wandr.com',
    passwordHash: '',
    name: 'Sofia Bergstrom',
    age: 24,
    location: 'Portland, OR',
    bio: 'Budget traveler with passion for sustainable tourism',
    interests: ['nature', 'wildlife'],
    budget: 'budget' as const,
    travelsPerYear: 5,
  },
  {
    id: 'traveler_5',
    email: 'raj@wandr.com',
    passwordHash: '',
    name: 'Raj Patel',
    age: 30,
    location: 'Seattle, WA',
    bio: 'Tech worker who loves outdoor adventures and photography',
    interests: ['photography', 'hiking', 'food'],
    budget: 'moderate' as const,
    travelsPerYear: 3,
  },
]

// Simple helper to hash passwords with built-in crypto
export function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex')
}

// Read database file
function readDb(): DatabaseSchema {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true })
  }

  if (!fs.existsSync(DB_FILE)) {
    const initialDb: DatabaseSchema = {
      users: DEFAULT_TRAVELER_PROFILES.map(p => ({
        ...p,
        passwordHash: hashPassword('password123') // default password for mock profiles
      })),
      trips: [],
      memories: [
        {
          id: 'mem_1',
          location: 'Bali, Indonesia',
          date: '2024-02-15',
          description: 'Sunrise at Mount Batur with friends, watched the clouds part revealing the valley below',
          caption: 'Chasing sunrises on top of active volcanoes'
        },
        {
          id: 'mem_2',
          location: 'Barcelona, Spain',
          date: '2024-03-22',
          description: 'Gothic Quarter wandering, found a hidden tapas bar with locals singing',
          caption: 'Lost in the Gothic corridors, found music & tapas'
        }
      ],
      connections: [],
      messages: []
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2), 'utf-8')
    return initialDb
  }

  try {
    const data = fs.readFileSync(DB_FILE, 'utf-8')
    return JSON.parse(data)
  } catch (error) {
    console.error('Error reading database file, resetting database:', error)
    return { users: [], trips: [], memories: [], connections: [], messages: [] }
  }
}

// Write database file
function writeDb(data: DatabaseSchema): void {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true })
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8')
}

// Database helper functions
export const db = {
  // Users CRUD
  getUsers: () => readDb().users,
  getUserById: (id: string) => readDb().users.find(u => u.id === id),
  getUserByEmail: (email: string) => readDb().users.find(u => u.email.toLowerCase() === email.toLowerCase()),
  createUser: (user: Omit<User, 'id'>) => {
    const data = readDb()
    const newUser: User = {
      ...user,
      id: 'user_' + Date.now().toString()
    }
    data.users.push(newUser)
    writeDb(data)
    return newUser
  },

  // Trips CRUD
  getTripsByUserId: (userId: string) => {
    // Filter trips that are owned by this user
    return readDb().trips.filter(t => (t as any).userId === userId)
  },
  createTrip: (userId: string, trip: Omit<TravelTrip, 'id'>) => {
    const data = readDb()
    const newTrip: TravelTrip = {
      ...trip,
      id: 'trip_' + Date.now().toString(),
      userId // Attach user ID
    } as any
    data.trips.push(newTrip)
    writeDb(data)
    return newTrip
  },

  // Memories CRUD
  getMemoriesByUserId: (userId: string) => {
    return readDb().memories.filter(m => (m as any).userId === userId)
  },
  createMemory: (userId: string, memory: Omit<Memory, 'id'>) => {
    const data = readDb()
    const newMemory: Memory = {
      ...memory,
      id: 'mem_' + Date.now().toString(),
      userId // Attach user ID
    } as any
    data.memories.push(newMemory)
    writeDb(data)
    return newMemory
  },

  // Connections CRUD
  getConnectionsByUserId: (userId: string) => {
    return readDb().connections.filter(c => c.userId === userId)
  },
  createConnection: (userId: string, travelerId: string) => {
    const data = readDb()
    // Avoid duplicates
    const exists = data.connections.some(c => c.userId === userId && c.travelerId === travelerId)
    if (exists) {
      return data.connections.find(c => c.userId === userId && c.travelerId === travelerId)!
    }

    const newConnection: Connection = {
      id: 'conn_' + Date.now().toString(),
      userId,
      travelerId,
      status: 'connected',
      createdAt: new Date().toISOString()
    }
    data.connections.push(newConnection)
    writeDb(data)
    return newConnection
  },

  // Messages CRUD
  getMessages: (userA: string, userB: string) => {
    return readDb().messages.filter(
      m => (m.senderId === userA && m.receiverId === userB) || 
           (m.senderId === userB && m.receiverId === userA)
    ).sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
  },
  createMessage: (senderId: string, receiverId: string, content: string) => {
    const data = readDb()
    const newMessage: Message = {
      id: 'msg_' + Date.now().toString(),
      senderId,
      receiverId,
      content,
      timestamp: new Date().toISOString()
    }
    data.messages.push(newMessage)
    writeDb(data)
    return newMessage
  }
}
