import { useState, useEffect } from 'react'
import {useAuth0} from "@auth0/auth0-react";

function Questions() {
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)
  const { logout, getAccessTokenSilently, loginWithRedirect } = useAuth0()

  useEffect(() => {
    async function fetchQuestions() {
    try {
      const token = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE
        }
      })

      fetch('http://localhost:3001/api/questions', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) {
            setQuestions(data)
          }
          setLoading(false)
        })
    } catch (err) {
      if (err.error === 'consent_required') {
        loginWithRedirect({
          authorizationParams: {
            audience: import.meta.env.VITE_AUTH0_AUDIENCE
          }
        })
      }
   }
  } fetchQuestions()
  },[])


  if (loading) return <p>Loading questions...</p>

  return (
    <div style={{ padding: '40px', fontFamily: 'sans-serif', maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>SF Prep</h1>
        <button onClick={() => {
            logout({
                logoutParams: {
                    returnTo: window.location.origin
                }
            });
            }}
            >Logout</button>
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