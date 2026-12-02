import { useEffect, useMemo, useState } from 'react';
import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, Boxes, Building2, Check,
  ChevronDown, ChevronRight, CircleHelp, ClipboardList, CreditCard, Download,
  Leaf, LogOut, MapPin, Menu, Package, Plus, Search, Settings, ShieldCheck,
  ShoppingBasket, Sparkles, Truck, Users, Wallet, X, LayoutDashboard
} from 'lucide-react';

type Role = 'boss' | 'godown_manager' | 'inventory_manager' | 'payment_manager' | 'driver' | 'customer';
type Tab = 'Overview' | 'Inventory' | 'Orders' | 'Payments' | 'Deliveries' | 'Customers' | 'AI Insights';

const roleNames: Record<Role, string> = {
  boss: 'Head Boss', godown_manager: 'Godown Manager', inventory_manager: 'Inventory Manager', payment_manager: 'Payment Manager', driver: 'Delivery Partner', customer: 'Customer'
};
const roleTabs: Record<Role, Tab[]> = {
  boss: ['Overview', 'Inventory', 'Orders', 'Payments', 'Deliveries', 'Customers', 'AI Insights'],
  godown_manager: ['Overview', 'Inventory', 'Orders', 'Deliveries'],
  inventory_manager: ['Overview', 'Inventory', 'Orders'],
  payment_manager: ['Overview', 'Payments', 'Orders'],
  driver: ['Overview', 'Deliveries'],
  customer: ['Overview', 'Orders', 'Payments']
};
const initialStock = [
  { id: 'V-1001', name: 'Tomato', category: 'Fruits & vegetables', grade: 'A', godown: 'Panvel', kg: 1240, min: 300, price: 28, image: '🍅' },
  { id: 'V-1002', name: 'Potato', category: 'Root vegetables', grade: 'A', godown: 'Mumbai', kg: 2860, min: 500, price: 24, image: '🥔' },
  { id: 'V-1003', name: 'Onion', category: 'Root vegetables', grade: 'B', godown: 'Pune', kg: 430, min: 500, price: 32, image: '🧅' },
  { id: 'V-1004', name: 'Green chilli', category: 'Green vegetables', grade: 'A', godown: 'Nashik', kg: 780, min: 200, price: 58, image: '🌶️' },
  { id: 'V-1005', name: 'Spinach', category: 'Leafy greens', grade: 'A', godown: 'Delhi', kg: 165, min: 200, price: 35, image: '🥬' },
  { id: 'V-1006', name: 'Cauliflower', category: 'Cruciferous', grade: 'B', godown: 'Panvel', kg: 620, min: 250, price: 42, image: '🥦' }
];
const initialOrders = [
  { id: 'ORD-24091', buyer: 'FreshMart Retail', type: 'B2B', items: 'Tomato · 300 kg', amount: 8400, status: 'Processing', city: 'Mumbai', date: 'Today, 10:42 AM' },
  { id: 'ORD-24090', buyer: 'Green Basket Store', type: 'B2B', items: 'Potato · 500 kg', amount: 12000, status: 'Dispatched', city: 'Pune', date: 'Today, 09:18 AM' },
  { id: 'ORD-24089', buyer: 'Aarav Mehta', type: 'B2C', items: 'Mixed vegetables · 8 kg', amount: 486, status: 'Delivered', city: 'Panvel', date: 'Yesterday' },
  { id: 'ORD-24088', buyer: 'City Kitchens', type: 'B2B', items: 'Onion · 200 kg', amount: 6400, status: 'Pending', city: 'Nashik', date: 'Yesterday' }
];
const money = (n: number) => '₹' + n.toLocaleString('en-IN');

