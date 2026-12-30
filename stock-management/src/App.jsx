import React, { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  Boxes, ClipboardList, Users, LayoutDashboard, LogOut, Plus, Search, Package,
  ImagePlus, Check, X, Clock3, CheckCircle2, XCircle, RefreshCw, ShoppingCart,
  Menu, Trash2, Pencil, ChevronDown, Send, UserRound, ShieldCheck, AlertCircle
} from "lucide-react";
import "./styles.css";

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
);
const BUCKET = "product-images";
const loginEmail = (username) => `${username.trim().toLowerCase()}@stock.technoengineering.com`;
const fmtDate = (v) => new Date(v).toLocaleString("en-LK", { dateStyle: "medium", timeStyle: "short" });

function App() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [booting, setBooting] = useState(true);
  const [loginName, setLoginName] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState("overview");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [products, setProducts] = useState([]);
  const [requests, setRequests] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [images, setImages] = useState({});
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [cart, setCart] = useState({});
  const [note, setNote] = useState("");
  const [toast, setToast] = useState("");
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({ name:"", code:"", category:"", description:"" });
  const [productFile, setProductFile] = useState(null);
  const [employeeForm, setEmployeeForm] = useState({ full_name:"", username:"", password:"" });
  const [requestFilter, setRequestFilter] = useState("all");

  const isAdmin = profile?.role === "admin";
  const categories = useMemo(() => [...new Set(products.map(p => p.category).filter(Boolean))].sort(), [products]);
  const filteredProducts = useMemo(() => products.filter(p => {
    const q = search.toLowerCase();
    const matches = !q || p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q) || (p.category || "").toLowerCase().includes(q);
    return matches && (categoryFilter === "all" || p.category === categoryFilter);
  }), [products, search, categoryFilter]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (!data.session) setBooting(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (!nextSession) { setProfile(null); setBooting(false); }
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session?.user) return;
    let alive = true;
    (async () => {
      const { data, error } = await supabase.from("profiles").select("*").eq("id", session.user.id).single();
      if (!alive) return;
      if (error || !data) {
        setLoginError("Your account is not configured. Please contact the administrator.");
        await supabase.auth.signOut();
        setBooting(false);
        return;
      }
      setProfile(data);
      setTab(data.role === "admin" ? "overview" : "catalog");
      setBooting(false);
    })();
    return () => { alive = false; };
  }, [session]);

  useEffect(() => {
    if (!profile) return;
    loadData();
  }, [profile]);

  useEffect(() => {
    if (!profile || profile.role !== "employee") return;
    // Keep the employee request history updated while Admin changes availability.
    const refreshRequests = async () => {
      const { data, error } = await supabase
        .from("item_requests")
        .select("*, item_request_lines(*)")
        .eq("employee_id", profile.id)
        .order("created_at", { ascending:false });
      if (!error) setRequests(data || []);
    };
    const timer = window.setInterval(refreshRequests, 5000);
    return () => window.clearInterval(timer);
  }, [profile]);

  const notify = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 3200);
  };

  async function loadData() {
    const { data: productData, error: productError } = await supabase.from("products").select("*").eq("is_active", true).order("name");
    if (productError) { notify(productError.message); return; }
    setProducts(productData || []);
    const paths = (productData || []).filter(p => p.image_path).map(p => p.image_path);
    if (paths.length) {
      const signed = await Promise.all(paths.map(async path => {
        const { data } = await supabase.storage.from(BUCKET).createSignedUrl(path, 3600);
        return [path, data?.signedUrl || ""];
      }));
      setImages(Object.fromEntries(signed));
    } else setImages({});

    if (profile?.role === "admin") {
      const [reqRes, empRes] = await Promise.all([
        supabase.from("item_requests").select("*, employee:profiles!item_requests_employee_id_fkey(full_name,username), item_request_lines(*)").order("created_at", { ascending:false }),
        supabase.from("profiles").select("id,full_name,username,created_at").eq("role","employee").order("full_name")
      ]);
      if (reqRes.error) notify(reqRes.error.message);
      setRequests(reqRes.data || []);
      setEmployees(empRes.data || []);
    } else {
      const { data, error } = await supabase.from("item_requests").select("*, item_request_lines(*)").eq("employee_id", profile.id).order("created_at", { ascending:false });
      if (error) notify(error.message);
      setRequests(data || []);
    }
  }

  async function handleLogin(e) {
    e.preventDefault(); setBusy(true); setLoginError("");
    const { data, error } = await supabase.auth.signInWithPassword({ email: loginEmail(loginName), password: loginPassword });
    if (error) setLoginError("Username or password is incorrect.");
    else setSession(data.session);
    setBusy(false);
  }

  async function logout() { await supabase.auth.signOut(); setSession(null); setProfile(null); setCart({}); }

  function openNewProduct(product = null) {
    setEditingProduct(product);
    setProductForm(product ? { name:product.name, code:product.code, category:product.category || "", description:product.description || "" } : { name:"",code:"",category:"",description:"" });
    setProductFile(null); setShowProductForm(true);
  }

  async function saveProduct(e) {
    e.preventDefault(); setBusy(true);
    try {
      let image_path = editingProduct?.image_path || null;
      if (productFile) {
        const ext = productFile.name.split(".").pop().toLowerCase();
        const path = `${crypto.randomUUID()}.${ext}`;
        const { error: uploadError } = await supabase.storage.from(BUCKET).upload(path, productFile, { upsert:false });
        if (uploadError) throw uploadError;
        image_path = path;
      }
      const values = { ...productForm, image_path, updated_at:new Date().toISOString() };
      const result = editingProduct
        ? await supabase.from("products").update(values).eq("id",editingProduct.id)
        : await supabase.from("products").insert(values);
      if (result.error) throw result.error;
      setShowProductForm(false); notify(editingProduct ? "Product updated." : "Product added.");
      await loadData();
    } catch (err) { notify(err.message || "Could not save product."); }
    setBusy(false);
  }

  async function deleteProduct(product) {
    if (!confirm(`Remove ${product.name} from the employee catalogue?`)) return;
    const { error } = await supabase.from("products").update({ is_active:false }).eq("id",product.id);
    if (error) notify(error.message); else { notify("Product removed."); await loadData(); }
  }

  function toggleProduct(id) {
    setCart(prev => {
      const next = { ...prev };
      if (next[id]) delete next[id];
      else next[id] = true;
      return next;
    });
  }

  async function submitRequest() {
    const lines = Object.keys(cart);
    if (!lines.length) return notify("Select at least one product.");
    setBusy(true);
    try {
      const { data: request, error } = await supabase.from("item_requests").insert({ employee_id:profile.id, note:note.trim() || null }).select().single();
      if (error) throw error;
      const lineData = lines.map(id => {
        const p = products.find(x => x.id === id);
        return { request_id:request.id, product_id:id, product_name:p.name, product_code:p.code, quantity:1 };
      });
      const { error: lineError } = await supabase.from("item_request_lines").insert(lineData);
      if (lineError) throw lineError;
      setCart({}); setNote(""); notify("Your item request has been sent to Admin."); await loadData();
    } catch (err) { notify(err.message || "Request could not be sent."); }
    setBusy(false);
  }

  async function updateLineQuantity(line, quantity) {
    const qty = Math.max(1, Math.min(99999, Number(quantity) || 1));
    const { error } = await supabase.from("item_request_lines").update({ quantity:qty }).eq("id", line.id);
    if (error) notify(error.message);
    else { notify("Required quantity saved."); await loadData(); }
  }

  async function updateLineAvailability(line, available) {
    const availability_status = available ? "available" : "not_available";
    const previousStatus = line.availability_status || "available";

    // Update the visible checkbox immediately so it responds to the click.
    setRequests(current => current.map(request => ({
      ...request,
      item_request_lines: (request.item_request_lines || []).map(item =>
        item.id === line.id ? { ...item, availability_status } : item
      )
    })));

    const { data, error } = await supabase
      .from("item_request_lines")
      .update({ availability_status })
      .eq("id", line.id)
      .select("id, availability_status")
      .maybeSingle();

    if (error || !data) {
      // Restore the previous value if the database rejects or blocks the change.
      setRequests(current => current.map(request => ({
        ...request,
        item_request_lines: (request.item_request_lines || []).map(item =>
          item.id === line.id ? { ...item, availability_status: previousStatus } : item
        )
      })));
      notify(error ? "Could not save product status: " + error.message : "Status was not saved. Please check Admin permissions.");
      return;
    }

    notify(available ? "Product marked available." : "Product marked Not Available.");
  }

  async function updateRequestStatus(request, status) {
    const { error } = await supabase.from("item_requests").update({ status, reviewed_by:profile.id, reviewed_at:new Date().toISOString() }).eq("id",request.id);
    if (error) notify(error.message); else { notify(`Request ${status}.`); await loadData(); }
  }

  async function createEmployee(e) {
    e.preventDefault(); setBusy(true);
    try {
      const { data, error } = await supabase.functions.invoke("stock-create-employee", { body:employeeForm });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setEmployeeForm({ full_name:"",username:"",password:"" }); notify("Employee account created."); await loadData();
    } catch (err) { notify(err.message || "Could not create employee."); }
    setBusy(false);
  }

  if (booting) return <div className="loading-screen"><div className="brand-mark">T</div><p>Loading Techno Stock Management...</p></div>;

  if (!session || !profile) return (
    <div className="login-shell">
      <div className="login-visual">
        <div className="login-brand"><div className="brand-mark">T</div><span>TECHNO <small>ENGINEERING SOLUTIONS</small></span></div>
        <div className="login-copy"><span className="eyebrow">EMPLOYEE ITEM REQUEST PORTAL</span><h1>Everything your team needs, in one place.</h1><p>Browse the product catalogue and send item requests directly to the Admin team.</p></div>
        <div className="login-foot">Simple. Organized. Connected.</div>
      </div>
      <div className="login-panel">
        <form className="login-card" onSubmit={handleLogin}>
          <div className="mobile-brand"><div className="brand-mark">T</div><strong>TECHNO</strong></div>
          <span className="eyebrow blue">WELCOME BACK</span><h2>Sign in to continue</h2><p className="muted">Use the username and password provided by your Admin.</p>
          <label>Username<input value={loginName} onChange={e=>setLoginName(e.target.value)} placeholder="Enter your username" autoComplete="username" required /></label>
          <label>Password<input type="password" value={loginPassword} onChange={e=>setLoginPassword(e.target.value)} placeholder="Enter your password" autoComplete="current-password" required /></label>
          {loginError && <div className="error-line"><AlertCircle size={16}/>{loginError}</div>}
          <button className="primary-btn full" disabled={busy}>{busy ? "Signing in..." : "Sign in"} <span>→</span></button>
          <p className="login-help">Need an account? Contact your administrator.</p>
        </form>
      </div>
    </div>
  );

  const nav = isAdmin ? [
    ["overview","Overview",LayoutDashboard],["products","Products",Boxes],["requests","Requests",ClipboardList],["completed","Completed Orders",CheckCircle2],["employees","Employees",Users]
  ] : [["catalog","Product catalogue",Package],["myrequests","My requests",ClipboardList]];

  const pendingCount = requests.filter(r => r.status === "pending").length;
  const totalItems = Object.keys(cart).length;

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "open" : ""}`}>
        <div className="side-brand"><div className="brand-mark">T</div><div><b>TECHNO</b><small>STOCK MANAGEMENT</small></div></div>
        <div className="side-label">WORKSPACE</div>
        <nav>{nav.map(([key,label,Icon])=><button key={key} className={tab===key?"nav-item active":"nav-item"} onClick={()=>{setTab(key);setMobileMenu(false);}}><Icon size={18}/><span>{label}</span>{key==="requests"&&pendingCount>0&&<i>{pendingCount}</i>}</button>)}</nav>
        <div className="side-bottom"><div className="secure-note"><ShieldCheck size={17}/><span>Secure company workspace</span></div><div className="side-user"><div className="avatar">{profile.full_name?.slice(0,1).toUpperCase()}</div><div className="user-meta"><b>{profile.full_name}</b><small>{isAdmin?"Administrator":"Employee"}</small></div><button className="icon-btn light" title="Sign out" onClick={logout}><LogOut size={17}/></button></div></div>
      </aside>
      {mobileMenu && <div className="mobile-overlay" onClick={()=>setMobileMenu(false)} />}
      <main className="main-area">
        <header className="topbar"><button className="icon-btn menu-btn" onClick={()=>setMobileMenu(!mobileMenu)}><Menu size={20}/></button><div className="crumb">TECHNO <span>/</span> {nav.find(x=>x[0]===tab)?.[1]?.toUpperCase() || "WORKSPACE"}</div><div className="topbar-right"><span className="live-dot"/> <span>Connected</span><div className="top-avatar">{profile.full_name?.slice(0,1).toUpperCase()}</div></div></header>
        <div className="page-content">
          {tab==="overview" && isAdmin && <section>
            <div className="page-heading"><div><span className="eyebrow blue">CONTROL CENTRE</span><h1>Overview</h1><p>Manage products and employee item requests.</p></div><button className="primary-btn" onClick={()=>openNewProduct()}><Plus size={17}/> Add product</button></div>
            <div className="stat-grid">
              <Stat icon={Boxes} label="Active products" value={products.length} tone="blue"/>
              <Stat icon={ClipboardList} label="Total requests" value={requests.length} tone="purple"/>
              <Stat icon={Clock3} label="Pending review" value={pendingCount} tone="amber"/>
              <Stat icon={Users} label="Employees" value={employees.length} tone="green"/>
            </div>
            
          </section>}

          {(tab==="products" || tab==="catalog") && <section>
            <div className="page-heading"><div><span className="eyebrow blue">{isAdmin?"PRODUCT MANAGEMENT":"REQUEST ITEMS"}</span><h1>{isAdmin?"Products":"Product catalogue"}</h1><p>{isAdmin?"Add and maintain the products available to employees.":"Choose the items you need and send a request to Admin."}</p></div>{isAdmin&&<button className="primary-btn" onClick={()=>openNewProduct()}><Plus size={17}/> Add product</button>}</div>
            <div className="catalog-toolbar"><div className="search-box"><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search product name or code..." /></div><select value={categoryFilter} onChange={e=>setCategoryFilter(e.target.value)}><option value="all">All categories</option>{categories.map(c=><option key={c}>{c}</option>)}</select><span className="result-count">{filteredProducts.length} products</span></div>
            <div className="product-grid">{filteredProducts.map(p=><article className="product-card" key={p.id}><div className="product-image">{images[p.image_path]?<img src={images[p.image_path]} alt={p.name}/>:<div className="image-placeholder"><Package size={34}/><span>Product image</span></div>}{isAdmin&&<span className="product-code">{p.code}</span>}</div><div className="product-info"><span className="category-tag">{p.category||"GENERAL"}</span><h3>{p.name}</h3>{p.description&&<p>{p.description}</p>}{isAdmin?<div className="product-actions"><button className="outline-btn" onClick={()=>openNewProduct(p)}><Pencil size={14}/> Edit</button><button className="danger-icon" onClick={()=>deleteProduct(p)} title="Remove"><Trash2 size={16}/></button></div>:<label className="select-product"><input type="checkbox" checked={!!cart[p.id]} onChange={()=>toggleProduct(p.id)}/><span>{cart[p.id]?"Selected":"Select item"}</span></label>}</div></article>)}</div>
            {!filteredProducts.length&&<div className="empty-state"><Package size={34}/><h3>No products found</h3><p>{isAdmin?"Add your first product to start the catalogue.":"Try another search or contact Admin."}</p></div>}
            {!isAdmin&&<div className="request-composer"><div className="composer-top"><div><span className="eyebrow blue">YOUR REQUEST</span><h2>Selected products <span className="count-pill">{Object.keys(cart).length}</span></h2></div><div className="total-qty">{totalItems} <small>products</small></div></div><div className="selected-list">{Object.keys(cart).map(id=>{const p=products.find(x=>x.id===id);return p?<div className="selected-row" key={id}><span>{p.name} <small>({p.code})</small></span><b>Selected</b></div>:null})}{!Object.keys(cart).length&&<p className="muted">Tick the products you need above.</p>}</div><label className="note-label">Additional note (optional)<textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="Add a note for the Admin team..." rows="2"/></label><button className="primary-btn" disabled={!totalItems||busy} onClick={submitRequest}><Send size={16}/>{busy?"Sending...":"Submit item request"}</button></div>}
          </section>}

          {tab==="requests"&&isAdmin&&<section><div className="page-heading"><div><span className="eyebrow blue">EMPLOYEE ACTIVITY</span><h1>Item requests</h1><p>Review and manage requests submitted by employees.</p></div><div className="heading-badge">{pendingCount} pending</div></div><div className="filter-row">{["all","pending","rejected"].map(s=><button key={s} className={requestFilter===s?"filter-chip selected":"filter-chip"} onClick={()=>setRequestFilter(s)}>{s==="all"?"Open requests":s[0].toUpperCase()+s.slice(1)}</button>)}</div><div className="content-card"><RequestTable requests={requests.filter(r=>(r.status==="pending"||r.status==="rejected")&&(requestFilter==="all"||r.status===requestFilter))} admin editableAvailability products={products} images={images} onStatus={updateRequestStatus} onQuantity={updateLineQuantity} onAvailability={updateLineAvailability}/></div></section>}

          {tab==="completed"&&isAdmin&&<section><div className="page-heading"><div><span className="eyebrow blue">ACCEPTED EMPLOYEE REQUESTS</span><h1>Completed Orders</h1><p>Orders moved here as soon as Admin accepts them.</p></div><span className="heading-badge">{requests.filter(r=>r.status==="completed"||r.status==="approved").length} orders</span></div><div className="content-card"><RequestTable requests={requests.filter(r=>r.status==="completed"||r.status==="approved")} admin showAvailabilityBadge products={products} images={images} onStatus={updateRequestStatus} onQuantity={updateLineQuantity}/></div></section>}

          {tab==="myrequests"&&!isAdmin&&<section><div className="page-heading"><div><span className="eyebrow blue">REQUEST HISTORY</span><h1>My requests</h1><p>Track the status of your submitted item requests.</p></div><button className="outline-btn" onClick={()=>setTab("catalog")}><Plus size={16}/> New request</button></div><div className="history-list">{requests.map(r=><div className="history-card" key={r.id}><div className="history-head"><div><b>Request #{r.id.slice(0,8).toUpperCase()}</b><small>{fmtDate(r.created_at)}</small></div><Status status={r.status}/></div><div className="history-lines">{(r.item_request_lines||[]).map(line=><div className="employee-request-line" key={line.id}><span className="employee-request-product">{line.product_name} <small>({line.product_code})</small>{line.availability_status==="not_available"&&<strong className="not-available-badge">PRODUCT NOT AVAILABLE</strong>}</span><b>{line.availability_status==="not_available"?"Not available":"Quantity decided by Admin"}</b></div>)}</div>{r.note&&<p className="history-note">Note: {r.note}</p>}</div>)}{!requests.length&&<div className="empty-state"><ClipboardList size={34}/><h3>No requests yet</h3><p>Your submitted requests will appear here.</p><button className="primary-btn" onClick={()=>setTab("catalog")}>Browse products</button></div>}</div></section>}

          {tab==="employees"&&isAdmin&&<section><div className="page-heading"><div><span className="eyebrow blue">TEAM ACCESS</span><h1>Employees</h1><p>Create and manage employee login accounts.</p></div><span className="heading-badge">{employees.length} accounts</span></div><div className="two-col"><div className="content-card"><div className="card-heading"><div><h3>Add employee account</h3><p>Give each employee a unique username and password.</p></div><UserRound size={20}/></div><form className="stack-form" onSubmit={createEmployee}><label>Employee full name<input value={employeeForm.full_name} onChange={e=>setEmployeeForm({...employeeForm,full_name:e.target.value})} placeholder="e.g. Kasun Perera" required/></label><label>Username<input value={employeeForm.username} onChange={e=>setEmployeeForm({...employeeForm,username:e.target.value.toLowerCase().replace(/\s/g,"")})} placeholder="e.g. kasun" minLength="3" required/><small>Use 3–32 letters, numbers, dots, underscores or hyphens.</small></label><label>Temporary password<input type="password" value={employeeForm.password} onChange={e=>setEmployeeForm({...employeeForm,password:e.target.value})} placeholder="At least 8 characters" minLength="8" required/></label><button className="primary-btn full" disabled={busy}><Plus size={16}/>{busy?"Creating...":"Create employee login"}</button></form></div><div className="content-card"><div className="card-heading"><div><h3>Employee accounts</h3><p>People with access to the request portal</p></div><Users size={20}/></div><div className="employee-list">{employees.map(emp=><div className="employee-row" key={emp.id}><div className="avatar pale">{emp.full_name.slice(0,1).toUpperCase()}</div><div><b>{emp.full_name}</b><small>@{emp.username}</small></div><span className="employee-state">Active</span></div>)}{!employees.length&&<p className="muted">No employee accounts created yet.</p>}</div></div></div></section>}
        </div>
      </main>

      {showProductForm&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setShowProductForm(false)}}><form className="modal-card" onSubmit={saveProduct}><div className="modal-heading"><div><span className="eyebrow blue">PRODUCT CATALOGUE</span><h2>{editingProduct?"Edit product":"Add new product"}</h2></div><button type="button" className="icon-btn" onClick={()=>setShowProductForm(false)}><X size={20}/></button></div><label>Product name<input value={productForm.name} onChange={e=>setProductForm({...productForm,name:e.target.value})} required placeholder="Enter product name"/></label><div className="form-two"><label>Product code<input value={productForm.code} onChange={e=>setProductForm({...productForm,code:e.target.value})} required placeholder="e.g. SF-001"/></label><label>Category<input value={productForm.category} onChange={e=>setProductForm({...productForm,category:e.target.value})} placeholder="e.g. Fans, Ducts"/></label></div><label>Description<textarea rows="3" value={productForm.description} onChange={e=>setProductForm({...productForm,description:e.target.value})} placeholder="Optional product details"/></label><label className="upload-box"><ImagePlus size={22}/><span><b>{productFile?productFile.name:(editingProduct?.image_path?"Choose a new photo (optional)":"Upload product photo")}</b><small>JPG, PNG or WEBP · Max 5 MB</small></span><input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>setProductFile(e.target.files?.[0]||null)}/></label><div className="modal-actions"><button type="button" className="outline-btn" onClick={()=>setShowProductForm(false)}>Cancel</button><button className="primary-btn" disabled={busy}>{busy?"Saving...":editingProduct?"Save changes":"Add product"}</button></div></form></div>}
      {toast&&<div className="toast"><CheckCircle2 size={17}/>{toast}</div>}
    </div>
  );
}

function AdminQuantity({line,onSave}) {
  const [qty,setQty] = useState(String(line.quantity || 1));
  useEffect(()=>setQty(String(line.quantity || 1)),[line.quantity]);
  return <span className="admin-quantity"><label>Required qty</label><input type="number" min="1" value={qty} onChange={e=>setQty(e.target.value)}/><button className="outline-btn" onClick={()=>onSave(line,qty)}>Save</button></span>;
}

function Stat({icon:Icon,label,value,tone}) { return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={20}/></div><div><small>{label}</small><strong>{value}</strong></div></div>; }
function Status({status}) { const map={pending:["Pending","amber"],approved:["Approved","green"],rejected:["Rejected","red"],completed:["Completed","blue"]};const [label,tone]=map[status]||map.pending;return <span className={`status-pill ${tone}`}>{status==="pending"?<Clock3 size={13}/>:status==="rejected"?<XCircle size={13}/>:<CheckCircle2 size={13}/>}{label}</span>; }

function RequestTable({requests,admin,editableAvailability=false,showAvailabilityBadge=false,onStatus,onQuantity,onAvailability,products=[],images={}}) {
  const [expanded,setExpanded]=useState({});
  if(!requests.length)return <div className="table-empty"><ClipboardList size={28}/><p>No requests to display.</p></div>;
  return <div className="request-table-wrap"><table className="request-table"><thead><tr><th>REQUEST</th>{admin&&<th>EMPLOYEE</th>}<th>ITEMS</th><th>DATE</th><th>STATUS</th>{admin&&<th>ACTION</th>}</tr></thead><tbody>{requests.map(r=><React.Fragment key={r.id}><tr><td><button className="request-id" onClick={()=>setExpanded({...expanded,[r.id]:!expanded[r.id]})}><ChevronDown size={14} className={expanded[r.id]?"rotated":""}/>{r.id.slice(0,8).toUpperCase()}</button></td>{admin&&<td><b>{r.employee?.full_name||"Employee"}</b><small className="table-sub">@{r.employee?.username||"—"}</small></td>}<td>{(r.item_request_lines||[]).length} products <small className="table-sub">Selected by employee</small></td><td>{fmtDate(r.created_at)}</td><td><Status status={r.status}/></td>{admin&&<td><div className="action-row">{r.status==="pending"?<><button className="approve-btn" onClick={()=>onStatus(r,"completed")} title="Accept and move to Completed Orders"><Check size={15}/></button><button className="reject-btn" onClick={()=>onStatus(r,"rejected")} title="Reject"><X size={15}/></button></>:r.status==="approved"?<button className="complete-btn" onClick={()=>onStatus(r,"completed")}>Complete</button>:<span className="muted small">—</span>}</div></td>}</tr>{expanded[r.id]&&<tr className="expanded-row"><td colSpan={admin?6:4}><div className="expanded-content"><b>Requested products</b>{(r.item_request_lines||[]).map(l=>{const product=products.find(p=>p.id===l.product_id);const photoUrl=product?.image_path?images[product.image_path]:null;return <div className="requested-product-item" key={l.id}><div className="requested-product-thumb">{photoUrl?<img src={photoUrl} alt={l.product_name}/>:<Package size={22}/>}</div><div className="requested-product-details"><b>{l.product_name}</b><small>Code: {l.product_code}</small>{showAvailabilityBadge&&<span style={{display:"block",marginTop:"6px",width:"fit-content",padding:"5px 8px",borderRadius:"5px",background:"#ffeded",border:"1px solid #e7aaaa",color:"#b42318",fontSize:"10px",fontWeight:800,lineHeight:1.3}}>{l.availability_status==="not_available"?"PRODUCT NOT AVAILABLE":"PRODUCT AVAILABLE"}</span>}</div>{admin?<div className="requested-product-controls">{editableAvailability&&<label className={l.availability_status==="not_available"?"availability-check unavailable":"availability-check"}><input type="checkbox" checked={l.availability_status!=="not_available"} onChange={e=>onAvailability(l,e.target.checked)} /><span>{l.availability_status==="not_available"?"PRODUCT NOT AVAILABLE":"PRODUCT AVAILABLE"}</span></label>}<AdminQuantity line={l} onSave={onQuantity}/></div>:<b className={l.availability_status==="not_available"?"not-available-text":""}>{l.availability_status==="not_available"?"PRODUCT NOT AVAILABLE":"Qty set by Admin"}</b>}</div>})}{r.note&&<p>Employee note: {r.note}</p>}</div></td></tr>}</React.Fragment>)}</tbody></table></div>;
}

export default App;
