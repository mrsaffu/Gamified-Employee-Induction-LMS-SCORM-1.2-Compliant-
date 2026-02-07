import { useState } from 'react'
import { motion } from 'framer-motion'
import { MdStars, MdAssessment, MdClose } from 'react-icons/md'
import { useLearning } from '../contexts/LearningContext'
import content from '../data/content.json'
import { Outlet, Link, useNavigate } from 'react-router-dom'

const Layout = () => {
  const { score, getProgressPercentage, completedLevels } = useLearning()
  const progress = getProgressPercentage()
  const { company } = content
  const [showScoreModal, setShowScoreModal] = useState(false)
  const navigate = useNavigate()

  const initials =
    company?.name?.split(' ').map(n => n[0]).slice(0, 2).join('') || 'IS'

  return (
    <div className="page-container">
      <motion.header
        className="header navbar"
        initial={{ y: -10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.36 }}
      >
        <div className="header-inner">
          {/* LEFT: Logo */}
          <div
            className="company-brand"
            role="button"
            onClick={() => navigate('/welcome')}
          >
            <div className="company-logo">{initials}</div>
            <span className="company-brand-text">
              {company?.name || 'Intellismith'}
            </span>
          </div>

          {/* RIGHT: Nav + Score */}
          <div className="header-right">
            <nav className="nav-links" aria-label="Primary navigation">
              <Link to="/welcome" className="nav-link">
                Home
              </Link>
              <Link to="/challenges" className="nav-link">
                Challenges
              </Link>
            </nav>

            <div className="score-display" title="Total points">
              <MdStars />
              <span>{score} pts</span>
            </div>

            <button
              className="btn btn-primary nav-scorecard"
              onClick={() => setShowScoreModal(true)}
              aria-label="Open scorecard"
            >
              <MdAssessment />
            </button>
          </div>
        </div>
      </motion.header>

      {/* ✅ THIS IS THE MOST IMPORTANT LINE */}
      <main className="main-content">
        <Outlet />
      </main>

      <footer className="footer">
        <p>
          © {new Date().getFullYear()} {company?.name} | Employee Induction Program
          | SCORM 1.2 Compliant
        </p>
      </footer>

      {showScoreModal && (
        <div
          className="scorecard-backdrop"
          onClick={() => setShowScoreModal(false)}
        >
          <motion.div
            className="scorecard-modal"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="scorecard-header">
              <h3>Scorecard</h3>
              <button
                className="btn btn-outline"
                onClick={() => setShowScoreModal(false)}
                aria-label="Close scorecard"
              >
                <MdClose />
              </button>
            </div>

            <div className="scorecard-body">
              <div className="scorecard-row">
                <div>
                  <div className="text-muted">Total Score</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>
                    {score} pts
                  </div>
                </div>
                <div>
                  <div className="text-muted">Progress</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>
                    {progress}%
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '1rem' }}>
                <div className="text-muted">Completed Levels</div>
                <div className="badge-list" style={{ marginTop: '0.5rem' }}>
                  {completedLevels?.length === 0 && (
                    <div className="text-muted">
                      No levels completed yet
                    </div>
                  )}
                  {completedLevels?.map((lvl) => (
                    <div key={lvl} className="badge-pill">
                      Level {lvl}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}

export default Layout
