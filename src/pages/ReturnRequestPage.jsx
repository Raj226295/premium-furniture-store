import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Upload, X } from 'lucide-react'
import { useShop } from '../hooks/useShop'
import { api } from '../lib/api'
import { readOrders } from '../data/orderHistory'
import { formatPrice } from '../data/products'
import './ReturnRequestPage.css'

const reasons = ['Defective Product','Damaged Product','Wrong Product Delivered','Different Item Received','Other Product Issue']
const toDataUrl = (file) => new Promise((resolve,reject) => { const reader=new FileReader(); reader.onload=()=>resolve({name:file.name,data:reader.result}); reader.onerror=reject; reader.readAsDataURL(file) })

export function ReturnRequestPage() {
  const { number } = useParams()
  const { profile } = useShop()
  const [order,setOrder]=useState(()=>readOrders(profile).find((item)=>item.id===number)||null)
  const [reason,setReason]=useState(reasons[0]), [description,setDescription]=useState(''), [region,setRegion]=useState(''), [files,setFiles]=useState([]), [error,setError]=useState(''), [done,setDone]=useState(''), [busy,setBusy]=useState(false)
  useEffect(()=>{ const email=order?.customer?.email||profile?.email; if(!email)return; api(`/orders/lookup?number=${encodeURIComponent(number)}&email=${encodeURIComponent(email)}`).then(({order:value})=>setOrder(value)).catch((e)=>setError(e.message)) },[number,profile?.email])
  const chooseFiles=async(event)=>{const chosen=[...event.target.files];const valid=chosen.filter(f=>/\.(jpe?g|png|webp|mp4|mov|webm)$/i.test(f.name));if(valid.length!==chosen.length)setError('Use JPG, PNG, WEBP, MP4, MOV or WEBM files.');if(valid.length>8)setError('Choose up to 8 evidence files.');const limited=valid.slice(0,8);const oversized=limited.find(f=>f.size>(/\.(mp4|mov|webm)$/i.test(f.name)?20:5)*1024*1024);if(oversized){setError(`${oversized.name} is too large. Images must be up to 5 MB and videos up to 20 MB.`);setFiles([]);event.target.value='';return}if(limited.reduce((sum,file)=>sum+file.size,0)>28*1024*1024){setError('Keep the combined evidence size under 28 MB.');setFiles([]);event.target.value='';return}setFiles(await Promise.all(limited.map(toDataUrl)));event.target.value=''}
  const submit=async(event)=>{event.preventDefault();setError('');if(!files.length){setError('Add at least one clear photo or video of the product issue.');return}setBusy(true);try{const result=await api(`/orders/${encodeURIComponent(number)}/returns`,{method:'POST',body:{reason,description,region,evidence:files}});setDone(`Return request ${result.returnId} submitted for review.`)}catch(e){setError(e.message)}finally{setBusy(false)}}
  return <main className="return-request-page">
    <Link className="return-back" to="/orders"><ArrowLeft size={16}/> My orders</Link>
    <header className="return-page-heading"><span className="return-kicker">CUSTOMER CARE</span><h1>Request a return</h1><p>Tell us what went wrong. Add clear photos or a video so our team can review your request.</p></header>
    {order && <section className="return-order-card" aria-label="Order details">
      <div className="return-order-copy"><span className="return-order-label">ORDER DETAILS</span><strong>{order.id}</strong><span>{order.items?.map(i=>i.name).join(', ')}</span><small>Purchased {new Date(order.createdAt).toLocaleDateString('en-IN')} <i>·</i> Delivered {order.deliveredAt?new Date(order.deliveredAt).toLocaleDateString('en-IN'):'Delivery recorded'}</small></div>
      <b>{formatPrice(order.total)}</b>
    </section>}
    {done ? <section className="return-success" role="status"><span>✓</span><div><h2>Request submitted</h2><p>{done} You can check its progress from My orders.</p><Link to="/orders">Back to my orders</Link></div></section> : <form className="return-form" onSubmit={submit}>
      <div className="return-form-heading"><div><span className="return-order-label">RETURN INFORMATION</span><h2>What happened?</h2></div><small>All fields are required</small></div>
      <div className="return-fields"><label>Return reason<select value={reason} onChange={e=>setReason(e.target.value)}>{reasons.map(x=><option key={x}>{x}</option>)}</select></label>
      <label className="return-description">Describe the problem<textarea required minLength={10} value={description} onChange={e=>setDescription(e.target.value)} placeholder="Share what happened and when you noticed the issue…"/></label>
      <label className="return-region">Affected product area<input required value={region} onChange={e=>setRegion(e.target.value)} placeholder="e.g. left side, front surface"/></label>
      <div className="return-upload"><label htmlFor="return-evidence">Photos or video <span>JPG, PNG, WEBP, MP4, MOV or WEBM</span></label><label className="return-upload-box" htmlFor="return-evidence"><Upload size={20}/><strong>Add photos or video</strong><small>Choose up to 8 files to show the issue clearly</small><input id="return-evidence" type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm" multiple onChange={chooseFiles}/></label>
      {files.length > 0 && <div className="return-evidence-preview">{files.map((file,i)=><article key={`${file.name}-${i}`}>{file.data.startsWith('data:video/')?<video src={file.data} muted />:<img src={file.data} alt={`Evidence: ${file.name}`}/>}<span title={file.name}>{file.name}</span><button type="button" aria-label={`Remove ${file.name}`} onClick={()=>setFiles(old=>old.filter((_,n)=>n!==i))}><X size={15}/></button></article>)}</div>}</div>
      </div>
      <p className="return-note"><strong>Return window</strong> Damaged items must be reported within 48 hours of delivery. Other product issues must be reported within 7 days. Add at least one clear image or video for the team to review.</p>
      {error&&<p className="return-error" role="alert">{error}</p>}
      <div className="return-form-actions"><Link to="/orders">Cancel</Link><button type="submit" disabled={busy}>{busy?'Submitting…':files.length?'Submit return request':'Add evidence to continue'}</button></div>
    </form>}
  </main>
}
