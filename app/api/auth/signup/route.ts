import { NextResponse } from 'next/server'
import { db, hashPassword } from '@/lib/db'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, password, name, age, location, bio, travelsPerYear, interests, budget } = body

    if (!email || !password || !name) {
      return NextResponse.json(
        { error: 'Email, password, and name are required' },
        { status: 400 }
      )
    }

    const existingUser = db.getUserByEmail(email)
    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 400 }
      )
    }

    const passwordHash = hashPassword(password)
    const newUser = db.createUser({
      email,
      passwordHash,
      name,
      age: age ? parseInt(age) : 25,
      location: location || '',
      bio: bio || '',
      travelsPerYear: travelsPerYear ? parseInt(travelsPerYear) : 2,
      interests: interests || [],
      budget: budget || 'moderate'
    })

    // Return user without password hash
    const { passwordHash: _, ...safeUser } = newUser
    return NextResponse.json(safeUser)
  } catch (error) {
    console.error('Signup error:', error)
    return NextResponse.json(
      { error: 'An error occurred during sign up' },
      { status: 500 }
    )
  }
}
