import { createContext, useContext, useReducer, useEffect } from 'react'
import { useScorm } from '../services/scormService'

const LearningContext = createContext()

const initialState = {
  currentLevel: 1,
  completedLevels: [],
  score: 0,
  badges: [],
  timeSpent: 0,
  finalChallengeTimeTaken: 0,
  level1Progress: null,
  level2Progress: null,
  level3Progress: null,
  finalChallengeProgress: null,
  isInitialized: false
}

const learningReducer = (state, action) => {
  switch (action.type) {
    case 'INITIALIZE':
      return {
        ...state,
        ...action.payload,
        isInitialized: true
      }

    case 'UPDATE_SCORE':
      return {
        ...state,
        score: state.score + action.payload
      }

    case 'COMPLETE_LEVEL': {
      const newCompletedLevels = state.completedLevels.includes(action.payload)
        ? state.completedLevels
        : [...state.completedLevels, action.payload]

      const nextLevel = Math.max(state.currentLevel, action.payload + 1)

      return {
        ...state,
        completedLevels: newCompletedLevels,
        currentLevel: nextLevel
      }
    }

    case 'EARN_BADGE':
      return {
        ...state,
        badges: state.badges.includes(action.payload)
          ? state.badges
          : [...state.badges, action.payload]
      }

    case 'UPDATE_TIME':
      return {
        ...state,
        timeSpent: state.timeSpent + action.payload
      }

    case 'SET_FINAL_CHALLENGE_TIME':
      return {
        ...state,
        finalChallengeTimeTaken: action.payload
      }

    case 'SAVE_LEVEL_PROGRESS':
      return {
        ...state,
        [action.payload.level]: action.payload.data
      }

    case 'RESET':
      return { ...initialState, isInitialized: true }

    default:
      return state
  }
}

export const LearningProvider = ({ children }) => {
  const [state, dispatch] = useReducer(learningReducer, initialState)
  const { initialize, saveProgress, getProgress } = useScorm()

  // -----------------------------
  // INIT (RESET IF FINAL DONE)
  // -----------------------------
  useEffect(() => {
    const init = () => {
      try {
        initialize()
        const savedData = getProgress()

        if (savedData) {
          const parsed = JSON.parse(savedData)

          // ✅ If final challenge already completed → start fresh
          if (parsed?.completedLevels?.includes(4)) {
            dispatch({ type: 'INITIALIZE', payload: {} })
          } else {
            dispatch({ type: 'INITIALIZE', payload: parsed })
          }
        } else {
          dispatch({ type: 'INITIALIZE', payload: {} })
        }
      } catch (err) {
        console.error('SCORM init error', err)
        dispatch({ type: 'INITIALIZE', payload: {} })
      }
    }

    init()
  }, [])

  // -----------------------------
  // SAVE PROGRESS (SAFE)
  // -----------------------------
  useEffect(() => {
    if (!state.isInitialized) return

    const progressData = {
      currentLevel: state.currentLevel,
      completedLevels: state.completedLevels,
      score: state.score,
      badges: state.badges,
      timeSpent: state.timeSpent,
      finalChallengeTimeTaken: state.finalChallengeTimeTaken,
      level1Progress: state.level1Progress,
      level2Progress: state.level2Progress,
      level3Progress: state.level3Progress,
      finalChallengeProgress: state.finalChallengeProgress
    }

    saveProgress(JSON.stringify(progressData))
  }, [state])

  // -----------------------------
  // ACTIONS
  // -----------------------------
  const addScore = (points) => {
    dispatch({ type: 'UPDATE_SCORE', payload: points })
  }

  const earnBadge = (badgeId) => {
    dispatch({ type: 'EARN_BADGE', payload: badgeId })
  }

  const completeLevel = (levelNumber) => {
    dispatch({ type: 'COMPLETE_LEVEL', payload: levelNumber })

    const badgeMap = {
      1: 'company-explorer',
      2: 'tech-master',
      3: 'learning-champion',
      4: 'induction-hero'
    }

    if (badgeMap[levelNumber]) {
      earnBadge(badgeMap[levelNumber])
    }
  }

  const updateTime = (seconds) => {
    dispatch({ type: 'UPDATE_TIME', payload: seconds })
  }

  const setFinalChallengeTimeTaken = (seconds) => {
    dispatch({ type: 'SET_FINAL_CHALLENGE_TIME', payload: seconds })
  }

  const saveLevelProgress = (level, data) => {
    dispatch({ type: 'SAVE_LEVEL_PROGRESS', payload: { level, data } })
  }

  const resetProgress = () => {
    saveProgress(null)
    localStorage.removeItem('scorm_progress')
    dispatch({ type: 'RESET' })
  }

  const getProgressPercentage = () => {
    const totalLevels = 4
    return Math.round((state.completedLevels.length / totalLevels) * 100)
  }

  return (
    <LearningContext.Provider
      value={{
        ...state,
        addScore,
        completeLevel,
        earnBadge,
        updateTime,
        setFinalChallengeTimeTaken,
        saveLevelProgress,
        resetProgress,
        getProgressPercentage
      }}
    >
      {children}
    </LearningContext.Provider>
  )
}

export const useLearning = () => {
  const ctx = useContext(LearningContext)
  if (!ctx) throw new Error('useLearning must be used within LearningProvider')
  return ctx
}
