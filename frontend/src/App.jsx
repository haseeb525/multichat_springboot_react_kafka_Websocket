import { useAuth } from './hooks/useAuth';
import { useChat } from './hooks/useChat';
import AuthPage from './pages/AuthPage';
import CustomerPage from './pages/CustomerPage';
import AgentPage from './pages/AgentPage';

function App() {
  const auth = useAuth();
  const chat = useChat(auth.user);

  if (auth.loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center space-y-3 text-white">
        <svg className="animate-spin h-8 w-8 text-indigo-500" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">Verifying Active Secure Sessions...</p>
      </div>
    );
  }

  if (!auth.user) {
    return (
      <AuthPage 
        authHook={auth} 
        onAuthSuccess={() => console.log("User session authenticated.")} 
      />
    );
  }

  // 🚀 RBAC Safety Upgrade: Spring Security standard 'ROLE_' aur lowercase/uppercase dono ko target karo
  const rawRole = auth.user.role ? auth.user.role.toUpperCase() : '';
  const isAgent = rawRole.includes('RESPONDER') || rawRole.includes('AGENT');

  if (isAgent) {
    return (
      <AgentPage 
        user={auth.user} 
        logout={auth.logout} 
        chatHook={chat} 
      />
    );
  }

  // Defualt fall-back to Customer Workspace if role doesn't explicitly match agent
  return (
    <CustomerPage 
      user={auth.user} 
      logout={auth.logout} 
      chatHook={chat} 
    />
  );
}

export default App;