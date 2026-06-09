import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Connect from '@/pages/Connect'
import Timeline from '@/pages/Timeline'

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Connect />} />
        <Route path="/timeline" element={<Timeline />} />
      </Routes>
    </Router>
  )
}
