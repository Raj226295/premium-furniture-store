export function SectionHeading({ title, copy, action }) {
  return <div className="section-heading"><div><h2>{title}</h2>{copy && <p>{copy}</p>}</div>{action}</div>
}
