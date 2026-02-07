import { useEffect, useMemo } from 'react'
import { motion } from 'framer-motion'
import { useLearning } from '../contexts/LearningContext'
import { useScorm } from '../services/scormService'
import content from '../data/content.json'

const Completion = () => {
  const {
    score,
    badges,
    completedLevels,
    finalChallengeTimeTaken,
    finalChallengeProgress,
    getProgressPercentage
  } = useLearning()
  const { setCompletionStatus, finish } = useScorm()
  const { badges: badgeData, ranks, company } = content

  useEffect(() => {
    setCompletionStatus('completed')
    return () => finish()
  }, [])

  const earnedBadges = badges.map(badgeId => badgeData[badgeId]).filter(Boolean)
  const progress = getProgressPercentage()

  const totalMaxScore = useMemo(() => {
    const l1 = content.level1?.quiz?.reduce((s, q) => s + (q.points || 50), 0) || content.level1?.points || 150
    const l2 = content.level2?.points || 150
    const l3 = content.level3?.questions?.reduce((s, q) => s + (q.points || 50), 0) || content.level3?.points || 200
    const final = content.finalChallenge?.questions?.reduce((s, q) => s + (q.points || 100), 0) || 600
    return l1 + l2 + l3 + final
  }, [])
  const percentage = totalMaxScore > 0 ? Math.round((score / totalMaxScore) * 100) : 0

  const rank = useMemo(() => {
    if (!ranks) return null
    const entries = Object.values(ranks).sort((a, b) => (b.minPercentage ?? 0) - (a.minPercentage ?? 0))
    for (const r of entries) {
      if (percentage >= (r.minPercentage ?? 0)) return r
    }
    return entries[entries.length - 1] || null
  }, [percentage, ranks])

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}m ${secs}s`
  }

  const timeTaken = finalChallengeTimeTaken ?? (finalChallengeProgress?.timeTaken ?? 0)

  return (
    <motion.div
      className="content-wrapper"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
    >
      <motion.div
        className="completion-container"
        initial={{ scale: 0.98 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2, duration: 0.5 }}
      >
        <motion.div
          initial={{ scale: 0, rotate: -10 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.4, type: 'spring', stiffness: 200 }}
          style={{ fontSize: '4rem', marginBottom: '1rem' }}
        >
          🏆
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          Induction Complete!
        </motion.h1>

        <motion.p
          className="text-muted mb-xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          Congratulations! You've successfully completed the {company.name} induction program.
        </motion.p>

        {/* Scorecard */}
        <motion.div
          className="scorecard"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <h2 className="text-center mb-md">Scorecard</h2>
          <div className="scorecard-grid">
            <div className="scorecard-item">
              <div className="scorecard-value">{score}</div>
              <div className="scorecard-label">Total Score</div>
            </div>
            <div className="scorecard-item">
              <div className="scorecard-value">{formatTime(timeTaken)}</div>
              <div className="scorecard-label">Time Taken</div>
            </div>
            <div className="scorecard-item">
              <div className="scorecard-value">{completedLevels.length}/4</div>
              <div className="scorecard-label">Levels Done</div>
            </div>
            <div className="scorecard-item">
              <div className="scorecard-value">{percentage}%</div>
              <div className="scorecard-label">Accuracy</div>
            </div>
          </div>
        </motion.div>

        {/* Rank & Award */}
        {rank && (
          <motion.div
            className="text-center"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.85 }}
          >
            <div className="rank-badge">
              <span>{rank.icon}</span>
              <span>{rank.title}</span>
            </div>
            <p className="text-muted" style={{ maxWidth: '400px', margin: '0 auto' }}>
              {rank.description}
            </p>
          </motion.div>
        )}

        {/* Badges */}
        {earnedBadges.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.95 }}
          >
            <h2 className="text-center mb-lg">Awards & Badges</h2>
            <div className="badge-grid">
              {earnedBadges.map((badge, index) => (
                <motion.div
                  key={badge.name}
                  className="badge-item earned"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 1 + index * 0.08, type: 'spring' }}
                  whileHover={{ scale: 1.05 }}
                >
                  <div className="badge-icon">{badge.icon}</div>
                  <div className="badge-name">{badge.name}</div>
                  <div className="text-muted" style={{ fontSize: '0.75rem', marginTop: '0.5rem' }}>
                    {badge.description}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Certificate */}
        <motion.div
          className="certificate"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1.2, type: 'spring' }}
        >
          <div className="certificate-title">Certificate of Completion</div>
          <div className="certificate-text">
            This certifies that you have successfully completed the {company.name} Employee Induction Program,
            demonstrating proficiency in company overview, technology solutions, and learning & development.
            <br />
            <br />
            <strong>Total Score:</strong> {score} points &nbsp;|&nbsp; <strong>Time:</strong> {formatTime(timeTaken)} &nbsp;|&nbsp; <strong>Rank:</strong> {rank?.title || 'Completed'}
            <br />
            <strong>Completion Date:</strong> {new Date().toLocaleDateString()}
          </div>
        </motion.div>

        <motion.div
          className="text-center mt-xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4 }}
        >
          <p className="text-muted">
            Your progress has been saved. You may close this window.
          </p>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}

export default Completion
