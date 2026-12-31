import React from 'react';
import { useEffect, useMemo, useState } from 'react';
import { supabase, isSupabaseConfigured } from './supabase';
import {
  Activity, AlertTriangle, Archive, ArrowDownToLine, ArrowLeft, Bell, Building2,
  CalendarDays, CheckCircle2, ChevronRight, ClipboardList, FileImage,
  FilePlus2, FileText, Folder, LayoutDashboard, LogOut, Menu, Package, Plus,
  Search, ShieldCheck, Upload, X
} from 'lucide-react';

const TECHNO_LOGO = 'data:image/jpeg;base64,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';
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
  const [invoiceFiles, setInvoiceFiles] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [supplierForm, setSupplierForm] = useState({ name: '', phone: '', address: '' });
  const [invoiceForm, setInvoiceForm] = useState({ invoice_number: '', invoice_date: today, party_type: 'supplier', party_name: '', amount: '', notes: '' });
  const [invoiceFile, setInvoiceFile] = useState(null);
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
    if (admin) { loadData(); loadInvoiceFiles(); loadSuppliers(); }
  }, [admin]);

  useEffect(() => {
    if (admin && page === 'invoices') loadInvoiceFiles();
  }, [admin, page]);

  async function loadData() {
    const { data, error } = await supabase.from('warranty_records')
      .select('*, counterparties(name, party_type)').order('created_at', { ascending: false });
    if (error) setNotice(error.message); else setRecords(data || []);
  }

  async function loadInvoiceFiles() {
    const { data, error } = await supabase.from('invoice_records').select('*').order('created_at', { ascending: false });
    if (error) setNotice(error.message); else setInvoiceFiles(data || []);
  }

  async function loadSuppliers() {
    const { data, error } = await supabase.from('counterparties').select('id, name, phone, address').eq('party_type', 'supplier').order('name');
    if (error) setNotice(error.message); else setSuppliers(data || []);
  }

  async function createSupplier(e) {
    e.preventDefault(); setBusy(true); setNotice('');
    try {
      const name = supplierForm.name.trim();
      if (!name) throw new Error('Please enter the company name.');
      const existing = suppliers.find(s => s.name.trim().toLowerCase() === name.toLowerCase());
      if (existing) throw new Error('This supplier already has a folder.');
      const { error } = await supabase.from('counterparties').insert({ party_type: 'supplier', name, phone: supplierForm.phone.trim() || null, address: supplierForm.address.trim() || null });
      if (error) throw error;
      await loadSuppliers(); setSupplierForm({ name: '', phone: '', address: '' }); setPage('invoices'); setNotice('Supplier folder created successfully.');
    } catch (err) { setNotice(err.message || 'Could not create supplier.'); }
    finally { setBusy(false); }
  }

  async function createInvoice(e) {
    e.preventDefault(); setBusy(true); setNotice('');
    try {
      if (!invoiceFile) throw new Error('Please select the invoice PDF or image.');
      if (!['application/pdf', 'image/jpeg', 'image/png', 'image/webp'].includes(invoiceFile.type)) throw new Error('Only PDF, JPG, PNG and WebP files are supported.');
      if (invoiceFile.size > 20 * 1024 * 1024) throw new Error('The file must be 20 MB or smaller.');
      const { data: row, error } = await supabase.from('invoice_records').insert({
        invoice_number: invoiceForm.invoice_number.trim(), invoice_date: invoiceForm.invoice_date,
        party_type: 'supplier', party_name: invoiceForm.party_name.trim(),
        amount: Number(invoiceForm.amount), notes: invoiceForm.notes || null, uploaded_by: session.user.id
      }).select().single();
      if (error) throw error;
      const safeName = invoiceFile.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const path = 'invoice-records/' + row.id + '/' + crypto.randomUUID() + '-' + safeName;
      const { error: storageError } = await supabase.storage.from('warranty-documents').upload(path, invoiceFile, { upsert: false, contentType: invoiceFile.type });
      if (storageError) throw storageError;
      const { error: updateError } = await supabase.from('invoice_records').update({ file_name: invoiceFile.name, storage_path: path, mime_type: invoiceFile.type, file_size_bytes: invoiceFile.size }).eq('id', row.id);
      if (updateError) throw updateError;
      setInvoiceForm({ invoice_number: '', invoice_date: today, party_type: 'supplier', party_name: '', amount: '', notes: '' });
      setInvoiceFile(null); await loadInvoiceFiles(); setPage('invoices'); setNotice('Invoice saved successfully.');
    } catch (err) { setNotice(err.message || 'Could not save invoice.'); }
    finally { setBusy(false); }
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
        counterparty_id: partyId, invoice_number: null,
        invoice_date: null, warranty_start_date: form.warranty_start_date,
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
    for (const entry of selectedFiles) {
      const file = entry.file || entry;
      const category = entry.category || (file.type === 'application/pdf' ? 'other' : 'product_photo');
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
        warranty_record_id: recordId, category,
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
    const chosen = Array.from(e.target.files || []).map(file => ({ file, category: e.target.dataset.category || 'other' }));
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
    return records.filter(r => [r.item_name, r.item_code, r.model, r.serial_number, r.counterparties?.name]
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
      <div className="brand"><div className="brand-mark"><img src={TECHNO_LOGO} alt="Techno Engineering Solutions logo" /></div><div><b>TECHNO</b><small>WARRANTY MANAGEMENT</small></div><button className="mobile-close" onClick={() => setMobileNav(false)}><X/></button></div>
      <div className="nav-label">WORKSPACE</div>
      <nav>
        <NavItem icon={<LayoutDashboard/>} label="Dashboard" active={page === 'dashboard'} onClick={() => {setPage('dashboard');setMobileNav(false)}}/>
        <NavItem icon={<ClipboardList/>} label="Warranty Records" active={page === 'records'} onClick={() => {setPage('records');setMobileNav(false)}} count={records.length}/>
        <NavItem icon={<FileText/>} label="Invoice Records" active={page === 'invoices'} onClick={() => {setPage('invoices');setMobileNav(false)}} count={invoiceFiles.length}/>
        <NavItem icon={<Archive/>} label="Document History" active={page === 'history'} onClick={() => {setPage('history');setMobileNav(false)}}/>
      </nav>
      <div className="sidebar-bottom"><div className="secure-note"><ShieldCheck size={17}/><span>Private admin workspace</span></div><button className="logout" onClick={logout}><LogOut size={17}/> Sign out</button></div>
    </aside>
    {mobileNav && <div className="scrim" onClick={() => setMobileNav(false)}/>}
    <main className="main">
      <header className="topbar"><button className="mobile-menu" onClick={() => setMobileNav(true)}><Menu/></button><div className="crumb">Techno <ChevronRight size={14}/> <b>{page === 'detail' ? 'Warranty details' : pageLabel(page)}</b></div><div className="top-actions"><span className="admin-pill"><span/> Admin</span><div className="avatar">A</div></div></header>
      <div className="content">
        {notice && <div className="notice"><span>{notice}</span><button onClick={() => setNotice('')}><X size={16}/></button></div>}
        {page === 'dashboard' && <Dashboard active={active} expired={expired} expiring={expiring} records={records} invoiceFiles={invoiceFiles} onNew={() => setPage('new')} onNewInvoice={() => setPage('new-invoice')} onOpen={openRecord} onAll={() => setPage('records')} onInvoices={() => setPage('invoices')}/>}
        {page === 'records' && <Records records={filtered} search={search} setSearch={setSearch} onNew={() => setPage('new')} onOpen={openRecord}/>}
        {page === 'invoices' && <InvoiceRecords invoices={invoiceFiles} suppliers={suppliers} onPreview={previewAttachment} onAddSupplier={() => { setSupplierForm({ name:'', phone:'', address:'' }); setPage('new-supplier'); }} onAdd={(supplierName) => { setInvoiceForm({ invoice_number:'', invoice_date:today, party_type:'supplier', party_name:supplierName || '', amount:'', notes:'' }); setPage('new-invoice'); }}/>} 
        {page === 'new-supplier' && <NewSupplier form={supplierForm} setForm={setSupplierForm} onSubmit={createSupplier} busy={busy} onCancel={() => setPage('invoices')}/>} 
        {page === 'new-invoice' && <NewInvoice form={invoiceForm} setForm={setInvoiceForm} file={invoiceFile} setFile={setInvoiceFile} onSubmit={createInvoice} busy={busy} onCancel={() => setPage('invoices')}/>}
        {page === 'new' && <NewRecord form={form} setForm={setForm} files={files} setFiles={setFiles} onSubmit={createRecord} busy={busy} onCancel={() => setPage('records')}/>}
        {page === 'detail' && selected && <Detail record={selected} files={attachments} onPreview={previewAttachment} onAddFiles={addHistoryFiles} busy={busy} onGenerateCertificate={generateWarrantyCertificate} onBack={() => setPage('records')}/>}
        {page === 'history' && <History records={records} onOpen={openRecord}/>}
      </div>
    </main>
  </div>;
}

function pageLabel(p) { return ({dashboard:'Dashboard',records:'Warranty records',invoices:'Invoice records',new:'New warranty bill', 'new-invoice':'Add invoice', 'new-supplier':'Add supplier',history:'Document history'})[p] || p; }
function NavItem({icon,label,active,onClick,count}) { return <button className={'nav-item '+(active?'active':'')} onClick={onClick}>{icon}<span>{label}</span>{count > 0 && <i>{count}</i>}</button>; }

function Login({email,setEmail,password,setPassword,onSubmit,error,busy}) {
  return <div className="login-page"><div className="login-art"><div className="login-brand"><div className="brand-mark"><img src={TECHNO_LOGO} alt="Techno Engineering Solutions logo" /></div><b>TECHNO ENGINEERING SOLUTIONS</b></div><div className="login-message"><span>CONTROL. TRACK. PROTECT.</span><h1>Warranty records,<br/>made simple.</h1><p>One secure place to manage products, invoices, warranty periods and supporting documents.</p></div><div className="login-foot">PRIVATE ADMIN PORTAL · SRI LANKA</div></div><div className="login-panel"><form onSubmit={onSubmit} className="login-card"><div className="login-icon"><ShieldCheck/></div><span className="eyebrow">WELCOME BACK</span><h2>Admin sign in</h2><p>Sign in with your authorized administrator account.</p><label>Email address</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="admin@company.com" required/><label>Password</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password" required/>{error && <div className="form-error">{error}</div>}<button className="btn primary full" disabled={busy}>{busy?'Signing in…':'Sign in securely'}</button><small>Access is restricted to approved Techno administrators.</small></form></div></div>;
}

function SetupScreen() { return <div className="setup-screen"><div className="login-icon"><Building2/></div><h2>Connect your Supabase project</h2><p>Add the Supabase URL and publishable key to your Cloudflare Pages environment variables.</p><code>VITE_SUPABASE_URL</code><code>VITE_SUPABASE_PUBLISHABLE_KEY</code><small>Never add a service-role or secret key to frontend variables.</small></div>; }

function Dashboard({active,expired,expiring,records,onNew,onNewInvoice,onOpen,onAll,onInvoices,invoiceFiles}) {
  const upcoming = records.filter(r => {
    const days = Math.ceil((new Date(r.warranty_end_date) - new Date(today)) / 86400000);
    return r.warranty_end_date && r.status === 'active' && days >= 0 && days <= 30;
  }).sort((a,b) => a.warranty_end_date.localeCompare(b.warranty_end_date));
  return <><div className="page-heading"><div><span className="eyebrow">OVERVIEW</span><h1>Warranty dashboard</h1><p>Manage Warranty Bills and Invoices separately.</p></div><div style={{display:'flex',gap:10,flexWrap:'wrap'}}><button className="btn secondary" onClick={onNew}><Plus size={17}/> Add Warranty Bill</button><button className="btn primary" onClick={onNewInvoice}><Plus size={17}/> Add Invoice</button></div></div>
    <div className="stats-grid"><Stat icon={<ShieldCheck/>} label="Active warranties" value={active} tone="blue"/><Stat icon={<CalendarDays/>} label="Expiring in 30 days" value={expiring} tone="amber"/><Stat icon={<AlertTriangle/>} label="Expired warranties" value={expired} tone="red"/></div>
    <div className="stats-grid"><button className="stat-card" onClick={onAll} style={{textAlign:"left",cursor:"pointer",border:"1px solid #dce6ef"}}><div className="stat-icon blue"><ShieldCheck/></div><div><span>Warranty Records</span><strong>{records.length}</strong><small>Warranty Bills only</small></div><ChevronRight style={{marginLeft:"auto"}}/></button><button className="stat-card" onClick={onInvoices} style={{textAlign:"left",cursor:"pointer",border:"1px solid #dce6ef"}}><div className="stat-icon amber"><FileText/></div><div><span>Invoice Records</span><strong>{invoiceFiles.length}</strong><small>Independent invoices</small></div><ChevronRight style={{marginLeft:"auto"}}/></button></div>
    <section className="panel"><div className="panel-head"><div><h3>Warranty expiry alerts</h3><p>Active warranties due to expire within the next 30 days</p></div><span className="result-count">{upcoming.length} alerts</span></div>{upcoming.length ? <div className="table-wrap"><table><thead><tr><th>ITEM</th><th>CUSTOMER / SUPPLIER</th><th>EXPIRY DATE</th><th>STATUS</th><th></th></tr></thead><tbody>{upcoming.map(r=><tr key={r.id} onClick={()=>onOpen(r)}><td><b>{r.item_name}</b><small>{r.item_code || 'No item code'} {r.serial_number ? ' · '+r.serial_number : ''}</small></td><td>{r.counterparties?.name || '—'}</td><td>{r.warranty_end_date}</td><td><Status status={r.status} expiry={r.warranty_end_date}/></td><td><ChevronRight size={17}/></td></tr>)}</tbody></table></div> : <div className="empty compact"><Bell size={25}/><b>No upcoming expiry alerts</b><span>There are no active warranties expiring in the next 30 days.</span></div>}</section>
    <section className="panel"><div className="panel-head"><div><h3>Recently added warranties</h3><p>Latest records across sales and purchases</p></div><button className="text-btn" onClick={onAll}>View all <ChevronRight size={15}/></button></div><RecordTable records={records.slice(0,6)} onOpen={onOpen}/></section>
    <div className="tip-strip"><div><Bell size={19}/></div><p><b>Stay ahead of expiry dates.</b> The dashboard highlights active warranties approaching expiry so you can follow up in time.</p></div>
  </>;
}
function Stat({icon,label,value,tone}) { return <div className="stat-card"><div className={'stat-icon '+tone}>{icon}</div><div><span>{label}</span><strong>{value}</strong></div></div>; }


function InvoiceRecords({invoices,suppliers,onPreview,onAdd,onAddSupplier}) {
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const supplierGroups = useMemo(() => {
    const groups = new Map();
    (suppliers || []).forEach(s => groups.set(String(s.name || '').trim().toLocaleLowerCase(), { name: s.name, phone: s.phone, address: s.address, invoices: [] }));
    invoices.forEach(inv => {
      const name = String(inv.party_name || 'Unnamed supplier').trim() || 'Unnamed supplier';
      const key = name.toLocaleLowerCase();
      if (!groups.has(key)) groups.set(key, { name, phone: '', address: '', invoices: [] });
      groups.get(key).invoices.push(inv);
    });
    return Array.from(groups.values()).sort((a,b) => a.name.localeCompare(b.name));
  }, [invoices, suppliers]);
  const customerInvoices = [];
  const visibleInvoices = selectedSupplier
    ? invoices.filter(inv => String(inv.party_name || '').trim().toLocaleLowerCase() === selectedSupplier.toLocaleLowerCase())
    : customerInvoices;
  const invoiceTable = (rows) => <div className="table-wrap"><table><thead><tr><th>INVOICE NO.</th><th>DATE</th><th>SUPPLIER</th><th>AMOUNT (LKR)</th><th>DOCUMENT</th><th></th></tr></thead><tbody>{rows.map(inv=><tr key={inv.id}><td><b>{inv.invoice_number}</b></td><td>{inv.invoice_date}</td><td><b>{inv.party_name}</b></td><td>{Number(inv.amount).toLocaleString('en-LK',{minimumFractionDigits:2,maximumFractionDigits:2})}</td><td>{inv.file_name || '—'}</td><td><button className="icon-btn" title="Preview invoice" onClick={()=>onPreview(inv)} disabled={!inv.storage_path}><ArrowDownToLine size={17}/></button></td></tr>)}</tbody></table></div>;
  return <><div className="page-heading"><div><span className="eyebrow">INVOICE REGISTER</span><h1>Invoice Records</h1><p>Normal invoices are organized separately from Warranty Bills.</p></div><button className="btn primary" onClick={onAddSupplier}><Plus size={17}/> Add Supplier</button></div>
    {selectedSupplier ? <>
      <div className="toolbar"><button className="btn secondary" onClick={()=>setSelectedSupplier(null)}><ArrowLeft size={16}/> All Supplier Folders</button><span className="result-count">{visibleInvoices.length} invoices</span></div>
      <section className="panel"><div className="panel-head"><div><h3>{selectedSupplier}</h3><p>Supplier invoice folder</p></div><button className="btn primary small" onClick={()=>onAdd(selectedSupplier)}><Plus size={15}/> Add Invoice to Folder</button></div>
        {visibleInvoices.length ? invoiceTable(visibleInvoices) : <div className="empty"><FileText size={30}/><b>No invoices in this folder</b><span>Add a supplier invoice to this folder.</span></div>}
      </section>
    </> : <>
      <section className="panel"><div className="panel-head"><div><h3>Supplier folders</h3><p>Each supplier has a separate folder. Add a supplier before adding its invoices.</p></div><span className="result-count">{supplierGroups.length} folders</span></div>
        {supplierGroups.length ? <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(210px,1fr))',gap:14,padding:'4px 0 8px'}}>{supplierGroups.map(supplier=><button key={supplier.name.toLocaleLowerCase()} className="stat-card" onClick={()=>setSelectedSupplier(supplier.name)} style={{textAlign:'left',cursor:'pointer',border:'1px solid #dce6ef',width:'100%'}}><div className="stat-icon blue"><Folder/></div><div style={{minWidth:0}}><span style={{display:'block',overflowWrap:'anywhere'}}>{supplier.name}</span><strong>{supplier.invoices.length}</strong><small>Invoices</small></div><ChevronRight style={{marginLeft:'auto'}}/></button>)}</div> : <div className="empty"><Folder size={30}/><b>No supplier folders yet</b><span>Select Add Supplier to create the first supplier folder.</span></div>}
      </section>
      
    </>}
  </>;
}

function NewSupplier({form,setForm,onSubmit,busy,onCancel}) {
  const change=(key,value)=>setForm(old=>({...old,[key]:value}));
  return <><div className="page-heading"><div><span className="eyebrow">SUPPLIER REGISTER</span><h1>Add Supplier</h1><p>Create a supplier folder before adding invoices.</p></div><button className="btn secondary" onClick={onCancel}>Cancel</button></div>
    <form className="panel form-panel" onSubmit={onSubmit}>
      <div className="form-section"><h3>Supplier details</h3><div className="form-grid">
        <Field label="Company Name" required value={form.name} onChange={v=>change('name',v)}/>
        <Field label="Telephone Number" value={form.phone} onChange={v=>change('phone',v)}/>
        <Field label="Address" value={form.address} onChange={v=>change('address',v)}/>
      </div></div>
      <div className="form-actions"><button type="button" className="btn secondary" onClick={onCancel}>Cancel</button><button className="btn primary" disabled={busy}><CheckCircle2 size={17}/>{busy?'Saving…':'Save Supplier'}</button></div>
    </form>
  </>;
}

function NewInvoice({form,setForm,file,setFile,onSubmit,busy,onCancel}) {
  const change=(key,value)=>setForm(old=>({...old,[key]:value}));
  return <><div className="page-heading"><div><span className="eyebrow">NEW INVOICE</span><h1>Add Invoice</h1><p>This invoice is stored separately from Warranty Bills.</p></div><button className="btn secondary" onClick={onCancel}>Cancel</button></div>
    <form className="panel form-panel" onSubmit={onSubmit}>
      <div className="form-section"><h3>Invoice details</h3><div className="form-grid"><Field label="Invoice number" required value={form.invoice_number} onChange={v=>change('invoice_number',v)}/><Field label="Invoice date" type="date" required value={form.invoice_date} onChange={v=>change('invoice_date',v)}/><Field label="Supplier name" required value={form.party_name} onChange={v=>change('party_name',v)}/><Field label="Amount (LKR)" type="number" required value={form.amount} onChange={v=>change('amount',v)}/></div></div>
      <div className="form-section"><h3>Invoice document</h3><label className="upload-box"><Upload size={22}/><b>{file ? file.name : 'Upload Invoice PDF / Image'}</b><span>PDF, JPG, PNG or WebP · max 20 MB</span><input type="file" accept=".pdf,image/jpeg,image/png,image/webp" onChange={e=>setFile(e.target.files?.[0] || null)} required={!file}/></label></div>
      <div className="form-section"><label className="field"><span>Notes</span><textarea rows="3" value={form.notes} onChange={e=>change('notes',e.target.value)} placeholder="Additional invoice details…"/></label></div>
      <div className="form-actions"><button type="button" className="btn secondary" onClick={onCancel}>Cancel</button><button className="btn primary" disabled={busy}><CheckCircle2 size={17}/>{busy?'Saving…':'Save Invoice'}</button></div>
    </form>
  </>;
}

function Records({records,search,setSearch,onNew,onOpen}) {
  return <><div className="page-heading"><div><span className="eyebrow">REGISTER</span><h1>Warranty records</h1><p>Search and manage customer sales and supplier purchases.</p></div><button className="btn primary" onClick={onNew}><Plus size={17}/> Add Warranty Bill</button></div><div className="toolbar"><div className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search invoice, serial, item code, customer…"/></div><span className="result-count">{records.length} records</span></div><section className="panel"><RecordTable records={records} onOpen={onOpen}/></section></>;
}

function RecordTable({records,onOpen}) {
  if (!records.length) return <div className="empty"><Package size={30}/><b>No warranty records yet</b><span>Add a product sale or purchase to get started.</span></div>;
  return <div className="table-wrap"><table><thead><tr><th>ITEM / MODEL</th><th>TYPE</th><th>WARRANTY EXPIRY</th><th>STATUS</th><th></th></tr></thead><tbody>{records.map(r=><tr key={r.id} onClick={()=>onOpen(r)}><td><b>{r.item_name}</b><small>{r.item_code || 'No item code'} {r.serial_number ? ' · '+r.serial_number : ''}</small></td><td><span className="type-tag">{r.warranty_direction==='techno_sale'?'Customer sale':'Supplier purchase'}</span></td><td>{r.warranty_end_date || '—'}</td><td><Status status={r.status} expiry={r.warranty_end_date}/></td><td><ChevronRight size={17}/></td></tr>)}</tbody></table></div>;
}
function Status({status,expiry}) { const expired = status==='expired' || (expiry && expiry < today); const days = expiry ? Math.ceil((new Date(expiry)-new Date(today))/86400000) : 9999; return <span className={'status '+(expired?'expired':days<=30?'soon':'active')}>{expired?'Expired':days<=30?'Expiring soon':'Active'}</span>; }

function NewRecord({form,setForm,files,setFiles,onSubmit,busy,onCancel}) {
  const change=(key,value)=>setForm(old=>({...old,[key]:value}));
  return <><div className="page-heading"><div><span className="eyebrow">NEW ENTRY</span><h1>Register Warranty Bill</h1><p>Capture warranty information for a Techno sale or supplier purchase.</p></div><button className="btn secondary" onClick={onCancel}>Cancel</button></div><form className="panel form-panel" onSubmit={onSubmit}>
    <h3>Warranty direction</h3><div className="choice-row"><label className={form.warranty_direction==='techno_sale'?'selected':''}><input type="radio" checked={form.warranty_direction==='techno_sale'} onChange={()=>change('warranty_direction','techno_sale')}/> Techno product sold to customer</label><label className={form.warranty_direction==='techno_purchase'?'selected':''}><input type="radio" checked={form.warranty_direction==='techno_purchase'} onChange={()=>change('warranty_direction','techno_purchase')}/> Item purchased by Techno</label></div>
    <div className="form-section"><h3>Product information</h3><div className="form-grid"><Field label="Product / item name" required value={form.item_name} onChange={v=>change('item_name',v)}/><Field label="Item code" value={form.item_code} onChange={v=>change('item_code',v)}/><Field label="Model" value={form.model} onChange={v=>change('model',v)}/><Field label="Serial number" value={form.serial_number} onChange={v=>change('serial_number',v)}/></div></div>
    <div className="form-section"><h3>{form.warranty_direction==='techno_sale'?'Customer details':'Supplier / manufacturer details'}</h3><div className="form-grid"><Field label="Customer / supplier name" value={form.counterparty_name} onChange={v=>change('counterparty_name',v)}/><label className="field"><span>Party type</span><select value={form.counterparty_type} onChange={e=>change('counterparty_type',e.target.value)}><option value="customer">Customer</option><option value="supplier">Supplier</option><option value="manufacturer">Manufacturer</option></select></label></div></div>
    <div className="form-section"><h3>Warranty period</h3><div className="form-grid"><Field label="Warranty start date" type="date" required value={form.warranty_start_date} onChange={v=>change('warranty_start_date',v)}/><Field label="Warranty duration (months)" type="number" required value={form.warranty_months} onChange={v=>change('warranty_months',v)}/></div><p className="helper">Expiry date is calculated automatically from the start date and duration.</p></div>
    <div className="form-section"><h3>Warranty Bill document</h3><p className="helper">Upload the Warranty Bill here. Normal invoices must be added separately from the Invoice Records page.</p><div className="form-grid"><label className="upload-box"><Upload size={22}/><b>Warranty Bill PDF / Image</b><span>Choose PDF or image · max 20 MB each</span><input type="file" multiple accept=".pdf,image/jpeg,image/png,image/webp" onChange={e=>setFiles(old=>[...old,...Array.from(e.target.files||[]).map(file=>({file,category:'other'}))])}/></label></div>{files.length>0&&<div className="selected-files">{files.map((entry,i)=><span key={i}><FileText size={15}/>{entry.file.name} — Warranty Bill</span>)}</div>}</div>
    <div className="form-section"><label className="field"><span>Notes</span><textarea rows="3" value={form.notes} onChange={e=>change('notes',e.target.value)} placeholder="Additional warranty details…"/></label></div>
    <div className="form-actions"><button type="button" className="btn secondary" onClick={onCancel}>Cancel</button><button className="btn primary" disabled={busy}><CheckCircle2 size={17}/>{busy?'Saving…':'Save Warranty Bill'}</button></div>
  </form></>;
}
function Field({label,value,onChange,type='text',required=false}) { return <label className="field"><span>{label}{required?' *':''}</span><input type={type} value={value} required={required} onChange={e=>onChange(e.target.value)}/></label>; }


function escapeCertificateText(value) {
  return String(value ?? '—').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));
}

