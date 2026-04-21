import { useState, useEffect } from 'react'

function Questions({ token, onLogout }) {
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('http://localhost:3001/api/questions', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then(res => res.json())
      .then(data => {
        setQuestions(data)
        setLoading(false)
      })
  }, [])

  if (loading) return <p>Loading questions...</p>

  return (
    <div style={{ padding: '40px', fontFamily: 'sans-serif', maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>SF Prep</h1>
        <button onClick={onLogout}>Logout</button>
      </div>

      {questions.map(question => (
        <div key={question.id} style={{
          border: '1px solid #ccc',
          borderRadius: '8px',
          padding: '16px',
          marginBottom: '12px'
        }}>
          <h3>{question.title}</h3>
          <p>Category: {question.category}</p>
          <p>Difficulty: {question.difficulty}</p>
        </div>
      ))}
    </div>
  )
}

export default Questions