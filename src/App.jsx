import React from 'react';
import { useEffect, useMemo, useState } from 'react';
import { supabase, isSupabaseConfigured } from './supabase';
import {
  Activity, AlertTriangle, Archive, ArrowDownToLine, Bell, Building2,
  CalendarDays, CheckCircle2, ChevronRight, ClipboardList, FileImage,
  FilePlus2, FileText, LayoutDashboard, LogOut, Menu, Package, Plus,
  Search, ShieldCheck, Upload, X
} from 'lucide-react';

const today = new Date().toISOString().slice(0, 10);
const emptyRecord = {
  warranty_direction: 'techno_sale', item_name: '', item_code: '', model: '',
  serial_number: '', counterparty_name: '', counterparty_type: 'customer',
  invoice_number: '', invoice_date: today, warranty_start_date: today,
  warranty_months: 12, notes: ''
};

function App() {
  const [session, setSession] = useState(null);
  const [admin, setAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [page, setPage] = useState('dashboard');
  const [records, setRecords] = useState([]);
  const [attachments, setAttachments] = useState([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(emptyRecord);
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [mobileNav, setMobileNav] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured) { setAuthLoading(false); return; }
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    let live = true;
    async function checkAdmin() {
      if (!session?.user) { setAdmin(false); setAuthLoading(false); return; }
      const { data, error } = await supabase.from('admin_profiles')
        .select('id, display_name').eq('id', session.user.id).maybeSingle();
      if (!live) return;
      setAdmin(Boolean(data && !error));
      setAuthLoading(false);
    }
    checkAdmin();
    return () => { live = false; };
  }, [session]);

  useEffect(() => {
    if (admin) loadData();
  }, [admin]);

  async function loadData() {
    const { data, error } = await supabase.from('warranty_records')
      .select('*, counterparties(name, party_type)').order('created_at', { ascending: false });
    if (error) setNotice(error.message); else setRecords(data || []);
  }

  async function login(e) {
    e.preventDefault(); setBusy(true); setLoginError('');
    const { error } = await supabase.auth.signInWithPassword({ email: loginEmail, password: loginPassword });
    if (error) setLoginError(error.message);
    setBusy(false);
  }

  async function logout() { await supabase.auth.signOut(); setSession(null); setAdmin(false); }

  async function createRecord(e) {
    e.preventDefault(); setBusy(true); setNotice('');
    try {
      let partyId = null;
      if (form.counterparty_name.trim()) {
        const { data: party, error: partyError } = await supabase.from('counterparties')
          .insert({ party_type: form.counterparty_type, name: form.counterparty_name.trim() })
          .select('id').single();
        if (partyError) throw partyError;
        partyId = party.id;
      }
      const { data, error } = await supabase.from('warranty_records').insert({
        warranty_direction: form.warranty_direction,
        item_name: form.item_name, item_code: form.item_code || null,
        model: form.model || null, serial_number: form.serial_number || null,
        counterparty_id: partyId, invoice_number: form.invoice_number || null,
        invoice_date: form.invoice_date || null, warranty_start_date: form.warranty_start_date,
        warranty_months: Number(form.warranty_months), notes: form.notes || null
      }).select().single();
      if (error) throw error;
      if (files.length) await uploadFiles(data.id, files);
      setForm(emptyRecord); setFiles([]); setPage('records'); await loadData();
      setNotice('Warranty record saved successfully.');
    } catch (err) { setNotice(err.message || 'Could not save the record.'); }
    finally { setBusy(false); }
  }

  async function uploadFiles(recordId, selectedFiles) {
    for (const file of selectedFiles) {
      if (!['application/pdf', 'image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        throw new Error('Only PDF, JPG, PNG and WebP files are supported.');
      }
      if (file.size > 20 * 1024 * 1024) throw new Error('Each file must be 20 MB or smaller.');
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const path = recordId + '/' + crypto.randomUUID() + '-' + safeName;
      const { error: storageError } = await supabase.storage.from('warranty-documents')
        .upload(path, file, { upsert: false, contentType: file.type });
      if (storageError) throw storageError;
      const { error: rowError } = await supabase.from('document_attachments').insert({
        warranty_record_id: recordId, category: file.type === 'application/pdf' ? 'other' : 'product_photo',
        file_name: file.name, storage_path: path, mime_type: file.type,
        file_size_bytes: file.size, uploaded_by: session.user.id
      });
      if (rowError) throw rowError;
    }
  }

  async function openRecord(record) {
    setSelected(record); setAttachments([]);
    const { data, error } = await supabase.from('document_attachments')
      .select('*').eq('warranty_record_id', record.id).order('uploaded_at', { ascending: false });
    if (error) setNotice(error.message); else setAttachments(data || []);
    setPage('detail');
  }

  async function previewAttachment(file) {
    const { data, error } = await supabase.storage.from('warranty-documents')
      .createSignedUrl(file.storage_path, 120);
    if (error) { setNotice(error.message); return; }
    window.open(data.signedUrl, '_blank', 'noopener,noreferrer');
  }

  async function addHistoryFiles(e) {
    const chosen = Array.from(e.target.files || []);
    if (!selected || !chosen.length) return;
    setBusy(true);
    try {
      await uploadFiles(selected.id, chosen);
      const { data } = await supabase.from('document_attachments').select('*')
        .eq('warranty_record_id', selected.id).order('uploaded_at', { ascending: false });
      setAttachments(data || []); setNotice('Documents added to history.');
    } catch (err) { setNotice(err.message); }
    finally { setBusy(false); e.target.value = ''; }
  }

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return records;
    return records.filter(r => [r.item_name, r.item_code, r.model, r.serial_number, r.invoice_number, r.counterparties?.name]
      .some(v => String(v || '').toLowerCase().includes(q)));
  }, [records, search]);

  const active = records.filter(r => r.status === 'active' && r.warranty_end_date >= today).length;
  const expired = records.filter(r => r.status === 'expired' || r.warranty_end_date < today).length;
  const expiring = records.filter(r => {
    const days = Math.ceil((new Date(r.warranty_end_date) - new Date(today)) / 86400000);
    return r.status === 'active' && days >= 0 && days <= 30;
  }).length;

  if (!isSupabaseConfigured) return <SetupScreen />;
  if (authLoading) return <div className="loading-screen"><div className="spinner" />Checking secure access…</div>;
  if (!session) return <Login email={loginEmail} setEmail={setLoginEmail} password={loginPassword}
    setPassword={setLoginPassword} onSubmit={login} error={loginError} busy={busy} />;
  if (!admin) return <div className="access-denied"><ShieldCheck size={42}/><h2>Admin access only</h2>
    <p>This account is not registered as a Techno Warranty administrator.</p>
    <button className="btn secondary" onClick={logout}>Sign out</button></div>;

  return <div className="app-shell">
    <aside className={'sidebar ' + (mobileNav ? 'show' : '')}>
      <div className="brand"><div className="brand-mark"><Building2/></div><div><b>TECHNO</b><small>WARRANTY MANAGEMENT</small></div><button className="mobile-close" onClick={() => setMobileNav(false)}><X/></button></div>
      <div className="nav-label">WORKSPACE</div>
      <nav>
        <NavItem icon={<LayoutDashboard/>} label="Dashboard" active={page === 'dashboard'} onClick={() => {setPage('dashboard');setMobileNav(false)}}/>
        <NavItem icon={<ClipboardList/>} label="Warranty Records" active={page === 'records'} onClick={() => {setPage('records');setMobileNav(false)}} count={records.length}/>
        <NavItem icon={<Archive/>} label="Document History" active={page === 'history'} onClick={() => {setPage('history');setMobileNav(false)}}/>
      </nav>
      <div className="sidebar-bottom"><div className="secure-note"><ShieldCheck size={17}/><span>Private admin workspace</span></div><button className="logout" onClick={logout}><LogOut size={17}/> Sign out</button></div>
    </aside>
    {mobileNav && <div className="scrim" onClick={() => setMobileNav(false)}/>}
    <main className="main">
      <header className="topbar"><button className="mobile-menu" onClick={() => setMobileNav(true)}><Menu/></button><div className="crumb">Techno <ChevronRight size={14}/> <b>{page === 'detail' ? 'Warranty details' : pageLabel(page)}</b></div><div className="top-actions"><span className="admin-pill"><span/> Admin</span><div className="avatar">A</div></div></header>
      <div className="content">
        {notice && <div className="notice"><span>{notice}</span><button onClick={() => setNotice('')}><X size={16}/></button></div>}
        {page === 'dashboard' && <Dashboard active={active} expired={expired} expiring={expiring} records={records} onNew={() => setPage('new')} onOpen={openRecord} onAll={() => setPage('records')}/>}
        {page === 'records' && <Records records={filtered} search={search} setSearch={setSearch} onNew={() => setPage('new')} onOpen={openRecord}/>}
        {page === 'new' && <NewRecord form={form} setForm={setForm} files={files} setFiles={setFiles} onSubmit={createRecord} busy={busy} onCancel={() => setPage('records')}/>}
        {page === 'detail' && selected && <Detail record={selected} files={attachments} onPreview={previewAttachment} onAddFiles={addHistoryFiles} busy={busy} onBack={() => setPage('records')}/>}
        {page === 'history' && <History records={records} onOpen={openRecord}/>}
      </div>
    </main>
  </div>;
}

