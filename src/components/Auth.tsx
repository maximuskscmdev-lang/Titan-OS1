import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { Target, TerminalSquare, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

export function Auth() {
  const handleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Sign in failed", error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#030303] px-4 relative overflow-hidden">
      {/* Background patterns */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
           style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }} 
      />
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="max-w-md w-full space-y-8 p-10 bg-zinc-950/50 backdrop-blur-xl rounded-2xl border border-zinc-800/80 shadow-2xl relative z-10"
      >
        <div className="flex justify-center">
          <div className="p-4 bg-zinc-900 rounded-2xl border border-zinc-800 shadow-inner">
            <Target className="h-12 w-12 text-emerald-500" />
          </div>
        </div>
        
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold text-white tracking-tight">TITAN OS</h2>
          <p className="text-sm font-mono text-emerald-500/80 uppercase tracking-widest">
            System Authorized Access
          </p>
          <p className="text-sm text-zinc-500 mt-4 leading-relaxed">
            24-Hour Execution Blueprint. Trace-and-Build Study Engine. Hypertrophy protocols en route.
          </p>
        </div>

        <div className="mt-8 pt-6 border-t border-zinc-800/50">
          <button
            onClick={handleSignIn}
            className="group w-full flex items-center justify-center gap-3 py-4 px-4 rounded-xl text-sm font-bold text-black bg-emerald-500 hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 focus:ring-offset-zinc-950 transition-all active:scale-[0.98]"
          >
            <TerminalSquare className="h-5 w-5 opacity-70" />
            INITIALIZE SEQUENCE
            <ArrowRight className="h-5 w-5 opacity-70 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
