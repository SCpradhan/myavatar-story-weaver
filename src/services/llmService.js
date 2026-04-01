// Using Groq API (free tier with fast inference)
// Get your API key from: https://console.groq.com/keys

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY || ''
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions'
const MODEL = 'llama-3.3-70b-versatile'

async function callGroqAPI(messages, temperature = 0.7) {
  if (!GROQ_API_KEY) {
    throw new Error('Please set VITE_GROQ_API_KEY in your .env file. Get a free key from https://console.groq.com/keys')
  }

  try {
    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        messages,
        temperature,
        max_tokens: 1024,
      }),
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({}))
      
      // RATE-LIMIT AWARENESS: Detect and handle 429 status with friendly message
      if (response.status === 429) {
        throw new Error('Rate limit reached. Please try again in a moment.')
      }
      
      // SECURITY: Handle authentication errors with helpful guidance
      if (response.status === 401) {
        throw new Error('Invalid API key. Please check your .env file.')
      }
      
      throw new Error(error.error?.message || `API request failed (${response.status})`)
    }

    const data = await response.json()
    return data.choices[0].message.content
  } catch (error) {
    // Network errors
    if (error.message.includes('fetch')) {
      throw new Error('Network error. Please check your internet connection.')
    }
    throw error
  }
}

export async function generateOpening(title, genre, hook) {
  const messages = [
    {
      role: 'system',
      content: `You are a creative storytelling assistant specializing in ${genre} fiction. Your role is to:
- Write engaging, immersive prose that matches the ${genre} genre conventions
- Maintain consistent tone, style, and atmosphere throughout
- Create vivid descriptions and compelling characters
- Follow proper narrative structure and pacing
- Keep responses between 150-250 words for openings`
    },
    {
      role: 'user',
      content: `Write a compelling opening paragraph for a ${genre} story titled "${title}". 
      
Initial hook/setting: ${hook}

Create an immersive opening that sets the tone, introduces the setting, and draws readers in. Stay true to ${genre} genre conventions.`
    }
  ]

  return await callGroqAPI(messages, 0.8)
}

export async function continueStory(title, genre, hook, storyHistory, temperature, userChoice = null) {
  // CONSISTENCY: Join all previous story paragraphs to maintain full context
  // This ensures the AI remembers all events, characters, and plot points
  const fullStory = storyHistory.join('\n\n')
  
  const messages = [
    {
      role: 'system',
      content: `You are a masterful collaborative storyteller. Continue the story in the ${genre} genre while staying 100% consistent with all previous events, character personalities, and world rules. Never contradict earlier parts of the story. Write in vivid but concise third-person narrative. Keep the tone engaging and fun.

Your responsibilities:
- Maintain absolute consistency with established characters, plot points, and world-building
- Match the tone and style of the existing narrative
- Follow ${genre} genre conventions and tropes
- Ensure smooth narrative flow and logical progression
- Keep character voices and motivations consistent
- Write 1-2 coherent paragraphs per continuation`
    },
    {
      role: 'user',
      content: `Continue this ${genre} story titled "${title}".

Initial hook: ${hook}

Story so far:
${fullStory}

${userChoice ? `The reader chose: "${userChoice}"\n\nIncorporate this choice naturally into the narrative.\n\n` : ''}
Write 1-2 coherent paragraphs that continue the story. Maintain all established details and stay true to the ${genre} genre.`
    }
  ]

  return await callGroqAPI(messages, temperature)
}

export async function generateChoices(title, genre, hook, storyHistory, temperature) {
  // CONSISTENCY: Full story context ensures choices are relevant and consistent
  const fullStory = storyHistory.join('\n\n')
  
  const messages = [
    {
      role: 'system',
      content: `You are a creative storytelling assistant specializing in branching narratives. Your role:
- Generate 3 distinct, meaningful choices that lead to different story paths
- Ensure each choice is consistent with the established story and ${genre} genre
- Make choices compelling and consequential
- Keep each choice concise (one sentence)
- Maintain the story's tone and style in the choice descriptions`
    },
    {
      role: 'user',
      content: `Based on this ${genre} story titled "${title}", generate 3 distinct branching choices for what happens next.

Initial hook: ${hook}

Story so far:
${fullStory}

Provide exactly 3 choices as a JSON array of strings. Each choice should be a brief, compelling option (one sentence) that leads the story in a meaningfully different direction.

Format: ["choice 1", "choice 2", "choice 3"]

Return ONLY the JSON array, no additional text.`
    }
  ]

  const response = await callGroqAPI(messages, temperature)
  
  try {
    // ROBUST PARSING: Try to parse JSON response first
    const parsed = JSON.parse(response)
    if (Array.isArray(parsed) && parsed.length === 3) {
      return parsed
    }
  } catch (e) {
    // FALLBACK: If JSON parsing fails, extract choices from text format
    // This handles cases where the AI doesn't return pure JSON
    const lines = response.split('\n').filter(line => line.trim())
    if (lines.length >= 3) {
      return lines.slice(0, 3).map(line => line.replace(/^[\d\.\-\*\[\]]+\s*/, '').replace(/^["']|["']$/g, ''))
    }
  }
  
  throw new Error('Failed to generate valid choices. Please try again.')
}
