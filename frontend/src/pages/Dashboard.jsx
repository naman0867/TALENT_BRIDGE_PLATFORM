import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

const statusColors = {
  pending: 'badge-gray', reviewing: 'badge-warning', shortlisted: 'badge-accent',
  interviewed: 'badge-accent', offered: 'badge-success', hired: 'badge-success', rejected: 'badge-danger',
};

export default function Dashboard() {
  const { user, company } = useAuth();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const endpoint = user.role === 'employer' ? '/jobs/employer/my-jobs' : '/applications/my';
    api.get(endpoint).then(({ data: d }) => {
      setData(user.role === 'employer' ? d.jobs : d.applications);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [user]);

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div className="dashboard-page page">
      <div className="container">
        <div className="dashboard-header">
          <div>
            <h1>Welcome, {user.name.split(' ')[0]} 👋</h1>
            <p className="text-muted">
              {user.role === 'employer' ? 'Manage your job postings and applications' : 'Track your job applications'}
            </p>
          </div>
          {user.role === 'employer' && (
            <Link to="/post-job" className="btn btn-primary">+ Post New Job</Link>
          )}
        </div>

        {/* Stats */}
        <div className="dashboard-stats">
          {user.role === 'employer' ? (
            <>
              <div className="stat-card card">
                <div className="stat-icon">📋</div>
                <div className="stat-num">{data.length}</div>
                <div className="stat-label">Active Jobs</div>
              </div>
              <div className="stat-card card">
                <div className="stat-icon">👥</div>
                <div className="stat-num">{data.reduce((s, j) => s + (j.applications?.length || 0), 0)}</div>
                <div className="stat-label">Total Applications</div>
              </div>
              <div className="stat-card card">
                <div className="stat-icon">👁</div>
                <div className="stat-num">{data.reduce((s, j) => s + (j.views || 0), 0)}</div>
                <div className="stat-label">Total Views</div>
              </div>
            </>
          ) : (
            <>
              <div className="stat-card card">
                <div className="stat-icon">📨</div>
                <div className="stat-num">{data.length}</div>
                <div className="stat-label">Applied</div>
              </div>
              <div className="stat-card card">
                <div className="stat-icon">🔍</div>
                <div className="stat-num">{data.filter(a => a.status === 'reviewing').length}</div>
                <div className="stat-label">Under Review</div>
              </div>
              <div className="stat-card card">
                <div className="stat-icon">🎉</div>
                <div className="stat-num">{data.filter(a => ['offered', 'hired'].includes(a.status)).length}</div>
                <div className="stat-label">Offers</div>
              </div>
            </>
          )}
        </div>

        {/* Content */}
        {user.role === 'employer' ? (
          <div className="dashboard-section">
            <h2>Your Job Postings</h2>
            {!company && (
              <div className="alert alert-error">
                You need to <Link to="/profile">create a company profile</Link> before posting jobs.
              </div>
            )}
            {data.length === 0 ? (
              <div className="empty-card card">
                <div>📋</div>
                <p>No jobs posted yet.</p>
                <Link to="/post-job" className="btn btn-primary">Post Your First Job</Link>
              </div>
            ) : (
              <div className="dashboard-list">
                {data.map(job => (
                  <div key={job.id} className="dashboard-job card">
                    <div className="dj-left">
                      <Link to={`/jobs/${job.id}`} className="dj-title">{job.title}</Link>
                      <div className="dj-meta">
                        <span className={`badge ${job.isActive ? 'badge-success' : 'badge-gray'}`}>
                          {job.isActive ? 'Active' : 'Inactive'}
                        </span>
                        <span className="text-muted" style={{fontSize:'0.82rem'}}>
                          {job.applications?.length || 0} applications • {job.views} views
                        </span>
                      </div>
                    </div>
                    <div className="dj-actions">
                      <Link to={`/jobs/${job.id}`} className="btn btn-outline btn-sm">View</Link>
                      <ApplicationsLink jobId={job.id} count={job.applications?.length} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="dashboard-section">
            <h2>My Applications</h2>
            {data.length === 0 ? (
              <div className="empty-card card">
                <div>🔍</div>
                <p>You haven't applied to any jobs yet.</p>
                <Link to="/jobs" className="btn btn-primary">Browse Jobs</Link>
              </div>
            ) : (
              <div className="dashboard-list">
                {data.map(app => (
                  <div key={app.id} className="dashboard-job card">
                    <div className="dj-left">
                      <Link to={`/jobs/${app.job?.id}`} className="dj-title">{app.job?.title}</Link>
                      <div className="dj-meta">
                        <span className="text-muted" style={{fontSize:'0.85rem'}}>{app.job?.company?.name}</span>
                        <span className="text-muted" style={{fontSize:'0.82rem'}}>
                          Applied {new Date(app.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <span className={`badge ${statusColors[app.status] || 'badge-gray'}`}
                      style={{textTransform:'capitalize'}}>
                      {app.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function ApplicationsLink({ jobId, count }) {
  return (
    <Link to={`/jobs/${jobId}`} className="btn btn-sm" style={{background:'var(--bg)'}}>
      👥 {count || 0} Apps
    </Link>
  );
}
