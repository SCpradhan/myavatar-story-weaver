import { useState } from 'react'
import StorySetup from './components/StorySetup'
import StoryView from './components/StoryView'
import './App.css'

function App() {
  const [storyStarted, setStoryStarted] = useState(false)
  const [storyData, setStoryData] = useState(null)

  const handleStartStory = (data) => {
    setStoryData(data)
    setStoryStarted(true)
  }

  const handleRestart = () => {
    setStoryStarted(false)
    setStoryData(null)
  }

  return (
    <div className="app">
      {!storyStarted ? (
        <StorySetup onStartStory={handleStartStory} />
      ) : (
        <StoryView storyData={storyData} onRestart={handleRestart} />
      )}
    </div>
  )
}

export default App