function generateWarrantyCertificate(record) {
  const popup = window.open('', '_blank', 'width=900,height=750');
  if (!popup) {
    window.alert('Please allow pop-ups for this site, then click Generate Certificate again.');
    return;
  }
  const value = (v) => escapeCertificateText(v || '—');
  const customerLabel = record.warranty_direction === 'techno_sale' ? 'Customer' : 'Supplier';
  const partyName = record.counterparties?.name || '—';
  const certificateNo = 'TEC-W-' + String(record.id).slice(0, 8).toUpperCase();
  const issuedOn = new Date().toLocaleDateString('en-GB');
  const start = record.warranty_start_date || '—';
  const expiry = record.warranty_end_date || '—';
  const direction = record.warranty_direction === 'techno_sale'
    ? 'PRODUCT SOLD BY TECHNO ENGINEERING SOLUTIONS'
    : 'PRODUCT PURCHASED BY TECHNO ENGINEERING SOLUTIONS';

  popup.document.open();
  popup.document.write(`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Warranty Certificate - ${value(record.item_name)}</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#eef3f8;color:#172b45;font-family:Arial,Helvetica,sans-serif}
.toolbar{max-width:900px;margin:22px auto 12px;display:flex;justify-content:flex-end;gap:10px}
.toolbar button{border:0;border-radius:8px;padding:12px 18px;background:#1264a3;color:white;font-weight:700;cursor:pointer}
.sheet{width:min(900px,calc(100% - 32px));min-height:640px;margin:0 auto 30px;background:#fff;padding:54px 62px;border:1px solid #d9e3ee;box-shadow:0 12px 36px #16324d18;position:relative;overflow:hidden}
.topline{height:8px;background:linear-gradient(90deg,#0b477a,#159bd0);position:absolute;top:0;left:0;right:0}
.brand{display:flex;align-items:center;gap:14px;border-bottom:1px solid #dce6ef;padding-bottom:22px}
.mark{width:54px;height:54px;border-radius:13px;background:#0b477a;color:#fff;display:grid;place-items:center;font-size:22px;font-weight:800;letter-spacing:-2px}
.brand h2{margin:0;font-size:20px;letter-spacing:1.1px;color:#0b477a}.brand p{margin:5px 0 0;color:#61758a;font-size:10px;letter-spacing:1.6px}
.title{text-align:center;padding:34px 0 22px}.title span{color:#1688bd;font-size:11px;font-weight:700;letter-spacing:3px}.title h1{font-size:32px;letter-spacing:2px;margin:9px 0;color:#12385b}.title p{margin:0;color:#61758a;font-size:12px}
.certno{display:flex;justify-content:space-between;background:#f2f7fb;padding:13px 16px;border-radius:8px;font-size:12px;margin-bottom:24px}.certno b{color:#0b477a}
.intro{font-size:14px;line-height:1.7;color:#42566b;margin-bottom:20px}.details{display:grid;grid-template-columns:1fr 1fr;border:1px solid #dce6ef;border-radius:9px;overflow:hidden}.cell{padding:15px 17px;border-bottom:1px solid #e5edf4}.cell:nth-child(odd){border-right:1px solid #e5edf4}.cell small{display:block;color:#71849a;font-size:10px;text-transform:uppercase;letter-spacing:1px;margin-bottom:7px}.cell strong{font-size:14px;color:#1a3550;overflow-wrap:anywhere}.warranty{margin-top:22px;padding:17px 19px;border-left:4px solid #159bd0;background:#f2f8fc;font-size:12px;line-height:1.7;color:#42566b}.warranty b{color:#0b477a}
.sign{display:flex;justify-content:space-between;align-items:flex-end;margin-top:50px}.signline{width:210px;border-top:1px solid #7f91a4;padding-top:9px;font-size:11px;color:#536a80}.seal{border:2px solid #d4e4ef;border-radius:50%;width:84px;height:84px;display:grid;place-items:center;text-align:center;color:#0b6499;font-size:9px;font-weight:800;line-height:1.4;transform:rotate(-10deg)}
.footer{border-top:1px solid #dce6ef;margin-top:35px;padding-top:14px;text-align:center;color:#6d8094;font-size:10px;line-height:1.7}
@media print{body{background:#fff}.toolbar{display:none}.sheet{width:100%;min-height:0;margin:0;border:0;box-shadow:none;padding:42px 48px}.topline{height:7px}@page{size:A4;margin:12mm}}
@media(max-width:600px){.sheet{padding:36px 22px}.details{grid-template-columns:1fr}.cell:nth-child(odd){border-right:0}.title h1{font-size:25px}.sign{margin-top:34px}}
</style></head><body>
<div class="toolbar"><button onclick="window.print()">Print / Save as PDF</button></div>
<main class="sheet"><div class="topline"></div>
<header class="brand"><img class="mark" src="${TECHNO_LOGO}" alt="Techno Engineering Solutions logo" style="background:#fff;object-fit:contain;border-radius:8px;padding:2px"><div><h2>TECHNO ENGINEERING SOLUTIONS</h2><p>ENGINEERING · AIR SOLUTIONS · INDUSTRIAL PRODUCTS</p></div></header>
<section class="title"><span>OFFICIAL DOCUMENT</span><h1>WARRANTY CERTIFICATE</h1><p>Thank you for choosing Techno Engineering Solutions.</p></section>
<div class="certno"><span>Certificate No: <b>${certificateNo}</b></span><span>Issue Date: <b>${issuedOn}</b></span></div>
<p class="intro">This certificate confirms the warranty coverage for the product listed below, subject to the applicable warranty terms supplied at the time of purchase.</p>
<section class="details">
<div class="cell"><small>${customerLabel} / Company</small><strong>${value(partyName)}</strong></div>
<div class="cell"><small>Product / Item</small><strong>${value(record.item_name)}</strong></div>
<div class="cell"><small>Item Code</small><strong>${value(record.item_code)}</strong></div>
<div class="cell"><small>Model</small><strong>${value(record.model)}</strong></div>
<div class="cell"><small>Serial Number</small><strong>${value(record.serial_number)}</strong></div>
<div class="cell"><small>Warranty Start Date</small><strong>${value(start)}</strong></div>
<div class="cell"><small>Warranty Expiry Date</small><strong>${value(expiry)}</strong></div>
<div class="cell"><small>Warranty Period</small><strong>${value(record.warranty_months)} Months</strong></div>
<div class="cell"><small>Record Type</small><strong>${direction}</strong></div>
</section>
<div class="warranty"><b>Warranty validity:</b> This certificate is generated from the warranty record maintained in the Techno Warranty Management system. Please retain this certificate together with the original invoice. Any applicable exclusions and warranty conditions remain subject to the original sales or supply agreement.</div>
<div class="sign"><div class="signline">Authorized Signature<br><b>Techno Engineering Solutions</b></div><div class="seal">TECHNO<br>WARRANTY<br>VERIFIED</div></div>
<footer class="footer"><b>Head Office and Factory:</b> No. 69/03, Kimbulwilawatta Road, Pahala Dompe, Kaduwela<br><b>Branch:</b> No. 85, Mahavidyalaya Mawatha, Colombo 13<br>WhatsApp: 076 024 6475 · Hotline: 011 352 2616 / 011 253 6959</footer>
</main></body></html>`);
  popup.document.close();
}

