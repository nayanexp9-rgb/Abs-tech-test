import React, { useState, useEffect } from 'react';
import { CheckCircle2, Send, Phone, User, MapPin, ChevronDown } from 'lucide-react';
import { db } from '../firebaseMock';

export const QuoteForm = ({ preselectCategory = '', preselectProduct = '', className = "" }: any) => {
  const [formStatus, setFormStatus] = useState({ loading: false, success: false, error: null as null | string });
  const [categories, setCategories] = useState<any[]>([]);
  
  useEffect(() => {
    const unsub = db.collection('cms_categories').onSnapshot(setCategories);
    return () => unsub();
  }, []);

  const handleQuoteSubmit = async (e: any) => {
    e.preventDefault();
    setFormStatus({ loading: true, success: false, error: null });
    const formData = new FormData(e.target);
    
    const categoryVal = formData.get('serviceCategory');
    const specificProd = formData.get('specificProduct');
    const fullServiceString = specificProd ? `${categoryVal} - ${specificProd}` : categoryVal;

    const quoteData = {
      name: formData.get('name'),
      phone: formData.get('number'),
      message: formData.get('address'),
      service: fullServiceString,
      status: 'pending',
      createdAt: Date.now()
    };
    
    try {
      await db.collection('quotes').add(quoteData);
      setFormStatus({ loading: false, success: true, error: null });
      e.target.reset();
      setTimeout(() => setFormStatus(prev => ({ ...prev, success: false })), 5000);
    } catch (err) { 
      setFormStatus({ loading: false, success: false, error: "Submission Failed. Please try again." }); 
    }
  };

  return (
    <div className={`bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/50 border border-slate-100 overflow-hidden ${className}`}>
      {formStatus.success ? (
        <div className="p-12 text-center animate-in fade-in zoom-in-95 duration-500">
          <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-12 h-12 text-[#00A8A8]" />
          </div>
          <h4 className="text-3xl font-heading font-bold text-[#0B3D91] mb-4">Request Received!</h4>
          <p className="text-slate-500 text-lg max-w-sm mx-auto">
            Thank you for reaching out. Our technical team will review your requirements and call you back shortly.
          </p>
          <button 
            onClick={() => setFormStatus(prev => ({ ...prev, success: false }))}
            className="mt-8 text-[#00A8A8] font-bold hover:underline"
          >
            Send another request
          </button>
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row">
          {/* Left Side: Info */}
          <div className="lg:w-1/3 bg-[#0B3D91] p-10 lg:p-12 text-white flex flex-col justify-between">
            <div>
              <h3 className="text-3xl font-heading font-bold mb-6">Get a Expert Consultation</h3>
              <p className="text-blue-100 mb-8 leading-relaxed">
                Ready to secure your business? Fill out the form and our engineers will provide a customized solution for your infrastructure.
              </p>
              
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="bg-white/10 p-3 rounded-xl border border-white/10">
                    <Phone className="w-5 h-5 text-[#F5B800]" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-blue-300 uppercase tracking-widest mb-1">Direct Line</p>
                    <p className="font-bold">+880 1718 604464</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="bg-white/10 p-3 rounded-xl border border-white/10">
                    <MapPin className="w-5 h-5 text-[#F5B800]" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-blue-300 uppercase tracking-widest mb-1">Location</p>
                    <p className="font-bold">Dhaka, Bangladesh</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-12 p-6 bg-white/5 rounded-2xl border border-white/10 italic text-sm text-blue-100">
              "We provide high-standard tech maintenance and security systems nationwide."
            </div>
          </div>

          {/* Right Side: Form */}
          <form onSubmit={handleQuoteSubmit} className="flex-1 p-10 lg:p-12 bg-white">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="relative group">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Full Name / Company</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-[#0B3D91] transition-colors" />
                  <input 
                    required 
                    name="name" 
                    type="text" 
                    placeholder="Enter your name"
                    className="w-full pl-12 pr-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:border-[#0B3D91] focus:ring-4 focus:ring-[#0B3D91]/5 focus:bg-white transition-all outline-none text-[#1F2933] font-medium placeholder:text-slate-300" 
                  />
                </div>
              </div>
              <div className="relative group">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 group-focus-within:text-[#0B3D91] transition-colors" />
                  <input 
                    required 
                    name="number" 
                    type="tel" 
                    placeholder="01XXX-XXXXXX"
                    className="w-full pl-12 pr-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:border-[#0B3D91] focus:ring-4 focus:ring-[#0B3D91]/5 focus:bg-white transition-all outline-none text-[#1F2933] font-medium placeholder:text-slate-300" 
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="relative group">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Required Service</label>
                <div className="relative">
                  <select 
                    required 
                    name="serviceCategory" 
                    defaultValue={preselectCategory} 
                    className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:border-[#0B3D91] focus:ring-4 focus:ring-[#0B3D91]/5 focus:bg-white transition-all outline-none text-[#1F2933] font-bold appearance-none cursor-pointer"
                  >
                    <option value="" disabled>Select a category</option>
                    {categories.map((c: any) => <option key={c.id} value={c.title}>{c.title}</option>)}
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300 pointer-events-none" />
                </div>
              </div>
              <div className="relative group">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Specific Item (Optional)</label>
                <input 
                  name="specificProduct" 
                  type="text" 
                  defaultValue={preselectProduct}
                  placeholder="e.g. 4MP IP Camera"
                  className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:border-[#0B3D91] focus:ring-4 focus:ring-[#0B3D91]/5 focus:bg-white transition-all outline-none text-[#1F2933] font-medium placeholder:text-slate-300" 
                />
              </div>
            </div>

            <div className="mb-8">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Installation Details / Requirements</label>
              <textarea 
                required 
                name="address" 
                placeholder="Briefly describe your site or technical needs..."
                className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:border-[#0B3D91] focus:ring-4 focus:ring-[#0B3D91]/5 focus:bg-white transition-all outline-none text-[#1F2933] font-medium min-h-[120px] resize-none placeholder:text-slate-300"
              ></textarea>
            </div>

            <button 
              type="submit" 
              disabled={formStatus.loading} 
              className="w-full bg-[#F5B800] text-[#1F2933] font-bold py-5 rounded-2xl shadow-xl shadow-[#F5B800]/20 hover:bg-black hover:text-white hover:shadow-black/10 hover:-translate-y-1 transition-all disabled:opacity-70 disabled:hover:translate-y-0 flex items-center justify-center gap-3 group"
            >
              {formStatus.loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-[#1F2933]/30 border-t-[#1F2933] rounded-full animate-spin"></div>
                  Sending Inquiry...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                  Submit Request
                </>
              )}
            </button>
            
            {formStatus.error && (
              <p className="text-red-500 text-sm font-bold mt-4 text-center">{formStatus.error}</p>
            )}
            
            <p className="text-slate-400 text-[10px] text-center mt-6 uppercase tracking-widest font-bold">
              By submitting, you agree to be contacted by ABS Tech engineers.
            </p>
          </form>
        </div>
      )}
    </div>
  );
};
