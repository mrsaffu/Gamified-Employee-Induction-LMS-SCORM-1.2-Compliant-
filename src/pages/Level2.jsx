import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { MdEmojiEvents } from 'react-icons/md'
import { useLearning } from '../contexts/LearningContext'
import content from '../data/content.json'
import '../styles/levels.css'

const Level2 = () => {
  const navigate = useNavigate()
  const { addScore, completeLevel, saveLevelProgress, level2Progress } = useLearning()
  const { level2 } = content

  const [concepts, setConcepts] = useState([])
  const [examples, setExamples] = useState([])
  const [selectedConcept, setSelectedConcept] = useState(null)
  const [selectedExample, setSelectedExample] = useState(null)
  const [matchedPairs, setMatchedPairs] = useState([])
  const [isComplete, setIsComplete] = useState(false)
  const [wrongPair, setWrongPair] = useState(null)

  useEffect(() => {
    if (level2Progress) {
      setMatchedPairs(level2Progress.matchedPairs || [])
      setIsComplete(level2Progress.isComplete || false)

      const matchedIds = (level2Progress.matchedPairs || []).map(p => p.conceptId)
      const remaining = level2.matches.filter(m => !matchedIds.includes(m.concept))

      setConcepts(remaining.map(m => ({ ...m, id: m.concept })))
      setExamples(remaining.map(m => ({ ...m, id: m.example })))
    } else {
      const shuffled = [...level2.matches].sort(() => Math.random() - 0.5)
      setConcepts(shuffled.map(m => ({ ...m, id: m.concept })))
      setExamples(shuffled.map(m => ({ ...m, id: m.example })).sort(() => Math.random() - 0.5))
    }
  }, [])

  const handleConceptClick = (concept) => {
    if (matchedPairs.find(p => p.conceptId === concept.concept)) return
    setSelectedConcept(
      selectedConcept?.concept === concept.concept ? null : concept
    )
    setSelectedExample(null)
  }

  const handleExampleClick = (example) => {
    if (matchedPairs.find(p => p.exampleId === example.example)) return
    setSelectedExample(example)

    if (!selectedConcept) return

    const match = level2.matches.find(
      m => m.concept === selectedConcept.concept && m.example === example.example
    )

    if (match) {
      const newPair = {
        conceptId: selectedConcept.concept,
        exampleId: example.example,
        concept: selectedConcept.concept,
        example: example.example
      }

      const updated = [...matchedPairs, newPair]
      setMatchedPairs(updated)
      setConcepts(concepts.filter(c => c.concept !== selectedConcept.concept))
      setExamples(examples.filter(e => e.example !== example.example))
      setSelectedConcept(null)
      setSelectedExample(null)

      saveLevelProgress('level2Progress', { matchedPairs: updated, isComplete: false })

      if (updated.length === level2.matches.length) {
        setIsComplete(true)
        addScore(level2.points)
        completeLevel(2)
        saveLevelProgress('level2Progress', { matchedPairs: updated, isComplete: true })
        setTimeout(() => navigate('/level3'), 2000)
      }
    } else {
      setWrongPair({
        concept: selectedConcept.concept,
        example: example.example
      })

      setTimeout(() => {
        setWrongPair(null)
        setSelectedConcept(null)
        setSelectedExample(null)
      }, 900)
    }
  }

  return (
    <motion.div className="content-wrapper level-page" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>

      {/* HEADER */}
      <section className="level-section level-header">
        <h1>{level2.title}</h1>
        <p className="text-muted">{level2.description}</p>
      </section>

      {/* ABOUT / OVERVIEW */}
      <section className="level-section level-about">
        <h2>{level2.overview.heading}</h2>

        {level2.overview.sections?.map((section, idx) => (
          <div key={idx} className="overview-section">
            <h4>{section.title}</h4>
            <ul>
              {section.points.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      {/* MATCHING */}
      <section className="level-section level-match">
        <h3>Match Technology with Capability</h3>

        <AnimatePresence>
          {isComplete && (
            <motion.div className="match-success" initial={{ scale: 0.9 }} animate={{ scale: 1 }}>
              <MdEmojiEvents /> Level 2 Complete! +{level2.points} points
            </motion.div>
          )}
        </AnimatePresence>

        <div className="matching-grid">
          <div>
            <h4>Technology</h4>
            {concepts.map(c => (
              <button
                key={c.concept}
                className={`match-item
                  ${selectedConcept?.concept === c.concept ? 'active' : ''}
                  ${wrongPair?.concept === c.concept ? 'incorrect' : ''}
                `}
                onClick={() => handleConceptClick(c)}
              >
                {c.concept}
              </button>
            ))}
          </div>

          <div>
            <h4>Key Capability</h4>
            {examples.map(e => (
              <button
                key={e.example}
                className={`match-item
                  ${selectedExample?.example === e.example ? 'active' : ''}
                  ${wrongPair?.example === e.example ? 'incorrect' : ''}
                `}
                onClick={() => handleExampleClick(e)}
              >
                {e.example}
              </button>
            ))}
          </div>
        </div>
      </section>

    </motion.div>
  )
}

export default Level2
