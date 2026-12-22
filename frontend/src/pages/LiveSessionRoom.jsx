import React from 'react';import {Link} from 'react-router-dom';import {Shell,Card} from '../components/Workspace';
export default function LiveSessionRoom(){return <Shell title="Live meetings"><Card>Meetings use mentor-provided external meeting links. Open an enrolled course to find its scheduled sessions.<p><Link to="/library">Open learning library</Link></p></Card></Shell>}
