import { Link, Route, Routes } from 'react-router'

export default function App() {
  return (
    <>
      <header>
        <Link to="/">Mini Data Store</Link>
      </header>
      <main>
        <Routes>
          <Route path="*" element={<p>This page does not exist.</p>} />
        </Routes>
      </main>
    </>
  )
}