function Detail({record,files,onPreview,onAddFiles,busy,onGenerateCertificate,onBack}) {
  const groups = [{ key: 'other', title: 'Warranty Bill / Supporting Documents' }];
  const groupedFiles = { other: files.filter(f => !['warranty_invoice', 'normal_invoice'].includes(f.category)) };
  return <><div className="page-heading"><div><button className="back-link" onClick={onBack}>← Warranty records</button><h1>{record.item_name}</h1><p>{record.item_code || 'No item code'} · {record.model || 'No model'} · {record.serial_number || 'No serial number'}</p></div><div style={{display:'flex',alignItems:'center',gap:12,flexWrap:'wrap'}}><Status status={record.status} expiry={record.warranty_end_date}/><button className="btn primary small" onClick={() => onGenerateCertificate(record)}><FileText size={15}/> Generate Certificate</button></div></div>
    <div className="detail-grid"><section className="panel detail-card"><h3>Warranty information</h3><Info label="Direction" value={record.warranty_direction==='techno_sale'?'Techno sale to customer':'Techno purchase from supplier'}/><Info label="Warranty start" value={record.warranty_start_date}/><Info label="Duration" value={record.warranty_months+' months'}/><Info label="Warranty expiry" value={record.warranty_end_date}/><Info label="Notes" value={record.notes}/></section>
    <section className="panel detail-card"><div className="panel-head"><div><h3>Document history</h3><p>Invoices and supporting files are kept in separate sections.</p></div><div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap'}}><select aria-label="Document type" id="history-upload-category" defaultValue="other" className="field"><option value="other">Warranty Bill / Supporting Document</option></select><label className="btn primary small"><Plus size={15}/> Add files<input hidden type="file" multiple accept=".pdf,image/jpeg,image/png,image/webp" onChange={e=>{e.target.dataset.category=document.getElementById('history-upload-category').value;onAddFiles(e)}} disabled={busy}/></label></div></div>
      {groups.map(group => <div key={group.key} style={{marginTop:18}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',paddingBottom:9,borderBottom:'1px solid #e5edf4',marginBottom:8}}>
          <h4 style={{margin:0,fontSize:14,color:'#173653'}}>{group.title}</h4>
          <span className="result-count">{groupedFiles[group.key].length} files</span>
        </div>
        {groupedFiles[group.key].length === 0
          ? <p className="helper" style={{margin:'8px 0 12px'}}>No {group.title.toLowerCase()} uploaded.</p>
          : <div className="file-list">{groupedFiles[group.key].map(f=><div className="file-row" key={f.id}><div className="file-icon">{f.mime_type==='application/pdf'?<FileText/>:<FileImage/>}</div><div className="file-info"><b>{f.file_name}</b><small>{new Date(f.uploaded_at).toLocaleString()} · {(f.file_size_bytes/1024/1024).toFixed(2)} MB</small></div><button className="icon-btn" title="Preview / open" onClick={()=>onPreview(f)}><ArrowDownToLine size={17}/></button></div>)}</div>}
      </div>)}
    </section></div>
  </>;
}
function Info({label,value}) { return <div className="info-row"><span>{label}</span><b>{value || '—'}</b></div>; }
function History({records,onOpen}) { return <><div className="page-heading"><div><span className="eyebrow">FILES</span><h1>Document history</h1><p>Open a warranty record to view all of its saved PDFs and images.</p></div></div><section className="panel"><div className="history-list">{records.map(r=><button className="history-record" key={r.id} onClick={()=>onOpen(r)}><div className="file-icon"><FileText/></div><span><b>{r.item_name}</b><small>{r.item_code || 'No item code'}</small></span><ChevronRight/></button>)}</div>{!records.length&&<div className="empty">No warranty records found.</div>}</section></>; }
export default App;