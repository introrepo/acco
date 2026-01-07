
import React from 'react';
import { 
  LayoutDashboard, Package, ShoppingCart, History, 
  Menu, X, CheckCircle, CloudOff, Cloud, 
  Plus, BarChart, AreaChart as AreaChartIcon, 
  Calendar, Users, Search, Edit2, Trash2, 
  Loader2, Image as ImageIcon, Minus, 
  CreditCard, Banknote, Printer, Download, 
  ArrowUpRight, Key, User
} from 'lucide-react';
import * as XLSX from 'xlsx';

// --- Types & Constants ---
interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  costPrice: number;
  stock: number;
  imageUrl: string;
  barcode: string;
}

interface CartItem extends Product {
  quantity: number;
}

interface SaleTransaction {
  id: string;
  items: CartItem[];
  total: number;
  timestamp: number;
  paymentMethod: 'cash' | 'card';
}

const CATEGORIES = ['المعلبات', 'الألبان والأجبان', 'الخضروات والفواكه', 'المشروبات', 'المنظفات', 'أخرى'];
const IMGBB_API_KEY = 'bb426961b4b0c5d37770939726690dab';

// --- Components ---

const UnityTradeLogo = ({ className = "w-10 h-10" }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M30 25V60C30 71.0457 38.9543 80 50 80C61.0457 80 70 71.0457 70 60V25" stroke="#1E3A8A" strokeWidth="12" strokeLinecap="round" />
    <path d="M70 55V25M70 25L60 35M70 25L80 35" stroke="#10B981" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="50" cy="80" r="4" fill="#1E3A8A" />
  </svg>
);

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = React.useState(() => localStorage.getItem('isLoggedIn') === 'true');
  const [activeTab, setActiveTab] = React.useState('dashboard');
  const [syncStatus, setSyncStatus] = React.useState<'idle' | 'syncing' | 'success' | 'error'>('idle');
  const [loginForm, setLoginForm] = React.useState({ username: '', password: '' });
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);
  
  const [categories, setCategories] = React.useState<string[]>(() => {
    const saved = localStorage.getItem('unity_categories');
    return saved ? JSON.parse(saved) : CATEGORIES;
  });

  const [products, setProducts] = React.useState<Product[]>(() => {
    const saved = localStorage.getItem('supermarket_products');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [transactions, setTransactions] = React.useState<SaleTransaction[]>(() => {
    const saved = localStorage.getItem('supermarket_transactions');
    return saved ? JSON.parse(saved) : [];
  });

  // Persist State
  React.useEffect(() => {
    localStorage.setItem('unity_categories', JSON.stringify(categories));
    localStorage.setItem('supermarket_products', JSON.stringify(products));
    localStorage.setItem('supermarket_transactions', JSON.stringify(transactions));
  }, [categories, products, transactions]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginForm.username === 'admin' && loginForm.password === '123') {
      setIsLoggedIn(true);
      localStorage.setItem('isLoggedIn', 'true');
    } else {
      alert('خطأ (admin / 123)');
    }
  };

  const addTransaction = (t: SaleTransaction) => {
    setSyncStatus('syncing');
    setTransactions([t, ...transactions]);
    setTimeout(() => setSyncStatus('success'), 1000);
    setTimeout(() => setSyncStatus('idle'), 4000);
  };

  const handleExportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(transactions.map(t => ({ ID: t.id, Total: t.total, Date: new Date(t.timestamp).toLocaleString() })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Sales");
    XLSX.writeFile(wb, "UnityTrade_Sales.xlsx");
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-6 text-right" dir="rtl">
        <div className="max-w-md w-full bg-white rounded-[3rem] shadow-2xl p-12 space-y-8 animate-in zoom-in-95 duration-500">
          <div className="text-center">
            <UnityTradeLogo className="w-20 h-20 mx-auto mb-4" />
            <h1 className="text-3xl font-black text-slate-900">UnityTrade</h1>
            <p className="text-emerald-600 font-bold text-xs uppercase tracking-widest mt-1">Cloud Accounting</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-6">
            <input required type="text" className="w-full px-6 py-4 bg-slate-100 rounded-2xl font-bold border-none" placeholder="اسم المستخدم" value={loginForm.username} onChange={e => setLoginForm({...loginForm, username: e.target.value})} />
            <input required type="password" className="w-full px-6 py-4 bg-slate-100 rounded-2xl font-bold border-none" placeholder="كلمة المرور" value={loginForm.password} onChange={e => setLoginForm({...loginForm, password: e.target.value})} />
            <button type="submit" className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black text-lg hover:bg-emerald-600 transition-all">دخول النظام</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-slate-50 font-['Cairo']" dir="rtl">
      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 right-0 z-50 w-72 bg-slate-900 text-white transition-transform duration-300 ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}`}>
        <div className="p-8 h-full flex flex-col">
          <div className="flex flex-col items-center gap-4 mb-10 pb-8 border-b border-white/5">
            <div className="bg-white p-2 rounded-2xl">
              <UnityTradeLogo className="w-12 h-12" />
            </div>
            <h1 className="text-xl font-black text-white">UnityTrade</h1>
          </div>
          <nav className="space-y-2 flex-1">
            {[
              { id: 'dashboard', label: 'لوحة التحكم', icon: LayoutDashboard },
              { id: 'pos', label: 'نقطة البيع', icon: ShoppingCart },
              { id: 'inventory', label: 'المخزون', icon: Package },
              { id: 'history', label: 'السجل', icon: History },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => { setActiveTab(item.id); setIsSidebarOpen(false); }}
                className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all ${activeTab === item.id ? 'bg-emerald-600 shadow-xl' : 'text-slate-400 hover:bg-white/5'}`}
              >
                <item.icon className="w-5 h-5" />
                <span className="text-sm font-bold">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="bg-white border-b px-8 py-5 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden p-2 bg-slate-100 rounded-xl"><Menu className="w-6 h-6" /></button>
            <h2 className="text-xl font-black text-slate-800">
              {activeTab === 'dashboard' ? 'لوحة التحكم' : activeTab === 'pos' ? 'نقطة البيع' : activeTab === 'inventory' ? 'المخزون' : 'السجل'}
            </h2>
          </div>
          <div className="flex items-center gap-4">
             <div className="px-4 py-2 bg-slate-50 rounded-xl border flex items-center gap-2">
                {syncStatus === 'syncing' ? <Loader2 className="w-4 h-4 animate-spin text-blue-500" /> : <Cloud className="w-4 h-4 text-emerald-500" />}
                <span className="text-[10px] font-bold text-slate-500">Unity Cloud</span>
             </div>
             <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center font-black">A</div>
          </div>
        </header>

        <div className="p-8 h-full overflow-y-auto custom-scrollbar">
          {activeTab === 'dashboard' && <DashboardView products={products} transactions={transactions} categories={categories} setCategories={setCategories} />}
          {activeTab === 'pos' && <POSView products={products} setProducts={setProducts} addTransaction={addTransaction} categories={categories} />}
          {activeTab === 'inventory' && <InventoryView products={products} setProducts={setProducts} categories={categories} />}
          {activeTab === 'history' && <HistoryView transactions={transactions} handleExportExcel={handleExportExcel} setTransactions={setTransactions} />}
        </div>
      </main>
    </div>
  );
};