function pageLabel(p) { return ({dashboard:'Dashboard',records:'Warranty records',new:'New warranty record',history:'Document history'})[p] || p; }
function NavItem({icon,label,active,onClick,count}) { return <button className={'nav-item '+(active?'active':'')} onClick={onClick}>{icon}<span>{label}</span>{count > 0 && <i>{count}</i>}</button>; }

function Login({email,setEmail,password,setPassword,onSubmit,error,busy}) {
  return <div className="login-page"><div className="login-art"><div className="login-brand"><div className="brand-mark"><Building2/></div><b>TECHNO ENGINEERING SOLUTIONS</b></div><div className="login-message"><span>CONTROL. TRACK. PROTECT.</span><h1>Warranty records,<br/>made simple.</h1><p>One secure place to manage products, invoices, warranty periods and supporting documents.</p></div><div className="login-foot">PRIVATE ADMIN PORTAL · SRI LANKA</div></div><div className="login-panel"><form onSubmit={onSubmit} className="login-card"><div className="login-icon"><ShieldCheck/></div><span className="eyebrow">WELCOME BACK</span><h2>Admin sign in</h2><p>Sign in with your authorized administrator account.</p><label>Email address</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="admin@company.com" required/><label>Password</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password" required/>{error && <div className="form-error">{error}</div>}<button className="btn primary full" disabled={busy}>{busy?'Signing in…':'Sign in securely'}</button><small>Access is restricted to approved Techno administrators.</small></form></div></div>;
}

