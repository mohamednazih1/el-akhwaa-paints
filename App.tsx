import React, { useState, useEffect, useMemo } from 'react';
import { 
  Plus, Search, ShoppingCart, Package, Wallet, 
  FileText, Trash2, Printer, Share2, ArrowRightLeft, 
  Menu, X, TrendingUp, AlertTriangle, Save 
} from 'lucide-react';

/**
 * نظام محمد نزيه المحاسبي المتكامل - 2026
 * نظام مخصص للعمل على الهاتف مع مزامنة سحابية
 */

// --- الأنواع والواجهات (Interfaces) ---
interface Item {
  id: string;
  name: string;
  quantity: number;
  purchasePrice: number;
  salePrice: number;
  supplier: string;
  minLimit: number;
}

interface InvoiceItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  total: number;
  note: string;
}

interface Invoice {
  id: string;
  invoiceNumber: number;
  date: string;
  time: string;
  partyName: string; // عميل أو مورد
  partyPhone: string;
  type: 'Sale' | 'Purchase' | 'Return_Sale' | 'Return_Purchase';
  paymentMode: 'Cash' | 'Credit';
  walletType: 'PhysicalCash' | 'VodafoneCash' | 'InstaPay';
  items: InvoiceItem[];
  subTotal: number;
  discount: number;
  taxPercent: number;
  otherFees: number;
  otherFeesNote: string;
  grandTotal: number;
  paidAmount: number;
  remainingAmount: number;
  notes: string;
}

