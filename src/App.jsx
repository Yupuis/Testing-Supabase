import { useCallback, useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null
const formatTime = (date) => new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(date))

function Icon({ name, size = 18 }) {
  const paths = {
    database: <><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/></>,
    refresh: <><path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.6 9a7 7 0 0 1 11.55-2L20 12M4 12l2.85 5a7 7 0 0 0 11.55-2"/></>,
    plus: <path d="M12 5v14M5 12h14"/>,
    trash: <><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6"/><path d="M10 11v5m4-5v5"/></>,
    arrow: <><path d="M7 17 17 7M7 7h10v10"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

export default function App() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [connected, setConnected] = useState(false)
  const [notice, setNotice] = useState(null)
  const [message, setMessage] = useState('')

  const loadRows = useCallback(async () => {
    if (!supabase) { setLoading(false); return }
    setLoading(true)
    const { data, error } = await supabase.from('test_messages').select('*').order('created_at', { ascending: false }).limit(50)
    if (error) { setConnected(false); setNotice({ type: 'error', text: error.message }) }
    else { setConnected(true); setRows(data ?? []); setNotice(null) }
    setLoading(false)
  }, [])
  useEffect(() => { loadRows() }, [loadRows])

  async function addMessage(event) {
    event.preventDefault()
    const content = message.trim()
    if (!content || !supabase) return
    setBusy(true)
    const { error } = await supabase.from('test_messages').insert({ content })
    if (error) setNotice({ type: 'error', text: error.message })
    else { setMessage(''); setNotice({ type: 'success', text: 'Pesan berhasil ditambahkan.' }); await loadRows() }
    setBusy(false)
  }

  async function deleteMessage(id) {
    if (!supabase) return
    setBusy(true)
    const { error } = await supabase.from('test_messages').delete().eq('id', id)
    if (error) setNotice({ type: 'error', text: error.message })
    else { setNotice({ type: 'success', text: 'Pesan berhasil dihapus.' }); await loadRows() }
    setBusy(false)
  }

  return (
    <div className="app-shell min-h-screen">
      <header className="topbar">
        <a href="#home" className="wordmark" aria-label="Supabase Playground home"><span className="brand-mark"><Icon name="database" size={18}/></span><span>Rafa<span className="wordmark-accent">desk</span></span></a>
        <div className="topbar-right"><span className="topbar-caption">SUPABASE PLAYGROUND</span><span className={`status-pill ${connected ? 'is-online' : 'is-offline'}`}><span className="status-dot"/>{connected ? 'Terhubung' : 'Menunggu koneksi'}</span></div>
      </header>

      <main className="workspace">
        <section className="page-heading">
          <div><div className="breadcrumb">PROJECT <span>/</span> DATABASE <span>/</span> TEST MESSAGES</div><h1>Database playground</h1><p>Uji koneksi database dengan membuat dan mengelola data contoh.</p></div>
          <div className="heading-count"><span className="count-number">{loading ? '—' : rows.length}</span><span>baris ditemukan</span></div>
        </section>

        {!supabase && <div className="notice error">Konfigurasi belum ditemukan. Pastikan <code>VITE_SUPABASE_URL</code> dan <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> tersedia di file .env.</div>}
        {notice && <div className={`notice ${notice.type}`} role="status">{notice.type === 'success' && <Icon name="check" size={15}/>}<span>{notice.text}</span></div>}

        <section className="work-grid">
          <aside className="form-panel">
            <div className="section-kicker">01 <span>BUAT DATA</span></div>
            <h2>Tambahkan pesan</h2>
            <p className="panel-description">Data yang dikirim akan langsung disimpan ke tabel <code>test_messages</code>.</p>
            <form onSubmit={addMessage}>
              <label htmlFor="message">Isi pesan</label>
              <textarea id="message" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Tulis sesuatu untuk diuji..." maxLength={500} rows={5}/>
              <div className="form-meta"><span>TEKS BIASA</span><span>{message.length} / 500</span></div>
              <button className="primary-button" type="submit" disabled={busy || !message.trim() || !supabase}><Icon name="plus" size={16}/>{busy ? 'Menyimpan...' : 'Simpan ke database'}</button>
            </form>
            <div className="form-footnote"><span className="footnote-dot"/>Permintaan dikirim langsung melalui Supabase client.</div>
          </aside>

          <section className="records-panel">
            <div className="records-heading"><div><div className="section-kicker">02 <span>DATA TERSIMPAN</span></div><h2>Pesan terbaru</h2></div><button className="ghost-button" onClick={loadRows} disabled={loading}><Icon name="refresh" size={15}/>{loading ? 'Memuat' : 'Muat ulang'}</button></div>
            <div className="records-list">
              {loading && <div className="list-state"><span className="loader"/>Mengambil data...</div>}
              {!loading && rows.length === 0 && <div className="list-state empty"><span className="empty-symbol"><Icon name="database" size={22}/></span><strong>Belum ada pesan</strong><span>Data yang kamu tambahkan akan muncul di sini.</span></div>}
              {!loading && rows.map((row, index) => <article className="record-row" key={row.id}><span className="record-index">{String(rows.length - index).padStart(2, '0')}</span><div className="record-main"><p>{row.content}</p><time>{formatTime(row.created_at)}</time></div><button className="delete-button" aria-label="Hapus pesan" title="Hapus pesan" disabled={busy} onClick={() => deleteMessage(row.id)}><Icon name="trash" size={16}/></button></article>)}
            </div>
            <footer className="records-footer"><span>MENAMPILKAN {rows.length} DARI MAKS. 50</span><span>TABLE <code>PUBLIC.TEST_MESSAGES</code></span></footer>
          </section>
        </section>

        <footer className="page-footer"><span>Data desk <span className="footer-separator">·</span> Lingkungan pengujian</span><a href="https://supabase.com/docs" target="_blank" rel="noreferrer">Dokumentasi Supabase <Icon name="arrow" size={13}/></a></footer>
      </main>
    </div>
  )
}
