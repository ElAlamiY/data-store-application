import { Link, Route, Routes } from 'react-router'
import RecordingDetail from './RecordingDetail.tsx'
import RecordingList from './RecordingList.tsx'

export default function App() {
  return (
    <>
      <header>
        <Link to="/">Mini Data Store</Link>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<RecordingList />} />
          <Route path="/recordings/:id" element={<RecordingDetail />} />
          <Route path="*" element={<p>This page does not exist.</p>} />
        </Routes>
      </main>
    </>
  )
}
