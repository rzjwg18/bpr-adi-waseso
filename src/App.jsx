import { useEffect, useMemo, useState } from 'react'

const money = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)
const compact = (n) => {
  if (n >= 1e9) return 'Rp' + (n / 1e9).toFixed(2).replace('.', ',') + ' M'
  if (n >= 1e6) return 'Rp' + (n / 1e6).toFixed(1).replace('.', ',') + ' jt'
  return money(n)
}
const today = () => new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })
const initialState = (director) => ({
  director, day: 1, month: 1, year: 2027, cash: 1000000000, capital: 5000000000,
  assets: 5000000000, loans: 2600000000, savings: 1500000000, deposits: 900000000,
  profit: 0, npl: 2.1, reputation: 65, customers: 184, branches: 1,
  staff: [], applications: [
    { id: 1, name: 'Warung Makan Bu Sari', type: 'Modal kerja', amount: 75000000, tenor: 24, purpose: 'Penambahan persediaan bahan baku', score: 82, status: 'Menunggu analisis' },
    { id: 2, name: 'Bengkel Motor Jaya', type: 'Modal kerja', amount: 120000000, tenor: 36, purpose: 'Pembelian peralatan dan stok sparepart', score: 74, status: 'Menunggu analisis' },
    { id: 3, name: 'Toko Bangunan Makmur', type: 'Investasi', amount: 200000000, tenor: 48, purpose: 'Perluasan tempat usaha', score: 58, status: 'Menunggu analisis' }
  ],
  log: [{ id: 1, day: 1, text: 'BPR ADI WASESO resmi memulai operasional. Selamat bertugas, Direktur Utama!', type: 'good' }],
  event: null
})

const roles = ['Account Officer', 'Customer Service', 'Teller', 'Analis Kredit']
const career = ['Kepala Kantor Kas', 'Kasie', 'Kepala Cabang / Kepala Bagian', 'Kepala Biro', 'Direktur']
const nav = [
  ['overview', '▦', 'Dashboard'], ['credit', '▤', 'Kredit'], ['funding', '◈', 'Simpanan'], ['people', '♙', 'SDM & Karier'], ['finance', '▥', 'Keuangan'], ['events', '⚑', 'Aktivitas']
]

