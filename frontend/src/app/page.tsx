import Link from "next/link";

async function getApiStatus() {
  try {
    // Note: Use 127.0.0.1 or localhost depending on your Node version.
    const res = await fetch("http://localhost:5000/api/health", { cache: "no-store" });
    if (!res.ok) throw new Error("API not ok");
    const data = await res.json();
    return { connected: true, message: data.message };
  } catch (error) {
    return { connected: false, message: "Backend API offline" };
  }
}

export default async function Home() {
  const apiStatus = await getApiStatus();
  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/30 blur-[120px] rounded-full" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/20 blur-[120px] rounded-full" />

      <main className="z-10 flex flex-col items-center text-center px-4 max-w-3xl">
        <div className="inline-flex items-center justify-center p-2 mb-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
          <span className="px-3 py-1 text-sm font-medium text-indigo-300 bg-indigo-500/10 rounded-xl">
            Enterprise ERP
          </span>
          <span className={`ml-3 px-3 py-1 text-sm font-medium rounded-xl flex items-center gap-2 ${apiStatus.connected ? 'text-emerald-300 bg-emerald-500/10' : 'text-rose-300 bg-rose-500/10'}`}>
            <span className={`w-2 h-2 rounded-full ${apiStatus.connected ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`}></span>
            {apiStatus.connected ? 'API Connected' : 'API Disconnected'}
          </span>
        </div>
        
        <h1 className="text-6xl md:text-7xl font-bold tracking-tight mb-6 bg-gradient-to-r from-white via-indigo-100 to-indigo-300 text-transparent bg-clip-text">
          VendorBridge
        </h1>
        
        <p className="text-xl md:text-2xl text-slate-400 mb-10 max-w-2xl leading-relaxed">
          The intelligent multi-tenant platform for B2B procurement, seamlessly connecting enterprises with their vendors.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
          <Link
            href="/login"
            className="group relative inline-flex items-center justify-center px-8 py-4 text-base font-medium text-white transition-all duration-200 bg-indigo-600 rounded-2xl hover:bg-indigo-500 hover:shadow-[0_0_40px_8px_rgba(79,70,229,0.3)] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600 focus:ring-offset-slate-900"
          >
            Access Portal
            <svg className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
          <a
            href="#features"
            className="inline-flex items-center justify-center px-8 py-4 text-base font-medium text-slate-300 transition-all duration-200 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 hover:text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-white/20 focus:ring-offset-slate-900"
          >
            View Documentation
          </a>
        </div>
      </main>

      {/* Decorative Grid */}
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay pointer-events-none"></div>
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none"></div>
    </div>
  );
}
