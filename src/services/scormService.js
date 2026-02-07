/**
 * SCORM 1.2 Service
 * Provides abstraction layer for SCORM API communication
 * Falls back gracefully when not running in an LMS environment
 */

/**
 * Find SCORM API object in the window hierarchy
 */
const findScormAPI = (serviceInstance) => {
  if (serviceInstance && serviceInstance.scormAPI) return serviceInstance.scormAPI

  const findAPI = (win) => {
    let findAttempts = 0
    const maxAttempts = 500

    while (
      win.API == null &&
      win.API_1484_11 == null &&
      win.parent != null &&
      win.parent != win &&
      findAttempts < maxAttempts
    ) {
      findAttempts++
      win = win.parent
    }

    if (win.API != null) {
      return win.API
    } else if (win.API_1484_11 != null) {
      return win.API_1484_11
    }

    return null
  }

  const api = findAPI(window)
  if (serviceInstance) {
    serviceInstance.scormAPI = api
  }
  return api
}

/**
 * SCORM Service Singleton
 * Provides SCORM API abstraction
 */
class ScormService {
  constructor() {
    this.scormAPI = null
    this.isScormAvailable = false
  }

  initialize() {
    try {
      const api = findScormAPI(this)
      if (api && typeof api.LMSInitialize === 'function') {
        const result = api.LMSInitialize('')
        if (result === 'true') {
          this.isScormAvailable = true
          
          // Set completion status to incomplete initially
          api.LMSSetValue('cmi.core.lesson_status', 'incomplete')
          api.LMSCommit('')
          
          return true
        }
      }
    } catch (error) {
      console.warn('SCORM API not available:', error)
    }
    
    this.isScormAvailable = false
    return false
  }

  /**
   * Save progress data to SCORM suspend_data
   */
  saveProgress(data) {
    if (!this.isScormAvailable) {
      // Fallback to localStorage when not in LMS
      try {
        localStorage.setItem('induction_progress', data)
      } catch (e) {
        console.warn('localStorage not available:', e)
      }
      return
    }

    try {
      const api = findScormAPI(this)
      api.LMSSetValue('cmi.suspend_data', data)
      api.LMSCommit('')
    } catch (error) {
      console.error('Error saving SCORM progress:', error)
      // Fallback to localStorage
      try {
        localStorage.setItem('induction_progress', data)
      } catch (e) {
        console.warn('localStorage not available:', e)
      }
    }
  }

  /**
   * Get progress data from SCORM suspend_data
   */
  getProgress() {
    if (!this.isScormAvailable) {
      // Fallback to localStorage when not in LMS
      try {
        return localStorage.getItem('induction_progress')
      } catch (e) {
        return null
      }
    }

    try {
      const api = findScormAPI(this)
      return api.LMSGetValue('cmi.suspend_data')
    } catch (error) {
      console.error('Error getting SCORM progress:', error)
      // Fallback to localStorage
      try {
        return localStorage.getItem('induction_progress')
      } catch (e) {
        return null
      }
    }
  }

  /**
   * Set completion status
   */
  setCompletionStatus(status) {
    // Valid statuses: 'completed', 'passed', 'failed', 'incomplete', 'browsed'
    if (!this.isScormAvailable) return

    try {
      const api = findScormAPI(this)
      api.LMSSetValue('cmi.core.lesson_status', status)
      api.LMSCommit('')
    } catch (error) {
      console.error('Error setting completion status:', error)
    }
  }

  /**
   * Set score
   */
  setScore(score, maxScore = 100) {
    if (!this.isScormAvailable) return

    try {
      const api = findScormAPI(this)
      const scoreScaled = (score / maxScore).toFixed(4)
      api.LMSSetValue('cmi.core.score.raw', score.toString())
      api.LMSSetValue('cmi.core.score.max', maxScore.toString())
      api.LMSSetValue('cmi.core.score.min', '0')
      api.LMSSetValue('cmi.core.score.scaled', scoreScaled)
      api.LMSCommit('')
    } catch (error) {
      console.error('Error setting score:', error)
    }
  }

  /**
   * Set time spent
   */
  setTime(seconds) {
    if (!this.isScormAvailable) return

    try {
      const api = findScormAPI(this)
      const timeString = this.formatScormTime(seconds)
      api.LMSSetValue('cmi.core.session_time', timeString)
      api.LMSCommit('')
    } catch (error) {
      console.error('Error setting time:', error)
    }
  }

  /**
   * Format seconds to SCORM time format (HHH:MM:SS.SS)
   */
  formatScormTime(seconds) {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${String(hours).padStart(3, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}.00`
  }

  /**
   * Finish SCORM session
   */
  finish() {
    if (!this.isScormAvailable) return

    try {
      const api = findScormAPI(this)
      api.LMSFinish('')
      this.isScormAvailable = false
    } catch (error) {
      console.error('Error finishing SCORM session:', error)
    }
  }

  isAvailable() {
    return this.isScormAvailable
  }
}

// Export singleton instance
const scormService = new ScormService()

// Also export a hook-like function for React components
export const useScorm = () => ({
  initialize: scormService.initialize.bind(scormService),
  saveProgress: scormService.saveProgress.bind(scormService),
  getProgress: scormService.getProgress.bind(scormService),
  setCompletionStatus: scormService.setCompletionStatus.bind(scormService),
  setScore: scormService.setScore.bind(scormService),
  setTime: scormService.setTime.bind(scormService),
  finish: scormService.finish.bind(scormService),
  isAvailable: scormService.isAvailable.bind(scormService),
})

export default scormService
