"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { 
  CheckCircle2, Circle, Plus, Trash2, LogOut, 
  Activity, CalendarDays, Flame, Trophy, User, 
  Sparkles, BarChart3, LayoutDashboard 
} from "lucide-react";

type Habit = {
  id: string;
  title: string;
  description: string;
};

type HabitLog = {
  id: string;
  habit_id: string;
  completed_date: string;
};

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<HabitLog[]>([]);
  const [newHabitTitle, setNewHabitTitle] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [activeTab, setActiveTab] = useState<"dashboard" | "calendar" | "stats">("dashboard");
  const router = useRouter();

  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    checkUser();
  }, []);

  async function checkUser() {
    try {
      if (typeof window !== "undefined" && localStorage.getItem("demo_mode") === "true") {
        const demoEmail = localStorage.getItem("demo_email") || "bryan@estudiante.com";
        const name = demoEmail.split('@')[0];
        setUser({ id: "demo_user", email: demoEmail, user_metadata: { name: name } });
        // Demo initial data
        setHabits([
          { id: "1", title: "Leer 20 páginas", description: "" },
          { id: "2", title: "Hacer ejercicio (30 min)", description: "" },
          { id: "3", title: "Aprender Next.js", description: "" }
        ]);
        setLogs([
          { id: "log1", habit_id: "1", completed_date: today }
        ]);
        return;
      }
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push("/login");
      } else {
        setUser(session.user);
        fetchHabits(session.user.id);
      }
    } catch {
      router.push("/login");
    }
  }

  async function fetchHabits(userId: string) {
    if (userId === "demo_user") return;
    const { data: habitsData } = await supabase.from("habits").select("*").eq("user_id", userId);
    if (habitsData) {
      setHabits(habitsData);
      const habitIds = habitsData.map((h) => h.id);
      const { data: logsData } = await supabase.from("habit_logs").select("*").in("habit_id", habitIds).eq("completed_date", today);
      if (logsData) setLogs(logsData);
    }
  }

  async function createHabit(e: React.FormEvent) {
    e.preventDefault();
    if (!newHabitTitle.trim() || !user) return;

    if (user.id === "demo_user") {
      const newDemoHabit = { id: Math.random().toString(), title: newHabitTitle, description: "" };
      setHabits([newDemoHabit, ...habits]);
      setNewHabitTitle("");
      setIsCreating(false);
      return;
    }

    const { data, error } = await supabase.from("habits").insert([{ title: newHabitTitle, user_id: user.id }]).select();
    if (!error && data) {
      setHabits([data[0], ...habits]);
      setNewHabitTitle("");
      setIsCreating(false);
    }
  }

  async function deleteHabit(id: string) {
    if (user.id !== "demo_user") {
      await supabase.from("habits").delete().eq("id", id);
    }
    setHabits(habits.filter((h) => h.id !== id));
    setLogs(logs.filter((l) => l.habit_id !== id));
  }

  async function toggleHabit(habitId: string) {
    const existingLog = logs.find((l) => l.habit_id === habitId);
    if (existingLog) {
      if (user.id !== "demo_user") await supabase.from("habit_logs").delete().eq("id", existingLog.id);
      setLogs(logs.filter((l) => l.id !== existingLog.id));
    } else {
      if (user.id !== "demo_user") {
        const { data } = await supabase.from("habit_logs").insert([{ habit_id: habitId, completed_date: today }]).select();
        if (data) setLogs([...logs, data[0]]);
      } else {
        setLogs([...logs, { id: Math.random().toString(), habit_id: habitId, completed_date: today }]);
      }
    }
  }

  async function handleLogout() {
    if (user.id === "demo_user") {
      localStorage.removeItem("demo_mode");
    } else {
      await supabase.auth.signOut();
    }
    router.push("/login");
  }

  if (!user) return <div className="min-h-screen flex items-center justify-center text-white">Cargando la magia...</div>;

  const progress = habits.length > 0 ? Math.round((logs.length / habits.length) * 100) : 0;
  const greeting = "Bienvenido de vuelta,";

  return (
    <div className="min-h-screen flex bg-transparent text-slate-100">
      
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/10 bg-white/5 backdrop-blur-xl hidden md:flex flex-col">
        <div className="p-6">
          <div className="flex items-center gap-3 font-bold text-xl tracking-tight bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
            <Sparkles className="text-indigo-400" />
            LuminaHabits
          </div>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 mt-4">
          <button 
            onClick={() => setActiveTab("dashboard")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'dashboard' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
          >
            <LayoutDashboard size={20} className={activeTab === 'dashboard' ? "text-indigo-400" : ""} /> Dashboard
          </button>
          <button 
            onClick={() => setActiveTab("calendar")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'calendar' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
          >
            <CalendarDays size={20} className={activeTab === 'calendar' ? "text-indigo-400" : ""} /> Calendario
          </button>
          <button 
            onClick={() => setActiveTab("stats")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${activeTab === 'stats' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
          >
            <BarChart3 size={20} className={activeTab === 'stats' ? "text-indigo-400" : ""} /> Estadísticas
          </button>
        </nav>

        <div className="p-4">
          <div className="bg-gradient-to-br from-indigo-500/20 to-purple-500/20 p-4 rounded-2xl border border-indigo-500/30 text-sm">
            <p className="font-semibold text-indigo-300 mb-1">Proyecto Universitario</p>
            <p className="text-slate-300 text-xs">Desarrollado por Bryan. v1.0.0</p>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full mt-4 flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-400/10 rounded-xl font-medium transition-colors"
          >
            <LogOut size={20} /> Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 lg:p-10 overflow-y-auto">
        <header className="flex justify-between items-end mb-10">
          <div>
            <p className="text-slate-400 mb-1">{greeting}</p>
            <h1 className="text-4xl font-extrabold text-white">{user.user_metadata?.name || user.email.split('@')[0]}</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-full backdrop-blur-md">
              <User size={18} className="text-slate-400" />
              <span className="text-sm font-medium text-slate-200">{user.email}</span>
            </div>
          </div>
        </header>

        {/* Main Content Areas based on Active Tab */}
        {activeTab === "dashboard" && (
          <>
            {/* Top Widgets Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
              <div className="bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-sm relative overflow-hidden group hover:border-indigo-500/50 transition-all">
                <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:scale-110 transition-transform">
                  <Activity size={80} />
                </div>
                <div className="flex items-center gap-3 text-indigo-400 mb-2">
                  <Activity size={24} />
                  <h3 className="font-semibold">Progreso Diario</h3>
                </div>
                <div className="text-4xl font-bold mb-4">{progress}%</div>
                <div className="w-full bg-slate-800 rounded-full h-2.5">
                  <div className="bg-gradient-to-r from-indigo-500 to-cyan-400 h-2.5 rounded-full transition-all duration-1000" style={{ width: `${progress}%` }}></div>
                </div>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-sm relative overflow-hidden group hover:border-orange-500/50 transition-all">
                <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:scale-110 transition-transform">
                  <Flame size={80} />
                </div>
                <div className="flex items-center gap-3 text-orange-400 mb-2">
                  <Flame size={24} />
                  <h3 className="font-semibold">Racha Actual</h3>
                </div>
                <div className="text-4xl font-bold mb-1">12 <span className="text-xl text-slate-400 font-medium">días</span></div>
                <p className="text-sm text-slate-400">¡Sigue así, no rompas la cadena!</p>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-3xl p-6 backdrop-blur-sm relative overflow-hidden group hover:border-emerald-500/50 transition-all">
                <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:scale-110 transition-transform">
                  <Trophy size={80} />
                </div>
                <div className="flex items-center gap-3 text-emerald-400 mb-2">
                  <Trophy size={24} />
                  <h3 className="font-semibold">Hábitos Hoy</h3>
                </div>
                <div className="text-4xl font-bold mb-1">{logs.length} <span className="text-xl text-slate-400 font-medium">/ {habits.length}</span></div>
                <p className="text-sm text-slate-400">Completados el día de hoy.</p>
              </div>
            </div>

            {/* Habits List Section */}
            <div className="bg-white/5 border border-white/10 rounded-3xl backdrop-blur-md overflow-hidden">
              <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/[0.02]">
                <h2 className="text-2xl font-bold text-white">Tus Hábitos</h2>
                <button 
                  onClick={() => setIsCreating(!isCreating)}
                  className="bg-indigo-500 hover:bg-indigo-600 text-white font-semibold px-4 py-2 rounded-xl flex items-center gap-2 transition-all shadow-lg shadow-indigo-500/20 hover:scale-105"
                >
                  <Plus size={20} />
                  Nuevo Hábito
                </button>
              </div>

              <div className="p-6">
                {isCreating && (
                  <form onSubmit={createHabit} className="flex gap-3 mb-6 p-4 bg-white/5 rounded-2xl border border-indigo-500/30 animate-in fade-in slide-in-from-top-4">
                    <input
                      type="text"
                      autoFocus
                      value={newHabitTitle}
                      onChange={(e) => setNewHabitTitle(e.target.value)}
                      placeholder="Ej: Beber 2 litros de agua..."
                      className="flex-1 bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 transition shadow-inner"
                    />
                    <button 
                      type="submit"
                      className="bg-indigo-500 hover:bg-indigo-600 text-white font-semibold px-6 rounded-xl flex items-center gap-2 transition"
                    >
                      Guardar
                    </button>
                  </form>
                )}

                <div className="space-y-3">
                  {habits.length === 0 ? (
                    <div className="text-center py-16 px-4">
                      <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-indigo-500/10 mb-4">
                        <Sparkles className="text-indigo-400" size={40} />
                      </div>
                      <h3 className="text-xl font-bold text-white mb-2">No tienes hábitos todavía</h3>
                      <p className="text-slate-400 max-w-sm mx-auto">Comienza agregando tu primer hábito y empieza a construir una mejor versión de ti mismo.</p>
                    </div>
                  ) : (
                    habits.map((habit) => {
                      const isCompleted = logs.some((l) => l.habit_id === habit.id);
                      return (
                        <div 
                          key={habit.id} 
                          className={`group flex items-center justify-between p-4 rounded-2xl border transition-all duration-300 ${
                            isCompleted 
                              ? 'bg-emerald-500/10 border-emerald-500/30 hover:border-emerald-500/50' 
                              : 'bg-slate-900/40 border-white/5 hover:border-white/20'
                          }`}
                        >
                          <div className="flex items-center gap-4 flex-1 cursor-pointer" onClick={() => toggleHabit(habit.id)}>
                            <div className={`transition-all duration-300 ${isCompleted ? 'text-emerald-400 scale-110' : 'text-slate-500 group-hover:text-indigo-400'}`}>
                              {isCompleted ? <CheckCircle2 size={32} /> : <Circle size={32} />}
                            </div>
                            <span className={`text-lg transition-all duration-300 ${isCompleted ? 'text-slate-400 line-through decoration-emerald-500/50' : 'text-white'}`}>
                              {habit.title}
                            </span>
                          </div>
                          <button 
                            onClick={() => deleteHabit(habit.id)}
                            className="text-slate-500 hover:text-red-400 p-2 rounded-lg hover:bg-red-400/10 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                            title="Eliminar hábito"
                          >
                            <Trash2 size={20} />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === "calendar" && (
          <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-md text-center">
            <CalendarDays size={64} className="mx-auto text-indigo-400 mb-4 opacity-80" />
            <h2 className="text-2xl font-bold text-white mb-2">Calendario de Hábitos</h2>
            <p className="text-slate-400 max-w-md mx-auto mb-8">Visualiza tu consistencia a lo largo del mes. Los días marcados muestran cuando completaste todos tus objetivos.</p>
            
            <div className="grid grid-cols-7 gap-2 max-w-lg mx-auto">
              {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((day, i) => (
                <div key={i} className="text-slate-500 font-medium py-2">{day}</div>
              ))}
              {Array.from({ length: 30 }).map((_, i) => {
                const isCompleted = Math.random() > 0.3; // Dummy data
                const isToday = i === 14;
                return (
                  <div 
                    key={i} 
                    className={`aspect-square rounded-xl flex items-center justify-center font-medium ${
                      isToday ? 'border-2 border-indigo-500 text-white' : 
                      isCompleted ? 'bg-indigo-500/20 text-indigo-300' : 'bg-white/5 text-slate-500'
                    }`}
                  >
                    {i + 1}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {activeTab === "stats" && (
          <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-md">
            <div className="text-center mb-8">
              <BarChart3 size={64} className="mx-auto text-indigo-400 mb-4 opacity-80" />
              <h2 className="text-2xl font-bold text-white mb-2">Análisis de Rendimiento</h2>
              <p className="text-slate-400 max-w-md mx-auto">Tus métricas detalladas basadas en tu historial de consistencia.</p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
              <div className="bg-white/5 p-6 rounded-2xl border border-white/5 text-center">
                <div className="text-4xl font-bold text-white mb-1">85%</div>
                <div className="text-slate-400 text-sm">Tasa de finalización (30 días)</div>
              </div>
              <div className="bg-white/5 p-6 rounded-2xl border border-white/5 text-center">
                <div className="text-4xl font-bold text-white mb-1">24</div>
                <div className="text-slate-400 text-sm">Hábitos totales completados</div>
              </div>
              <div className="bg-white/5 p-6 rounded-2xl border border-white/5 text-center">
                <div className="text-4xl font-bold text-white mb-1">Mañana</div>
                <div className="text-slate-400 text-sm">Tu momento más productivo</div>
              </div>
              <div className="bg-white/5 p-6 rounded-2xl border border-white/5 text-center">
                <div className="text-4xl font-bold text-white mb-1">Lectura</div>
                <div className="text-slate-400 text-sm">Tu hábito más constante</div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
