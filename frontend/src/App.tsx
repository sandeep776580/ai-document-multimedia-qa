import React, { useState } from 'react'
import axios from 'axios'

function App() {
  const [question, setQuestion] = useState('')
  const [response, setResponse] = useState<any>(null)
  const [uploading, setUploading] = useState(false)
  const [asking, setAsking] = useState(false)

  const uploadFile = async (event: any) => {
    const file = event.target.files[0]

    if (!file) {
      return
    }

    setUploading(true)
    const formData = new FormData()
    formData.append('file', file)

    try {
      await axios.post('http://localhost:8000/upload', formData)
      alert('File uploaded successfully')
    } catch (error) {
      console.error(error)
      alert('Upload failed. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  const askQuestion = async () => {
    if (!question.trim()) {
      return
    }

    setAsking(true)

    try {
      const response = await axios.post('http://localhost:8000/chat', { question })
      setResponse(response.data)
    } catch (error) {
      console.error(error)
      alert('Failed to get an answer. Please try again.')
    } finally {
      setAsking(false)
    }
  }

  const pageStyles = {
    fontFamily: 'Inter, system-ui, sans-serif',
    padding: '36px',
    maxWidth: '980px',
    margin: '0 auto',
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
    color: '#102a43'
  }

  const cardStyles = {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '24px',
    padding: '28px',
    marginBottom: '24px',
    boxShadow: '0 18px 40px rgba(15, 23, 42, 0.08)'
  }

  const labelStyles = {
    display: 'block',
    marginBottom: '10px',
    color: '#475569',
    fontWeight: 600
  }

  const inputStyles = {
    width: '100%',
    padding: '16px 18px',
    borderRadius: '16px',
    border: '1px solid #cbd5e1',
    backgroundColor: '#ffffff',
    color: '#102a43',
    fontSize: '1rem',
    outline: 'none',
    boxSizing: 'border-box'
  }

  const buttonStyles = {
    backgroundColor: '#2563eb',
    color: '#ffffff',
    border: 'none',
    borderRadius: '16px',
    padding: '15px 24px',
    cursor: 'pointer',
    fontWeight: 700,
    transition: 'transform 0.15s ease, filter 0.15s ease'
  }

  const subTextStyles = {
    marginTop: '10px',
    color: '#64748b',
    fontSize: '0.95rem',
    lineHeight: 1.6
  }

  return (
    <div style={pageStyles}>
      <header style={{ marginBottom: '32px' }}>
        <p
          style={{
            margin: 0,
            color: '#2563eb',
            fontWeight: 700,
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            fontSize: '0.8rem'
          }}
        >
          AI Multimedia Q&A
        </p>
        <h1 style={{ margin: '16px 0 12px', fontSize: '3rem', lineHeight: 1.05 }}>
          Ask questions about your PDF with a polished interface.
        </h1>
        <p style={{ color: '#475569', fontSize: '1.05rem', lineHeight: 1.8, maxWidth: '720px' }}>
          Upload a PDF, ask a question, and review AI answers in a clean, bright layout.
        </p>
      </header>

      <section style={cardStyles}>
        <div style={{ marginBottom: '20px' }}>
          <label style={labelStyles} htmlFor="upload">
            Upload PDF
          </label>
          <input id="upload" type="file" onChange={uploadFile} style={inputStyles} disabled={uploading} />
          <p style={subTextStyles}>
            {uploading ? 'Uploading file…' : 'Recommended: upload one PDF at a time for best extraction quality.'}
          </p>
        </div>
      </section>

      <section style={cardStyles}>
        <div style={{ display: 'grid', gap: '20px' }}>
          <div>
            <label style={labelStyles} htmlFor="question">
              Ask a question
            </label>
            <input
              id="question"
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Type your question here..."
              style={inputStyles}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button onClick={askQuestion} style={buttonStyles} disabled={asking || !question.trim()}>
              {asking ? 'Asking…' : 'Ask AI'}
            </button>
          </div>
        </div>
      </section>

      <section style={cardStyles}>
        <div>
          <h2 style={{ margin: '0 0 18px', fontSize: '1.4rem', color: '#102a43' }}>AI Response</h2>
          <div
            style={{
              minHeight: '140px',
              padding: '24px',
              backgroundColor: '#f1f5f9',
              borderRadius: '18px',
              border: '1px solid #e2e8f0',
              lineHeight: 1.8,
              whiteSpace: 'pre-wrap',
              color: '#102a43'
            }}
          >
            {response?.answer ? response.answer : 'Your AI answer will appear here after asking a question.'}
          </div>

          {response?.timestamp && (
            <div
              style={{
                marginTop: '18px',
                color: '#475569',
                backgroundColor: '#eef2ff',
                borderRadius: '14px',
                padding: '16px'
              }}
            >
              Relevant section found near <strong>{response.timestamp}</strong>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

export default App
