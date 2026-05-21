// Anthropic API client for client-side usage
const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages'
const MODEL = 'claude-3-5-sonnet-20241022'

export async function generateCaption(
  apiKey: string,
  description: string,
  location: string
): Promise<string> {
  if (!apiKey) {
    throw new Error('API key is required')
  }

  try {
    const response = await fetch(ANTHROPIC_API_URL, {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 150,
        messages: [
          {
            role: 'user',
            content: `Write a creative, short caption for a travel memory photo from ${location}. Description: ${description}. Keep it under 100 characters, punchy and memorable.`,
          },
        ],
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error?.message || 'Failed to generate caption')
    }

    const data = await response.json()
    return data.content[0].text.trim()
  } catch (error) {
    console.error('[v0] Caption generation error:', error)
    throw error
  }
}

export async function generateItineraryTips(
  apiKey: string,
  destination: string,
  duration: string,
  interests: string[]
): Promise<string[]> {
  if (!apiKey) {
    throw new Error('API key is required')
  }

  try {
    const response = await fetch(ANTHROPIC_API_URL, {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 300,
        messages: [
          {
            role: 'user',
            content: `Generate 3 quick travel tips for a ${duration}-day trip to ${destination} with interests in: ${interests.join(', ')}. Format as bullet points.`,
          },
        ],
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error?.message || 'Failed to generate tips')
    }

    const data = await response.json()
    const text: string = data.content[0].text.trim()
    return text.split('\n').filter((line) => line.trim().length > 0)
  } catch (error) {
    console.error('[v0] Tips generation error:', error)
    throw error
  }
}
