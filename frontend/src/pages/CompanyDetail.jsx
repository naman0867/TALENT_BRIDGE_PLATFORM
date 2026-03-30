import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api';
import JobCard from '../components/JobCard';

export default function CompanyDetail() {
  const { id } = useParams();
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/companies/${id}`).then(({ data }) => { setCompany(data.company); setLoading(false); });
  }, [id]);

  if (loading) return <div className="loading"><div className="spinner" /></div>;
  if (!company) return <div className="page container"><h2>Company not found</h2></div>;

  return (
    <div className="page" style={{paddingBottom:'80px'}}>
      <div className="container">
        <div className="card" style={{padding:'40px',marginTop:'20px',marginBottom:'28px'}}>
          <div style={{display:'flex',gap:'24px',alignItems:'flex-start',flexWrap:'wrap'}}>
            <div style={{width:'80px',height:'80px',borderRadius:'16px',background:'var(--bg)',border:'1px solid var(--border)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'2rem',fontWeight:700,flexShrink:0}}>
              {company.logo ? <img src={company.logo} style={{width:'100%',objectFit:'contain'}} /> : company.name[0]}
            </div>
            <div style={{flex:1}}>
              <h1 style={{fontSize:'2rem',marginBottom:'8px'}}>{company.name}</h1>
              <div style={{display:'flex',gap:'16px',flexWrap:'wrap',color:'var(--text-muted)',fontSize:'0.9rem'}}>
                {company.industry && <span>🏭 {company.industry}</span>}
                {company.location && <span>📍 {company.location}</span>}
                {company.size && <span>👥 {company.size} employees</span>}
                {company.founded && <span>📅 Founded {company.founded}</span>}
                {company.website && <a href={company.website} target="_blank" rel="noreferrer" style={{color:'var(--accent)'}}>🌐 Website</a>}
              </div>
              {company.description && <p style={{marginTop:'16px',color:'var(--text-muted)',lineHeight:1.7}}>{company.description}</p>}
            </div>
          </div>
        </div>

        <h2 style={{marginBottom:'20px'}}>Open Positions ({company.jobs?.length || 0})</h2>
        {company.jobs?.length > 0
          ? <div className="jobs-grid">{company.jobs.map(j => <JobCard key={j.id} job={{...j, company}} />)}</div>
          : <p style={{color:'var(--text-muted)'}}>No open positions right now.</p>
        }
      </div>
    </div>
  );
}
