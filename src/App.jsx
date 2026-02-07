import { Routes, Route, Navigate } from 'react-router-dom'
import Welcome from './pages/Welcome'
import Level1 from './pages/Level1'
import Level2 from './pages/Level2'
import Level3 from './pages/Level3'
import FinalChallenge from './pages/FinalChallenge'
import Completion from './pages/Completion'
import Challenges from './pages/Challenges'
import Layout from './components/Layout'

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Navigate to="/welcome" replace />} />
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/level1" element={<Level1 />} />
        <Route path="/level2" element={<Level2 />} />
        <Route path="/level3" element={<Level3 />} />
        <Route path="/challenges" element={<Challenges />} />
        <Route path="/final-challenge" element={<FinalChallenge />} />
        <Route path="/completion" element={<Completion />} />
      </Route>
    </Routes>
  )
}

export default App