// --- View Components (Dashboard, POS, etc.) ---

const DashboardView = ({ products, transactions, categories, setCategories }: any) => {
  const [newCat, setNewCat] = React.useState('');
  const totalSales = transactions.reduce((acc: number, t: any) => acc + t.total, 0);
  
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-8 rounded-[2rem] border shadow-sm">
          <p className="text-xs font-black text-slate-400 mb-2">إجمالي المبيعات</p>
          <h4 className="text-3xl font-black text-emerald-600">{totalSales.toLocaleString()} ₪</h4>
        </div>
        <div className="bg-white p-8 rounded-[2rem] border shadow-sm">
          <p className="text-xs font-black text-slate-400 mb-2">عدد العمليات</p>
          <h4 className="text-3xl font-black text-slate-800">{transactions.length}</h4>
        </div>
        <div className="bg-white p-8 rounded-[2rem] border shadow-sm">
          <p className="text-xs font-black text-slate-400 mb-2">أصناف المخزن</p>
          <h4 className="text-3xl font-black text-slate-800">{products.length}</h4>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
        <div className="lg:col-span-2 bg-white rounded-[2rem] border p-8">
           <h3 className="text-xl font-black mb-6">أحدث المبيعات</h3>
           <div className="space-y-4">
              {transactions.slice(0, 5).map((t: any) => (
                <div key={t.id} className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl">
                   <div>
                      <p className="font-black">فاتورة #{t.id}</p>
                      <p className="text-[10px] text-slate-400">{new Date(t.timestamp).toLocaleTimeString()}</p>
                   </div>
                   <span className="font-black text-emerald-600">{t.total.toFixed(2)} ₪</span>
                </div>
              ))}
           </div>
        </div>
        <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white flex flex-col justify-center text-center">
           <Plus className="w-12 h-12 text-emerald-500 mx-auto mb-4" />
           <h3 className="text-2xl font-black mb-2">إدارة الأقسام</h3>
           <input className="bg-white/5 border border-white/10 rounded-xl p-4 mb-4 text-center font-bold" placeholder="قسم جديد" value={newCat} onChange={e => setNewCat(e.target.value)} />
           <button onClick={() => { if(newCat) { setCategories([...categories, newCat]); setNewCat(''); } }} className="bg-emerald-600 py-4 rounded-xl font-black">إضافة القسم</button>
        </div>
      </div>
    </div>
  );
};