function SetupScreen() { return <div className="setup-screen"><div className="login-icon"><Building2/></div><h2>Connect your Supabase project</h2><p>Add the Supabase URL and publishable key to your Cloudflare Pages environment variables.</p><code>VITE_SUPABASE_URL</code><code>VITE_SUPABASE_PUBLISHABLE_KEY</code><small>Never add a service-role or secret key to frontend variables.</small></div>; }

function Dashboard({active,expired,expiring,records,onNew,onOpen,onAll}) {
  const upcoming = records.filter(r => {
    const days = Math.ceil((new Date(r.warranty_end_date) - new Date(today)) / 86400000);
    return r.warranty_end_date && r.status === 'active' && days >= 0 && days <= 30;
  }).sort((a,b) => a.warranty_end_date.localeCompare(b.warranty_end_date));
  return <><div className="page-heading"><div><span className="eyebrow">OVERVIEW</span><h1>Warranty dashboard</h1><p>Monitor active, expiring and expired warranties across Techno.</p></div><button className="btn primary" onClick={onNew}><Plus size={17}/> Add warranty</button></div>
    <div className="stats-grid"><Stat icon={<ShieldCheck/>} label="Active warranties" value={active} tone="blue"/><Stat icon={<CalendarDays/>} label="Expiring in 30 days" value={expiring} tone="amber"/><Stat icon={<AlertTriangle/>} label="Expired warranties" value={expired} tone="red"/></div>
    <section className="panel"><div className="panel-head"><div><h3>Warranty expiry alerts</h3><p>Active warranties due to expire within the next 30 days</p></div><span className="result-count">{upcoming.length} alerts</span></div>{upcoming.length ? <div className="table-wrap"><table><thead><tr><th>ITEM</th><th>CUSTOMER / SUPPLIER</th><th>EXPIRY DATE</th><th>STATUS</th><th></th></tr></thead><tbody>{upcoming.map(r=><tr key={r.id} onClick={()=>onOpen(r)}><td><b>{r.item_name}</b><small>{r.item_code || 'No item code'} {r.serial_number ? ' · '+r.serial_number : ''}</small></td><td>{r.counterparties?.name || '—'}</td><td>{r.warranty_end_date}</td><td><Status status={r.status} expiry={r.warranty_end_date}/></td><td><ChevronRight size={17}/></td></tr>)}</tbody></table></div> : <div className="empty compact"><Bell size={25}/><b>No upcoming expiry alerts</b><span>There are no active warranties expiring in the next 30 days.</span></div>}</section>
    <section className="panel"><div className="panel-head"><div><h3>Recently added warranties</h3><p>Latest records across sales and purchases</p></div><button className="text-btn" onClick={onAll}>View all <ChevronRight size={15}/></button></div><RecordTable records={records.slice(0,6)} onOpen={onOpen}/></section>
    <div className="tip-strip"><div><Bell size={19}/></div><p><b>Stay ahead of expiry dates.</b> The dashboard highlights active warranties approaching expiry so you can follow up in time.</p></div>
  </>;
}
function Stat({icon,label,value,tone}) { return <div className="stat-card"><div className={'stat-icon '+tone}>{icon}</div><div><span>{label}</span><strong>{value}</strong></div></div>; }

