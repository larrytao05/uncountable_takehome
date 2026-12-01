import { Link, Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import { pages } from './pages'

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        {pages.map(({ path, Component }) => (
          <Route key={path} path={path} element={<Component />} />
        ))}
        <Route path="*" element={<><h1>Page Not Found</h1><Link to="/">Return to explorer</Link></>} />
      </Route>
    </Routes>
  )
}
