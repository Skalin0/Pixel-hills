import { useEffect, useState } from 'react'
import type { StudyGroup } from '../../../shared/domain'
import {
  fetchAssignmentPolicy,
  fetchResearchParticipants,
  reassignParticipant,
  saveAssignmentPolicy,
  type AssignmentPolicy,
  type ResearcherParticipant,
} from '../../study/api'

type PolicyChoice = 'random' | 'lab' | 'control'

function choiceFrom(policy: AssignmentPolicy): PolicyChoice {
  if (policy.mode === 'manual' && policy.group) return policy.group
  return 'random'
}

export default function ResearcherDashboard() {
  const [participants, setParticipants] = useState<ResearcherParticipant[]>([])
  const [choice, setChoice] = useState<PolicyChoice>('random')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    return Promise.all([fetchResearchParticipants(), fetchAssignmentPolicy()])
      .then(([rows, policy]) => {
        setParticipants(rows)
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
    </section>
  )
}