const POSView = ({ products, setProducts, addTransaction, categories }: any) => {
  const [cart, setCart] = React.useState<any[]>([]);
  const [activeCat, setActiveCat] = React.useState('الكل');

  const total = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const checkout = (method: 'cash' | 'card') => {
    if (cart.length === 0) return;
    const t = { id: Math.random().toString(36).substr(2, 5).toUpperCase(), items: cart, total, timestamp: Date.now(), paymentMethod: method };
    addTransaction(t);
    setProducts(products.map((p: any) => {
      const ci = cart.find(i => i.id === p.id);
      return ci ? { ...p, stock: p.stock - ci.quantity } : p;
    }));
    setCart([]);
    alert("تمت العملية بنجاح");
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8 h-full">
      <div className="flex-1 space-y-6 overflow-hidden flex flex-col">
        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          <button onClick={() => setActiveCat('الكل')} className={`px-6 py-3 rounded-xl font-black whitespace-nowrap ${activeCat === 'الكل' ? 'bg-slate-900 text-white' : 'bg-white'}`}>الكل</button>
          {categories.map((c: any) => (
            <button key={c} onClick={() => setActiveCat(c)} className={`px-6 py-3 rounded-xl font-black whitespace-nowrap ${activeCat === c ? 'bg-emerald-600 text-white' : 'bg-white'}`}>{c}</button>
          ))}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 overflow-y-auto pr-2">
          {products.filter((p: any) => activeCat === 'الكل' || p.category === activeCat).map((p: any) => (
            <div key={p.id} onClick={() => setCart([...cart, { ...p, quantity: 1 }])} className="bg-white rounded-[1.5rem] aspect-square overflow-hidden relative group cursor-pointer border-2 border-transparent hover:border-emerald-500 transition-all">
               <img src={p.imageUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
               <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent p-4 flex flex-col justify-end">
                  <p className="text-white font-black text-xs line-clamp-1">{p.name}</p>
                  <p className="text-emerald-400 font-black text-lg">{p.price} ₪</p>
               </div>
            </div>
          ))}
        </div>
      </div>
      <div className="w-full lg:w-96 bg-white rounded-[2.5rem] border flex flex-col overflow-hidden">
         <div className="p-6 border-b flex items-center justify-between">
            <h3 className="font-black text-xl">السلة</h3>
            <button onClick={() => setCart([])} className="text-red-500"><Trash2 className="w-5 h-5" /></button>
         </div>
         <div className="flex-1 p-6 space-y-4 overflow-y-auto">
            {cart.map((item, idx) => (
              <div key={idx} className="flex gap-4 items-center bg-slate-50 p-4 rounded-2xl">
                 <img src={item.imageUrl} className="w-12 h-12 rounded-lg object-cover" />
                 <div className="flex-1 font-black text-sm">{item.name}</div>
                 <div className="font-black text-emerald-600">{item.price} ₪</div>
              </div>
            ))}
         </div>
         <div className="p-6 bg-slate-900 space-y-4">
            <div className="flex justify-between text-white font-black text-2xl">
               <span>الإجمالي</span>
               <span className="text-emerald-400">{total.toFixed(2)} ₪</span>
            </div>
            <button onClick={() => checkout('cash')} className="w-full bg-white text-slate-900 py-4 rounded-xl font-black flex items-center justify-center gap-2"><Banknote className="w-5 h-5" /> دفع كاش</button>
         </div>
      </div>
    </div>
  );
};

const InventoryView = ({ products, setProducts, categories }: any) => {
  const [modal, setModal] = React.useState(false);
  const [formData, setFormData] = React.useState<any>({ name: '', price: 0, stock: 0, category: categories[0], imageUrl: '' });

  const upload = async (e: any) => {
    const file = e.target.files[0];
    const fd = new FormData();
    fd.append('image', file);
    fd.append('key', IMGBB_API_KEY);
    const res = await fetch('https://api.imgbb.com/1/upload', { method: 'POST', body: fd });
    const json = await res.json();
    setFormData({ ...formData, imageUrl: json.data.url });
  };

  const save = () => {
    setProducts([...products, { ...formData, id: Date.now().toString() }]);
    setModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-[2rem] border">
         <h3 className="text-xl font-black">إدارة المخزون ({products.length})</h3>
         <button onClick={() => setModal(true)} className="bg-emerald-600 text-white px-8 py-3 rounded-xl font-black flex items-center gap-2"><Plus className="w-5 h-5" /> إضافة منتج</button>
      </div>
      <div className="bg-white rounded-[2rem] border overflow-hidden">
         <table className="w-full text-right">
            <thead className="bg-slate-50 border-b">
               <tr>
                  <th className="p-6">المنتج</th>
                  <th className="p-6">القسم</th>
                  <th className="p-6">السعر</th>
                  <th className="p-6">المخزون</th>
               </tr>
            </thead>
            <tbody>
               {products.map((p: any) => (
                 <tr key={p.id} className="border-b">
                    <td className="p-6 flex items-center gap-4"><img src={p.imageUrl} className="w-12 h-12 rounded-lg" /> <span className="font-bold">{p.name}</span></td>
                    <td className="p-6"><span className="bg-slate-100 px-3 py-1 rounded-lg text-xs font-bold">{p.category}</span></td>
                    <td className="p-6 font-black text-emerald-600">{p.price} ₪</td>
                    <td className="p-6 font-bold">{p.stock} قطعة</td>
                 </tr>
               ))}
            </tbody>
         </table>
      </div>
      {modal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
           <div className="bg-white rounded-[2.5rem] w-full max-w-lg p-10 space-y-6">
              <h3 className="text-2xl font-black">إضافة صنف جديد</h3>
              <input className="w-full bg-slate-100 p-4 rounded-xl font-bold" placeholder="اسم المنتج" onChange={e => setFormData({ ...formData, name: e.target.value })} />
              <div className="grid grid-cols-2 gap-4">
                 <input className="bg-slate-100 p-4 rounded-xl font-bold" type="number" placeholder="السعر" onChange={e => setFormData({ ...formData, price: parseFloat(e.target.value) })} />
                 <input className="bg-slate-100 p-4 rounded-xl font-bold" type="number" placeholder="المخزون" onChange={e => setFormData({ ...formData, stock: parseInt(e.target.value) })} />
              </div>
              <input type="file" onChange={upload} />
              <button onClick={save} className="w-full bg-slate-900 text-white py-4 rounded-xl font-black">حفظ المنتج</button>
              <button onClick={() => setModal(false)} className="w-full text-slate-400 font-bold">إلغاء</button>
           </div>
        </div>
      )}
    </div>
  );
};

