import React from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {useAuth} from '../context/AuthContext';
import toast from 'react-hot-toast';
export const items=d=>Array.isArray(d)?d:d?.results||[];
export const errorText=e=>{let d=e?.response?.data;if(typeof d?.error==='string')return d.error;if(typeof d?.detail==='string')return d.detail;return 'Request failed. Check your information and try again.'};
export const run=async(fn)=>{try{return await fn()}catch(e){toast.error(errorText(e));return null}};
export function download(blob,filename){const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
export function Shell({title,subtitle,children}){const {user,logout}=useAuth();const nav=useNavigate();return <div style={{minHeight:'100vh',background:'#0f172a',color:'#e2e8f0'}}><header style={{borderBottom:'1px solid #24364e',padding:'16px 24px',display:'flex',alignItems:'center',justifyContent:'space-between',gap:14,flexWrap:'wrap'}}><Link to="/" style={{fontWeight:800,fontSize:23,color:'#60a5fa',textDecoration:'none'}}>Vridhi 🌱</Link><nav style={{display:'flex',gap:12,alignItems:'center',flexWrap:'wrap'}}><Link to={`/${user?.user_type||'student'}/dashboard`} style={{color:'#cbd5e1'}}>Dashboard</Link><Link to="/library" style={{color:'#cbd5e1'}}>Library</Link><Link to="/legacy-projects" style={{color:'#cbd5e1'}}>Legacy projects</Link><Link to="/reverse-mentor" style={{color:'#cbd5e1'}}>Reverse mentoring</Link><button className="btn-ghost" onClick={()=>{logout();nav('/login')}}>Sign out</button></nav></header><main style={{maxWidth:1100,margin:'auto',padding:'32px 20px'}}><h1 style={{fontSize:32,marginBottom:8}}>{title}</h1>{subtitle&&<p style={{color:'#94a3b8',marginBottom:24}}>{subtitle}</p>}{children}</main></div>}
export const Card=({children})=><section className="glass" style={{padding:24,marginBottom:16}}>{children}</section>;
export const Field=({label,...props})=><label style={{display:'block',marginBottom:14,color:'#cbd5e1'}}>{label}<input className="input-field" style={{display:'block',marginTop:6,width:'100%'}} {...props}/></label>;
export const Grid=({children})=><div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,280px),1fr))',gap:16}}>{children}</div>;