function Records({records,search,setSearch,onNew,onOpen}) {
  return <><div className="page-heading"><div><span className="eyebrow">REGISTER</span><h1>Warranty records</h1><p>Search and manage customer sales and supplier purchases.</p></div><button className="btn primary" onClick={onNew}><Plus size={17}/> Add warranty</button></div><div className="toolbar"><div className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search invoice, serial, item code, customer…"/></div><span className="result-count">{records.length} records</span></div><section className="panel"><RecordTable records={records} onOpen={onOpen}/></section></>;
}

function RecordTable({records,onOpen}) {
  if (!records.length) return <div className="empty"><Package size={30}/><b>No warranty records yet</b><span>Add a product sale or purchase to get started.</span></div>;
  return <div className="table-wrap"><table><thead><tr><th>ITEM / MODEL</th><th>TYPE</th><th>INVOICE</th><th>WARRANTY EXPIRY</th><th>STATUS</th><th></th></tr></thead><tbody>{records.map(r=><tr key={r.id} onClick={()=>onOpen(r)}><td><b>{r.item_name}</b><small>{r.item_code || 'No item code'} {r.serial_number ? ' · '+r.serial_number : ''}</small></td><td><span className="type-tag">{r.warranty_direction==='techno_sale'?'Customer sale':'Supplier purchase'}</span></td><td>{r.invoice_number || '—'}<small>{r.invoice_date || '—'}</small></td><td>{r.warranty_end_date || '—'}</td><td><Status status={r.status} expiry={r.warranty_end_date}/></td><td><ChevronRight size={17}/></td></tr>)}</tbody></table></div>;
}
function Status({status,expiry}) { const expired = status==='expired' || (expiry && expiry < today); const days = expiry ? Math.ceil((new Date(expiry)-new Date(today))/86400000) : 9999; return <span className={'status '+(expired?'expired':days<=30?'soon':'active')}>{expired?'Expired':days<=30?'Expiring soon':'Active'}</span>; }

function NewRecord({form,setForm,files,setFiles,onSubmit,busy,onCancel}) {
  const change=(key,value)=>setForm(old=>({...old,[key]:value}));
  return <><div className="page-heading"><div><span className="eyebrow">NEW ENTRY</span><h1>Register warranty</h1><p>Capture warranty information for a Techno sale or supplier purchase.</p></div><button className="btn secondary" onClick={onCancel}>Cancel</button></div><form className="panel form-panel" onSubmit={onSubmit}>
    <h3>Warranty direction</h3><div className="choice-row"><label className={form.warranty_direction==='techno_sale'?'selected':''}><input type="radio" checked={form.warranty_direction==='techno_sale'} onChange={()=>change('warranty_direction','techno_sale')}/> Techno product sold to customer</label><label className={form.warranty_direction==='techno_purchase'?'selected':''}><input type="radio" checked={form.warranty_direction==='techno_purchase'} onChange={()=>change('warranty_direction','techno_purchase')}/> Item purchased by Techno</label></div>
    <div className="form-section"><h3>Product information</h3><div className="form-grid"><Field label="Product / item name" required value={form.item_name} onChange={v=>change('item_name',v)}/><Field label="Item code" value={form.item_code} onChange={v=>change('item_code',v)}/><Field label="Model" value={form.model} onChange={v=>change('model',v)}/><Field label="Serial number" value={form.serial_number} onChange={v=>change('serial_number',v)}/></div></div>
    <div className="form-section"><h3>{form.warranty_direction==='techno_sale'?'Customer details':'Supplier / manufacturer details'}</h3><div className="form-grid"><Field label="Customer / supplier name" value={form.counterparty_name} onChange={v=>change('counterparty_name',v)}/><label className="field"><span>Party type</span><select value={form.counterparty_type} onChange={e=>change('counterparty_type',e.target.value)}><option value="customer">Customer</option><option value="supplier">Supplier</option><option value="manufacturer">Manufacturer</option></select></label><Field label="Invoice number" value={form.invoice_number} onChange={v=>change('invoice_number',v)}/><Field label="Invoice date" type="date" value={form.invoice_date} onChange={v=>change('invoice_date',v)}/></div></div>
    <div className="form-section"><h3>Warranty period</h3><div className="form-grid"><Field label="Warranty start date" type="date" required value={form.warranty_start_date} onChange={v=>change('warranty_start_date',v)}/><Field label="Warranty duration (months)" type="number" required value={form.warranty_months} onChange={v=>change('warranty_months',v)}/></div><p className="helper">Expiry date is calculated automatically from the start date and duration.</p></div>
    <div className="form-section"><h3>Invoice and supporting documents</h3><label className="upload-box"><Upload size={22}/><b>Choose PDF or image files</b><span>Maximum 20 MB per file. Previous uploads are kept in document history.</span><input type="file" multiple accept=".pdf,image/jpeg,image/png,image/webp" onChange={e=>setFiles(Array.from(e.target.files||[]))}/></label>{files.length>0&&<div className="selected-files">{files.map(f=><span key={f.name}><FileText size={15}/>{f.name}</span>)}</div>}</div>
    <div className="form-section"><label className="field"><span>Notes</span><textarea rows="3" value={form.notes} onChange={e=>change('notes',e.target.value)} placeholder="Additional warranty details…"/></label></div>
    <div className="form-actions"><button type="button" className="btn secondary" onClick={onCancel}>Cancel</button><button className="btn primary" disabled={busy}><CheckCircle2 size={17}/>{busy?'Saving…':'Save warranty record'}</button></div>
  </form></>;
}
function Field({label,value,onChange,type='text',required=false}) { return <label className="field"><span>{label}{required?' *':''}</span><input type={type} value={value} required={required} onChange={e=>onChange(e.target.value)}/></label>; }

