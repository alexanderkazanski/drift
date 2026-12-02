import { Routes, Route } from 'react-router-dom'
import { Landing } from './routes/Landing'
import { Auth } from './routes/Auth'
import { Shell } from './components/Shell'
import { Home } from './routes/Home'
import { Session } from './routes/Session'
import { History } from './routes/History'
import { Account } from './routes/Account'
import { Pricing } from './routes/Pricing'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/auth" element={<Auth />} />
      <Route path="/pricing" element={<Pricing />} />
      <Route path="/app" element={<Shell />}>
        <Route index element={<Home />} />
        <Route path="session/:id" element={<Session />} />
        <Route path="history" element={<History />} />
        <Route path="account" element={<Account />} />
      </Route>
      <Route path="*" element={<Landing />} />
    </Routes>
  )
}
