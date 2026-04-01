// Bonus features for Story Weaver

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY || ''
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions'
const MODEL = 'llama-3.3-70b-versatile'

async function callGroqAPI(messages, temperature = 0.7) {
  if (!GROQ_API_KEY) {
    throw new Error('Please set VITE_GROQ_API_KEY in your .env file')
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
      
      if (response.status === 429) {
        throw new Error('Rate limit reached. Please try again in a moment.')
      }
      
      if (response.status === 401) {
        throw new Error('Invalid API key. Please check your .env file.')
      }
      
      throw new Error(error.error?.message || `API request failed (${response.status})`)
    }

    const data = await response.json()
    return data.choices[0].message.content
  } catch (error) {
    if (error.message.includes('fetch')) {
      throw new Error('Network error. Please check your internet connection.')
    }
    throw error
  }
}

// Genre Remix: Rewrite latest section in a different genre
export async function remixGenre(latestParagraph, currentGenre, newGenre) {
  const messages = [
    {
      role: 'system',
      content: `You are a creative storytelling assistant specializing in genre adaptation. Rewrite content to match different genre conventions while preserving the core plot and events.`
    },
    {
      role: 'user',
      content: `Rewrite this ${currentGenre} story paragraph in the ${newGenre} genre. Keep the same plot events and character actions, but change the tone, style, and atmosphere to match ${newGenre} conventions.

Original paragraph:
${latestParagraph}

Rewrite it as ${newGenre}:`
    }
  ]

  return await callGroqAPI(messages, 0.8)
}

// Character Tracker: Extract characters from story
export async function extractCharacters(storyHistory) {
  const fullStory = storyHistory.join('\n\n')
  
  const messages = [
    {
      role: 'system',
      content: `You are a story analysis assistant. Extract character information from narratives and provide concise descriptions.`
    },
    {
      role: 'user',
      content: `Analyze this story and extract all named characters. For each character, provide a brief description (one sentence).

Story:
${fullStory}

Return a JSON array of objects with this format:
[{"name": "Character Name", "description": "Brief description"}]

Return ONLY the JSON array, no additional text.`
    }
  ]

  const response = await callGroqAPI(messages, 0.3)
  
  try {
    const parsed = JSON.parse(response)
    if (Array.isArray(parsed)) {
      return parsed
    }
  } catch (e) {
    // Fallback: return empty array
    return []
  }
  
  return []
}

// Generate visualization prompt for DALL-E, Flux, etc.
export async function generateVisualizationPrompt(paragraph) {
  const messages = [
    {
      role: 'system',
      content: `You are an expert at creating detailed image generation prompts for AI art tools like DALL-E and Flux.`
    },
    {
      role: 'user',
      content: `Create a detailed image generation prompt based on this story paragraph. Focus on visual elements: setting, characters, mood, lighting, and composition.

Paragraph:
${paragraph}

Write a concise but vivid prompt (2-3 sentences) suitable for DALL-E or Flux:`
    }
  ]

  return await callGroqAPI(messages, 0.7)
}

// Export story as Markdown
export function exportStoryAsMarkdown(title, genre, hook, storyHistory) {
  const timestamp = new Date().toLocaleDateString()
  
  let markdown = `# ${title}\n\n`
  markdown += `**Genre:** ${genre}  \n`
  markdown += `**Created:** ${timestamp}  \n`
  markdown += `**Initial Hook:** ${hook}\n\n`
  markdown += `---\n\n`
  
  storyHistory.forEach((paragraph, idx) => {
    if (paragraph.startsWith('[')) {
      // User contributions or choices
      markdown += `\n*${paragraph}*\n\n`
    } else {
      markdown += `${paragraph}\n\n`
    }
  })
  
  return markdown
}

// Download markdown file
export function downloadMarkdown(content, filename) {
  const blob = new Blob([content], { type: 'text/markdown' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
