import { useEffect, useState } from 'react'
import type { StudyGroup } from '../../../shared/domain'
import { fetchSurveySummaries, type SurveySummary } from '../../survey/api'
import {
  downloadResearchCsv,
  fetchAssignmentPolicy,
  fetchResearchParticipants,
  fetchStudySummary,
  fetchTimeOnTask,
  reassignParticipant,
  saveAssignmentPolicy,
  RESEARCH_EXPORT_LABELS,
  type AssignmentPolicy,
  type GroupSummary,
  type ResearcherParticipant,
  type ScoreStats,
  type TimeOnTaskRow,
} from '../../study/api'
import { fill } from '../../i18n/LanguageContext'
import { useSurface } from '../../i18n/surface'

type PolicyChoice = 'random' | 'lab' | 'control'

function formatActiveTime(ms: number): string {
  const totalSeconds = Math.max(0, Math.round(ms / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  if (minutes === 0) return `${seconds} s`
  return `${minutes} min ${seconds} s`
}

function formatStat(stat: ScoreStats): string {
  if (stat.mean === null) return '—'
  const mean = stat.mean.toFixed(1)
  if (stat.sd === null) return `${mean} (n=${stat.n})`
  return `${mean} (SD ${stat.sd.toFixed(1)}, n=${stat.n})`
}

function formatSurvey(row: SurveySummary, notYet: string, feedback: string): string {
  if (!row.submittedAt) return notYet
  if (row.form === 'lab' && row.susScore !== null) {
    const score = Number.isInteger(row.susScore) ? String(row.susScore) : row.susScore.toFixed(1)
    return `SUS ${score}`
  }
  return feedback
}

function choiceFrom(policy: AssignmentPolicy): PolicyChoice {
  if (policy.mode === 'manual' && policy.group) return policy.group
  return 'random'
}

export default function ResearcherDashboard() {
  const { dash: d } = useSurface()
  const [participants, setParticipants] = useState<ResearcherParticipant[]>([])
  const [timeRows, setTimeRows] = useState<TimeOnTaskRow[]>([])
  const [surveyRows, setSurveyRows] = useState<SurveySummary[]>([])
  const [summary, setSummary] = useState<GroupSummary[]>([])
  const [downloading, setDownloading] = useState<string | null>(null)
  const [choice, setChoice] = useState<PolicyChoice>('random')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    return Promise.all([
      fetchResearchParticipants(),
      fetchAssignmentPolicy(),
      fetchTimeOnTask(),
      fetchSurveySummaries(),
      fetchStudySummary(),
    ])
      .then(([rows, policy, times, surveys, groups]) => {
        setParticipants(rows)
        setTimeRows(times)
        setSurveyRows(surveys)
        setSummary(groups)
        setChoice(choiceFrom(policy))
        setError(null)
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : d.listFail)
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
            ? d.assignRandom
            : fill(d.assignChoice, { group: choice === 'lab' ? d.lab : d.control }),
        )
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : d.saveFail)
      })
  }

  const download = (file: (typeof RESEARCH_EXPORT_LABELS)[number]['file']) => {
    setDownloading(file)
    setError(null)
    void downloadResearchCsv(file)
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : d.downloadFail)
      })
      .finally(() => setDownloading(null))
  }

  const changeGroup = (participantId: string, group: StudyGroup) => {
    setError(null)
    void reassignParticipant(participantId, group)
      .then(() => load())
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : d.groupFail)
      })
  }

  return (
    <section className="dash-section">
      <h2>{d.participants} <span className="count">{participants.length}</span></h2>
      <p className="dashboard-role">{d.anonymous}</p>

      <div className="policy-row">
        <label>
          <span>{d.assignLabel}</span>
          <select value={choice} onChange={(event) => setChoice(event.target.value as PolicyChoice)}>
            <option value="random">{d.random}</option>
            <option value="lab">{d.classLab}</option>
            <option value="control">{d.classBook}</option>
          </select>
        </label>
        <button type="button" className="auth-submit" onClick={savePolicy}>
          {d.save}
        </button>
      </div>
      {notice && <p className="form-notice">{notice}</p>}
      {error && <p className="form-error">{error}</p>}

      <h2 style={{ marginTop: 28 }}>{d.scoreSummary}</h2>
      <p className="dashboard-note">{d.scoreNote}</p>
      {loading ? (
        <p className="dash-empty">{d.loadingSummary}</p>
      ) : (
        <div className="table-scroll">
          <table className="participant-table">
            <thead>
              <tr>
                <th>{d.group}</th>
                <th>{d.students}</th>
                <th>{d.pre}</th>
                <th>{d.post}</th>
                <th>{d.gain}</th>
              </tr>
            </thead>
            <tbody>
              {summary.map((row) => (
                <tr key={row.group}>
                  <td>{row.group === 'lab' ? d.lab : d.control}</td>
                  <td>{row.size}</td>
                  <td>{formatStat(row.pre)}</td>
                  <td>{formatStat(row.post)}</td>
                  <td>{formatStat(row.gain)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2 style={{ marginTop: 28 }}>{d.export}</h2>
      <p className="dashboard-note">{d.exportNote}</p>
      <div className="export-row">
        {RESEARCH_EXPORT_LABELS.map((item) => (
          <button key={item.file} type="button" disabled={downloading !== null} onClick={() => download(item.file)}>
            {downloading === item.file ? d.downloading : d.files[item.file]}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="dash-empty">{d.loadingPeople}</p>
      ) : participants.length === 0 ? (
        <p className="dash-empty">{d.noConsent}</p>
      ) : (
        <div className="table-scroll">
          <table className="participant-table">
            <thead>
              <tr>
                <th>{d.person}</th>
                <th>{d.group}</th>
                <th>{d.assigned}</th>
                <th>{d.consent}</th>
                <th>{d.completion}</th>
              </tr>
            </thead>
            <tbody>
              {participants.map((participant) => (
                <tr key={participant.participantId}>
                  <td>{participant.participantId}</td>
                  <td>
                    <select
                      aria-label={fill(d.groupFor, { id: participant.participantId })}
                      value={participant.group}
                      onChange={(event) =>
                        changeGroup(participant.participantId, event.target.value as StudyGroup)
                      }
                    >
                      <option value="lab">{d.lab}</option>
                      <option value="control">{d.control}</option>
                    </select>
                  </td>
                  <td>
                    {new Date(participant.assignedAt).toLocaleString()} · {participant.assignmentMethod}
                  </td>
                  <td>
                    {participant.consent
                      ? fill(d.accepted, { version: participant.consent.version })
                      : d.notAccepted}
                  </td>
                  <td>{participant.status === 'completed' ? d.completed : d.inProgress}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2 style={{ marginTop: 28 }}>{d.timeTitle}</h2>
      <p className="dashboard-note">{d.timeNote}</p>
      {loading ? (
        <p className="dash-empty">{d.loadingTime}</p>
      ) : timeRows.length === 0 ? (
        <p className="dash-empty">{d.noTime}</p>
      ) : (
        <div className="table-scroll">
          <table className="participant-table">
            <thead>
              <tr>
                <th>{d.person}</th>
                <th>{d.group}</th>
                <th>{d.reaction}</th>
                <th>{d.biology}</th>
                <th>{d.physics}</th>
                <th>{d.textbook}</th>
                <th>{d.total}</th>
              </tr>
            </thead>
            <tbody>
              {timeRows.map((row) => (
                <tr key={row.participantId}>
                  <td>{row.participantId}</td>
                  <td>{row.group === 'lab' ? d.lab : d.control}</td>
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

      <h2 style={{ marginTop: 28 }}>{d.surveyTitle}</h2>
      <p className="dashboard-note">{d.surveyNote}</p>
      {loading ? (
        <p className="dash-empty">{d.loadingSurveys}</p>
      ) : surveyRows.length === 0 ? (
        <p className="dash-empty">{d.noConsent}</p>
      ) : (
        <div className="table-scroll">
          <table className="participant-table">
            <thead>
              <tr>
                <th>{d.person}</th>
                <th>{d.group}</th>
                <th>{d.surveyCol}</th>
                <th>{d.completion}</th>
              </tr>
            </thead>
            <tbody>
              {surveyRows.map((row) => (
                <tr key={row.participantId}>
                  <td>{row.participantId}</td>
                  <td>{row.group === 'lab' ? d.lab : d.control}</td>
                  <td>{formatSurvey(row, d.notYet, d.feedback)}</td>
                  <td>{row.status === 'completed' ? d.completed : d.inProgress}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
