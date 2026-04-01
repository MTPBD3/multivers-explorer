import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'

function Home() {
  const [characters, setCharacters] = useState([])
  const [info, setInfo] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [retry, setRetry] = useState(0)
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()

  const page = parseInt(searchParams.get('page') || '1')

  useEffect(() => {
    setLoading(true)
    setError(null)
    fetch(`https://rickandmortyapi.com/api/character?page=${page}`)
      .then(res => {
        if (res.status === 429) throw new Error('429')
        if (!res.ok) throw new Error('Erreur réseau')
        return res.json()
      })
      .then(data => {
        setCharacters(data.results)
        setInfo(data.info)
        setLoading(false)
      })
      .catch(err => {
        if (err.message === '429') {
          setError('Tu cliques trop vite ! Attends une seconde et réessaie.')
        } else {
          setError('Une erreur est survenue, réessayez.')
        }
        setLoading(false)
      })
  }, [page, retry])

  if (loading) return <p className="state-msg">Chargement…</p>

  if (error) return (
    <div className="state-msg">
      <p>{error}</p>
      <button
        onClick={() => { setError(null); setRetry(r => r + 1) }}
        style={{ marginTop: '1rem', padding: '0.5rem 1.2rem', cursor: 'pointer' }}
      >
        Réessayer
      </button>
    </div>
  )

  return (
    <>
      <h1 className="page-title"><span className="icon">🌀</span> Multivers Explorer</h1>
      <div className="grid">
        {characters.map(character => (
          <div key={character.id} className="card" onClick={() => navigate(`/character/${character.id}`)}>
            <img src={character.image} alt={character.name} />
            <div className="card-info">
              <h3>{character.name}</h3>
              <p>{character.species}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="pagination">
        <button onClick={() => setSearchParams({ page: page - 1 })} disabled={!info.prev || loading}>Précédent</button>
        <span>Page {page}</span>
        <button onClick={() => setSearchParams({ page: page + 1 })} disabled={!info.next || loading}>Suivant</button>
      </div>
    </>
  )
}

export default Home