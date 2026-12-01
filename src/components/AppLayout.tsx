import { NavLink, Outlet } from 'react-router-dom'
import { pages } from '../pages'

export default function AppLayout() {
  return (
    <>
      <header>
        <strong>Experiment explorer</strong>
        <nav aria-label="Views">
          {pages.map(({ path, label }) => (
            <NavLink key={path} to={path} end>{label}</NavLink>
          ))}
        </nav>
      </header>
      <main><Outlet /></main>
    </>
  )
}
