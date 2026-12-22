import React,{useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {useAuth} from '../context/AuthContext';
import {mentorAPI,batchAPI,progressAPI} from '../api';
import {Shell,Card,Field,Grid,items,run,download} from '../components/Workspace';
import toast from 'react-hot-toast';
export default function StudentDashboard(){
 const {user}=useAuth();const [mentors,setMentors]=useState([]),[batches,setBatches]=useState([]),[enrolled,setEnrolled]=useState([]),[q,setQ]=useState(''),[loaded,setLoaded]=useState(false);
 const load=async()=>{await run(async()=>{const [m,b,e]=await Promise.all([mentorAPI.list(),batchAPI.list(),progressAPI.getMyEnrollments()]);setMentors(items(m.data));setBatches(items(b.data));setEnrolled(items(e.data));setLoaded(true)})};
 useEffect(()=>{load()},[]);
 return <Shell title={`Welcome, ${user?.first_name||'student'}`} subtitle="Learn directly from approved mentors."><Grid><Card><h3>My enrollments</h3><p style={{fontSize:28}}>{enrolled.length}</p></Card><Card><h3>Available courses</h3><p style={{fontSize:28}}>{batches.length}</p></Card><Card><h3>Wellness</h3><Link className="btn-primary" to="/sahayak">Daily check-in</Link></Card></Grid>
 <h2 style={{margin:'24px 0 12px'}}>My courses</h2>{enrolled.length===0&&<Card>{loaded?'You have not enrolled in a course yet.':'Loading...'}</Card>}{enrolled.map(e=><Card key={e.id}><h3>{e.batch_title}</h3><p>{e.completion_percentage}% complete</p><Link className="btn-secondary" to={`/course/${e.batch}`}>Open course</Link>{e.completion_percentage===100&&<button className="btn-primary" onClick={()=>run(async()=>download((await progressAPI.certificate(e.id)).data,'certificate.pdf'))}>Download certificate</button>}</Card>)}
 <h2 style={{margin:'24px 0 12px'}}>Discover courses</h2><Field label="Search" value={q} onChange={e=>setQ(e.target.value)}/><Grid>{batches.filter(b=>b.title.toLowerCase().includes(q.toLowerCase())).map(b=><Card key={b.id}><h3>{b.title}</h3><p>{b.description}</p><p>{b.mentor_name} · {Number(b.price)===0?'Free':`₹${b.price} (checkout unavailable)`}</p><Link to={`/course/${b.id}`} className="btn-secondary">View course</Link>{!enrolled.some(e=>e.batch===b.id)&&Number(b.price)===0&&<button className="btn-primary" onClick={()=>run(async()=>{await batchAPI.enroll(b.id);toast.success('Enrolled');await load()})}>Enroll free</button>}</Card>)}</Grid>{loaded&&!batches.length&&<Card>No published courses yet. Approved mentors can add courses.</Card>}
 <h2 style={{margin:'24px 0 12px'}}>Approved mentors</h2><Grid>{mentors.map(m=><Card key={m.id}><h3>{m.first_name} {m.last_name}</h3><p>{m.bio}</p><p>{m.years_experience} years · {m.badge_level}</p><Link className="btn-secondary" to={`/mentor/${m.id}`}>View profile</Link></Card>)}</Grid>{loaded&&!mentors.length&&<Card>No mentors have been approved yet.</Card>}</Shell>
}
