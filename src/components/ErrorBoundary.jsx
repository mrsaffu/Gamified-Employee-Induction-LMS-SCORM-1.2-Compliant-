import React from 'react'

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    console.error('React ErrorBoundary caught an error:', error, info)
    if (typeof window !== 'undefined') {
      window.__appErrors = window.__appErrors || []
      window.__appErrors.push({ type: 'react-error', message: error && error.message, stack: error && error.stack, info, time: Date.now() })
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '2rem' }}>
          <h2>Something went wrong.</h2>
          <pre style={{ whiteSpace: 'pre-wrap' }}>{this.state.error && this.state.error.toString()}</pre>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary
