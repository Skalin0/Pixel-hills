import { useEffect, useState } from 'react'
import type { StudyGroup } from '../../../shared/domain'
import { fetchSurveySummaries, type SurveySummary } from '../../survey/api'
import {
  fetchAssignmentPolicy,
  fetchResearchParticipants,
  fetchTimeOnTask,
  reassignParticipant,
  saveAssignmentPolicy,
  type AssignmentPolicy,
  type ResearcherParticipant,
  type TimeOnTaskRow,
} from '../../study/api'

type PolicyChoice = 'random' | 'lab' | 'control'

function formatActiveTime(ms: number): string {
  const totalSeconds = Math.max(0, Math.round(ms / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  if (minutes === 0) return `${seconds} s`
  return `${minutes} min ${seconds} s`
}

function formatSurvey(row: SurveySummary): string {
  if (!row.submittedAt) return 'Not yet'
  if (row.form === 'lab' && row.susScore !== null) {
    const score = Number.isInteger(row.susScore) ? String(row.susScore) : row.susScore.toFixed(1)
    return `SUS ${score}`
  }
  return 'Feedback sent'
}

function choiceFrom(policy: AssignmentPolicy): PolicyChoice {
  if (policy.mode === 'manual' && policy.group) return policy.group
  return 'random'
}

export default function ResearcherDashboard() {
  const [participants, setParticipants] = useState<ResearcherParticipant[]>([])
  const [timeRows, setTimeRows] = useState<TimeOnTaskRow[]>([])
  const [surveyRows, setSurveyRows] = useState<SurveySummary[]>([])
  const [choice, setChoice] = useState<PolicyChoice>('random')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    return Promise.all([fetchResearchParticipants(), fetchAssignmentPolicy(), fetchTimeOnTask(), fetchSurveySummaries()])
      .then(([rows, policy, times, surveys]) => {
        setParticipants(rows)
        setTimeRows(times)
        setSurveyRows(surveys)
        setChoice(choiceFrom(policy))
        setError(null)
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Could not load the study list.')
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    void load()
  }, [])

  const savePolicy = () => {
    setNotice(null)
    setError(null)
    const request =
      choice === 'random' ? saveAssignmentPolicy('random', null) : saveAssignmentPolicy('manual', choice)
    void request
      .then(() => {
        setNotice(
          choice === 'random'
            ? 'New students will be assigned to the smaller group.'
            : `New students will join the ${choice} group.`,
        )
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Could not save the assignment setting.')
      })
  }

  const changeGroup = (participantId: string, group: StudyGroup) => {
    setError(null)
    void reassignParticipant(participantId, group)
      .then(() => load())
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Could not change that group.')
      })
  }

  return (
    <section className="dash-section">
      <h2>Study participants <span className="count">{participants.length}</span></h2>
      <p className="dashboard-role">
        This list uses anonymous IDs only. Names and emails are not shown here.
      </p>

      <div className="policy-row">
        <label>
          <span>Assignment for new students</span>
          <select value={choice} onChange={(event) => setChoice(event.target.value as PolicyChoice)}>
            <option value="random">Balanced random</option>
            <option value="lab">This class: virtual lab</option>
            <option value="control">This class: textbook only</option>
          </select>
        </label>
        <button type="button" className="auth-submit" onClick={savePolicy}>
          Save assignment
        </button>
      </div>
      {notice && <p className="form-notice">{notice}</p>}
      {error && <p className="form-error">{error}</p>}

      {loading ? (
        <p className="dash-empty">Loading participants…</p>
      ) : participants.length === 0 ? (
        <p className="dash-empty">No student has accepted consent yet.</p>
      ) : (
        <div className="table-scroll">
          <table className="participant-table">
            <thead>
              <tr>
                <th>Participant</th>
                <th>Group</th>
                <th>Assigned</th>
                <th>Consent</th>
                <th>Completion</th>
              </tr>
            </thead>
            <tbody>
              {participants.map((participant) => (
                <tr key={participant.participantId}>
                  <td>{participant.participantId}</td>
                  <td>
                    <select
                      aria-label={`Group for ${participant.participantId}`}
                      value={participant.group}
                      onChange={(event) =>
                        changeGroup(participant.participantId, event.target.value as StudyGroup)
                      }
                    >
                      <option value="lab">Lab</option>
                      <option value="control">Control</option>
                    </select>
                  </td>
                  <td>
                    {new Date(participant.assignedAt).toLocaleString()} · {participant.assignmentMethod}
                  </td>
                  <td>
                    {participant.consent
                      ? `Accepted, version ${participant.consent.version}`
                      : 'Not accepted'}
                  </td>
                  <td>{participant.status === 'completed' ? 'Completed' : 'In progress'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2 style={{ marginTop: 28 }}>Active time on task</h2>
      <p className="dashboard-note">
        This clock runs only while the tab is visible and the student has used the page in the last 60 seconds.
        It is separate from the quiz clock, which includes time away from the page. Element choices, reactions,
        projectile launches, and body-system clicks are stored as events. Names are not stored with them.
      </p>
      {loading ? (
        <p className="dash-empty">Loading time on task…</p>
      ) : timeRows.length === 0 ? (
        <p className="dash-empty">No active time yet.</p>
      ) : (
        <div className="table-scroll">
          <table className="participant-table">
            <thead>
              <tr>
                <th>Participant</th>
                <th>Group</th>
                <th>Reaction lab</th>
                <th>Biology</th>
                <th>Physics</th>
                <th>Textbook</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {timeRows.map((row) => (
                <tr key={row.participantId}>
                  <td>{row.participantId}</td>
                  <td>{row.group === 'lab' ? 'Lab' : 'Control'}</td>
                  <td>{formatActiveTime(row.modules['reaction-lab'])}</td>
                  <td>{formatActiveTime(row.modules.biology)}</td>
                  <td>{formatActiveTime(row.modules.physics)}</td>
                  <td>{formatActiveTime(row.modules['study-materials'])}</td>
                  <td>{formatActiveTime(row.totalMs)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2 style={{ marginTop: 28 }}>Survey</h2>
      <p className="dashboard-note">
        The lab group receives the System Usability Scale. The score runs from 0 to 100 and is calculated on the
        server. The textbook group sends a short feedback form instead, so that score stays blank. Comments are
        stored for export and are not shown here.
      </p>
      {loading ? (
        <p className="dash-empty">Loading surveys…</p>
      ) : surveyRows.length === 0 ? (
        <p className="dash-empty">No student has accepted consent yet.</p>
      ) : (
        <div className="table-scroll">
          <table className="participant-table">
            <thead>
              <tr>
                <th>Participant</th>
                <th>Group</th>
                <th>Survey</th>
                <th>Completion</th>
              </tr>
            </thead>
            <tbody>
              {surveyRows.map((row) => (
                <tr key={row.participantId}>
                  <td>{row.participantId}</td>
                  <td>{row.group === 'lab' ? 'Lab' : 'Control'}</td>
                  <td>{formatSurvey(row)}</td>
                  <td>{row.status === 'completed' ? 'Completed' : 'In progress'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
