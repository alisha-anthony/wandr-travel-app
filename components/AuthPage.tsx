'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

interface AuthPageProps {
  onAuthSuccess: (session: any) => void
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

export function AuthPage({ onAuthSuccess }: AuthPageProps) {
  const [isSignUp, setIsSignUp] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Form states
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [age, setAge] = useState('25')
  const [location, setLocation] = useState('')
  const [bio, setBio] = useState('')
  const [travelsPerYear, setTravelsPerYear] = useState('2')
  const [budget, setBudget] = useState<'budget' | 'moderate' | 'luxury'>('moderate')
  const [interests, setInterests] = useState<string[]>([])

  const handleInterestToggle = (interest: string) => {
    setInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((i) => i !== interest)
        : [...prev, interest]
    )
  }

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (!email || !password) {
        throw new Error('Please fill in email and password')
      }

      if (isSignUp) {
        if (!name) {
          throw new Error('Please fill in your name')
        }

        // 1. Sign up user in Supabase Auth
        const { data: authData, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
        })

        if (signUpError) throw signUpError

        const user = authData.user
        if (user) {
          // 2. Create profile in 'profiles' table
          const { error: profileError } = await supabase.from('profiles').upsert({
            id: user.id,
            email: email.toLowerCase(),
            name,
            age: parseInt(age) || 25,
            location: location || 'Unknown',
            bio: bio || '',
            travels_per_year: parseInt(travelsPerYear) || 2,
            interests: interests.length > 0 ? interests : ['general travel'],
            budget: budget,
          })

          if (profileError) {
            console.error('Error creating profile:', profileError)
            // Even if profile fails, user is signed up. We will log them in.
          }
        }

        // Sign in immediately after signup
        const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        if (signInError) throw signInError
        onAuthSuccess(signInData)
      } else {
        // Log in user
        const { data, error: logInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        })

        if (logInError) throw logInError
        onAuthSuccess(data)
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during authentication')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: '#EDE0CC' }}>
      <div className="w-full max-w-2xl space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-6xl font-black italic tracking-tighter" style={{
            background: 'linear-gradient(135deg, #FF6B9D 0%, #FFB5C8 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            WANDR
          </h1>
          <p className="text-lg font-bold" style={{ color: '#8B7B8B' }}>
            {isSignUp ? 'Create your profile and start WANDRing' : 'Connect with travelers and share memories'}
          </p>
        </div>

        {/* Form Card */}
        <div className="card-soft p-8" style={{ backgroundColor: '#FFFFFF' }}>
          {/* Tab Selector */}
          <div className="flex gap-2 p-1 mb-8" style={{ backgroundColor: '#FFF5F0', borderRadius: '50px' }}>
            <button
              onClick={() => { setIsSignUp(false); setError(''); }}
              className="flex-1 py-3 font-bold text-center transition-all"
              style={{
                borderRadius: '50px',
                backgroundColor: !isSignUp ? '#FFB5C8' : 'transparent',
                color: !isSignUp ? '#FFFFFF' : '#2D2D2D',
                boxShadow: !isSignUp ? '0 4px 16px rgba(255, 107, 157, 0.3)' : 'none',
              }}
            >
              Log In
            </button>
            <button
              onClick={() => { setIsSignUp(true); setError(''); }}
              className="flex-1 py-3 font-bold text-center transition-all"
              style={{
                borderRadius: '50px',
                backgroundColor: isSignUp ? '#FFB5C8' : 'transparent',
                color: isSignUp ? '#FFFFFF' : '#2D2D2D',
                boxShadow: isSignUp ? '0 4px 16px rgba(255, 107, 157, 0.3)' : 'none',
              }}
            >
              Sign Up
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleAuth} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold mb-2" style={{ color: '#FF6B9D' }}>Email Address</label>
                <input
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-soft w-full"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-2" style={{ color: '#FF6B9D' }}>Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-soft w-full"
                  required
                />
              </div>
            </div>

            {isSignUp && (
              <div className="space-y-6 border-t-2 pt-6" style={{ borderColor: '#FFE4EE' }}>
                <h3 className="text-xl font-black mb-4" style={{ color: '#2D2D2D' }}>Traveler Profile Details</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-bold mb-2" style={{ color: '#FF6B9D' }}>Display Name</label>
                    <input
                      type="text"
                      placeholder="Alex"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="input-soft w-full"
                      required={isSignUp}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold mb-2" style={{ color: '#FF6B9D' }}>Age</label>
                    <input
                      type="number"
                      min="18"
                      max="100"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      className="input-soft w-full"
                      required={isSignUp}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold mb-2" style={{ color: '#FF6B9D' }}>Home Base</label>
                    <input
                      type="text"
                      placeholder="e.g. Austin, TX"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="input-soft w-full"
                      required={isSignUp}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold mb-2" style={{ color: '#FF6B9D' }}>Travel Budget</label>
                    <select
                      value={budget}
                      onChange={(e) => setBudget(e.target.value as any)}
                      className="input-soft w-full"
                    >
                      <option value="budget">Budget (backpacking, hostels)</option>
                      <option value="moderate">Moderate (hotels, cafes)</option>
                      <option value="luxury">Luxury (resorts, fine dining)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold mb-2" style={{ color: '#FF6B9D' }}>Trips Per Year</label>
                    <select
                      value={travelsPerYear}
                      onChange={(e) => setTravelsPerYear(e.target.value)}
                      className="input-soft w-full"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? 'trip' : 'trips'} / year
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold mb-2" style={{ color: '#FF6B9D' }}>About Me</label>
                  <textarea
                    placeholder="Tell other travelers about yourself..."
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="input-soft w-full h-24 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold mb-3" style={{ color: '#FF6B9D' }}>Pick Your Travel Interests</label>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {INTEREST_OPTIONS.map((interest) => {
                      const isSelected = interests.includes(interest)
                      return (
                        <button
                          type="button"
                          key={interest}
                          onClick={() => handleInterestToggle(interest)}
                          className={`tag-soft text-center py-2 text-sm ${isSelected ? 'selected' : ''}`}
                        >
                          {interest.charAt(0).toUpperCase() + interest.slice(1)}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className="p-3 font-bold" style={{ backgroundColor: '#F5E6E6', borderWidth: '2.5px', borderColor: '#CC3333', color: '#CC3333', borderRadius: '12px' }}>
                ⚠️ {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-soft w-full py-4 text-lg mt-4 disabled:opacity-50"
            >
              {loading ? '⏳ Please Wait...' : isSignUp ? '✨ Create Account & Start WANDRing' : '🚀 Log In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
