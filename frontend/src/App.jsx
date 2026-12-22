import { useState } from 'react'
import jsPDF from 'jspdf'
import './App.css'

function App() {
  const [candidateSkills, setCandidateSkills] = useState(
    'Python, Django, HTML, CSS, SQL'
  )

  const [requiredSkills, setRequiredSkills] = useState(
    'Python, Django, React, FastAPI, SQL'
  )

  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Convert text into a clean skills list
  const convertSkills = (skills) => {
    return skills
      .split(/[,\n]/)
      .map(skill => skill.trim())
      .filter(skill => skill !== '')
  }

  // Send skills to Django backend
  const analyzeSkills = async () => {
    const candidate = convertSkills(candidateSkills)
    const required = convertSkills(requiredSkills)

    if (!candidate.length || !required.length) {
      setError('Please enter both candidate and required skills.')
      setResult(null)
      return
    }

    setLoading(true)
    setError('')
    setResult(null)

    try {
      const response = await fetch('/api/skills/analyze/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          candidate_skills: candidate,
          required_skills: required,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Analysis failed.')
      }

      setResult(data)

    } catch (err) {
      setError(err.message || 'Unable to connect to server.')
    } finally {
      setLoading(false)
    }
  }

  // Generate career recommendations from missing skills
  const getCareerAdvice = () => {
    if (!result) return []

    const roadmaps = {
      react: {
        priority: 'High',
        description: 'Learn React components, props, state and hooks.',
        steps: ['JSX and components', 'Props and state', 'Hooks and API integration'],
      },
      fastapi: {
        priority: 'High',
        description: 'Learn to create modern Python REST APIs.',
        steps: ['FastAPI basics', 'Request and response models', 'Database and authentication'],
      },
      javascript: {
        priority: 'High',
        description: 'Improve JavaScript fundamentals for frontend development.',
        steps: ['ES6 concepts', 'Array methods and promises', 'Async and await'],
      },
      html: {
        priority: 'Medium',
        description: 'Learn semantic HTML and accessible page structure.',
        steps: ['Semantic tags', 'Forms', 'Accessibility'],
      },
      css: {
        priority: 'Medium',
        description: 'Improve responsive layouts and modern styling.',
        steps: ['Flexbox', 'CSS Grid', 'Responsive design'],
      },
      python: {
        priority: 'High',
        description: 'Strengthen Python programming fundamentals.',
        steps: ['Functions and modules', 'OOP', 'Exception handling'],
      },
      django: {
        priority: 'High',
        description: 'Learn Django models, views and REST APIs.',
        steps: ['Models and ORM', 'Views and URLs', 'Django REST Framework'],
      },
      sql: {
        priority: 'Medium',
        description: 'Improve database querying and data management.',
        steps: ['Joins', 'Subqueries', 'Database optimization'],
      },
      java: {
        priority: 'Medium',
        description: 'Build Java programming and OOP knowledge.',
        steps: ['Core Java', 'OOP concepts', 'Collections'],
      },
    }

    return result.missing_skills.map(skill => {
      const advice = roadmaps[skill.toLowerCase()]

      return advice || {
        priority: 'Medium',
        description: `Develop practical knowledge of ${skill}.`,
        steps: [
          `${skill} fundamentals`,
          `${skill} practical exercises`,
          `Build a project using ${skill}`,
        ],
      }
    }).map((advice, index) => ({
      skill: result.missing_skills[index],
      ...advice,
    }))
  }

  const careerAdvice = getCareerAdvice()

  // Download the analysis report as a PDF
  const downloadReport = () => {
    if (!result) return

    const doc = new jsPDF()
    let y = 20

    // Add text and automatically handle page overflow
    const addText = (text, size = 11, bold = false) => {
      doc.setFont('helvetica', bold ? 'bold' : 'normal')
      doc.setFontSize(size)

      const lines = doc.splitTextToSize(String(text), 170)
      const lineHeight = size * 0.4 + 2

      if (y + lines.length * lineHeight > 280) {
        doc.addPage()
        y = 20
      }

      doc.text(lines, 20, y)
      y += lines.length * lineHeight + 4
    }

    // Report heading
    addText('SMART SKILL GAP ANALYZER', 18, true)
    addText('Career Readiness Report', 13, true)

    doc.setDrawColor(100, 100, 220)
    doc.line(20, y, 190, y)
    y += 10

    // Overall score
    addText('OVERALL SKILL MATCH', 13, true)
    addText(`${result.match_percentage}%`, 22, true)
    addText(
      `You matched ${result.total_matched_skills} out of ${result.total_required_skills} required skills.`
    )

    y += 5

    // Candidate skills
    addText('CANDIDATE SKILLS', 13, true)
    addText(convertSkills(candidateSkills).join(', ') || 'None')

    // Required skills
    addText('REQUIRED JOB SKILLS', 13, true)
    addText(convertSkills(requiredSkills).join(', ') || 'None')

    // Matched skills
    addText('MATCHED SKILLS', 13, true)
    addText(result.matched_skills.join(', ') || 'No matching skills')

    // Missing skills
    addText('SKILLS TO LEARN', 13, true)
    addText(result.missing_skills.join(', ') || 'No missing skills')

    y += 5

    // Career recommendations
    addText('CAREER ASSISTANT - LEARNING ROADMAP', 13, true)

    if (careerAdvice.length) {
      careerAdvice.forEach((item, index) => {
        addText(`${index + 1}. ${item.skill} - ${item.priority} Priority`, 12, true)
        addText(item.description)

        item.steps.forEach((step, stepIndex) => {
          addText(`${stepIndex + 1}. ${step}`)
        })

        y += 3
      })
    } else {
      addText('All required skills are matched. Keep practising!')
    }

    // Footer
    y += 8
    addText('Generated by Smart Skill Gap Analyzer', 9)

    // Save PDF to the user's device
    doc.save('skill-gap-report.pdf')
  }

  return (
    <div className="app">

      {/* Navigation */}
      <nav className="navbar">
        <div className="logo">
          Skill<span>Analyzer</span>
        </div>
        <div className="nav-tag">Career Assistant</div>
      </nav>

      <main className="container">

        {/* Hero */}
        <section className="hero">
          <p className="eyebrow">SMART CAREER TOOL</p>

          <h1>
            Discover Your <span>Skill Gap</span>
          </h1>

          <p className="subtitle">
            Compare your skills with job requirements and discover
            what you need to learn to become job-ready.
          </p>
        </section>

        {/* Skill inputs */}
        <section className="input-grid">

          <div className="input-card">
            <label>YOUR CURRENT SKILLS</label>
            <h2>Candidate Skills</h2>
            <p>Enter the skills you already know.</p>

            <textarea
              value={candidateSkills}
              onChange={e => setCandidateSkills(e.target.value)}
              placeholder="Python, Django, HTML, CSS"
            />
          </div>

          <div className="input-card">
            <label>JOB REQUIREMENTS</label>
            <h2>Required Skills</h2>
            <p>Enter skills required for your target job.</p>

            <textarea
              value={requiredSkills}
              onChange={e => setRequiredSkills(e.target.value)}
              placeholder="Python, React, FastAPI, SQL"
            />
          </div>

        </section>

        {/* Analyze */}
        <div className="action-area">
          <button onClick={analyzeSkills} disabled={loading}>
            {loading ? 'Analyzing...' : 'Analyze My Skills →'}
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        {/* Analysis result */}
        {result && (
          <section className="results">

            <div className="result-heading">
              <p className="eyebrow">YOUR ANALYSIS</p>
              <h2>Skill Gap Report</h2>
            </div>

            <div className="score-card">
              <p>Overall Skill Match</p>

              <div className="percentage">
                {result.match_percentage}%
              </div>

              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${result.match_percentage}%` }}
                />
              </div>

              <p className="score-description">
                You matched {result.total_matched_skills} out of{' '}
                {result.total_required_skills} required skills.
              </p>
            </div>

            <div className="skills-grid">

              <div className="skill-box matched-box">
                <h3>✓ Matched Skills</h3>

                {result.matched_skills.length ? (
                  result.matched_skills.map(skill => (
                    <span className="skill-tag matched-tag" key={skill}>
                      {skill}
                    </span>
                  ))
                ) : (
                  <p>No matching skills found.</p>
                )}
              </div>

              <div className="skill-box missing-box">
                <h3>! Skills to Learn</h3>

                {result.missing_skills.length ? (
                  result.missing_skills.map(skill => (
                    <span className="skill-tag missing-tag" key={skill}>
                      {skill}
                    </span>
                  ))
                ) : (
                  <p>Great! No skill gaps found.</p>
                )}
              </div>

            </div>

            {/* Download PDF button */}
            <div className="action-area">
              <button
                className="download-report-btn"
                onClick={downloadReport}
              >
                Download Skill Gap Report (PDF)
              </button>
            </div>

            {/* Career Assistant */}
            <section className="career-assistant">

              <div className="assistant-heading">
                <p className="eyebrow">YOUR PERSONAL LEARNING GUIDE</p>
                <h2>Career Assistant</h2>
                <p>
                  Recommendations based on your missing skills.
                </p>
              </div>

              {careerAdvice.length ? (
                <div className="advice-list">

                  {careerAdvice.map((item, index) => (
                    <div className="advice-card" key={item.skill}>

                      <div className="advice-top">
                        <h3>{index + 1}. {item.skill}</h3>

                        <span className={
                          item.priority === 'High'
                            ? 'priority high'
                            : 'priority medium'
                        }>
                          {item.priority} Priority
                        </span>
                      </div>

                      <p>{item.description}</p>

                      <h4>Suggested Learning Roadmap</h4>

                      <ol>
                        {item.steps.map(step => (
                          <li key={step}>{step}</li>
                        ))}
                      </ol>

                    </div>
                  ))}

                </div>
              ) : (
                <div className="success-advice">
                  Excellent! You have all the required skills.
                  Keep practising and building projects.
                </div>
              )}

            </section>

          </section>
        )}

        <footer>
          Smart Skill Gap Analyzer | Career Readiness Tool
        </footer>

      </main>
    </div>
  )
}

export default App