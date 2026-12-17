import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'

export function NotFoundPage() { return <div className="not-found"><span className="small-label">404 · A LITTLE OFF THE MAP</span><h1>Nothing here,<br /><em>just yet.</em></h1><p>That page may have moved, or maybe it never found its way home.</p><Link to="/" className="button button-dark">Back to the beginning <ArrowRight size={15} /></Link></div> }