function Detail({record,files,onPreview,onAddFiles,busy,onBack}) {
  return <><div className="page-heading"><div><button className="back-link" onClick={onBack}>← Warranty records</button><h1>{record.item_name}</h1><p>{record.item_code || 'No item code'} · {record.model || 'No model'} · {record.serial_number || 'No serial number'}</p></div><Status status={record.status} expiry={record.warranty_end_date}/></div>
    <div className="detail-grid"><section className="panel detail-card"><h3>Warranty information</h3><Info label="Direction" value={record.warranty_direction==='techno_sale'?'Techno sale to customer':'Techno purchase from supplier'}/><Info label="Invoice number" value={record.invoice_number}/><Info label="Invoice date" value={record.invoice_date}/><Info label="Warranty start" value={record.warranty_start_date}/><Info label="Duration" value={record.warranty_months+' months'}/><Info label="Warranty expiry" value={record.warranty_end_date}/><Info label="Notes" value={record.notes}/></section>
    <section className="panel detail-card"><div className="panel-head"><div><h3>Document history</h3><p>All previous uploads remain available.</p></div><label className="btn primary small"><Plus size={15}/> Add files<input hidden type="file" multiple accept=".pdf,image/jpeg,image/png,image/webp" onChange={onAddFiles} disabled={busy}/></label></div>{files.length===0?<div className="empty compact"><FileText size={25}/><span>No documents uploaded yet.</span></div>:<div className="file-list">{files.map(f=><div className="file-row" key={f.id}><div className="file-icon">{f.mime_type==='application/pdf'?<FileText/>:<FileImage/>}</div><div className="file-info"><b>{f.file_name}</b><small>{new Date(f.uploaded_at).toLocaleString()} · {(f.file_size_bytes/1024/1024).toFixed(2)} MB</small></div><button className="icon-btn" title="Preview / open" onClick={()=>onPreview(f)}><ArrowDownToLine size={17}/></button></div>)}</div>}</section></div>
  </>;
}
function Info({label,value}) { return <div className="info-row"><span>{label}</span><b>{value || '—'}</b></div>; }
function History({records,onOpen}) { return <><div className="page-heading"><div><span className="eyebrow">FILES</span><h1>Document history</h1><p>Open a warranty record to view all of its saved PDFs and images.</p></div></div><section className="panel"><div className="history-list">{records.map(r=><button className="history-record" key={r.id} onClick={()=>onOpen(r)}><div className="file-icon"><FileText/></div><span><b>{r.item_name}</b><small>{r.invoice_number || 'No invoice'} · {r.item_code || 'No item code'}</small></span><ChevronRight/></button>)}</div>{!records.length&&<div className="empty">No warranty records found.</div>}</section></>; }
export default App;