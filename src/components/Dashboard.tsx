import { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, onSnapshot } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { TITAN_TASKS } from '../lib/TitanTasks';
import { format, isYesterday, isToday, parseISO } from 'date-fns';
import { Check, Circle, Flame, Target, Trophy, LogOut, Activity } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface DashboardProps {
  user: User;
}

interface UserData {
  email: string;
  streak: number;
  longestStreak: number;
  lastCompletedDate: string;
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

export function Dashboard({ user }: DashboardProps) {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [completedTasks, setCompletedTasks] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const todayStr = format(new Date(), 'yyyy-MM-dd');

  useEffect(() => {
    const initializeUser = async () => {
      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);
      
      if (!userSnap.exists()) {
        const newUserData: UserData = {
          email: user.email || '',
          streak: 0,
          longestStreak: 0,
          lastCompletedDate: ''
        };
        await setDoc(userRef, newUserData);
        setUserData(newUserData);
      } else {
        setUserData(userSnap.data() as UserData);
      }
    };

    initializeUser();
  }, [user]);

  useEffect(() => {
    if (!userData) return;

    const logRef = doc(db, 'users', user.uid, 'logs', todayStr);
    
    // Subscribe to today's log
    const unsubscribe = onSnapshot(logRef, (docSnap) => {
      if (docSnap.exists()) {
        setCompletedTasks(docSnap.data().completedTasks || []);
      } else {
        setDoc(logRef, { date: todayStr, completedTasks: [] });
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user.uid, todayStr, userData]);

  const isTaskCompleted = (task: typeof TITAN_TASKS[0], completedArr: string[]) => {
    if (task.subtasks) {
      return task.subtasks.every(st => completedArr.includes(st.id));
    }
    return completedArr.includes(task.id);
  };

  const getCompletedMainTasksCount = (completedArr: string[]) => {
    return TITAN_TASKS.filter(task => isTaskCompleted(task, completedArr)).length;
  };

  const toggleTask = async (targetId: string, isSubtask: boolean = false) => {
    if (loading) return;
    
    let newCompleted = [...completedTasks];

    if (isSubtask) {
        if (newCompleted.includes(targetId)) {
            newCompleted = newCompleted.filter(id => id !== targetId);
        } else {
            newCompleted.push(targetId);
        }
    } else {
        const task = TITAN_TASKS.find(t => t.id === targetId);
        if(!task) return;
        
        const currentlyCompleted = isTaskCompleted(task, newCompleted);
        if (currentlyCompleted) {
            if (task.subtasks) {
                const subIds = task.subtasks.map(st => st.id);
                newCompleted = newCompleted.filter(id => !subIds.includes(id));
            } else {
                newCompleted = newCompleted.filter(id => id !== targetId);
            }
        } else {
            if (task.subtasks) {
                task.subtasks.forEach(st => {
                    if (!newCompleted.includes(st.id)) newCompleted.push(st.id);
                });
            } else {
                if (!newCompleted.includes(targetId)) newCompleted.push(targetId);
            }
        }
    }

    // Optimistic UI
    setCompletedTasks(newCompleted);

    // Update Firebase
    const logRef = doc(db, 'users', user.uid, 'logs', todayStr);
    await updateDoc(logRef, { completedTasks: newCompleted });

    // Check streak rules
    const previousCompletedCount = getCompletedMainTasksCount(completedTasks);
    const newCompletedCount = getCompletedMainTasksCount(newCompleted);

    if (previousCompletedCount < TITAN_TASKS.length && newCompletedCount === TITAN_TASKS.length && userData) {
      await awardStreak(userData);
    }
  };

  const awardStreak = async (currentData: UserData) => {
    const lastDateStr = currentData.lastCompletedDate;
    let newStreak = currentData.streak;

    if (!lastDateStr) {
      newStreak = 1;
    } else {
      const lastDate = parseISO(lastDateStr);
      if (isToday(lastDate)) {
        // already got streak today
        return;
      } else if (isYesterday(lastDate)) {
        newStreak += 1;
      } else {
        newStreak = 1;
      }
    }

    const newLongest = Math.max(newStreak, currentData.longestStreak);
    
    const newData = {
      streak: newStreak,
      longestStreak: newLongest,
      lastCompletedDate: todayStr
    };

    setUserData({ ...currentData, ...newData });
    await updateDoc(doc(db, 'users', user.uid), newData);
  };

  if (loading || !userData) {
    return (
      <div className="min-h-screen bg-[#030303] flex items-center justify-center">
        <Target className="animate-pulse h-12 w-12 text-emerald-500" />
      </div>
    );
  }

  const completedTasksCount = getCompletedMainTasksCount(completedTasks);
  const progress = Math.round((completedTasksCount / TITAN_TASKS.length) * 100);

  return (
    <div className="min-h-screen bg-[#030303] text-slate-200 pb-24 relative selection:bg-emerald-500/30">
      {/* Background Grid */}
      <div className="absolute inset-0 opacity-[0.02] pointer-events-none" 
           style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }} 
      />

      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#030303]/80 backdrop-blur-xl border-b border-zinc-900 px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-zinc-900 border border-zinc-800 p-2 rounded-lg">
              <Target className="h-5 w-5 text-emerald-500" />
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight uppercase">Titan OS</h1>
              <p className="text-[10px] text-zinc-500 font-mono tracking-widest leading-none">SYSTEM.ONLINE</p>
            </div>
          </div>
          <button 
            onClick={() => auth.signOut()}
            className="text-zinc-500 hover:text-red-400 bg-zinc-900/50 hover:bg-zinc-900 border border-zinc-800 p-2 rounded-lg transition-all"
            title="Disconnect"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8 space-y-8 relative z-10">
        
        {/* Streak Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-zinc-900/40 backdrop-blur-sm border border-zinc-800/80 rounded-2xl p-5 flex flex-col items-center justify-center relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-10 transition-opacity">
              <Flame className="h-32 w-32" />
            </div>
            <Flame className={cn("h-7 w-7 mb-3 transition-colors", userData.streak > 0 ? "text-emerald-500 drop-shadow-[0_0_15px_rgba(16,185,129,0.5)]" : "text-zinc-600")} />
            <p className="text-4xl font-mono font-bold text-white tracking-tighter">{userData.streak}</p>
            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mt-2">Active Run</p>
          </div>
          <div className="bg-zinc-900/40 backdrop-blur-sm border border-zinc-800/80 rounded-2xl p-5 flex flex-col items-center justify-center relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-10 transition-opacity">
              <Trophy className="h-32 w-32" />
            </div>
            <Trophy className="h-7 w-7 text-yellow-500/80 mb-3" />
            <p className="text-4xl font-mono font-bold text-white tracking-tighter">{userData.longestStreak}</p>
            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mt-2">Peak Run</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="bg-zinc-900/40 backdrop-blur-sm border border-zinc-800/80 rounded-2xl p-6">
          <div className="flex justify-between items-end mb-4">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-emerald-500" />
              <h2 className="text-sm font-bold text-zinc-300 uppercase tracking-widest">Daily Sequence</h2>
            </div>
            <span className="text-2xl font-mono font-bold text-emerald-500">{progress}%</span>
          </div>
          <div className="h-1.5 w-full bg-zinc-950 rounded-full overflow-hidden border border-zinc-800/50">
            <motion.div 
              className="h-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.4)]"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          </div>
          <p className="text-xs text-zinc-500 font-mono mt-3">
            {completedTasksCount} / {TITAN_TASKS.length} VECTORS EXECUTED
          </p>
        </div>

        {/* Tasks Timeline */}
        <motion.div 
          className="space-y-3 relative pt-4"
          variants={containerVariants}
          initial="hidden"
          animate="show"
        >
          <div className="absolute top-8 bottom-0 left-[2.25rem] w-px bg-gradient-to-b from-zinc-800 via-zinc-800 to-transparent" />
          
          {TITAN_TASKS.map((task, idx) => {
            const isCompleted = isTaskCompleted(task, completedTasks);
            const showPhase = idx === 0 || TITAN_TASKS[idx - 1].phase !== task.phase;

            return (
              <motion.div key={task.id} variants={itemVariants} className="relative z-10">
                {showPhase && (
                  <div className="pl-[4.5rem] mb-4 mt-8 flex items-center gap-2">
                    <div className="h-[1px] w-4 bg-zinc-800" />
                    <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{task.phase}</h3>
                  </div>
                )}
                
                <div 
                  className={cn(
                    "group p-4 rounded-2xl border transition-all relative overflow-hidden",
                    isCompleted 
                      ? "bg-zinc-900/20 border-emerald-900/30 opacity-60 hover:opacity-80" 
                      : "bg-zinc-900/50 border-zinc-800/50 hover:border-zinc-700 hover:bg-zinc-800/50"
                  )}
                >
                  {isCompleted && (
                    <div className="absolute inset-0 bg-emerald-500/5 pointer-events-none" />
                  )}

                  <div className="flex items-start gap-4">
                    <div 
                      className="flex-shrink-0 mt-1 relative z-10 w-10 flex justify-center cursor-pointer"
                      onClick={() => toggleTask(task.id, false)}
                    >
                      <div className={cn(
                        "h-6 w-6 rounded-md border flex items-center justify-center transition-all duration-300",
                        isCompleted 
                          ? "bg-emerald-500 border-emerald-500 text-black scale-95" 
                          : "bg-zinc-950 border-zinc-700 text-transparent hover:border-emerald-500/50"
                      )}>
                        <Check className="h-4 w-4" strokeWidth={3} />
                      </div>
                    </div>
                    
                    <div className="flex-grow relative z-10">
                      <div className="flex items-baseline justify-between gap-4 mb-1">
                        <h4 className={cn(
                          "font-semibold text-sm",
                          isCompleted ? "text-zinc-500 line-through decoration-emerald-500/30" : "text-zinc-200"
                        )}>
                          {task.title}
                        </h4>
                        <span className={cn(
                          "text-xs font-mono shrink-0 px-2 py-0.5 rounded text-zinc-400 bg-zinc-950 border cursor-default",
                          isCompleted ? "border-emerald-900/50 text-emerald-600/50" : "border-zinc-800"
                        )}>
                          {task.time}
                        </span>
                      </div>
                      <p className={cn(
                        "text-sm leading-relaxed",
                        isCompleted ? "text-zinc-600" : "text-zinc-400 group-hover:text-zinc-300 transition-colors"
                      )}>
                        {task.description}
                      </p>
                    </div>
                  </div>

                  {task.subtasks && (
                    <div className="mt-4 pt-3 border-t border-zinc-800/50 pl-14 flex flex-col gap-2">
                       {task.subtasks.map(st => {
                          const isStCompleted = completedTasks.includes(st.id);
                          return (
                            <div 
                              key={st.id} 
                              className="flex items-center gap-3 cursor-pointer group/st relative z-10"
                              onClick={() => toggleTask(st.id, true)}
                            >
                               <div className={cn(
                                 "h-5 w-5 rounded border flex items-center justify-center transition-all", 
                                 isStCompleted ? "bg-emerald-500 border-emerald-500 text-black scale-95" : "bg-zinc-950 border-zinc-700 text-transparent group-hover/st:border-emerald-500/50"
                               )}>
                                 <Check className="h-3 w-3" strokeWidth={3} />
                               </div>
                               <span className={cn(
                                 "text-sm transition-colors", 
                                 isStCompleted ? "text-zinc-500 line-through decoration-emerald-500/30" : "text-zinc-300 group-hover/st:text-zinc-100"
                               )}>{st.title}</span>
                            </div>
                          )
                       })}
                    </div>
                  )}

                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </main>
    </div>
  );
}
