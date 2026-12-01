// Placeholder for screens built in the next parts.
export default function Soon({ title, hint }) {
  return (
    <>
      <header className="page-head">
        <div>
          <h1>{title}</h1>
          <p className="page-sub">{hint}</p>
        </div>
      </header>
      <section className="card empty">
        <h2>Coming next</h2>
        <p>This screen is part of the next build. Everything else already works.</p>
      </section>
    </>
  )
}
