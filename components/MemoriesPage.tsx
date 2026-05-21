'use client'

import { useState } from 'react'
import { DEFAULT_MEMORIES, Memory } from '@/lib/data'

interface MemoriesPageProps {
  apiKey: string
}

export function MemoriesPage({ apiKey }: MemoriesPageProps) {
  const [memories, setMemories] = useState<Memory[]>(DEFAULT_MEMORIES)
  const [loading, setLoading] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [newMemory, setNewMemory] = useState({
    location: '',
    description: '',
  })

  const handleGenerateCaption = async (memory: Memory) => {
    if (!apiKey) {
      setError('Please set your API key in the navbar')
      return
    }

    setLoading(memory.id)
    setError('')
    try {
      const { generateCaption } = await import('@/lib/anthropic')
      const caption = await generateCaption(apiKey, memory.description, memory.location)
      setMemories((prev) =>
        prev.map((m) => (m.id === memory.id ? { ...m, caption } : m))
      )
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate caption')
    } finally {
      setLoading(null)
    }
  }

  const handleAddMemory = () => {
    if (!newMemory.location || !newMemory.description) {
      setError('Please fill in all fields')
      return
    }

    const memory: Memory = {
      id: Date.now().toString(),
      location: newMemory.location,
      date: new Date().toISOString().split('T')[0],
      description: newMemory.description,
    }

    setMemories([memory, ...memories])
    setNewMemory({ location: '', description: '' })
    setShowForm(false)
    setError('')
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-3xl font-black tracking-tighter" style={{ color: '#111' }}>Travel Memories</h2>
        <p style={{ color: '#666' }}>
          Preserve your favorite travel moments with AI-generated captions
        </p>
      </div>

      {error && (
        <div className="p-3 font-bold" style={{ backgroundColor: '#F5E6E6', borderWidth: '2.5px', borderColor: '#CC3333', color: '#CC3333' }}>
          {error}
        </div>
      )}

      {!showForm && (
        <button onClick={() => setShowForm(true)} className="px-6 py-3 font-bold uppercase tracking-wide transition-all" style={{ borderWidth: '3px', borderColor: '#111', backgroundColor: '#111', color: '#EDE0CC', boxShadow: '5px 5px 0 #A8C5A0' }}>
          + Add Memory
        </button>
      )}

      {showForm && (
        <div className="p-6 space-y-4" style={{ backgroundColor: '#FFFFFF', border: '3px solid #111', boxShadow: '6px 6px 0 #111' }}>
          <h3 className="text-xl font-black" style={{ color: '#111' }}>Add a New Memory</h3>
          <div>
            <label className="block text-sm font-bold mb-2" style={{ color: '#111' }}>Location</label>
            <input
              type="text"
              placeholder="e.g., Bali, Indonesia"
              value={newMemory.location}
              onChange={(e) =>
                setNewMemory({ ...newMemory, location: e.target.value })
              }
              style={{ borderWidth: '2.5px', borderColor: '#111', backgroundColor: '#FFF9F0', boxShadow: '3px 3px 0 #111' }}
              className="w-full p-3"
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-2" style={{ color: '#111' }}>Description</label>
            <textarea
              placeholder="What happened in this moment?"
              value={newMemory.description}
              onChange={(e) =>
                setNewMemory({ ...newMemory, description: e.target.value })
              }
              style={{ borderWidth: '2.5px', borderColor: '#111', backgroundColor: '#FFF9F0', boxShadow: '3px 3px 0 #111' }}
              className="w-full h-24 p-3"
            />
          </div>
          <div className="flex gap-2">
            <button onClick={handleAddMemory} className="px-6 py-3 font-bold uppercase tracking-wide transition-all" style={{ borderWidth: '3px', borderColor: '#111', backgroundColor: '#111', color: '#EDE0CC', boxShadow: '5px 5px 0 #A8C5A0' }}>
              Save Memory
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="px-6 py-3 font-bold uppercase tracking-wide transition-all"
              style={{ borderWidth: '3px', borderColor: '#111', backgroundColor: '#FFFFFF', color: '#111', boxShadow: '5px 5px 0 #111' }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {memories.map((memory) => (
          <div key={memory.id} className="p-6 flex flex-col space-y-3" style={{ backgroundColor: '#FFFFFF', border: '3px solid #111', boxShadow: '6px 6px 0 #111' }}>
            <div>
              <h3 className="text-lg font-black" style={{ color: '#CC3333' }}>{memory.location}</h3>
              <p className="text-xs" style={{ color: '#999' }}>{memory.date}</p>
            </div>

            <p className="text-sm leading-relaxed" style={{ color: '#111' }}>{memory.description}</p>

            {memory.caption && (
              <div className="p-3" style={{ borderLeft: '4px solid #E8D5A3', backgroundColor: '#FFFAF5' }}>
                <p className="text-xs font-bold mb-1" style={{ color: '#B8A870' }}>AI Caption:</p>
                <p className="text-sm italic" style={{ color: '#111' }}>&quot;{memory.caption}&quot;</p>
              </div>
            )}

            <button
              onClick={() => handleGenerateCaption(memory)}
              disabled={loading === memory.id}
              className="px-6 py-3 font-bold uppercase tracking-wide w-full disabled:opacity-50 mt-auto transition-all"
              style={{ borderWidth: '2.5px', borderColor: '#111', backgroundColor: '#E8C4C4', color: '#111', boxShadow: '4px 4px 0 #111' }}
            >
              {loading === memory.id ? '✨ Generating...' : '✨ Generate Caption'}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
