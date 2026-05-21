import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const { description, location } = await request.json()
    const apiKey = process.env.ANTHROPIC_API_KEY || process.env.NEXT_PUBLIC_ANTHROPIC_API_KEY

    if (!apiKey) {
      return NextResponse.json(
        { error: 'Anthropic API key is not configured on the server side. Please set ANTHROPIC_API_KEY in your .env.local file.' },
        { status: 500 }
      )
    }

    if (!description || !location) {
      return NextResponse.json(
        { error: 'Description and location are required.' },
        { status: 400 }
      )
    }

    // Call Anthropic API directly using node fetch
    const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages'
    const MODEL = 'claude-3-5-sonnet-20241022'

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
            content: `Write a creative, short caption for a travel memory photo from ${location}. Description: ${description}. Keep it under 100 characters, punchy and memorable. Do not include quotes.`,
          },
        ],
      }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      return NextResponse.json(
        { error: errorData.error?.message || 'Failed to generate caption from Anthropic.' },
        { status: response.status }
      )
    }

    const data = await response.json()
    const caption = data.content[0].text.trim().replace(/^"|"$/g, '') // remove surrounding quotes if any
    return NextResponse.json({ caption })
  } catch (error) {
    console.error('Caption generation backend error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal Server Error' },
      { status: 500 }
    )
  }
}
