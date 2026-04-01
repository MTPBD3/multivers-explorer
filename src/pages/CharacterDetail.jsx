import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useFormik } from 'formik'
import { toFormikValidationSchema } from 'zod-formik-adapter'
import { z } from 'zod'

const schema = z.object({
  nom: z.string().min(3, 'Minimum 3 caractères'),
  email: z.string().email('Email invalide'),
  note: z.number({ invalid_type_error: 'Note obligatoire' }).min(1, 'Minimum 1').max(5, 'Maximum 5'),
  commentaire: z.string().max(200, 'Maximum 200 caractères').optional(),
})

function CharacterDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [character, setCharacter] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [submitted, setSubmitted] = useState(null)
  const [notes, setNotes] = useState([])
  const dialogRef = useRef(null)

  useEffect(() => {
    const saved = localStorage.getItem(`notes_character_${id}`)
    if (saved) setNotes(JSON.parse(saved))
  }, [id])

  useEffect(() => {
    setLoading(true)
    setError(null)
    fetch(`https://rickandmortyapi.com/api/character/${id}`)
      .then(res => {
        if (!res.ok) throw new Error('Erreur réseau')
        return res.json()
      })
      .then(data => {
        setCharacter(data)
        setLoading(false)
      })
      .catch(() => {
        setError('Une erreur est survenue, réessayez.')
        setLoading(false)
      })
  }, [id])

  const formik = useFormik({
    initialValues: { nom: '', email: '', note: '', commentaire: '' },
    validationSchema: toFormikValidationSchema(schema),
    onSubmit: (values, { resetForm }) => {
      const newNote = { ...values, date: new Date().toLocaleString() }
      const updated = [newNote, ...notes]
      setNotes(updated)
      localStorage.setItem(`notes_character_${id}`, JSON.stringify(updated))
      setSubmitted(values)
      resetForm()
      dialogRef.current.showModal()
    },
  })

  if (loading) return <p className="state-msg">Chargement…</p>
  if (error) return <p className="state-msg">{error}</p>

  const statusClass = character.status.toLowerCase() === 'alive' ? 'alive' : character.status.toLowerCase() === 'dead' ? 'dead' : 'unknown'

  return (
    <div className="detail-container">
      <button onClick={() => navigate(-1)} className="btn-close" style={{ marginBottom: '1rem' }}>← Retour</button>

      <div className="detail-card">
        <img src={character.image} alt={character.name} />
        <div className="detail-info">
          <h1>{character.name}</h1>
          <p><strong>Statut :</strong><span className={`badge ${statusClass}`}>{character.status}</span></p>
          <p><strong>Espèce :</strong> {character.species}</p>
          <p><strong>Origine :</strong> {character.origin.name}</p>
        </div>
      </div>

      <div className="form-section">
        <h2>Laisser une note</h2>

        <div className="form-group">
          <label>Nom de l'évaluateur</label>
          <input name="nom" value={formik.values.nom} onChange={formik.handleChange} onBlur={formik.handleBlur} />
          {formik.touched.nom && formik.errors.nom && <p className="form-error">{formik.errors.nom}</p>}
        </div>

        <div className="form-group">
          <label>Email</label>
          <input name="email" value={formik.values.email} onChange={formik.handleChange} onBlur={formik.handleBlur} />
          {formik.touched.email && formik.errors.email && <p className="form-error">{formik.errors.email}</p>}
        </div>

        <div className="form-group">
          <label>Note (1 à 5)</label>
          <input
            name="note"
            type="number"
            value={formik.values.note}
            onChange={e => formik.setFieldValue('note', e.target.value === '' ? '' : Number(e.target.value))}
            onBlur={formik.handleBlur}
          />
          {formik.touched.note && formik.errors.note && <p className="form-error">{formik.errors.note}</p>}
        </div>

        <div className="form-group">
          <label>Commentaire (facultatif)</label>
          <textarea name="commentaire" value={formik.values.commentaire} onChange={formik.handleChange} onBlur={formik.handleBlur} />
          {formik.touched.commentaire && formik.errors.commentaire && <p className="form-error">{formik.errors.commentaire}</p>}
        </div>

        <button className="btn-submit" type="button" onClick={formik.handleSubmit}>Valider</button>
      </div>

      {notes.length > 0 && (
        <div className="form-section" style={{ marginTop: '1.5rem' }}>
          <h2>Notes laissées</h2>
          {notes.map((n, i) => (
            <div key={i} style={{ borderBottom: '1px solid #21262d', padding: '0.8rem 0' }}>
              <p><strong>{n.nom}</strong> — {n.note}/5 <span style={{ color: '#8b949e', fontSize: '0.8rem' }}>({n.date})</span></p>
              {n.commentaire && <p style={{ color: '#8b949e', fontSize: '0.85rem', marginTop: '0.3rem' }}>{n.commentaire}</p>}
            </div>
          ))}
        </div>
      )}

      <dialog ref={dialogRef}>
        <h3>Récapitulatif</h3>
        {submitted && (
          <>
            <p><strong>Nom :</strong> {submitted.nom}</p>
            <p><strong>Email :</strong> {submitted.email}</p>
            <p><strong>Note :</strong> {submitted.note} / 5</p>
            <p><strong>Commentaire :</strong> {submitted.commentaire || '—'}</p>
          </>
        )}
        <br />
        <button className="btn-close" onClick={() => dialogRef.current.close()}>Fermer</button>
      </dialog>
    </div>
  )
}

export default CharacterDetail