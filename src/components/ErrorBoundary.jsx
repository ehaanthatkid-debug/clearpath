import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('ClearPath render error:', error, info)
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 24, color: '#f0533f', fontFamily: 'monospace', whiteSpace: 'pre-wrap' }}>
          <strong data-testid="boundary-message">{String(this.state.error?.message || this.state.error)}</strong>
          {'\n\n'}
          {String(this.state.error?.stack || '')}
        </div>
      )
    }
    return this.props.children
  }
}
