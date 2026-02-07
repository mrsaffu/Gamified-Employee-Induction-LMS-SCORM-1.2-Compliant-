import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import content from '../data/content.json'
import '../styles/welcome.css'   // 👈 IMPORTANT (CSS import)

const Welcome = () => {
  const navigate = useNavigate()
  const { welcome, company } = content

  const handleStart = () => {
    navigate('/level1')
  }

  return (
    <motion.section
      className="content-wrapper"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
    >
      <div className="card">
        
        {/* HERO TEXT */}
        <div className="card-header">
          <motion.div
            className="company-brand mb-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <span className="company-brand-text">
              {company.name}
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            {welcome.title}
          </motion.h1>

          <motion.p
            className="subtitle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            {welcome.subtitle}
          </motion.p>

          <motion.p
            className="tagline"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.45 }}
          >
            “{company.tagline}”
          </motion.p>
        </div>

        {/* BODY */}
        <div className="card-body">
          <motion.p
            className="welcome-message"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            {welcome.message}
          </motion.p>

          {/* OBJECTIVES */}
          <motion.div
            className="overview-box"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <h3>What you’ll learn</h3>
            <ul className="overview-list">
              {welcome.objectives.map((objective, index) => (
                <motion.li
                  key={index}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 + index * 0.08 }}
                >
                  {objective}
                </motion.li>
              ))}
            </ul>
          </motion.div>

          {/* CTA */}
          <motion.div
            className="cta-wrapper"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
          >
            <button
              className="btn btn-primary btn-large"
              onClick={handleStart}
            >
              Begin Induction →
            </button>
          </motion.div>
        </div>

      </div>
    </motion.section>
  )
}

export default Welcome
