// import React, { useState } from 'react';
// import { login } from '../api/api';

// // ...existing imports...

// const AuthModal = ({ onClose, onLogin, isDark }) => {
//     const [formData, setFormData] = useState({
//         email: 'employee1@test.com', // Pre-filled for testing
//         password: 'employee123',      // Pre-filled for testing
//         userType: 'employee'
//     });
//     const [error, setError] = useState('');
//     const [loading, setLoading] = useState(false);

//     const handleSubmit = async (e) => {
//         e.preventDefault();
//         setError('');
//         setLoading(true);

//         try {
//             const response = await login(formData);
//             console.log('Login successful:', response);

//             if (response.status === 'success') {
//                 onLogin(response.data.user.userType);
//                 onClose();
//             } else {
//                 throw new Error('Invalid response format');
//             }
//         } catch (err) {
//             console.error('Login failed:', err);
//             setError(
//                 err.response?.data?.message || 
//                 err.message || 
//                 'Authentication failed. Please try again.'
//             );
//         } finally {
//             setLoading(false);
//         }
//     };

//     // ...rest of the component code...



//     return (
//         <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
//             <div className={`w-full max-w-md p-6 rounded-lg ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
//                 <div className="flex justify-between items-center mb-4">
//                     <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>
//                         Test Login
//                     </h2>
//                     <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
//                         ×
//                     </button>
//                 </div>

//                 {error && (
//                     <div className="mb-4 p-3 rounded bg-red-100 text-red-600">
//                         {error}
//                     </div>
//                 )}

//                 <div className="mb-4 p-3 rounded bg-blue-100 text-blue-600">
//                     Use the button below to login as a test user.
//                 </div>

//                 <form onSubmit={handleSubmit} className="space-y-4">
//                     <select
//                         value={formData.userType}
//                         onChange={(e) => setFormData({...formData, userType: e.target.value})}
//                         className="w-full p-2 rounded border"
//                     >
//                         <option value="employee">Employee</option>
//                         <option value="employer">Employer</option>
//                     </select>

//                     <button
//                         type="submit"
//                         disabled={loading}
//                         className={`w-full p-2 rounded ${
//                             isDark ? 'bg-cyan-500 hover:bg-cyan-600' : 'bg-blue-500 hover:bg-blue-600'
//                         } text-white ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
//                     >
//                         {loading ? 'Logging in...' : 'Login as Test User'}
//                     </button>
//                 </form>
//             </div>
//         </div>
//     );
// };

// export default AuthModal;


import React, { useState } from 'react';
import { login } from '../api/api';

const AuthModal = ({ onClose, onLogin, isDark }) => {
    const [formData, setFormData] = useState({
        email: 'employee1@test.com', // Default to employee credentials
        password: 'employee123',
        userType: 'employee'
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            console.log('Login attempt with formData:', formData); // Debug log
            const response = await login(formData);
            console.log('Login response:', response); // Debug log

            if (response.status === 'success') {
                onLogin(response.data.user.userType);
                onClose();
            } else {
                throw new Error('Invalid response format');
            }
        } catch (err) {
            console.error('Login failed:', err);
            setError(
                err.response?.data?.message || 
                err.message || 
                'Authentication failed. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    const handleUserTypeChange = (e) => {
        const userType = e.target.value;
        setFormData({
            ...formData,
            userType,
            email: userType === 'employee' ? 'employee1@test.com' : 'employer1@test.com',
            password: 'employee123' // Same password for both test accounts
        });
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className={`w-full max-w-md p-6 rounded-lg ${isDark ? 'bg-slate-800' : 'bg-white'}`}>
                <div className="flex justify-between items-center mb-4">
                    <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>
                        Login
                    </h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
                        ×
                    </button>
                </div>

                {error && (
                    <div className="mb-4 p-3 rounded bg-red-100 text-red-600">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <select
                        value={formData.userType}
                        onChange={handleUserTypeChange}
                        className="w-full p-2 rounded border"
                    >
                        <option value="employee">Employee</option>
                        <option value="employer">Employer</option>
                    </select>

                    <button
                        type="submit"
                        disabled={loading}
                        className={`w-full p-2 rounded ${
                            isDark ? 'bg-cyan-500 hover:bg-cyan-600' : 'bg-blue-500 hover:bg-blue-600'
                        } text-white ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AuthModal;