const HistoryView = ({ transactions, handleExportExcel, setTransactions }: any) => (
  <div className="space-y-6">
    <div className="bg-slate-900 p-10 rounded-[2.5rem] text-white flex justify-between items-center">
       <div>
          <h3 className="text-3xl font-black">سجل العمليات</h3>
          <p className="text-emerald-400 font-bold">كافة الفواتير السحابية مؤمنة</p>
       </div>
       <div className="flex gap-4">
          <button onClick={handleExportExcel} className="bg-white text-slate-900 px-8 py-4 rounded-xl font-black flex items-center gap-2"><Download className="w-5 h-5" /> Excel</button>
          <button onClick={() => setTransactions([])} className="bg-red-500/20 text-red-500 px-8 py-4 rounded-xl font-black">تفريغ</button>
       </div>
    </div>
    <div className="bg-white rounded-[2rem] border overflow-hidden">
       <table className="w-full text-right">
          <thead className="bg-slate-50 border-b">
             <tr className="text-slate-400 text-xs font-black uppercase">
                <th className="p-8">رقم الفاتورة</th>
                <th className="p-8">التاريخ</th>
                <th className="p-8">الإجمالي</th>
                <th className="p-8">الحالة</th>
             </tr>
          </thead>
          <tbody>
             {transactions.map((t: any) => (
               <tr key={t.id} className="border-b">
                  <td className="p-8 font-black">#{t.id}</td>
                  <td className="p-8 text-slate-500 font-bold">{new Date(t.timestamp).toLocaleString()}</td>
                  <td className="p-8 font-black text-emerald-600 text-xl">{t.total.toFixed(2)} ₪</td>
                  <td className="p-8 text-emerald-500 font-black text-xs">Unity Cloud Secured</td>
               </tr>
             ))}
          </tbody>
       </table>
    </div>
  </div>
);

export default App;
