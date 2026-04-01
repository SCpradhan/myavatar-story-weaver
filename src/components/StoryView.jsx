import { useState, useEffect } from 'react'
import { continueStory, generateChoices } from '../services/llmService'
import { remixGenre, extractCharacters, generateVisualizationPrompt, exportStoryAsMarkdown, downloadMarkdown } from '../services/bonusFeatures'
import './StoryView.css'

const GENRES = ['Fantasy', 'Sci-Fi', 'Mystery', 'Romance', 'Horror', 'Comedy']

function StoryView({ storyData, onRestart }) {
  const [story, setStory] = useState(storyData.story)
  const [userInput, setUserInput] = useState('')
  const [temperature, setTemperature] = useState(0.7)
  const [loading, setLoading] = useState(false)
  const [choices, setChoices] = useState(null)
  const [error, setError] = useState('')
  const [characters, setCharacters] = useState([])
  const [showCharacters, setShowCharacters] = useState(false)
  const [visualPrompt, setVisualPrompt] = useState('')
  const [showVisualPrompt, setShowVisualPrompt] = useState(false)
  const [retryCountdown, setRetryCountdown] = useState(0)

  // RATE-LIMIT HANDLING: Countdown timer for retry logic
  // Automatically decrements every second when rate limit is hit
  useEffect(() => {
    if (retryCountdown > 0) {
      const timer = setTimeout(() => setRetryCountdown(retryCountdown - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [retryCountdown])

  const handleContinueWithAI = async () => {
    setLoading(true)
    setError('')
    setChoices(null)

    try {
      const continuation = await continueStory(
        storyData.title,
        storyData.genre,
        storyData.hook,
        story,
        temperature
      )
      setStory([...story, continuation])
    } catch (err) {
      setError(err.message || 'Failed to continue story')
      // RATE-LIMIT AWARENESS: Start 30-second countdown when rate limit detected
      if (err.message.includes('Rate limit')) {
        setRetryCountdown(30)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleGetChoices = async () => {
    setLoading(true)
    setError('')

    try {
      const generatedChoices = await generateChoices(
        storyData.title,
        storyData.genre,
        storyData.hook,
        story,
        temperature
      )
      setChoices(generatedChoices)
    } catch (err) {
      setError(err.message || 'Failed to generate choices')
      if (err.message.includes('Rate limit')) {
        setRetryCountdown(30)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleSelectChoice = async (choice) => {
    setLoading(true)
    setError('')

    try {
      const continuation = await continueStory(
        storyData.title,
        storyData.genre,
        storyData.hook,
        story,
        temperature,
        choice
      )
      setStory([...story, `[Choice: ${choice}]`, continuation])
      setChoices(null)
    } catch (err) {
      setError(err.message || 'Failed to continue with choice')
      if (err.message.includes('Rate limit')) {
        setRetryCountdown(30)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleUndoLastTurn = () => {
    if (story.length > 1) {
      setStory(story.slice(0, -1))
      setChoices(null)
      setError('')
    }
  }

  const handleRemixGenre = async (newGenre) => {
    if (story.length < 2) return
    
    setLoading(true)
    setError('')

    try {
      const latestParagraph = story[story.length - 1]
      const remixed = await remixGenre(latestParagraph, storyData.genre, newGenre)
      const newStory = [...story.slice(0, -1), `[Remixed to ${newGenre}]`, remixed]
      setStory(newStory)
    } catch (err) {
      setError(err.message || 'Failed to remix genre')
      if (err.message.includes('Rate limit')) {
        setRetryCountdown(30)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleExtractCharacters = async () => {
    setLoading(true)
    setError('')

    try {
      const extracted = await extractCharacters(story)
      setCharacters(extracted)
      setShowCharacters(true)
    } catch (err) {
      setError(err.message || 'Failed to extract characters')
    } finally {
      setLoading(false)
    }
  }

  const handleGenerateVisual = async () => {
    if (story.length < 1) return
    
    setLoading(true)
    setError('')

    try {
      const latestParagraph = story[story.length - 1]
      const prompt = await generateVisualizationPrompt(latestParagraph)
      setVisualPrompt(prompt)
      setShowVisualPrompt(true)
    } catch (err) {
      setError(err.message || 'Failed to generate visualization prompt')
    } finally {
      setLoading(false)
    }
  }

  const handleExportMarkdown = () => {
    const markdown = exportStoryAsMarkdown(storyData.title, storyData.genre, storyData.hook, story)
    const filename = `${storyData.title.replace(/\s+/g, '-').toLowerCase()}.md`
    downloadMarkdown(markdown, filename)
  }

  const handleAddUserInput = () => {
    if (userInput.trim()) {
      setStory([...story, `[You wrote: ${userInput.trim()}]`])
      setUserInput('')
      setChoices(null)
    }
  }

  return (
    <div className="story-view">
      <div className="story-header">
        <div>
          <h1>{storyData.title}</h1>
          <div className="story-meta">
            <span className="genre-badge">{storyData.genre}</span>
            <span className="hook-text">Hook: {storyData.hook}</span>
          </div>
        </div>
        <button onClick={onRestart} className="restart-btn">New Story</button>
      </div>

      <div className="story-content">
        {story.map((paragraph, idx) => (
          <p key={idx} className={paragraph.startsWith('[') ? 'user-contribution' : ''}>
            {paragraph}
          </p>
        ))}
      </div>

      {error && (
        <div className="error">
          {error}
          {retryCountdown > 0 && <span> Retry in {retryCountdown}s...</span>}
        </div>
      )}

      {showCharacters && characters.length > 0 && (
        <div className="characters-panel">
          <div className="panel-header">
            <h3>Character Tracker</h3>
            <button onClick={() => setShowCharacters(false)} className="close-btn">×</button>
          </div>
          {characters.map((char, idx) => (
            <div key={idx} className="character-item">
              <strong>{char.name}</strong>: {char.description}
            </div>
          ))}
        </div>
      )}

      {showVisualPrompt && visualPrompt && (
        <div className="visual-prompt-panel">
          <div className="panel-header">
            <h3>Visualization Prompt (for DALL-E, Flux, etc.)</h3>
            <button onClick={() => setShowVisualPrompt(false)} className="close-btn">×</button>
          </div>
          <p className="visual-prompt-text">{visualPrompt}</p>
          <button 
            onClick={() => navigator.clipboard.writeText(visualPrompt)}
            className="copy-btn"
          >
            Copy to Clipboard
          </button>
        </div>
      )}

      {choices && (
        <div className="choices-container">
          <h3>Choose your path:</h3>
          {choices.map((choice, idx) => (
            <button
              key={idx}
              onClick={() => handleSelectChoice(choice)}
              disabled={loading}
              className="choice-btn"
            >
              {idx + 1}. {choice}
            </button>
          ))}
        </div>
      )}

      <div className="controls">
        <div className="temperature-control">
          <label>
            Creativity: {temperature.toFixed(1)}
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={temperature}
              onChange={(e) => setTemperature(parseFloat(e.target.value))}
              disabled={loading}
            />
          </label>
        </div>

        <div className="user-input-section">
          <input
            type="text"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder="Add your own sentence to the story..."
            disabled={loading}
            onKeyPress={(e) => e.key === 'Enter' && handleAddUserInput()}
          />
          <button onClick={handleAddUserInput} disabled={loading || !userInput.trim()}>
            Add
          </button>
        </div>

        <div className="action-buttons">
          <button
            onClick={handleContinueWithAI}
            disabled={loading || retryCountdown > 0}
            className="primary-btn"
          >
            {loading ? 'Generating...' : retryCountdown > 0 ? `Wait ${retryCountdown}s` : 'Continue with AI'}
          </button>
          <button
            onClick={handleGetChoices}
            disabled={loading || retryCountdown > 0}
            className="secondary-btn"
          >
            Give Me Choices
          </button>
        </div>

        <div className="bonus-features">
          <button onClick={handleUndoLastTurn} disabled={loading || story.length <= 1} className="bonus-btn">
            ↶ Undo Last Turn
          </button>
          <button onClick={handleExtractCharacters} disabled={loading} className="bonus-btn">
            👥 Character Tracker
          </button>
          <button onClick={handleGenerateVisual} disabled={loading || story.length < 1} className="bonus-btn">
            🎨 Generate Visual Prompt
          </button>
          <button onClick={handleExportMarkdown} disabled={story.length < 1} className="bonus-btn">
            📥 Export as Markdown
          </button>
          
          <div className="genre-remix">
            <label>Genre Remix:</label>
            <select 
              onChange={(e) => e.target.value && handleRemixGenre(e.target.value)}
              disabled={loading || story.length < 2}
              value=""
            >
              <option value="">Select genre to remix...</option>
              {GENRES.filter(g => g !== storyData.genre).map(g => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  )
}

export default StoryView
