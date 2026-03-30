import { Link } from 'react-router-dom';

const typeColors = {
  'full-time': 'badge-success',
  'part-time': 'badge-warning',
  'contract': 'badge-accent',
  'freelance': 'badge-accent',
  'internship': 'badge-gray',
  'remote': 'badge-success',
};

export default function JobCard({ job }) {
  const formatSalary = () => {
    if (!job.salaryMin && !job.salaryMax) return 'Salary not disclosed';
    const fmt = (n) => n >= 1000 ? `${Math.round(n/1000)}k` : n;
    if (job.salaryMin && job.salaryMax) return `$${fmt(job.salaryMin)} – $${fmt(job.salaryMax)}`;
    if (job.salaryMin) return `From $${fmt(job.salaryMin)}`;
    return `Up to $${fmt(job.salaryMax)}`;
  };

  const daysAgo = (date) => {
    const diff = Math.floor((Date.now() - new Date(date)) / 86400000);
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Yesterday';
    return `${diff}d ago`;
  };

  return (
    <Link to={`/jobs/${job.id}`} className="job-card card">
      <div className="job-card-header">
        <div className="company-logo">
          {job.company?.logo
            ? <img src={job.company.logo} alt={job.company.name} />
            : <span>{job.company?.name?.[0] || '?'}</span>}
        </div>
        <div className="job-meta">
          <span className="company-name">{job.company?.name}</span>
          <span className="post-date">{daysAgo(job.createdAt)}</span>
        </div>
        {job.isRemote && <span className="badge badge-success">Remote</span>}
      </div>

      <h3 className="job-title">{job.title}</h3>

      <div className="job-tags">
        <span className={`badge ${typeColors[job.type] || 'badge-gray'}`}>{job.type}</span>
        {job.experience && <span className="badge badge-gray">{job.experience}</span>}
        {job.category && <span className="tag">{job.category}</span>}
      </div>

      <div className="job-card-footer">
        <div className="job-location">
          <span>📍</span> {job.location}
        </div>
        <div className="job-salary">{formatSalary()}</div>
      </div>

      {job.skills?.length > 0 && (
        <div className="job-skills">
          {job.skills.slice(0, 4).map((skill) => (
            <span key={skill} className="tag">{skill}</span>
          ))}
          {job.skills.length > 4 && <span className="tag">+{job.skills.length - 4}</span>}
        </div>
      )}

      <style>{`
        .job-card {
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 14px;
          cursor: pointer;
          color: inherit;
        }
        .job-card-header {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .company-logo {
          width: 44px;
          height: 44px;
          border-radius: 10px;
          background: var(--bg);
          border: 1px solid var(--border);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 1.1rem;
          flex-shrink: 0;
          overflow: hidden;
        }
        .company-logo img { width: 100%; height: 100%; object-fit: contain; }
        .job-meta {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .company-name { font-size: 0.85rem; font-weight: 600; color: var(--text-muted); }
        .post-date { font-size: 0.75rem; color: var(--text-muted); }
        .job-title { font-size: 1.05rem; font-family: var(--font-heading); font-weight: 700; }
        .job-tags { display: flex; gap: 6px; flex-wrap: wrap; }
        .job-card-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.85rem;
          color: var(--text-muted);
        }
        .job-location { display: flex; align-items: center; gap: 4px; }
        .job-salary { font-weight: 600; color: var(--accent); }
        .job-skills { display: flex; flex-wrap: wrap; gap: 6px; }
      `}</style>
    </Link>
  );
}
