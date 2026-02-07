import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { MdCheckCircle, MdCancel, MdEmojiEvents } from 'react-icons/md'
import { useLearning } from '../contexts/LearningContext'
import content from '../data/content.json'
import '../styles/levels.css'

const Level3 = () => {
  const navigate = useNavigate()
  const { addScore, completeLevel, saveLevelProgress, level3Progress } = useLearning()
  const { level3 } = content

  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState({})
  const [showFeedback, setShowFeedback] = useState(false)
  const [levelScore, setLevelScore] = useState(0)
  const [isComplete, setIsComplete] = useState(false)
  const [videoWatched, setVideoWatched] = useState(false)
  const videoRef = useRef(null)

  useEffect(() => {
    if (level3Progress) {
      setCurrentQuestion(level3Progress.currentQuestion || 0)
      setSelectedAnswers(level3Progress.selectedAnswers || {})
      setLevelScore(level3Progress.levelScore || 0)
      setIsComplete(level3Progress.isComplete || false)
    }
  }, [])

  // Handle video completion
  const handleVideoEnded = () => {
    setVideoWatched(true)
  }

  useEffect(() => {
    const video = videoRef.current
    if (video) {
      video.addEventListener('ended', handleVideoEnded)
      return () => video.removeEventListener('ended', handleVideoEnded)
    }
  }, [])


  const handleAnswerSelect = (questionId, answerIndex) => {
    if (showFeedback || isComplete) return
    setSelectedAnswers({ ...selectedAnswers, [questionId]: answerIndex })
    saveLevelProgress('level3Progress', {
      currentQuestion,
      selectedAnswers: { ...selectedAnswers, [questionId]: answerIndex },
      levelScore,
      isComplete: false
    })
  }

  const handleSubmitAnswer = () => {
    if (selectedAnswers[level3.questions[currentQuestion].id] === undefined) {
      alert('Please select an answer')
      return
    }

    const question = level3.questions[currentQuestion]
    const selected = selectedAnswers[question.id]
    const correct = selected === question.correct
    setShowFeedback(true)

    if (correct) {
      const points = question.points || 50
      setLevelScore(levelScore + points)
      addScore(points)
    }

    saveLevelProgress('level3Progress', {
      currentQuestion,
      selectedAnswers,
      levelScore: correct ? levelScore + (question.points || 50) : levelScore,
      isComplete: false
    })

    setTimeout(() => {
      if (currentQuestion < level3.questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1)
        setShowFeedback(false)
      } else {
        setIsComplete(true)
        completeLevel(3)
        saveLevelProgress('level3Progress', {
          currentQuestion,
          selectedAnswers,
          levelScore: correct ? levelScore + (question.points || 50) : levelScore,
          isComplete: true
        })
        setTimeout(() => navigate('/final-challenge'), 2000)
      }
    }, 2000)
  }

  const question = level3.questions[currentQuestion]
  const selectedAnswer = question ? selectedAnswers[question.id] : undefined
  const videoUrl = level3.videoUrl || ''

  return (
    <motion.div className="content-wrapper level-page" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>

      {/* HEADER */}
      <section className="level-section level-header">
        <h1>{level3.title}</h1>
        <p className="text-muted">{level3.description}</p>
      </section>

      {/* VIDEO – FULL WIDTH */}
      <section className="level-section level-video">
        <h3 className="mb-md">Company Brief Video</h3>

        <div className="wide-video">
          {videoUrl ? (
            videoUrl.includes('.mp4') ? (
              <video ref={videoRef} controls>
                <source src={videoUrl} type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            ) : (
              <iframe
                src={videoUrl}
                title="Intellismith Company Brief"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            )
          ) : (
            <div className="video-placeholder">
              <span style={{ fontSize: '3rem' }}>🎬</span>
              <p>{level3.videoPlaceholder}</p>
            </div>
          )}
        </div>
      </section>

      {/* QUIZ */}
      <section className="level-section level-quiz">
        <h3 className="text-center mb-lg">Quiz: Based on Company Brief</h3>

        {!videoWatched && (
          <motion.div
            className="alert alert-warning mb-lg"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            ⏹️ Please watch the video completely before starting the quiz.
          </motion.div>
        )}

        <div className="badge badge-primary mb-lg">
          Question {currentQuestion + 1} of {level3.questions.length}
        </div>

        <AnimatePresence mode="wait">
          {question && (
            <motion.div key={currentQuestion} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="quiz-container">
                <h2 className="quiz-question">{question.question}</h2>

                {/* 2-COLUMN OPTIONS */}
                <div className="quiz-options quiz-options-grid">
                  {question.options.map((option, index) => {
                    const isSelected = selectedAnswer === index
                    const isCorrectOption = index === question.correct
                    const showResult = showFeedback

                    return (
                      <motion.button
                        key={index}
                        className={`quiz-option ${isSelected ? 'selected' : ''} ${
                          showResult && isCorrectOption ? 'correct' : ''
                        } ${showResult && isSelected && !isCorrectOption ? 'incorrect' : ''}`}
                        onClick={() => handleAnswerSelect(question.id, index)}
                        disabled={showFeedback || isComplete || !videoWatched}
                      >
                        {option}
                      </motion.button>
                    )
                  })}
                </div>

                <AnimatePresence>
                  {showFeedback && (
                    <motion.div
                      className={`quiz-feedback ${
                        selectedAnswer === question.correct ? 'correct' : 'incorrect'
                      }`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      {selectedAnswer === question.correct ? (
                        <>
                          <MdCheckCircle /> Correct! +{question.points} points
                        </>
                      ) : (
                        <>
                          <MdCancel /> Incorrect. Correct answer: {question.options[question.correct]}
                        </>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                {!isComplete && (
                  <div className="text-center mt-xl">
                    <button
                      className="btn btn-primary btn-large"
                      onClick={handleSubmitAnswer}
                      disabled={selectedAnswer === undefined || showFeedback || !videoWatched}
                    >
                      {showFeedback
                        ? currentQuestion < level3.questions.length - 1
                          ? 'Next →'
                          : 'Complete'
                        : 'Submit'}
                    </button>
                  </div>
                )}

                {isComplete && (
                  <motion.div className="quiz-feedback correct">
                    <MdEmojiEvents /> Level 3 Complete! Total: {levelScore} points
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

    </motion.div>
  )
}

export default Level3
