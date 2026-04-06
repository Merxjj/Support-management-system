import React from 'react';
import Dashboard from './components/Dashboard';

function App() {
  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
       <div className="max-w-7xl mx-auto space-y-8">
           <div className="flex flex-col md:flex-row justify-between md:items-center bg-white p-6 rounded-2xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-slate-100 mb-8">
               <div>
                  <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Resource Management</h1>
                  <p className="text-slate-500 mt-1 font-medium">IT Infrastructure & Support Desk</p>
               </div>
           </div>
           
           <Dashboard />
       </div>
    </div>
  )
}

export default App;
