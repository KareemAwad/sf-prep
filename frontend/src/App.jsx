import Login from './Login';
import Questions from './Questions'
import {useAuth0} from "@auth0/auth0-react";

function App() {
  const { isAuthenticated } = useAuth0()

  if (!isAuthenticated) {
    return <Login/>
  }

  return <Questions/>
}

export default App