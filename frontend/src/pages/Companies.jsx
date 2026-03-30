import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

export default function Companies() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/companies').then(({ data }) => {
      setCompanies(data.companies || []);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div className="page" style={{paddingBottom:'80px'}}>
      <div className="container">
        <div style={{padding:'40px 0 28px'}}>
          <h1>Companies</h1>
          <p style={{color:'var(--text-muted)',marginTop:'4px'}}>{companies.length} companies hiring now</p>
        </div>

        {companies.length === 0 ? (
          <div style={{textAlign:'center',padding:'80px',color:'var(--text-muted)'}}>
            <div style={{fontSize:'3rem',marginBottom:'16px'}}>🏢</div>
            <p>No companies registered yet.</p>
          </div>
        ) : (
          <div className="companies-grid">
            {companies.map(c => (
              <Link key={c.id} to={`/companies/${c.id}`} className="card company-card">
                <div className="co-logo">
                  {c.logo ? <img src={c.logo} alt={c.name} /> : <span>{c.name[0]}</span>}
                </div>
                <div className="co-info">
                  <h3>{c.name}</h3>
                  {c.industry && <span style={{fontSize:'0.82rem',color:'var(--text-muted)'}}>{c.industry}</span>}
                  {c.location && <span style={{fontSize:'0.82rem',color:'var(--text-muted)'}}>📍 {c.location}</span>}
                  <span style={{fontSize:'0.82rem',color:'var(--accent)',fontWeight:600,marginTop:'4px'}}>
                    {c.jobs?.length || 0} open positions
                  </span>
                </div>
                <style>{`
                  .company-card { padding: 24px; display:flex; flex-direction:column; gap:14px; cursor:pointer; color:inherit; }
                  .co-logo { width:56px; height:56px; border-radius:12px; background:var(--bg); border:1px solid var(--border); display:flex; align-items:center; justify-content:center; font-size:1.4rem; font-weight:700; overflow:hidden; }
                  .co-logo img { width:100%; height:100%; object-fit:contain; }
                  .co-info { display:flex; flex-direction:column; gap:3px; }
                  .co-info h3 { font-size:1rem; }
                `}</style>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