function App() {
  const [game, setGame] = useState(() => {
    try { const saved = localStorage.getItem('adiwaseso-save-v1'); return saved ? JSON.parse(saved) : null } catch { return null }
  })
  const [page, setPage] = useState('overview')
  const [directorName, setDirectorName] = useState('')
  const [staffName, setStaffName] = useState('')
  const [staffRole, setStaffRole] = useState(roles[0])
  const [newCustomer, setNewCustomer] = useState('')
  const [loanName, setLoanName] = useState('')
  const [loanAmount, setLoanAmount] = useState('50000000')
  const [loanTenor, setLoanTenor] = useState('24')
  const [toast, setToast] = useState('')

  useEffect(() => { if (game) localStorage.setItem('adiwaseso-save-v1', JSON.stringify(game)) }, [game])
  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(''), 2600); return () => clearTimeout(t) } }, [toast])

  const notify = (text) => setToast(text)
  const update = (fn) => setGame(g => g ? fn(g) : g)
  const addLog = (g, text, type = 'info') => ({ ...g, log: [{ id: Date.now(), day: g.day, text, type }, ...g.log].slice(0, 40) })

  const stats = useMemo(() => game ? [
    { label: 'Total Aset', value: compact(game.assets), icon: '▥', sub: 'Asset position' },
    { label: 'Kas & Setara Kas', value: compact(game.cash), icon: '▣', sub: 'Liquidity buffer' },
    { label: 'Kredit Berjalan', value: compact(game.loans), icon: '▤', sub: 'Outstanding loan' },
    { label: 'Laba Berjalan', value: compact(game.profit), icon: '↗', sub: 'Accumulated profit' }
  ] : [], [game])

  const startGame = (e) => {
    e.preventDefault()
    if (!directorName.trim()) return
    setGame(initialState(directorName.trim()))
    setPage('overview')
  }

  const nextDay = () => update(g => {
    const income = Math.round(g.loans * 0.00042)
    const expense = Math.round((g.savings + g.deposits) * 0.00016)
    const net = income - expense - 850000
    let next = { ...g, day: g.day + 1, cash: g.cash + net, profit: g.profit + net, assets: g.assets + net }
    if (next.day > 30) { next.day = 1; next.month += 1 }
    if (next.month > 12) { next.month = 1; next.year += 1 }
    if (next.day % 7 === 0) next = addLog(next, 'Laporan mingguan tersedia. Periksa likuiditas, kualitas kredit, dan pencapaian target.', 'info')
    return addLog(next, 'Operasional harian diproses. Pendapatan bunga ' + money(income) + ', biaya dana & operasional ' + money(expense + 850000) + '.', net >= 0 ? 'good' : 'warn')
  })

  const decideLoan = (id, approved) => update(g => {
    const item = g.applications.find(a => a.id === id)
    if (!item || item.status !== 'Menunggu analisis') return g
    const apps = g.applications.map(a => a.id === id ? { ...a, status: approved ? 'Disetujui' : 'Ditolak' } : a)
    if (approved && g.cash < item.amount) { notify('Kas tidak mencukupi untuk pencairan!'); return g }
    let next = { ...g, applications: apps }
    if (approved) {
      next.cash -= item.amount; next.loans += item.amount; next.assets += item.amount
      next = addLog(next, 'Kredit ' + item.name + ' disetujui dan dicairkan sebesar ' + money(item.amount) + '.', 'good')
    } else next = addLog(next, 'Permohonan kredit ' + item.name + ' ditolak berdasarkan hasil evaluasi.', 'warn')
    return next
  })

  const addStaff = (e) => {
    e.preventDefault()
    if (!staffName.trim()) return
    update(g => addLog({ ...g, staff: [...g.staff, { id: Date.now(), name: staffName.trim(), role: staffRole, level: 0, joined: g.day + '/' + g.month + '/' + g.year, performance: 60, discipline: 80, exam: null, salary: staffRole === 'Account Officer' || staffRole === 'Analis Kredit' ? 4500000 : 4000000 }] }, staffName.trim() + ' bergabung sebagai ' + staffRole + '.', 'good'))
    setStaffName('')
  }

  const promote = (id) => update(g => {
    const person = g.staff.find(s => s.id === id)
    if (!person) return g
    const target = person.level === 0 ? 'Kepala Kantor Kas' : person.level === 1 ? 'Kasie' : person.level === 2 ? 'Kepala Cabang / Kepala Bagian' : person.level === 3 ? 'Kepala Biro' : 'Direktur'
    const exam = Math.floor(45 + Math.random() * 56)
    if (exam < 70) return addLog({ ...g, staff: g.staff.map(s => s.id === id ? { ...s, exam, performance: Math.max(30, s.performance - 3) } : s) }, 'Ujian promosi ' + person.name + ' untuk posisi ' + target + ' belum lulus (nilai ' + exam + ').', 'warn')
    return addLog({ ...g, staff: g.staff.map(s => s.id === id ? { ...s, level: s.level + 1, role: target, exam, performance: Math.min(100, s.performance + 8), salary: s.salary + 1000000 } : s) }, person.name + ' lulus ujian dan dipromosikan menjadi ' + target + ' (nilai ' + exam + ').', 'good')
  })

  const addApplication = (e) => {
    e.preventDefault()
    if (!loanName.trim()) return
    const amount = Math.max(1000000, Number(loanAmount) || 0)
    const score = Math.floor(55 + Math.random() * 41)
    update(g => addLog({ ...g, applications: [{ id: Date.now(), name: loanName.trim(), type: 'Modal kerja', amount, tenor: Number(loanTenor), purpose: 'Pengajuan baru dari calon debitur', score, status: 'Menunggu analisis' }, ...g.applications] }, 'Permohonan kredit baru diterima dari ' + loanName.trim() + '.', 'info'))
    setLoanName('')
  }

  const addFunding = (kind) => update(g => {
    const amount = 25000000
    if (kind === 'savings') return addLog({ ...g, savings: g.savings + amount, cash: g.cash + amount, assets: g.assets + amount, customers: g.customers + 1 }, 'Nasabah baru membuka tabungan dengan saldo awal ' + money(amount) + '.', 'good')
    return addLog({ ...g, deposits: g.deposits + amount, cash: g.cash + amount, assets: g.assets + amount, customers: g.customers + 1 }, 'Nasabah menempatkan deposito baru sebesar ' + money(amount) + '.', 'good')
  })

  const triggerEvent = (kind) => update(g => {
    if (kind === 'withdraw') return addLog({ ...g, cash: Math.max(0, g.cash - 150000000), savings: Math.max(0, g.savings - 100000000), deposits: Math.max(0, g.deposits - 50000000) }, 'Penarikan dana besar terjadi. Tim funding harus menjaga kepercayaan dan likuiditas.', 'warn')
    if (kind === 'late') return addLog({ ...g, npl: Math.min(30, +(g.npl + 0.7).toFixed(1)), reputation: Math.max(0, g.reputation - 3) }, 'Beberapa debitur menunggak. AO diminta melakukan collection dan kunjungan.', 'warn')
    return addLog({ ...g, customers: g.customers + 12, reputation: Math.min(100, g.reputation + 4) }, 'Program literasi keuangan menarik nasabah baru ke BPR ADI WASESO.', 'good')
  })

  if (!game) return (
    <main className="start-screen">
      <div className="start-card">
        <div className="brand-mark">AW</div>
        <p className="eyebrow">BANK PEREKONOMIAN RAKYAT</p>
        <h1>BPR ADI WASESO</h1>
        <p className="subtitle">INDONESIAN BPR MANAGEMENT SIMULATOR</p>
        <div className="start-rule" />
        <h2>Selamat datang, calon Direktur Utama.</h2>
        <p className="muted">Bangun bank rakyat lo dari awal. Kelola kredit, dana masyarakat, tim, risiko, dan kepercayaan nasabah. Every decision matters.</p>
        <form onSubmit={startGame} className="start-form">
          <label>Nama karakter Direktur Utama</label>
          <input value={directorName} onChange={e => setDirectorName(e.target.value)} placeholder="Masukkan nama lo..." maxLength="32" autoFocus />
          <button className="primary wide" type="submit">MULAI SIMULASI <span>→</span></button>
        </form>
        <div className="start-foot"><span>SCENARIO 01 · MAGELANG, INDONESIA</span><span>BUILD 0.1.0</span></div>
      </div>
    </main>
  )

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="side-brand"><div className="mini-mark">AW</div><div><b>BPR ADI WASESO</b><small>MANAGEMENT SIMULATOR</small></div></div>
        <div className="side-label">MAIN MENU</div>
        <nav>{nav.map(([key, icon, label]) => <button key={key} className={page === key ? 'nav-item active' : 'nav-item'} onClick={() => setPage(key)}><span>{icon}</span>{label}</button>)}</nav>
        <div className="side-bottom"><div className="live-dot" /> SIMULATION RUNNING <small>Build 0.1.0 · Local save</small></div>
      </aside>
      <main className="main-area">
        <header className="topbar"><div><span className="crumb">BPR ADI WASESO</span><span className="slash">/</span><b>{nav.find(n => n[0] === page)?.[2] || 'Dashboard'}</b></div><div className="top-right"><span className="date-pill">◷ {game.day} {['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'][game.month - 1]} {game.year}</span><div className="avatar">{game.director.slice(0,1).toUpperCase()}</div><div className="user-label"><b>{game.director}</b><small>Direktur Utama</small></div></div></header>
        <div className="content">
          {page === 'overview' && <>
            <section className="welcome-row"><div><p className="eyebrow">EXECUTIVE OVERVIEW · DAY {game.day}</p><h1>Selamat bertugas, {game.director}.</h1><p className="muted">Your bank. Your decisions. Your legacy.</p></div><button className="primary" onClick={nextDay}>LANJUT HARI BERIKUTNYA <span>→</span></button></section>
            <section className="stat-grid">{stats.map(s => <div className="stat-card" key={s.label}><div className="stat-top"><span>{s.label}</span><i>{s.icon}</i></div><strong>{s.value}</strong><small>{s.sub}</small></div>)}</section>
            <section className="metric-grid"><div className="panel"><div className="panel-head"><div><p className="eyebrow">BANK HEALTH</p><h3>Indikator Utama</h3></div><span className="status-chip">LIVE</span></div><div className="health-row"><span>NPL Gross</span><b className={game.npl > 5 ? 'danger-text' : ''}>{game.npl.toFixed(1)}%</b></div><div className="progress"><i style={{ width: Math.min(100, game.npl * 10) + '%', background: game.npl > 5 ? '#d76d56' : '#d6a84d' }} /></div><div className="health-row"><span>Reputasi bank</span><b>{game.reputation}/100</b></div><div className="progress"><i style={{ width: game.reputation + '%' }} /></div><div className="health-row"><span>Jumlah nasabah</span><b>{game.customers.toLocaleString('id-ID')}</b></div><div className="health-row"><span>Jaringan kantor</span><b>{game.branches} lokasi</b></div></div><div className="panel"><div className="panel-head"><div><p className="eyebrow">QUICK ACTION</p><h3>Operasional cepat</h3></div></div><div className="quick-actions"><button onClick={() => setPage('credit')}>＋ Terima pengajuan kredit</button><button onClick={() => addFunding('savings')}>＋ Buka rekening tabungan</button><button onClick={() => addFunding('deposit')}>＋ Terima deposito baru</button><button onClick={() => setPage('people')}>＋ Rekrut karyawan</button></div></div></section>
            <section className="panel activity-panel"><div className="panel-head"><div><p className="eyebrow">BANK JOURNAL</p><h3>Aktivitas Terakhir</h3></div><button className="text-button" onClick={() => setPage('events')}>Lihat semua →</button></div><Activity items={game.log.slice(0,5)} /></section>
          </>}
          {page === 'credit' && <><PageHeading eyebrow="LENDING & RISK" title="Manajemen Kredit" desc="Review permohonan, lakukan analisis, dan jaga kualitas portofolio."/><div className="panel"><div className="panel-head"><div><p className="eyebrow">NEW APPLICATION</p><h3>Input permohonan kredit</h3></div></div><form className="inline-form" onSubmit={addApplication}><input value={loanName} onChange={e => setLoanName(e.target.value)} placeholder="Nama pemohon / usaha" required/><input type="number" value={loanAmount} onChange={e => setLoanAmount(e.target.value)} placeholder="Nominal kredit" min="1000000"/><select value={loanTenor} onChange={e => setLoanTenor(e.target.value)}><option value="12">12 bulan</option><option value="24">24 bulan</option><option value="36">36 bulan</option><option value="48">48 bulan</option><option value="60">60 bulan</option></select><button className="primary">TERIMA</button></form></div><div className="panel"><div className="panel-head"><div><p className="eyebrow">LOAN PIPELINE</p><h3>Daftar permohonan</h3></div><span className="status-chip">{game.applications.filter(a => a.status === 'Menunggu analisis').length} PENDING</span></div><div className="table-wrap"><table><thead><tr><th>Pemohon</th><th>Plafon</th><th>Tenor</th><th>Skor awal</th><th>Status / Action</th></tr></thead><tbody>{game.applications.map(a => <tr key={a.id}><td><b>{a.name}</b><small>{a.type} · {a.purpose}</small></td><td>{money(a.amount)}</td><td>{a.tenor} bln</td><td><span className={a.score >= 75 ? 'score good-score' : a.score >= 65 ? 'score mid-score' : 'score bad-score'}>{a.score}/100</span></td><td>{a.status === 'Menunggu analisis' ? <div className="action-pair"><button className="approve" onClick={() => decideLoan(a.id,true)} disabled={a.score < 65}>Setujui</button><button className="reject" onClick={() => decideLoan(a.id,false)}>Tolak</button></div> : <span className="muted">{a.status}</span>}</td></tr>)}</tbody></table></div><p className="note">Prototype note: skor awal hanya simulasi. Keputusan kredit final seharusnya mempertimbangkan Character, Capacity, Capital, Collateral, dan Condition secara menyeluruh.</p></div></>}
          {page === 'funding' && <><PageHeading eyebrow="FUNDING & CUSTOMER" title="Dana Masyarakat" desc="Kelola pertumbuhan tabungan, deposito, dan kebutuhan likuiditas."/><div className="stat-grid two"><div className="stat-card"><div className="stat-top"><span>Total Tabungan</span><i>◈</i></div><strong>{compact(game.savings)}</strong><small>Saving accounts</small><button className="small-action" onClick={() => addFunding('savings')}>＋ Simulasi tabungan baru</button></div><div className="stat-card"><div className="stat-top"><span>Total Deposito</span><i>▣</i></div><strong>{compact(game.deposits)}</strong><small>Time deposits</small><button className="small-action" onClick={() => addFunding('deposit')}>＋ Simulasi deposito baru</button></div></div><div className="panel"><p className="eyebrow">LIQUIDITY WATCH</p><h3>Posisi likuiditas</h3><div className="health-row"><span>Kas dibanding dana pihak ketiga</span><b>{((game.cash / Math.max(1, game.savings + game.deposits)) * 100).toFixed(1)}%</b></div><div className="progress"><i style={{ width: Math.min(100, game.cash / Math.max(1, game.savings + game.deposits) * 100) + '%' }}/></div><p className="note">Jaga ketersediaan kas untuk memenuhi penarikan nasabah dan kebutuhan pencairan kredit. Simulasi ini belum menggunakan formula rasio likuiditas regulasi.</p></div></>}
          {page === 'people' && <><PageHeading eyebrow="HUMAN CAPITAL" title="SDM & Jenjang Karier" desc="Build your team. Kembangkan talenta melalui evaluasi, ujian, dan promosi."/><div className="panel"><div className="panel-head"><div><p className="eyebrow">RECRUITMENT</p><h3>Rekrut karyawan</h3></div></div><form className="inline-form" onSubmit={addStaff}><input value={staffName} onChange={e => setStaffName(e.target.value)} placeholder="Nama lengkap karyawan" required/><select value={staffRole} onChange={e => setStaffRole(e.target.value)}>{roles.map(r => <option key={r}>{r}</option>)}</select><button className="primary">REKRUT</button></form><p className="note">Nama karyawan diisi manual oleh Direktur Utama. Setiap pegawai memiliki masa kerja, kinerja, disiplin, gaji, dan riwayat ujian.</p></div><div className="panel"><div className="panel-head"><div><p className="eyebrow">ORGANIZATION</p><h3>Daftar personel ({game.staff.length})</h3></div></div>{game.staff.length === 0 ? <Empty text="Belum ada karyawan. Mulai bentuk tim pertama BPR ADI WASESO."/> : <div className="staff-list">{game.staff.map(s => <div className="staff-card" key={s.id}><div className="staff-avatar">{s.name.slice(0,1).toUpperCase()}</div><div className="staff-info"><b>{s.name}</b><span>{s.role}</span><small>Bergabung {s.joined} · Gaji {money(s.salary)}/bln</small><div className="staff-bars"><span>Kinerja {s.performance}/100</span><span>Disiplin {s.discipline}/100</span>{s.exam !== null && <span>Ujian terakhir {s.exam}/100</span>}</div></div><button className="outline-button" onClick={() => promote(s.id)}>UJIAN PROMOSI ↗</button></div>)}</div>}</div><div className="panel"><p className="eyebrow">CAREER PATH</p><h3>Jalur pengembangan karier</h3><div className="career-flow">{['AO / CS / Teller / Analis Kredit', ...career].map((r,i) => <div className="career-step" key={r}><span>{String(i+1).padStart(2,'0')}</span><b>{r}</b>{i < career.length && <i>↓</i>}</div>)}</div><p className="note">Setiap promosi memerlukan ujian (nilai minimum simulasi 70). Posisi Kepala Cabang dan Kepala Bagian merupakan jalur paralel. Pengangkatan direksi nantinya memerlukan evaluasi kompetensi, integritas, pengalaman, serta persyaratan kelayakan dan kepatutan yang relevan.</p></div></>}
          {page === 'finance' && <><PageHeading eyebrow="FINANCE & REPORTING" title="Keuangan Bank" desc="Ringkasan posisi keuangan dan performa usaha BPR."/><div className="panel"><p className="eyebrow">SIMPLIFIED BALANCE SHEET</p><h3>Neraca ringkas</h3><div className="finance-line"><span>Kas dan setara kas</span><b>{money(game.cash)}</b></div><div className="finance-line"><span>Kredit yang diberikan</span><b>{money(game.loans)}</b></div><div className="finance-line total"><span>Total aset simulasi</span><b>{money(game.assets)}</b></div><div className="finance-line"><span>Tabungan</span><b>{money(game.savings)}</b></div><div className="finance-line"><span>Deposito</span><b>{money(game.deposits)}</b></div><div className="finance-line"><span>Modal awal</span><b>{money(game.capital)}</b></div><div className="finance-line total"><span>Laba / (rugi) berjalan</span><b className={game.profit >= 0 ? 'good-text' : 'danger-text'}>{money(game.profit)}</b></div></div><div className="panel"><p className="eyebrow">MANAGEMENT NOTE</p><h3>Catatan penting</h3><p className="muted">Angka pada build awal ini adalah angka gameplay untuk menguji mekanik simulasi, bukan laporan keuangan sesuai standar akuntansi atau data BPR nyata. Tahap berikutnya akan memisahkan neraca, laba rugi, arus kas, pencadangan, dan perhitungan rasio secara lebih konsisten.</p></div></>}
          {page === 'events' && <><PageHeading eyebrow="WORLD & OPERATIONS" title="Aktivitas dan Kejadian" desc="Dunia perbankan terus bergerak. Antisipasi risiko sebelum menjadi masalah."/><div className="panel"><p className="eyebrow">EVENT SIMULATOR</p><h3>Picu skenario latihan</h3><p className="muted">Gunakan event ini untuk menguji respons manajemen terhadap perubahan kondisi operasional.</p><div className="event-buttons"><button onClick={() => triggerEvent('withdraw')}>↘ Penarikan dana besar</button><button onClick={() => triggerEvent('late')}>⚠ Debitur menunggak</button><button onClick={() => triggerEvent('growth')}>↗ Program literasi keuangan</button></div></div><div className="panel activity-panel"><div className="panel-head"><div><p className="eyebrow">BANK JOURNAL</p><h3>Riwayat kejadian</h3></div></div><Activity items={game.log}/></div></>}
          <footer className="footer">BPR ADI WASESO · INDONESIAN BPR MANAGEMENT SIMULATOR <span>Unofficial educational game · Build 0.1.0</span></footer>
        </div>
      </main>
      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}

function PageHeading({ eyebrow, title, desc }) { return <section className="page-heading"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="muted">{desc}</p></section> }
function Activity({ items }) { return <div className="activity-list">{items.map(item => <div className="activity-item" key={item.id}><span className={'activity-dot ' + item.type}/><div><b>{item.text}</b><small>Hari ke-{item.day}</small></div></div>)}</div> }
function Empty({ text }) { return <div className="empty-state">{text}</div> }

export default App