const MohamedNazihAccounting = () => {
  // --- حالات النظام (State) ---
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [inventory, setInventory] = useState<Item[]>([]);
  const [wallets, setWallets] = useState({
    PhysicalCash: 0,
    VodafoneCash: 0,
    InstaPay: 0
  });

  // --- منطق الحسابات التلقائي ---
  const totals = useMemo(() => {
    const sales = invoices.filter(i => i.type === 'Sale').reduce((a, b) => a + b.grandTotal, 0);
    const purchases = invoices.filter(i => i.type === 'Purchase').reduce((a, b) => a + b.grandTotal, 0);
    return { sales, purchases, profit: sales - purchases };
  }, [invoices]);

  // --- دالة حفظ الفاتورة (القلب النابض للنظام) ---
  const saveInvoice = (newInvoice: Invoice) => {
    // 1. تحديث المخزون
    const updatedInventory = [...inventory];
    newInvoice.items.forEach(invItem => {
      const stockIndex = updatedInventory.findIndex(i => i.id === invItem.id);
      if (stockIndex > -1) {
        if (newInvoice.type === 'Sale' || newInvoice.type === 'Return_Purchase') {
          updatedInventory[stockIndex].quantity -= invItem.quantity;
        } else {
          updatedInventory[stockIndex].quantity += invItem.quantity;
        }
      }
    });

    // 2. تحديث الخزينة (الدرج المختار)
    const updatedWallets = { ...wallets };
    const amountEffect = newInvoice.paidAmount;
    if (newInvoice.type === 'Sale' || newInvoice.type === 'Return_Purchase') {
      updatedWallets[newInvoice.walletType] += amountEffect;
    } else {
      updatedWallets[newInvoice.walletType] -= amountEffect;
    }

    setInvoices([newInvoice, ...invoices]);
    setInventory(updatedInventory);
    setWallets(updatedWallets);
    setActiveTab('sales'); // العودة للقائمة
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row" dir="rtl">
      
      {/* Sidebar - القائمة الجانبية */}
      <div className={`fixed inset-y-0 right-0 z-50 w-64 bg-slate-900 text-white transform ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'} transition-transform duration-300 md:relative md:translate-x-0`}>
        <div className="p-6 border-b border-slate-800">
          <h1 className="text-xl font-bold text-blue-400 text-center uppercase tracking-wider">Mohamed Nazih</h1>
          <p className="text-[10px] text-gray-400 text-center mt-1">Smart Accounting System v1.0</p>
        </div>
        
        <nav className="p-4 space-y-1">
          <NavItem icon={<ShoppingCart size={20}/>} label="فواتير المبيعات" active={activeTab === 'sales'} onClick={() => setActiveTab('sales')} />
          <NavItem icon={<Package size={20}/>} label="المشتريات" active={activeTab === 'purchases'} onClick={() => setActiveTab('purchases')} />
          <NavItem icon={<ArrowRightLeft size={20}/>} label="قبض / صرف" active={activeTab === 'transactions'} onClick={() => setActiveTab('transactions')} />
          <NavItem icon={<Users size={20}/>} label="كشف الحساب" active={activeTab === 'accounts'} onClick={() => setActiveTab('accounts')} />
          <div className="pt-4 pb-2 text-xs text-gray-500 px-4">المخازن والتقارير</div>
          <NavItem icon={<TrendingUp size={20}/>} label="حركة الأصناف" active={activeTab === 'inventory'} onClick={() => setActiveTab('inventory')} />
          <NavItem icon={<Wallet size={20}/>} label="الخزينة" active={activeTab === 'treasury'} onClick={() => setActiveTab('treasury')} />
          <NavItem icon={<FileText size={20}/>} label="الأرباح والخسائر" active={activeTab === 'profits'} onClick={() => setActiveTab('profits')} />
        </nav>
      </div>

      {/* Main Content - المحتوى الرئيسي */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        
        {/* Top Header - البار العلوي */}
        <header className="h-16 bg-white border-b flex items-center justify-between px-4 md:px-8 shrink-0">
          <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="md:hidden p-2 hover:bg-gray-100 rounded-full">
            {isSidebarOpen ? <X /> : <Menu />}
          </button>
          
          <div className="flex gap-2 md:gap-6 overflow-x-auto no-scrollbar">
            <WalletBadge label="الدرج" value={wallets.PhysicalCash} color="text-green-600" />
            <WalletBadge label="فودافون" value={wallets.VodafoneCash} color="text-red-600" />
            <WalletBadge label="إنستاباي" value={wallets.InstaPay} color="text-blue-600" />
          </div>
        </header>

        {/* Content Area - مساحة العمل */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 relative">
          
          {activeTab === 'sales' && (
            <section>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-black text-slate-800 underline decoration-blue-500 decoration-4">فواتير المبيعات</h2>
                <div className="text-sm text-gray-500">اليوم: {new Date().toLocaleDateString('ar-EG')}</div>
              </div>

              {/* الجدول الاحترافي */}
              <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
                <table className="w-full text-right">
                  <thead className="bg-slate-50 border-b">
                    <tr>
                      <th className="p-4 text-slate-600 font-bold uppercase text-sm">رقم الفاتورة</th>
                      <th className="p-4 text-slate-600 font-bold uppercase text-sm">التاريخ والوقت</th>
                      <th className="p-4 text-slate-600 font-bold uppercase text-sm">اسم العميل</th>
                      <th className="p-4 text-slate-600 font-bold uppercase text-sm">المبلغ الإجمالي</th>
                      <th className="p-4 text-slate-600 font-bold uppercase text-sm">الحالة</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoices.filter(i => i.type === 'Sale').length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-20 text-center text-gray-400">
                          <ShoppingCart size={48} className="mx-auto mb-4 opacity-20" />
                          لا توجد مبيعات مسجلة حتى الآن
                        </td>
                      </tr>
                    ) : (
                      invoices.map(inv => (
                        <tr key={inv.id} className="hover:bg-blue-50 border-b transition-colors cursor-pointer">
                          <td className="p-4 font-bold text-blue-600">#{inv.invoiceNumber}</td>
                          <td className="p-4 text-gray-600 text-xs">{inv.date} | {inv.time}</td>
                          <td className="p-4 font-medium">{inv.partyName}</td>
                          <td className="p-4 font-black">{inv.grandTotal.toLocaleString()} ج.م</td>
                          <td className="p-4">
                            <span className={`px-3 py-1 rounded-full text-[10px] font-bold ${inv.paymentMode === 'Cash' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                              {inv.paymentMode === 'Cash' ? 'نقدي' : 'آجل'}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* زر الإضافة العائم للموبايل */}
              <button 
                className="fixed bottom-6 left-6 w-16 h-16 bg-blue-600 text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-40"
                onClick={() => setActiveTab('new_invoice')}
              >
                <Plus size={32} strokeWidth={3} />
              </button>
            </section>
          )}

          {activeTab === 'new_invoice' && (
            <InvoiceForm onSave={saveInvoice} onCancel={() => setActiveTab('sales')} inventory={inventory} />
          )}

        </main>
      </div>
    </div>
  );
};

// --- مكونات صغيرة متكررة ---

const NavItem = ({ icon, label, active, onClick }: any) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center p-3 rounded-xl transition-all ${active ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-400 hover:bg-slate-800 hover:text-white'}`}
  >
    <span className="ml-3">{icon}</span>
    <span className="font-medium text-sm">{label}</span>
  </button>
);

const WalletBadge = ({ label, value, color }: any) => (
  <div className="flex items-center bg-gray-50 px-3 py-1.5 rounded-lg border shrink-0">
    <div className={`w-2 h-2 rounded-full ml-2 bg-current ${color}`}></div>
    <span className="text-[10px] text-gray-500 ml-2">{label}:</span>
    <span className={`text-xs font-bold ${color}`}>{value.toLocaleString()} ج.م</span>
  </div>
);

// --- مكون إنشاء الفاتورة الاحترافي ---
const InvoiceForm = ({ onSave, onCancel, inventory }: any) => {
  const [formData, setFormData] = useState<Partial<Invoice>>({
    invoiceNumber: Math.floor(Math.random() * 10000), // ترقيم تلقائي افتراضي
    date: new Date().toLocaleDateString('ar-EG'),
    time: new Date().toLocaleTimeString('ar-EG'),
    partyName: '',
    partyPhone: '',
    type: 'Sale',
    paymentMode: 'Cash',
    walletType: 'PhysicalCash',
    items: [],
    discount: 0,
    taxPercent: 0,
    otherFees: 0,
    notes: ''
  });

  const [currentItem, setCurrentItem] = useState({ name: '', quantity: 1, price: 0, note: '' });

  const addItem = () => {
    if (!currentItem.name) return;
    const newItem: InvoiceItem = {
      id: Math.random().toString(),
      name: currentItem.name,
      quantity: currentItem.quantity,
      price: currentItem.price,
      total: currentItem.quantity * currentItem.price,
      note: currentItem.note
    };
    setFormData({ ...formData, items: [...(formData.items || []), newItem] });
    setCurrentItem({ name: '', quantity: 1, price: 0, note: '' });
  };

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden border">
      <div className="bg-slate-900 p-6 text-white flex justify-between items-center">
        <h3 className="text-xl font-bold">إنشاء فاتورة جديدة</h3>
        <button onClick={onCancel} className="p-2 hover:bg-slate-800 rounded-full"><X /></button>
      </div>

      <div className="p-6 space-y-6">
        {/* معلومات العميل */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-gray-50 p-4 rounded-2xl border border-dashed border-gray-300">
          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1">اسم العميل / المورد</label>
            <input 
              type="text" 
              className="w-full p-2 border rounded-lg focus:ring-2 ring-blue-500 outline-none"
              value={formData.partyName}
              onChange={(e) => setFormData({...formData, partyName: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1">رقم الهاتف</label>
            <input 
              type="tel" 
              className="w-full p-2 border rounded-lg focus:ring-2 ring-blue-500 outline-none"
              value={formData.partyPhone}
              onChange={(e) => setFormData({...formData, partyPhone: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1">طريقة الدفع</label>
            <div className="flex bg-white border rounded-lg overflow-hidden">
              <button 
                onClick={() => setFormData({...formData, paymentMode: 'Cash'})}
                className={`flex-1 py-2 text-xs font-bold ${formData.paymentMode === 'Cash' ? 'bg-green-600 text-white' : 'text-gray-600'}`}
              >نقدي</button>
              <button 
                onClick={() => setFormData({...formData, paymentMode: 'Credit'})}
                className={`flex-1 py-2 text-xs font-bold ${formData.paymentMode === 'Credit' ? 'bg-red-600 text-white' : 'text-gray-600'}`}
              >آجل</button>
            </div>
          </div>
        </div>

        {/* إضافة صنف */}
        <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100">
          <p className="text-xs font-black text-blue-600 mb-3 flex items-center">
            <Package size={14} className="ml-1" /> إضافة أصناف للفاتورة
          </p>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <input 
              placeholder="اسم الصنف" 
              className="col-span-2 p-2 border rounded-lg text-sm outline-none focus:border-blue-500"
              value={currentItem.name}
              onChange={(e) => setCurrentItem({...currentItem, name: e.target.value})}
            />
            <input 
              type="number" 
              placeholder="الكمية" 
              className="p-2 border rounded-lg text-sm outline-none"
              value={currentItem.quantity}
              onChange={(e) => setCurrentItem({...currentItem, quantity: Number(e.target.value)})}
            />
            <input 
              type="number" 
              placeholder="السعر" 
              className="p-2 border rounded-lg text-sm outline-none"
              value={currentItem.price}
              onChange={(e) => setCurrentItem({...currentItem, price: Number(e.target.value)})}
            />
            <button 
              onClick={addItem}
              className="bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 active:scale-95 transition-all"
            >إضافة (+)</button>
          </div>
        </div>

        {/* قائمة الأصناف المضافة */}
        <div className="border rounded-2xl overflow-hidden">
          <table className="w-full text-right text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3">الصنف</th>
                <th className="p-3">الكمية</th>
                <th className="p-3">السعر</th>
                <th className="p-3">الإجمالي</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {formData.items?.map((item, idx) => (
                <tr key={idx} className="border-t">
                  <td className="p-3 font-medium">{item.name}</td>
                  <td className="p-3">{item.quantity}</td>
                  <td className="p-3">{item.price} ج.م</td>
                  <td className="p-3 font-bold">{item.total} ج.م</td>
                  <td className="p-3 text-red-500 cursor-pointer hover:scale-125 transition-transform">
                    <Trash2 size={16} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* الحسابات الختامية */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t">
          <div className="space-y-3">
            <label className="block text-xs font-bold text-gray-500">ملاحظات الفاتورة</label>
            <textarea 
              className="w-full p-3 border rounded-xl text-sm h-24 outline-none focus:border-blue-500"
              placeholder="اكتب أي ملاحظات إضافية هنا..."
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
            />
          </div>
          
          <div className="bg-slate-50 p-4 rounded-2xl space-y-3">
            <div className="flex justify-between font-bold text-gray-600">
              <span>الإجمالي الفرعي:</span>
              <span>{formData.items?.reduce((a, b) => a + b.total, 0)} ج.م</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">خصم مادي:</span>
              <input 
                type="number" 
                className="w-24 p-1 border rounded text-center text-sm"
                value={formData.discount}
                onChange={(e) => setFormData({...formData, discount: Number(e.target.value)})}
              />
            </div>
            <div className="flex justify-between items-center text-xl font-black text-blue-700 pt-3 border-t border-blue-200">
              <span>الصافي النهائي:</span>
              <span>
                {(formData.items?.reduce((a, b) => a + b.total, 0) || 0) - (formData.discount || 0)} ج.م
              </span>
            </div>
            <button 
              onClick={() => onSave(formData as Invoice)}
              className="w-full bg-green-600 text-white py-4 rounded-xl font-black text-lg shadow-lg hover:bg-green-700 mt-4 flex items-center justify-center gap-2"
            >
              <Save size={24} /> حفظ الفاتورة (F10)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MohamedNazihAccounting;
