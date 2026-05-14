import React, { useState } from 'react'

const STEAM_KEY = import.meta.env.VITE_STEAM_API_KEY
const DBD_ID = '381210'

const MAPS = [
  'All maps', 'Coldwind Farm', 'MacMillan Estate', 'Autohaven Wreckers',
  'Crotus Prenn Asylum', 'Haddonfield', 'Backwater Swamp', 'Léry Memorial Institute',
  'Red Forest', 'Springwood', 'Grave of Glenvale', 'Ormond', 'Yamaoka Estate',
  'Midwich Elementary', 'Raccoon City', 'Eyrie of Crows', 'Garden of Joy',
  'Shattered Square', 'Toba Landing', 'Nostromo Wreckage', 'Greenville Square'
]

export default function App() {
  const [steamId, setSteamId] = useState('')
  const [achievements, setAchievements] = useState([])
  const [schemaAchs, setSchemaAchs] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [charFilter, setCharFilter] = useState('')
  const [mapFilter, setMapFilter] = useState('All maps')
  const [catFilter, setCatFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sort, setSort] = useState('default')
  const [manualProgress, setManualProgress] = useState({})

  async function fetchAchievements() {
    setLoading(true)
    setError('')
    try {
      const [playerRes, schemaRes] = await Promise.all([
        fetch(`https://api.steampowered.com/ISteamUserStats/GetPlayerAchievements/v1/?key=${STEAM_KEY}&steamid=${steamId}&appid=${DBD_ID}&l=english`),
        fetch(`https://api.steampowered.com/ISteamUserStats/GetSchemaForGame/v2/?key=${STEAM_KEY}&appid=${DBD_ID}&l=english`)
      ])
      const playerData = await playerRes.json()
      const schemaData = await schemaRes.json()

      if (playerData.playerstats?.achievements) {
        setAchievements(playerData.playerstats.achievements)
        setSchemaAchs(schemaData.game?.availableGameStats?.achievements || [])
      } else {
        setError('Could not load achievements. Make sure your Steam profile is public and your Steam ID is correct.')
      }
    } catch {
      setError('Something went wrong. Check your Steam ID and try again.')
    }
    setLoading(false)
  }

  function getMeta(apiname) {
    return schemaAchs.find(s => s.name === apiname) || {}
  }

  function getCategory(apiname) {
    const n = apiname.toLowerCase()
    if (n.includes('adept')) return 'adept'
    if (n.includes('killer') || n.includes('trapper') || n.includes('wraith') || n.includes('hillbilly') || n.includes('nurse') || n.includes('huntress') || n.includes('shape') || n.includes('hag') || n.includes('doctor') || n.includes('nightmare') || n.includes('pig') || n.includes('clown') || n.includes('spirit') || n.includes('legion') || n.includes('plague') || n.includes('ghost') || n.includes('demogorgon') || n.includes('oni') || n.includes('deathslinger') || n.includes('executioner') || n.includes('blight') || n.includes('twins') || n.includes('trickster') || n.includes('nemesis') || n.includes('cenobite') || n.includes('artist') || n.includes('onryō') || n.includes('dredge') || n.includes('mastermind') || n.includes('knight') || n.includes('skull') || n.includes('singularity') || n.includes('xenomorph') || n.includes('chucky') || n.includes('unknown') || n.includes('lich')) return 'killer'
    if (n.includes('survivor') || n.includes('dwight') || n.includes('meg') || n.includes('claudette') || n.includes('jake') || n.includes('nea') || n.includes('laurie') || n.includes('ace') || n.includes('bill') || n.includes('feng') || n.includes('david') || n.includes('quentin') || n.includes('detective') || n.includes('tapp') || n.includes('kate') || n.includes('adam') || n.includes('jeff') || n.includes('jane') || n.includes('ash') || n.includes('nancy') || n.includes('steve') || n.includes('yui') || n.includes('zarina') || n.includes('cheryl') || n.includes('felix') || n.includes('elodie') || n.includes('yun') || n.includes('jill') || n.includes('leon') || n.includes('mikaela') || n.includes('jonah') || n.includes('wesker') || n.includes('haddie') || n.includes('ada') || n.includes('rebecca') || n.includes('vittorio') || n.includes('thalita') || n.includes('renato') || n.includes('gabriel') || n.includes('nicolas') || n.includes('ellen') || n.includes('alan') || n.includes('sable') || n.includes('aestri') || n.includes('lara') || n.includes('Trevor')) return 'survivor'
    return 'general'
  }

  const merged = achievements.map(a => ({
    ...a,
    ...getMeta(a.apiname),
    category: getCategory(a.apiname),
    manualProg: manualProgress[a.apiname] || null
  }))

  const filtered = merged
    .filter(a => {
      const name = (a.displayName || a.apiname || '').toLowerCase()
      const desc = (a.description || '').toLowerCase()
      const matchSearch = name.includes(search.toLowerCase()) || desc.includes(search.toLowerCase())
      const matchChar = charFilter === '' || name.includes(charFilter.toLowerCase()) || desc.includes(charFilter.toLowerCase())
      const matchCat = catFilter === 'all' || a.category === catFilter
      const matchStatus = statusFilter === 'all' || (statusFilter === 'done' && a.achieved === 1) || (statusFilter === 'undone' && a.achieved === 0)
      const matchMap = mapFilter === 'All maps'
      return matchSearch && matchChar && matchCat && matchStatus && matchMap
    })
    .sort((a, b) => {
      if (sort === 'easiest') return (a.percent || 0) > (b.percent || 0) ? -1 : 1
      if (sort === 'hardest') return (a.percent || 0) < (b.percent || 0) ? -1 : 1
      return 0
    })

  const done = achievements.filter(a => a.achieved === 1).length
  const pct = achievements.length ? Math.round(done / achievements.length * 100) : 0

  return (
    <div style={{ maxWidth: 820, margin: '0 auto', padding: '2rem 1rem', fontFamily: 'system-ui, sans-serif', color: '#1a1a1a' }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 4, color: '#1a1a1a' }}>
          💀 DbD Achievement Tracker
        </h1>
        <p style={{ color: '#888', fontSize: 14 }}>Enter your Steam ID to track your Dead by Daylight achievements</p>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 28 }}>
        <input
          value={steamId}
          onChange={e => setSteamId(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && fetchAchievements()}
          placeholder="Steam ID (e.g. 76561198012345678)"
          style={{ flex: 1, padding: '9px 14px', borderRadius: 8, border: '1.5px solid #ddd', fontSize: 14 }}
        />
        <button
          onClick={fetchAchievements}
          disabled={loading}
          style={{ padding: '9px 22px', borderRadius: 8, background: '#7F77DD', color: '#fff', border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 600 }}
        >
          {loading ? 'Loading...' : 'Load'}
        </button>
      </div>

      {error && <p style={{ color: '#e74c3c', marginBottom: 16, fontSize: 14, background: '#fdf0f0', padding: '10px 14px', borderRadius: 8 }}>{error}</p>}

      {achievements.length > 0 && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 24 }}>
            {[['Completed', done, '#7F77DD'], ['Remaining', achievements.length - done, '#1a1a1a'], ['Total', achievements.length, '#1a1a1a'], ['Progress', pct + '%', '#1a1a1a']].map(([label, val, color]) => (
              <div key={label} style={{ background: '#f8f8f8', borderRadius: 10, padding: '14px 16px', border: '1px solid #eee' }}>
                <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>{label}</div>
                <div style={{ fontSize: 22, fontWeight: 700, color }}>{val}</div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search achievements..." style={{ padding: '7px 12px', borderRadius: 8, border: '1px solid #ddd', fontSize: 13, flex: 1, minWidth: 140 }} />
            <input value={charFilter} onChange={e => setCharFilter(e.target.value)} placeholder="Character (e.g. Singularity)..." style={{ padding: '7px 12px', borderRadius: 8, border: '1px solid #ddd', fontSize: 13, flex: 1, minWidth: 160 }} />
            <select value={mapFilter} onChange={e => setMapFilter(e.target.value)} style={{ padding: '7px 12px', borderRadius: 8, border: '1px solid #ddd', fontSize: 13 }}>
              {MAPS.map(m => <option key={m}>{m}</option>)}
            </select>
            <select value={catFilter} onChange={e => setCatFilter(e.target.value)} style={{ padding: '7px 12px', borderRadius: 8, border: '1px solid #ddd', fontSize: 13 }}>
              <option value="all">All types</option>
              <option value="killer">Killer</option>
              <option value="survivor">Survivor</option>
              <option value="adept">Adept</option>
              <option value="general">General</option>
            </select>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} style={{ padding: '7px 12px', borderRadius: 8, border: '1px solid #ddd', fontSize: 13 }}>
              <option value="all">All</option>
              <option value="done">Completed</option>
              <option value="undone">Locked</option>
            </select>
            <select value={sort} onChange={e => setSort(e.target.value)} style={{ padding: '7px 12px', borderRadius: 8, border: '1px solid #ddd', fontSize: 13 }}>
              <option value="default">Default order</option>
              <option value="easiest">Easiest first</option>
              <option value="hardest">Hardest first</option>
            </select>
          </div>

          <div style={{ fontSize: 13, color: '#999', marginBottom: 12 }}>{filtered.length} achievements shown</div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {filtered.length === 0 && <p style={{ color: '#999', fontSize: 14, padding: '2rem 0', textAlign: 'center' }}>No achievements match your filters.</p>}
            {filtered.map(a => (
              <div key={a.apiname} style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#fff', border: a.achieved ? '1.5px solid #7F77DD' : '1px solid #eee', borderRadius: 10, padding: '12px 16px' }}>
                {a.icon && <img src={a.achieved ? a.icon : (a.icongray || a.icon)} alt="" style={{ width: 40, height: 40, borderRadius: 6, flexShrink: 0, opacity: a.achieved ? 1 : 0.4 }} />}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: a.achieved ? '#1a1a1a' : '#555' }}>{a.displayName || a.apiname}</div>
                  <div style={{ fontSize: 12, color: '#999', marginTop: 2 }}>{a.description || ''}</div>
                  <div style={{ display: 'flex', gap: 6, marginTop: 5, flexWrap: 'wrap', alignItems: 'center' }}>
                    <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 20, background: a.category === 'killer' ? '#FCEBEB' : a.category === 'survivor' ? '#E6F1FB' : a.category === 'adept' ? '#FFF3E0' : '#EEEDFE', color: a.category === 'killer' ? '#A32D2D' : a.category === 'survivor' ? '#0C447C' : a.category === 'adept' ? '#854F0B' : '#3C3489', fontWeight: 500 }}>
                      {a.category.charAt(0).toUpperCase() + a.category.slice(1)}
                    </span>
                    {a.percent !== undefined && <span style={{ fontSize: 11, color: '#bbb' }}>{parseFloat(a.percent).toFixed(1)}% of players</span>}
                    {a.achieved === 1 && a.unlocktime > 0 && <span style={{ fontSize: 11, color: '#bbb' }}>Unlocked {new Date(a.unlocktime * 1000).toLocaleDateString()}</span>}
                  </div>
                  {a.achieved === 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 }}>
                      <span style={{ fontSize: 11, color: '#999' }}>My progress:</span>
                      <input
                        type="number"
                        min="0"
                        placeholder="0"
                        value={a.manualProg || ''}
                        onChange={e => setManualProgress(prev => ({ ...prev, [a.apiname]: e.target.value }))}
                        style={{ width: 60, padding: '3px 6px', borderRadius: 6, border: '1px solid #ddd', fontSize: 12 }}
                      />
                    </div>
                  )}
                </div>
                <span style={{ fontSize: 11, padding: '3px 10px', borderRadius: 20, background: a.achieved ? '#EEEDFE' : '#f5f5f5', color: a.achieved ? '#534AB7' : '#999', fontWeight: 500, flexShrink: 0 }}>
                  {a.achieved ? '✓ Done' : 'Locked'}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}