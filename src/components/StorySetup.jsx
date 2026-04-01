import { useState } from 'react'
import { generateOpening } from '../services/llmService'
import './StorySetup.css'

const GENRES = ['Fantasy', 'Sci-Fi', 'Mystery', 'Romance', 'Horror', 'Comedy']

function StorySetup({ onStartStory }) {
  const [title, setTitle] = useState('')
  const [genre, setGenre] = useState('Fantasy')
  const [hook, setHook] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!title.trim() || !hook.trim()) {
      setError('Please fill in all fields')
      return
    }

    setLoading(true)
    setError('')

    try {
      const opening = await generateOpening(title, genre, hook)
      onStartStory({
        title,
        genre,
        hook,
        story: [opening]
      })
    } catch (err) {
      setError(err.message || 'Failed to generate story opening')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="story-setup">
      <h1>Story Weaver</h1>
      <p className="subtitle">Create your collaborative story with AI</p>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="title">Story Title</label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter your story title..."
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="genre">Genre</label>
          <select
            id="genre"
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            disabled={loading}
          >
            {GENRES.map(g => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="hook">Initial Hook / Setting</label>
          <textarea
            id="hook"
            value={hook}
            onChange={(e) => setHook(e.target.value)}
            placeholder="Describe the initial setting or hook for your story..."
            rows={5}
            disabled={loading}
          />
        </div>

        {error && <div className="error">{error}</div>}

        <button type="submit" disabled={loading} className="start-btn">
          {loading ? 'Generating...' : 'Start the Story'}
        </button>
      </form>
    </div>
  )
}

export default StorySetup
