import { useState } from 'react';
import Input from '../components/Input';
import Button from '../components/Button';

const AuthPage = ({ onAuthSuccess, authHook }) => {
  const { login, signup, loading, error } = authHook;
  const [isLoginTab, setIsLoginTab] = useState(true);
  
  // Form State
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    role: 'CUSTOMER', // Default role
  });
  
  const [validationError, setValidationError] = useState('');

  // Handle Input Changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setValidationError(''); // Clear error on typing
  };

  // Form Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');

    if (!formData.email || !formData.password) {
      setValidationError('Email and password are required!');
      return;
    }

    try {
      if (isLoginTab) {
        // Execute Login
        const loggedInUser = await login({
          email: formData.email,
          password: formData.password,
        });
        onAuthSuccess(loggedInUser);
      } else {
        // Execute Signup
        if (!formData.name) {
          setValidationError('Name is required for signup!');
          return;
        }
        await signup(formData);
        // Automatically switch to login tab after successful registration
        setIsLoginTab(true);
        setFormData((prev) => ({ ...prev, password: '' })); // clear password for safety
      }
    } catch {
      // Errors are already handled and stored inside the useAuth hook state
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-gray-100">
        
        {/* Header / Brand */}
        <div className="bg-indigo-600 px-6 py-8 text-center text-white">
          <h1 className="text-2xl font-bold tracking-tight">MultiChat Support</h1>
          <p className="text-indigo-100 text-xs mt-1">Real-time Customer Operations Portal</p>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-gray-200 bg-gray-50">
          <button
            type="button"
            className={`w-1/2 py-3 text-sm font-semibold text-center transition-colors ${
              isLoginTab 
                ? 'bg-white text-indigo-600 border-b-2 border-indigo-600' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => { setIsLoginTab(true); setValidationError(''); }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`w-1/2 py-3 text-sm font-semibold text-center transition-colors ${
              !isLoginTab 
                ? 'bg-white text-indigo-600 border-b-2 border-indigo-600' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => { setIsLoginTab(false); setValidationError(''); }}
          >
            Register
          </button>
        </div>

        {/* Auth Form Box */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {/* Global Hook Error or Local Validation Error Display */}
          {(error || validationError) && (
            <div className="p-3 bg-red-50 border-l-4 border-red-500 rounded text-xs text-red-700 font-medium">
              {validationError || error}
            </div>
          )}

          {/* Full Name (Only for Signup) */}
          {!isLoginTab && (
            <Input
              label="Full Name"
              name="name"
              placeholder="John Doe"
              value={formData.name}
              onChange={handleChange}
              required={!isLoginTab}
            />
          )}

          {/* Email Address */}
          <Input
            label="Email Address"
            type="email"
            name="email"
            placeholder="you@example.com"
            value={formData.email}
            onChange={handleChange}
            required
          />

          {/* Password */}
          <Input
            label="Password"
            type="password"
            name="password"
            placeholder="••••••••"
            value={formData.password}
            onChange={handleChange}
            required
          />

          {/* Role Selection Blocks (Only for Signup) */}
          {!isLoginTab && (
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Select Account Type
              </label>
              <div className="grid grid-cols-2 gap-3 pt-1">
                {/* Customer Radio Card */}
                <label className={`flex flex-col items-center justify-center p-3 border rounded-xl cursor-pointer transition-all ${
                  formData.role === 'CUSTOMER'
                    ? 'border-indigo-600 bg-indigo-50/50 text-indigo-600 ring-2 ring-indigo-100'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}>
                  <input
                    type="radio"
                    name="role"
                    value="CUSTOMER"
                    checked={formData.role === 'CUSTOMER'}
                    onChange={handleChange}
                    className="sr-only" // Hidden native input, styling custom cards instead
                  />
                  <span className="text-sm font-bold">Customer</span>
                  <span className="text-[10px] opacity-70 mt-0.5 text-center">Need support help</span>
                </label>

                {/* Responder / Agent Radio Card */}
                <label className={`flex flex-col items-center justify-center p-3 border rounded-xl cursor-pointer transition-all ${
                  formData.role === 'RESPONDER'
                    ? 'border-indigo-600 bg-indigo-50/50 text-indigo-600 ring-2 ring-indigo-100'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}>
                  <input
                    type="radio"
                    name="role"
                    value="RESPONDER"
                    checked={formData.role === 'RESPONDER'}
                    onChange={handleChange}
                    className="sr-only"
                  />
                  <span className="text-sm font-bold">Support Agent</span>
                  <span className="text-[10px] opacity-70 mt-0.5 text-center">Solve issues</span>
                </label>
              </div>
            </div>
          )}

          {/* Action Button */}
          <div className="pt-2">
            <Button type="submit" loading={loading}>
              {isLoginTab ? 'Secure Sign In' : 'Create Account'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AuthPage;