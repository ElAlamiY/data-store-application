import { Link } from 'react-router'
import { useApi, type Recording } from './api.ts'
import { formatDuration, formatSize, totalSize } from './format.ts'

export default function RecordingList() {
  const recordings = useApi<Recording[]>('/recordings')

  if (recordings.state === 'loading') return <p>Loading recordings…</p>
  if (recordings.state === 'failed') return <p role="alert">{recordings.message}</p>

  return (
    <>
      <h1>Recordings</h1>
      {recordings.data.length === 0 ? (
        <p>No recordings found. Add .mcap files to the recordings folder, then reload this page.</p>
      ) : (
        <div className="table">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th className="number">Duration</th>
                <th className="number">Size</th>
                <th className="number">Topics</th>
              </tr>
            </thead>
            <tbody>
              {recordings.data.map((recording) => (
                <tr key={recording.id}>
                  <td>
                    <Link to={`/recordings/${encodeURIComponent(recording.id)}`}>{recording.name}</Link>
                  </td>
                  <td className="number">{formatDuration(recording.duration_seconds)}</td>
                  <td className="number">{formatSize(totalSize(recording.files))}</td>
                  <td className="number">{recording.topics.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
