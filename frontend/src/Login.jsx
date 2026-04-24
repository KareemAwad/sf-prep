import { useState } from 'react'
import {useAuth0} from "@auth0/auth0-react";


function Login() {
  const [error, setError] = useState(null)
  const {loginWithRedirect} = useAuth0()

  async function handleLogin() {
    setError(null)
 
    try {
        loginWithRedirect()
    } catch (err) {
      setError('Something went wrong. Try again.')
    }
  }

  return (
    <div>
      <button
        onClick={handleLogin}
        style={{ width: '100%', padding: '10px', cursor: 'pointer' }}
      >
        Login
      </button>
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </div>
  )
}

export default Login