export default function App() {
  const [role, setRole] = useState<Role>('boss');
  const [authenticated, setAuthenticated] = useState(false);
  const [selectedRole, setSelectedRole] = useState<Role>('boss');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);
  const [tab, setTab] = useState<Tab>('Overview');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [stock, setStock] = useState(() => { try { const saved = localStorage.getItem('harvesthub_stock'); return saved ? JSON.parse(saved) : initialStock; } catch { return initialStock; } });
  const [orders, setOrders] = useState(() => { try { const saved = localStorage.getItem('harvesthub_orders'); return saved ? JSON.parse(saved) : initialOrders; } catch { return initialOrders; } });
  const [showStockModal, setShowStockModal] = useState(false);
  const [toast, setToast] = useState('');
  const [godown, setGodown] = useState('All godowns');
  const [stockName, setStockName] = useState('');
  const [stockKg, setStockKg] = useState('');
  const [stockLocation, setStockLocation] = useState('Panvel');

  useEffect(() => { localStorage.setItem('harvesthub_stock', JSON.stringify(stock)); }, [stock]);
  useEffect(() => { localStorage.setItem('harvesthub_orders', JSON.stringify(orders)); }, [orders]);

  const visibleTabs = roleTabs[role];
  const filteredStock = useMemo(() => stock.filter(s =>
    (godown === 'All godowns' || s.godown === godown) &&
    `${s.name} ${s.id} ${s.godown}`.toLowerCase().includes(search.toLowerCase())
  ), [stock, godown, search]);
  const filteredOrders = useMemo(() => orders.filter(o =>
    `${o.id} ${o.buyer} ${o.city} ${o.status}`.toLowerCase().includes(search.toLowerCase())
  ), [orders, search]);

  function login() {
    setLoggingIn(true); setLoginError('');
    try {
      // Frontend-only demo access: no API or backend request is made.
      const demoUser = { id: `demo-${selectedRole}`, name: roleNames[selectedRole], role: selectedRole };
      localStorage.setItem('harvesthub_user', JSON.stringify(demoUser));
      setRole(selectedRole); setAuthenticated(true); setTab('Overview');
    } catch {
      setLoginError('Unable to open workspace. Please enable browser local storage.');
    } finally { setLoggingIn(false); }
  }
  function logout() { localStorage.removeItem('harvesthub_user'); setAuthenticated(false); setTab('Overview'); }
  function notify(message: string) { setToast(message); window.setTimeout(() => setToast(''), 2800); }
  function changeRole(next: Role) { setRole(next); setTab('Overview'); setSearch(''); setMobileOpen(false); }
  function addStock(e: React.FormEvent) {
    e.preventDefault();
    if (!stockName.trim() || Number(stockKg) <= 0) return;
    setStock(prev => [...prev, { id: `V-${1007 + prev.length}`, name: stockName, category: 'New arrival', grade: 'A', godown: stockLocation, kg: Number(stockKg), min: 200, price: 30, image: '🥗' }]);
    setShowStockModal(false); setStockName(''); setStockKg(''); notify('Stock entry added successfully');
  }
  function updateOrder(id: string, status: string) {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
    notify(`${id} marked as ${status.toLowerCase()}`);
  }

  if (!authenticated) return <div className="login-screen"><div className="login-card"><div className="login-brand"><div className="brand-mark"><Leaf size={23}/></div><div><b>harvest<span>hub</span></b><small>SUPPLY NETWORK</small></div></div><div className="login-eyebrow">WELCOME TO HARVESTHUB</div><h1>Sign in to your workspace</h1><p className="login-intro">Choose your account type to open your own secure workspace.</p><div className="role-grid">{([['boss','👑','Boss / Admin','Business overview & control'],['inventory_manager','📦','Inventory Manager','Stock, products & orders'],['payment_manager','💳','Payment Manager','Payments & invoices'],['driver','🚚','Delivery Partner','Assigned deliveries'],['customer','🛒','Customer','Shop & track orders']] as [Role,string,string,string][]).map(([value,emoji,title,desc])=><button key={value} className={`role-card ${selectedRole===value?'selected':''}`} onClick={()=>{setSelectedRole(value);setLoginError('')}}><span className="role-emoji">{emoji}</span><span className="role-text"><b>{title}</b><small>{desc}</small></span><span className="role-radio"/></button>)}</div>{loginError&&<div className="login-error">{loginError}</div>}<button className="login-button" onClick={login} disabled={loggingIn}>{loggingIn?'Signing in...':`Continue as ${roleNames[selectedRole]}`} <ChevronRight size={18}/></button><div className="login-foot"><ShieldCheck size={15}/> Local demo access · Choose a role to open its workspace</div></div><div className="login-side"><div className="login-side-content"><div className="login-side-tag">FRESHER. FASTER. CONNECTED.</div><h2>From farm to doorstep,<br/>one connected network.</h2><p>Manage inventory, orders, payments and deliveries through one simple platform.</p><div className="login-feature"><span>01</span> Real-time supply visibility</div><div className="login-feature"><span>02</span> Role-based workspaces</div><div className="login-feature"><span>03</span> One connected operation</div></div></div></div>;

  if (role === 'customer') return <CustomerShop stock={stock} orders={orders} setOrders={setOrders} onLogout={logout} notify={notify}/>;

  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
      <div className="brand"><div className="brand-mark"><Leaf size={21}/></div><div><b>harvest<span>hub</span></b><small>SUPPLY NETWORK</small></div><button className="mobile-close" onClick={() => setMobileOpen(false)}><X size={18}/></button></div>
      <div className="workspace-label">WORKSPACE</div>
      <div className="role-select"><div className="role-avatar">{role === 'boss' ? 'HB' : role === 'customer' ? 'CU' : role === 'driver' ? 'DP' : role === 'payment_manager' ? 'PM' : 'GM'}</div><div className="role-copy"><b>{roleNames[role]}</b><small>{role === 'boss' ? 'Administrator' : 'Your workspace'}</small></div><ShieldCheck size={16}/></div>
      <div className="nav-label">MAIN MENU</div>
      <nav>{visibleTabs.map(item => <button key={item} className={`nav-item ${tab === item ? 'active' : ''}`} onClick={() => {setTab(item);setMobileOpen(false);}}>{navIcon(item)}<span>{item}</span>{item === 'Orders' && <i className="nav-count">4</i>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><CircleHelp size={17}/></div><b>Need a hand?</b><p>Explore the platform guide and learn the workflow.</p><button onClick={() => notify('Help centre will be available soon')}>View help centre <ChevronRight size={14}/></button></div><button className="nav-item muted" onClick={() => notify('Settings are coming soon')}><Settings size={17}/><span>Settings</span></button><div className="profile"><div className="profile-avatar">RC</div><div><b>Rohan Choudhari</b><small>Demo account</small></div><button onClick={logout} title="Sign out"><LogOut size={16}/></button></div></div>
    </aside>
    {mobileOpen && <div className="scrim" onClick={() => setMobileOpen(false)}/>}
    <main className="main-area">
      <header className="topbar"><div className="top-left"><button className="menu-btn" onClick={() => setMobileOpen(true)}><Menu/></button><div className="breadcrumb">Workspace <ChevronRight size={14}/> <b>{tab}</b></div></div><div className="top-actions"><div className="system-status"><span/> All systems operational</div><button className="icon-btn" onClick={() => notify('You are all caught up')}><Bell size={18}/><i/></button><div className="top-divider"/><div className="top-date">Tuesday, 25 November 2026</div><div className="top-avatar">RC</div><button className="btn btn-light header-logout" onClick={logout}><LogOut size={15}/> Logout</button></div></header>
      <div className="page-wrap">
        <section className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-dot"/> PAN-INDIA OPERATIONS</div><h1>{tab === 'Overview' ? greeting(role) : tab}</h1><p>{pageDescription(tab, role)}</p></div><div className="welcome-actions"><button className="btn btn-light" onClick={() => notify('Report export prepared in demo mode')}><Download size={16}/> Export report</button>{(role === 'boss' || role === 'godown_manager' || role === 'inventory_manager') && <button className="btn btn-primary" onClick={() => setShowStockModal(true)}><Plus size={17}/> Add stock</button>}</div></section>
        {tab === 'Overview' && <Overview role={role} stock={stock} orders={orders} onNavigate={setTab} onNotify={notify}/>}
        {tab === 'Inventory' && <Inventory stock={filteredStock} godown={godown} setGodown={setGodown} onAdd={() => setShowStockModal(true)}/>}
        {tab === 'Orders' && <Orders orders={filteredOrders} role={role} onUpdate={updateOrder}/>}
        {tab === 'Payments' && <Payments role={role}/>}
        {tab === 'Deliveries' && <Deliveries role={role} onNotify={notify}/>}
        {tab === 'Customers' && <Customers/>}
        {tab === 'AI Insights' && <AIInsights onNotify={notify}/>}
        <footer className="footer"><span>© 2026 HarvestHub Technologies</span><span><span className="footer-dot"/> Secure supply chain operations <span className="footer-sep">·</span> India</span></footer>
      </div>
    </main>
    {showStockModal && <div className="modal-backdrop" onClick={() => setShowStockModal(false)}><form className="modal" onSubmit={addStock} onClick={e => e.stopPropagation()}><div className="modal-head"><div><div className="eyebrow">INVENTORY MANAGEMENT</div><h2>Add stock entry</h2></div><button type="button" className="icon-btn" onClick={() => setShowStockModal(false)}><X size={18}/></button></div><label>Vegetable name<input value={stockName} onChange={e => setStockName(e.target.value)} placeholder="e.g. Fresh carrots" required/></label><label>Quantity (kg)<input type="number" min="0.001" step="0.001" value={stockKg} onChange={e => setStockKg(e.target.value)} placeholder="Enter quantity in kg" required/></label><label>Godown<select value={stockLocation} onChange={e => setStockLocation(e.target.value)}>{['Panvel','Mumbai','Pune','Nashik','Delhi'].map(x => <option key={x}>{x}</option>)}</select></label><div className="modal-note"><ShieldCheck size={16}/> Stock will be added to the selected godown in this demo workspace.</div><div className="modal-actions"><button type="button" className="btn btn-light" onClick={() => setShowStockModal(false)}>Cancel</button><button className="btn btn-primary" type="submit"><Plus size={16}/> Save stock</button></div></form></div>}
    {toast && <div className="toast"><Check size={17}/>{toast}</div>}
  </div>;
}


function CustomerShop({stock,orders,setOrders,onLogout,notify}:{stock:typeof initialStock;orders:typeof initialOrders;setOrders:React.Dispatch<React.SetStateAction<typeof initialOrders>>;onLogout:()=>void;notify:(s:string)=>void}) {
 const [cart,setCart]=useState<Record<string,number>>({});
 const [category,setCategory]=useState('All');
 const [address,setAddress]=useState('');
 const [payment,setPayment]=useState('UPI');
 const [showCheckout,setShowCheckout]=useState(false);
 const products=stock.filter(x=>x.kg>0 && (category==='All'||x.category===category));
 const categories=['All',...Array.from(new Set(stock.map(x=>x.category)))];
 const cartItems=stock.filter(x=>(cart[x.id]||0)>0);
 const total=cartItems.reduce((sum,x)=>sum+x.price*cart[x.id],0);
 function placeOrder(e:React.FormEvent){e.preventDefault();if(!address.trim()){notify('Please enter your delivery address');return;}if(!cartItems.length)return;
  const order={id:`ORD-${Date.now().toString().slice(-6)}`,buyer:'You',type:'B2C',items:cartItems.map(x=>`${x.name} · ${cart[x.id]} kg`).join(', '),amount:total,status:'Pending',city:'Delivery address provided',date:'Just now'};
  setOrders(prev=>[order,...prev]);setCart({});setShowCheckout(false);notify(`Order ${order.id} placed! Delivery will be arranged.`);
 }
 return <div className="shop-shell">
  <header className="shop-header"><div className="shop-brand"><span>🌿</span><div><b>HarvestHub</b><small>FRESH FROM FARM TO HOME</small></div></div><div className="shop-head-actions"><span>Welcome, Customer</span><button className="btn btn-light" onClick={onLogout}><LogOut size={15}/> Logout</button></div></header>
  <section className="shop-hero"><div><span className="shop-kicker">FRESH • LOCAL • DELIVERED</span><h1>Good food starts<br/>with fresh vegetables.</h1><p>Shop quality vegetables directly from our available inventory. Choose what you need and get it delivered to your doorstep.</p><a href="#shop-products" className="shop-cta">Shop vegetables <ChevronRight size={17}/></a></div><div className="shop-hero-art">🥬🥕🍅</div></section>
  <main className="shop-content" id="shop-products"><div className="shop-section-title"><div><span className="eyebrow">OUR FRESH PICKS</span><h2>Shop vegetables</h2><p>Prices are shown per kilogram. Availability reflects demo inventory.</p></div><div className="cart-summary"><ShoppingBasket size={18}/> {Object.values(cart).reduce((a,b)=>a+b,0)} kg in cart · {money(total)}</div></div>
   <div className="shop-categories">{categories.map(c=><button key={c} className={category===c?'active':''} onClick={()=>setCategory(c)}>{c}</button>)}</div>
   <div className="shop-product-grid">{products.map(x=><article className="shop-product" key={x.id}><div className="shop-product-image">{x.image}<span>Grade {x.grade}</span></div><div className="shop-product-info"><small>{x.category}</small><h3>{x.name}</h3><div className="shop-price">{money(x.price)} <small>/ kg</small></div><div className="shop-stock">{x.kg.toLocaleString('en-IN')} kg available</div><div className="shop-buy-row"><button className="qty-btn" onClick={()=>setCart(c=>({...c,[x.id]:Math.max(0,(c[x.id]||0)-1)}))}>−</button><b>{cart[x.id]||0} kg</b><button className="qty-btn" disabled={(cart[x.id]||0)>=x.kg} onClick={()=>setCart(c=>({...c,[x.id]:(c[x.id]||0)+1}))}>+</button><button className="add-cart" onClick={()=>setCart(c=>({...c,[x.id]:(c[x.id]||0)+1}))}>Add</button></div></div></article>)}</div>
   <section className="shop-delivery"><div><Truck size={25}/><div><h3>Doorstep delivery</h3><p>Enter your delivery address at checkout. Delivery scheduling is demonstrated locally; no courier is booked automatically.</p></div></div><span>🚚 Fresh delivery</span></section>
   <section className="shop-orders"><div><h2>Your recent orders</h2><p>Track the progress of orders placed from this account.</p></div>{orders.filter(o=>o.type==='B2C'&&o.buyer==='You').length===0?<p className="shop-empty">Your orders will appear here after checkout.</p>:orders.filter(o=>o.type==='B2C'&&o.buyer==='You').map(o=><div className="shop-order-row" key={o.id}><b>{o.id}</b><span>{o.items}</span><strong>{money(o.amount)}</strong><Status status={o.status}/></div>)}</section>
  </main>
  {cartItems.length>0&&<div className="shop-cart-bar"><span><b>{cartItems.length} products</b> · {money(total)}</span><button className="btn btn-primary" onClick={()=>setShowCheckout(true)}>Proceed to checkout <ChevronRight size={16}/></button></div>}
  {showCheckout&&<div className="modal-backdrop" onClick={()=>setShowCheckout(false)}><form className="modal" onSubmit={placeOrder} onClick={e=>e.stopPropagation()}><div className="modal-head"><div><div className="eyebrow">COMPLETE YOUR ORDER</div><h2>Delivery & payment</h2></div><button type="button" className="icon-btn" onClick={()=>setShowCheckout(false)}><X size={18}/></button></div><div className="checkout-items">{cartItems.map(x=><p key={x.id}>{x.name} × {cart[x.id]} kg <b>{money(x.price*cart[x.id])}</b></p>)}<hr/><h3>Total <strong>{money(total)}</strong></h3></div><label>Delivery address<textarea value={address} onChange={e=>setAddress(e.target.value)} placeholder="House/flat, street, area, city, PIN code" required rows={3}/></label><label>Payment method<select value={payment} onChange={e=>setPayment(e.target.value)}><option>UPI (demo)</option><option>Cash on Delivery</option><option>Card (demo)</option></select></label><div className="modal-note"><Truck size={16}/> Payment is recorded as a demo selection. No real payment is processed.</div><div className="modal-actions"><button type="button" className="btn btn-light" onClick={()=>setShowCheckout(false)}>Back to shop</button><button className="btn btn-primary" type="submit">Place order · {money(total)}</button></div></form></div>}
 </div>;
}

function navIcon(tab: Tab) { const props = { size: 18, strokeWidth: 1.8 }; switch(tab) { case 'Overview': return <LayoutDashboard {...props}/>; case 'Inventory': return <Boxes {...props}/>; case 'Orders': return <ClipboardList {...props}/>; case 'Payments': return <Wallet {...props}/>; case 'Deliveries': return <Truck {...props}/>; case 'Customers': return <Users {...props}/>; default: return <Sparkles {...props}/>; } }
function greeting(role: Role) { return role === 'customer' ? 'Welcome to HarvestHub' : role === 'driver' ? 'Your delivery overview' : role === 'godown_manager' ? 'Godown overview' : role === 'payment_manager' ? 'Payments overview' : 'Good morning, Rohan'; }
function pageDescription(tab: Tab, role: Role) { if(tab === 'Overview') return role === 'customer' ? 'Discover fresh produce and track your orders in one place.' : 'Here’s what’s happening across your vegetable supply network today.'; const map: Record<Tab,string> = { Overview:'', Inventory:'Monitor stock levels, quality grades and availability across every godown.', Orders:'Track B2B and retail orders from confirmation to fulfilment.', Payments:'Monitor collections, payment methods, credit and GST invoices.', Deliveries:'Keep every shipment moving with clear delivery status and assignment.', Customers:'Manage retail buyers, business accounts and customer relationships.', 'AI Insights':'Turn supply chain data into practical decisions with your AI business assistant.' }; return map[tab]; }

function Overview({role,stock,orders,onNavigate,onNotify}:{role:Role;stock:typeof initialStock;orders:typeof initialOrders;onNavigate:(t:Tab)=>void;onNotify:(s:string)=>void}) {
 const low = stock.filter(s=>s.kg<s.min).length; const delivered=orders.filter(o=>o.status==='Delivered').length;
 return <>
  <div className="stat-grid">
   <Stat label={role==='customer'?'My orders':'Total orders'} value={role==='customer'?'12':'1,284'} change="12.8%" positive icon={<ShoppingBasket/>} note="vs. last month"/>
   <Stat label={role==='payment_manager'?'Collected today':'Revenue this month'} value={role==='customer'?'₹8,420':'₹18.42L'} change="8.2%" positive icon={<Wallet/>} note="vs. last month"/>
   <Stat label="Available stock" value={`${stock.reduce((a,s)=>a+s.kg,0).toLocaleString('en-IN')} kg`} change={`${low} alerts`} positive={false} icon={<Boxes/>} note="across 5 godowns"/>
   <Stat label="On-time fulfilment" value="96.8%" change="2.4%" positive icon={<Activity/>} note="this month"/>
  </div>
  <div className="content-grid">
   <section className="panel chart-panel"><div className="panel-heading"><div><h2>Supply network performance</h2><p>Order volume and fulfilment across India</p></div><select className="small-select"><option>Last 7 days</option><option>Last 30 days</option></select></div><div className="chart-legend"><span><i className="legend-green"/> Orders</span><span><i className="legend-gray"/> Fulfilled</span></div><div className="chart"><div className="chart-y"><span>400</span><span>300</span><span>200</span><span>100</span><span>0</span></div><div className="chart-main"><div className="grid-lines"><i/><i/><i/><i/><i/></div><div className="bars">{[['Mon',58,39],['Tue',72,53],['Wed',64,48],['Thu',85,62],['Fri',69,52],['Sat',95,77],['Sun',78,65]].map(([d,a,b])=><div className="bar-group" key={d}><div className="bar-pair"><i style={{height:`${a}%`}}/><i style={{height:`${b}%`}}/></div><small>{d}</small></div>)}</div></div></div></section>
   <section className="panel network-panel"><div className="panel-heading"><div><h2>Godown network</h2><p>Live inventory by location</p></div><button className="text-btn" onClick={()=>onNavigate('Inventory')}>View all <ChevronRight size={14}/></button></div><div className="network-list">{[['Panvel','Maharashtra','2,140 kg','healthy'],['Mumbai','Maharashtra','3,820 kg','healthy'],['Pune','Maharashtra','1,430 kg','warning'],['Nashik','Maharashtra','2,080 kg','healthy'],['Delhi','Delhi NCR','980 kg','warning']].map(([city,state,qty,status])=><div className="network-row" key={city}><div className="location-icon"><Building2 size={16}/></div><div className="network-name"><b>{city}</b><small>{state}</small></div><strong>{qty}</strong><span className={`health ${status}`}>{status==='healthy'?'Healthy':'Low stock'}</span></div>)}</div></section>
  </div>
  <div className="content-grid lower-grid"><section className="panel orders-panel"><div className="panel-heading"><div><h2>Recent orders</h2><p>Latest activity from your network</p></div><button className="text-btn" onClick={()=>onNavigate('Orders')}>All orders <ChevronRight size={14}/></button></div><OrderTable orders={orders.slice(0,4)} compact/></section><section className="panel alerts-panel"><div className="panel-heading"><div><h2>Needs attention</h2><p>Items that may need your action</p></div><span className="alert-count">{low+1} alerts</span></div><div className="alert-item"><div className="alert-symbol amber"><Boxes size={17}/></div><div><b>Low stock warning</b><p>Onion at Pune godown is below minimum level.</p><button onClick={()=>onNavigate('Inventory')}>Review inventory <ChevronRight size={13}/></button></div></div><div className="alert-item"><div className="alert-symbol blue"><CreditCard size={17}/></div><div><b>Payment awaiting confirmation</b><p>Payment for ORD-24088 is still pending.</p><button onClick={()=>onNavigate('Payments')}>Review payment <ChevronRight size={13}/></button></div></div><div className="ai-tip"><Sparkles size={16}/><span><b>AI suggestion</b> · Consider moving 150 kg of onion from Mumbai to Pune.</span><button onClick={()=>onNavigate('AI Insights')}>Explore</button></div></section></div>
  <section className="flow-strip"><div className="flow-title"><span className="flow-icon"><Activity size={18}/></span><div><b>One connected supply chain</b><small>From farm sourcing to customer doorstep</small></div></div><div className="flow-steps"><span><Leaf size={15}/> Sourcing</span><ChevronRight/><span><Boxes size={15}/> Godown</span><ChevronRight/><span><ClipboardList size={15}/> Orders</span><ChevronRight/><span><Wallet size={15}/> Payments</span><ChevronRight/><span><Truck size={15}/> Delivery</span></div><button onClick={()=>onNotify('Supply chain workflow is active')}>Workflow active <span className="green-dot"/></button></section>
 </>;
}
function Stat({label,value,change,positive,icon,note}:{label:string;value:string;change:string;positive:boolean;icon:React.ReactNode;note:string}) { return <div className="stat-card"><div className="stat-top"><span>{label}</span><div className="stat-icon">{icon}</div></div><div className="stat-value">{value}</div><div className="stat-bottom"><span className={positive?'positive':'negative'}>{positive?<ArrowUpRight size={14}/>:<ArrowDownRight size={14}/>} {change}</span><small>{note}</small></div></div>; }
function Inventory({stock,godown,setGodown,onAdd}:{stock:typeof initialStock;godown:string;setGodown:(s:string)=>void;onAdd:()=>void}) { return <section className="panel table-panel"><div className="table-toolbar"><div className="filter-group"><select className="filter-select" value={godown} onChange={e=>setGodown(e.target.value)}><option>All godowns</option>{['Panvel','Mumbai','Pune','Nashik','Delhi'].map(x=><option key={x}>{x}</option>)}</select><span className="result-count">{stock.length} products</span></div><button className="btn btn-primary" onClick={onAdd}><Plus size={16}/> Add stock</button></div><div className="table-scroll"><table><thead><tr><th>PRODUCT</th><th>GODOWN</th><th>QUALITY</th><th>AVAILABLE STOCK</th><th>RETAIL PRICE / KG</th><th>STATUS</th></tr></thead><tbody>{stock.map(s=><tr key={s.id}><td><div className="product-cell"><div className="product-emoji">{s.image}</div><div><b>{s.name}</b><small>{s.id} · {s.category}</small></div></div></td><td>{s.godown}</td><td><span className={`grade grade-${s.grade.toLowerCase()}`}>Grade {s.grade}</span></td><td><b>{s.kg.toLocaleString('en-IN')} kg</b><div className="stock-track"><i style={{width:`${Math.min(100,s.kg/30)}%`}}/></div></td><td>{money(s.price)}</td><td><span className={`status-pill ${s.kg<s.min?'status-low':'status-good'}`}><i/>{s.kg<s.min?'Low stock':'In stock'}</span></td></tr>)}</tbody></table>{stock.length===0&&<div className="empty-state">No products match your search.</div>}</div><div className="table-foot">Showing {stock.length} inventory records <span>Stock balances are tracked separately for each godown and batch.</span></div></section>; }
function Orders({orders,role,onUpdate}:{orders:typeof initialOrders;role:Role;onUpdate:(id:string,status:string)=>void}) { return <section className="panel table-panel"><div className="table-toolbar"><div><h2 className="toolbar-title">Order management</h2><p className="toolbar-sub">Review and manage incoming customer orders.</p></div><div className="filter-group"><span className="result-count">{orders.length} orders shown</span></div></div><OrderTable orders={orders} onUpdate={onUpdate}/><div className="table-foot">Order lifecycle: Pending → Processing → Dispatched → Delivered <span>Role: {roleNames[role]}</span></div></section>; }
function OrderTable({orders,compact=false,onUpdate}:{orders:typeof initialOrders;compact?:boolean;onUpdate?:(id:string,status:string)=>void}) { const [localFilter,setLocalFilter]=useState('All'); const rows=localFilter==='All'?orders:orders.filter(o=>o.status===localFilter); return <div className="table-scroll"><table><thead><tr><th>ORDER ID</th><th>CUSTOMER</th><th>ORDER TYPE</th><th>ORDER VALUE</th><th>STATUS</th>{!compact&&<th>UPDATE</th>}</tr></thead><tbody>{rows.map(o=><tr key={o.id}><td><b className="order-id">{o.id}</b><small className="table-subline">{o.date}</small></td><td><b>{o.buyer}</b><small className="table-subline">{o.city} · {o.items}</small></td><td><span className={`type-pill ${o.type==='B2B'?'b2b':'b2c'}`}>{o.type}</span></td><td><b>{money(o.amount)}</b></td><td><Status status={o.status}/></td>{!compact&&<td><select className="action-select" value={o.status} onChange={e=>onUpdate?.(o.id,e.target.value)}><option>Pending</option><option>Processing</option><option>Dispatched</option><option>Delivered</option><option>Cancelled</option></select></td>}</tr>)}</tbody></table>{rows.length===0&&<div className="empty-state">No orders in this view.</div>}{!compact&&<div className="inline-filter"><span>Filter by status:</span><select value={localFilter} onChange={e=>setLocalFilter(e.target.value)}><option>All</option><option>Pending</option><option>Processing</option><option>Dispatched</option><option>Delivered</option></select></div>}</div>; }
function Status({status}:{status:string}) { const cls=status.toLowerCase(); return <span className={`status-pill status-${cls}`}><i/>{status}</span>; }
function Payments({role}:{role:Role}) { return <><div className="stat-grid three"><Stat label="Collected this month" value="₹18.42L" change="8.2%" positive icon={<Wallet/>} note="vs. last month"/><Stat label="Pending settlements" value="₹2.16L" change="3.1%" positive={false} icon={<CreditCard/>} note="14 transactions"/><Stat label="B2B credit outstanding" value="₹4.80L" change="5.4%" positive={false} icon={<Building2/>} note="across 8 accounts"/></div><section className="panel table-panel"><div className="table-toolbar"><div><h2 className="toolbar-title">Recent transactions</h2><p className="toolbar-sub">Payment activity and invoice references.</p></div><span className="result-count">View: {roleNames[role]}</span></div><div className="table-scroll"><table><thead><tr><th>TRANSACTION</th><th>ORDER</th><th>METHOD</th><th>GST INVOICE</th><th>AMOUNT</th><th>STATUS</th></tr></thead><tbody>{[['PAY-8041','ORD-24091','UPI','MH/26-27/00841','₹8,400','Paid'],['PAY-8040','ORD-24090','Bank transfer','MH/26-27/00840','₹12,000','Paid'],['PAY-8039','ORD-24088','B2B Credit','Pending','₹6,400','Pending'],['PAY-8038','ORD-24087','COD','MH/26-27/00838','₹1,280','Paid']].map(r=><tr key={r[0]}><td><b>{r[0]}</b></td><td>{r[1]}</td><td>{r[2]}</td><td className="muted-text">{r[3]}</td><td><b>{r[4]}</b></td><td><Status status={r[5]}/></td></tr>)}</tbody></table></div><div className="table-foot">Payment methods supported: UPI, Card, COD and B2B Credit. <span>Demo transaction data</span></div></section></>; }
function Deliveries({role,onNotify}:{role:Role;onNotify:(s:string)=>void}) { return <><div className="stat-grid three"><Stat label="Active deliveries" value={role==='driver'?'3':'28'} change="Live" positive icon={<Truck/>} note="in transit"/><Stat label="Delivered today" value="146" change="11.4%" positive icon={<Check/>} note="vs. yesterday"/><Stat label="On-time rate" value="96.8%" change="2.4%" positive icon={<Activity/>} note="this month"/></div><section className="panel table-panel"><div className="table-toolbar"><div><h2 className="toolbar-title">Delivery operations</h2><p className="toolbar-sub">Shipment status across your service locations.</p></div><span className="live-tag"><i/> LIVE TRACKING</span></div><div className="delivery-list">{[['TRK-10241','FreshMart Retail','Mumbai → Navi Mumbai','In transit','ETA 12:45 PM','🚚'],['TRK-10240','Green Basket Store','Panvel → Pune','Out for delivery','ETA 1:20 PM','🚛'],['TRK-10239','Aarav Mehta','Panvel → Kamothe','Delivered','Delivered 11:32 AM','📦'],['TRK-10238','City Kitchens','Nashik → Nashik City','Assigned','Awaiting pickup','🚚']].map(r=><div className="delivery-row" key={r[0]}><div className="delivery-emoji">{r[5]}</div><div className="delivery-info"><b>{r[0]} <span>{r[1]}</span></b><small><MapPin size={12}/>{r[2]}</small></div><div className="delivery-state"><Status status={r[3]}/><small>{r[4]}</small></div><button className="icon-btn" onClick={()=>onNotify(`Tracking details for ${r[0]}`)}><ChevronRight size={17}/></button></div>)}</div></section></>; }
function Customers() { return <section className="panel table-panel"><div className="table-toolbar"><div><h2 className="toolbar-title">Customer directory</h2><p className="toolbar-sub">Retail and business buyers on your network.</p></div><span className="result-count">248 active customers</span></div><div className="table-scroll"><table><thead><tr><th>CUSTOMER</th><th>SEGMENT</th><th>LOCATION</th><th>ORDERS</th><th>ACCOUNT STATUS</th></tr></thead><tbody>{[['FreshMart Retail','B2B','Mumbai','84','Active'],['Green Basket Store','B2B','Pune','62','Active'],['City Kitchens','B2B','Nashik','41','Active'],['Aarav Mehta','B2C','Panvel','12','Active'],['Daily Needs Market','B2B','Delhi','29','Review']].map(r=><tr key={r[0]}><td><b>{r[0]}</b><small className="table-subline">Customer since 2025</small></td><td><span className={`type-pill ${r[1].toLowerCase()}`}>{r[1]}</span></td><td>{r[2]}</td><td>{r[3]}</td><td><Status status={r[4]}/></td></tr>)}</tbody></table></div></section>; }
function AIInsights({onNotify}:{onNotify:(s:string)=>void}) { const [prompt,setPrompt]=useState(''); const [asked,setAsked]=useState(false); return <div className="ai-layout"><section className="ai-hero"><div className="ai-orb"><Sparkles size={25}/></div><div className="eyebrow">HARVESTHUB INTELLIGENCE</div><h2>Your supply chain, made smarter.</h2><p>Ask questions about stock, demand, pricing and operations. Get useful recommendations from your business data.</p><div className="ai-input"><input value={prompt} onChange={e=>setPrompt(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&prompt.trim())setAsked(true)}} placeholder="Ask: Which godown needs stock replenishment?"/><button onClick={()=>{if(prompt.trim())setAsked(true);else onNotify('Enter a question to ask the assistant')}}><Sparkles size={16}/> Ask AI</button></div>{asked&&<div className="ai-response"><b><Sparkles size={15}/> Suggested insight</b><p>Based on the sample operational data, Pune godown has onion stock below its minimum threshold. Consider transferring 150 kg from Mumbai, then review today's incoming orders before confirming the movement.</p><small>Demo response · Demo insight based on sample business data.</small></div>}</section><section className="panel suggestion-panel"><div className="panel-heading"><div><h2>Suggested questions</h2><p>Start with one of these insights</p></div></div><div className="suggestion-list">{['Which vegetables are at risk of stockout?','Compare sales across all godowns this week.','Suggest a stock transfer to reduce spoilage.','Which B2B payments are overdue?'].map(q=><button key={q} onClick={()=>{setPrompt(q);setAsked(true)}}><span><Sparkles size={15}/>{q}</span><ChevronRight size={16}/></button>)}</div></section></div>; }
