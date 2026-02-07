import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MdLock, MdCheckCircle } from 'react-icons/md'
import { useLearning } from '../contexts/LearningContext'
import content from '../data/content.json'

const Challenges = () => {
  const navigate = useNavigate()
  const { currentLevel, completedLevels } = useLearning()

  const levels = [
    { id: 1, title: content.level1.title, route: '/level1' },
    { id: 2, title: content.level2.title, route: '/level2' },
    { id: 3, title: content.level3.title, route: '/level3' },
    { id: 4, title: content.finalChallenge.title, route: '/final-challenge' }
  ]

  return (
    <motion.div
      className="content-wrapper"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      <div
        className="card"
        style={{
          background: 'var(--gradient-card)',
          boxShadow: 'var(--shadow-card)'
        }}
      >
        {/* Header */}
        <div className="card-header text-center">
          <h1
            style={{
              fontWeight: 900,
              fontSize: '2.2rem',
              color: 'var(--color-primary-dark)',
              marginBottom: '0.5rem'
            }}
          >
            Challenges
          </h1>
          <p
            className="text-muted"
            style={{ fontSize: '1.05rem', maxWidth: 520, margin: '0 auto' }}
          >
            Complete each level to progress through the induction journey.
          </p>
        </div>

        {/* Grid */}
        <div className="challenges-grid">
          {levels.map((lvl) => {
            const unlocked = lvl.id <= (currentLevel || 1)
            const completed = completedLevels?.includes(lvl.id)

            return (
              <motion.div
                key={lvl.id}
                className={`level-card ${unlocked ? 'unlocked' : 'locked'}`}
                whileHover={unlocked ? { y: -6 } : {}}
                transition={{ type: 'spring', stiffness: 260, damping: 18 }}
              >
                {/* Card Body */}
                <div
                  className="level-card-content"
                  style={{ alignItems: 'flex-start' }}
                >
                  {/* Badge */}
                  <div className="level-badge-num">
                    {lvl.id}
                  </div>

                  {/* Text */}
                  <div className="level-card-body">
                    <h3>{lvl.title}</h3>
                    <p>
                      {lvl.id === 4
                        ? 'Final video-based assessment'
                        : 'Short interactive quiz'}
                    </p>
                  </div>
                </div>

                {/* Footer Actions */}
                <div
                  className="level-card-actions"
                  style={{
                    justifyContent: 'space-between',
                    marginTop: '1.2rem'
                  }}
                >
                  <div>
                    {completed && (
                      <MdCheckCircle
                        style={{
                          color: 'var(--color-success)',
                          fontSize: '1.5rem'
                        }}
                      />
                    )}
                  </div>

                  <button
                    className={`btn ${unlocked ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => unlocked && navigate(lvl.route)}
                    disabled={!unlocked}
                  >
                    {unlocked ? (completed ? 'Review' : 'Start') : 'Locked'}
                  </button>
                </div>

                {/* Locked Overlay */}
                {!unlocked && (
                  <div className="level-locked-overlay">
                    <MdLock />
                  </div>
                )}
              </motion.div>
            )
          })}
        </div>
      </div>
    </motion.div>
  )
}

export default Challenges
