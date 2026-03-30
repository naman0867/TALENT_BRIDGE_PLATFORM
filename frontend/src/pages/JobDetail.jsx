import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import './JobDetail.css';

export default function JobDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [applied, setApplied] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    api.get(`/jobs/${id}`).then(({ data }) => {
      setJob(data.job);
      setLoading(false);
    }).catch(() => { setLoading(false); });
  }, [id]);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    setApplying(true);
    setError('');
    try {
      await api.post(`/applications/${id}`, { coverLetter });
      setApplied(true);
      setShowApplyForm(false);
      setSuccess('Application submitted successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to apply');
    }
    setApplying(false);
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!job) return <div className="page container"><h2>Job not found</h2></div>;

  const salary = () => {
    if (!job.salaryMin && !job.salaryMax) return null;
    const f = n => n >= 1000 ? `${Math.round(n/1000)}k` : n;
    if (job.salaryMin && job.salaryMax) return `$${f(job.salaryMin)} – $${f(job.salaryMax)}`;
    return job.salaryMin ? `From $${f(job.salaryMin)}` : `Up to $${f(job.salaryMax)}`;
  };

  return (
    <div className="job-detail-page page">
      <div className="container">
        <div className="breadcrumb">
          <Link to="/jobs">← Back to Jobs</Link>
        </div>

        <div className="job-detail-layout">
          {/* Main Content */}
          <div className="job-detail-main">
            <div className="job-detail-header card">
              <div className="jd-company-row">
                <div className="jd-logo">
                  {job.company?.logo
                    ? <img src={job.company.logo} alt={job.company.name} />
                    : <span>{job.company?.name?.[0]}</span>}
                </div>
                <div>
                  <Link to={`/companies/${job.company?.id}`} className="jd-company-name">{job.company?.name}</Link>
                  <div className="jd-location">📍 {job.location}</div>
                </div>
              </div>

              <h1 className="jd-title">{job.title}</h1>

              <div className="jd-tags">
                <span className="badge badge-accent" style={{textTransform:'capitalize'}}>{job.type}</span>
                {job.experience && <span className="badge badge-gray" style={{textTransform:'capitalize'}}>{job.experience} level</span>}
                {job.isRemote && <span className="badge badge-success">Remote</span>}
                {job.category && <span className="tag">{job.category}</span>}
              </div>

              {success && <div className="alert alert-success">{success}</div>}
              {error && <div className="alert alert-error">{error}</div>}

              {!applied && !showApplyForm && (
                <button
                  className="btn btn-primary btn-lg"
                  onClick={() => user ? setShowApplyForm(true) : navigate('/login')}
                  style={{alignSelf:'flex-start'}}
                >
                  {user ? 'Apply Now' : 'Login to Apply'}
                </button>
              )}

              {showApplyForm && (
                <form className="apply-form" onSubmit={handleApply}>
                  <h3>Submit Your Application</h3>
                  <div className="form-group">
                    <label>Cover Letter (optional)</label>
                    <textarea
                      rows={6}
                      placeholder="Tell us why you're a great fit for this role..."
                      value={coverLetter}
                      onChange={e => setCoverLetter(e.target.value)}
                    />
                  </div>
                  <div style={{display:'flex',gap:'10px'}}>
                    <button type="submit" className="btn btn-primary" disabled={applying}>
                      {applying ? 'Submitting...' : 'Submit Application'}
                    </button>
                    <button type="button" className="btn btn-outline" onClick={() => setShowApplyForm(false)}>Cancel</button>
                  </div>
                </form>
              )}

              {applied && <div className="badge badge-success" style={{padding:'10px 18px',fontSize:'0.9rem'}}>✓ Application Submitted</div>}
            </div>

            {/* Description */}
            <div className="card jd-section">
              <h2>Job Description</h2>
              <div className="jd-text">{job.description}</div>
            </div>

            {job.responsibilities && (
              <div className="card jd-section">
                <h2>Responsibilities</h2>
                <div className="jd-text">{job.responsibilities}</div>
              </div>
            )}

            {job.requirements && (
              <div className="card jd-section">
                <h2>Requirements</h2>
                <div className="jd-text">{job.requirements}</div>
              </div>
            )}

            {job.skills?.length > 0 && (
              <div className="card jd-section">
                <h2>Required Skills</h2>
                <div className="skills-list">
                  {job.skills.map(s => <span key={s} className="skill-tag">{s}</span>)}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <aside className="job-detail-sidebar">
            <div className="card jd-overview">
              <h3>Job Overview</h3>
              <div className="overview-items">
                {salary() && (
                  <div className="overview-item">
                    <span className="ov-icon">💰</span>
                    <div><span className="ov-label">Salary</span><span className="ov-value">{salary()}</span></div>
                  </div>
                )}
                <div className="overview-item">
                  <span className="ov-icon">💼</span>
                  <div><span className="ov-label">Job Type</span><span className="ov-value" style={{textTransform:'capitalize'}}>{job.type}</span></div>
                </div>
                <div className="overview-item">
                  <span className="ov-icon">📍</span>
                  <div><span className="ov-label">Location</span><span className="ov-value">{job.location}</span></div>
                </div>
                {job.experience && (
                  <div className="overview-item">
                    <span className="ov-icon">⭐</span>
                    <div><span className="ov-label">Experience</span><span className="ov-value" style={{textTransform:'capitalize'}}>{job.experience}</span></div>
                  </div>
                )}
                {job.deadline && (
                  <div className="overview-item">
                    <span className="ov-icon">📅</span>
                    <div><span className="ov-label">Deadline</span><span className="ov-value">{new Date(job.deadline).toLocaleDateString()}</span></div>
                  </div>
                )}
                <div className="overview-item">
                  <span className="ov-icon">👁</span>
                  <div><span className="ov-label">Views</span><span className="ov-value">{job.views}</span></div>
                </div>
              </div>
            </div>

            {job.company && (
              <div className="card jd-overview">
                <h3>About {job.company.name}</h3>
                <div style={{color:'var(--text-muted)',fontSize:'0.9rem',lineHeight:1.6}}>
                  {job.company.description?.slice(0, 200) || 'No description available.'}
                </div>
                <Link to={`/companies/${job.company.id}`} className="btn btn-outline btn-sm" style={{marginTop:'12px',alignSelf:'flex-start'}}>
                  View Company →
                </Link>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
