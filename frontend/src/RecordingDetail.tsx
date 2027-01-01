import { Link, useParams } from 'react-router'
import { useApi, type Recording } from './api.ts'
import { formatDuration, formatSize, totalSize } from './format.ts'

export default function RecordingDetail() {
  const { id = '' } = useParams()
  const recording = useApi<Recording>(`/recordings/${encodeURIComponent(id)}`)

  return (
    <>
      <Link to="/">← All recordings</Link>
      {recording.state === 'loading' && <p>Loading recording…</p>}
      {recording.state === 'failed' && <p role="alert">{recording.message}</p>}
      {recording.state === 'ready' && <Details recording={recording.data} />}
    </>
  )
}

function Details({ recording }: { recording: Recording }) {
  return (
    <>
      <h1>{recording.name}</h1>
      <p>
        {formatDuration(recording.duration_seconds)} · {formatSize(totalSize(recording.files))}
      </p>

      <h2>Topics</h2>
      <div className="table">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Message type</th>
            </tr>
          </thead>
          <tbody>
            {recording.topics.map((topic) => (
              <tr key={topic.name}>
                <td>{topic.name}</td>
                <td>{topic.message_type}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Files</h2>
      <div className="table">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th className="number">Size</th>
            </tr>
          </thead>
          <tbody>
            {recording.files.map((file) => (
              <tr key={file.id}>
                <td>{file.id}</td>
                <td className="number">{formatSize(file.size_bytes)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
