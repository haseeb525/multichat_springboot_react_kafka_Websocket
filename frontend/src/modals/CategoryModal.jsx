const CategoryModal = ({ isOpen, onClose, onSelect }) => {
  if (!isOpen) return null;

  const categories = [
    { id: 'TECH', name: 'Technical Support', desc: 'Server, runtime, and deployment bugs.', icon: '⚙︎', color: 'hover:border-indigo-500 hover:bg-indigo-50/30' },
    { id: 'BILLING', name: 'Billing & Invoices', desc: 'Subscriptions, upgrades, and payment histories.', icon: '💳', color: 'hover:border-emerald-500 hover:bg-emerald-50/30' },
    { id: 'ACCOUNT', name: 'Account & Security', desc: 'Access control, passwords, and profile credentials.', icon: '🔒︎', color: 'hover:border-amber-500 hover:bg-amber-50/30' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-slate-100 animate-in fade-in zoom-in duration-200">
        
        {/* Modal Header */}
        <div className="p-5 border-b border-gray-100 flex justify-between items-center">
          <div>
            <h3 className="text-base font-bold text-gray-900">Select Support Department</h3>
            <p className="text-xs text-gray-500 mt-0.5">Your ticket will be routed to specific specialists.</p>
          </div>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-50"
          >
            ✕
          </button>
        </div>

        {/* Categories Body */}
        <div className="p-5 space-y-3">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => onSelect(cat.id)}
              className={`w-full text-left p-4 border border-gray-200 rounded-xl flex items-start space-x-3 transition-all duration-200 group ${cat.color}`}
            >
              <span className="text-2xl p-1 bg-gray-50 rounded-lg group-hover:scale-110 transition-transform">
                {cat.icon}
              </span>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-bold text-gray-800 group-hover:text-slate-900">{cat.name}</h4>
                <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{cat.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CategoryModal;