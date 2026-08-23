'use client';

import React, { useState, useEffect } from 'react';
import { 
  CheckSquare, 
  Plus, 
  Sparkles, 
  CheckCircle2, 
  Circle, 
  Trash2,
  ListTodo
} from 'lucide-react';
import { useClient } from '@/context/ClientContext';
import { useLanguage } from '@/context/LanguageContext';

interface Task {
  id: string;
  client_id: string;
  title: string;
  due_date?: string;
  is_completed: boolean;
  priority: 'High' | 'Medium' | 'Low';
  ai_generated?: boolean;
}

export function TaskKanban() {
  const { activeClient } = useClient();
  const { t } = useLanguage();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchTasks();
  }, [activeClient]);

  const fetchTasks = async () => {
    setIsLoading(true);
    try {
      const url = activeClient ? `/api/tasks?clientId=${activeClient.id}` : '/api/tasks';
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setTasks(data);
      }
    } catch (e) {
      console.error('Failed to fetch tasks:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: activeClient?.id,
          title: newTaskTitle,
          priority: newTaskPriority,
          is_completed: false,
          ai_generated: false
        })
      });

      if (res.ok) {
        const created = await res.json();
        setTasks(prev => [created, ...prev]);
        setNewTaskTitle('');
      }
    } catch (e) {
      console.error('Error creating task:', e);
    }
  };

  const toggleTask = async (task: Task) => {
    const updated = { ...task, is_completed: !task.is_completed };
    setTasks(prev => prev.map(t => t.id === task.id ? updated : t));

    try {
      await fetch('/api/tasks', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: task.id,
          is_completed: updated.is_completed
        })
      });
    } catch (e) {
      console.error('Failed to update task:', e);
    }
  };

  const deleteTask = async (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
    try {
      await fetch(`/api/tasks?id=${id}`, { method: 'DELETE' });
    } catch (e) {
      console.error('Failed to delete task:', e);
    }
  };

  const pendingTasks = tasks.filter(t => !t.is_completed);
  const completedTasks = tasks.filter(t => t.is_completed);

  return (
    <div className="space-y-5">
      {/* Add Task Bar */}
      <form onSubmit={handleCreateTask} className="p-3 rounded-2xl glass-panel border border-slate-300 dark:border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 bg-white dark:bg-[#12162a]">
        <input
          type="text"
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          placeholder={t('add_task_placeholder')}
          className="flex-1 bg-transparent px-3 py-2 text-xs text-slate-950 dark:text-white placeholder-slate-400 focus:outline-none font-bold"
        />
        <div className="flex items-center gap-2">
          <select
            value={newTaskPriority}
            onChange={(e) => setNewTaskPriority(e.target.value as any)}
            className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#1c223c] text-slate-950 dark:text-white border border-slate-300 dark:border-white/10 text-xs font-bold"
          >
            <option value="High">{t('high_priority')}</option>
            <option value="Medium">{t('med_priority')}</option>
            <option value="Low">{t('low_priority')}</option>
          </select>
          <button
            type="submit"
            disabled={!newTaskTitle.trim()}
            className="flex-1 sm:flex-none px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-md transition-all disabled:opacity-40"
          >
            <Plus className="w-4 h-4" />
            <span>{t('add_task_btn')}</span>
          </button>
        </div>
      </form>

      {/* 2-Column Task Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Pending Column */}
        <div className="p-5 rounded-3xl glass-panel space-y-3 bg-white dark:bg-[#101426] border border-slate-300 dark:border-white/10 shadow-sm">
          <div className="flex items-center justify-between pb-2.5 border-b border-slate-200 dark:border-white/10">
            <div className="flex items-center gap-2 text-xs font-black text-slate-950 dark:text-white">
              <Circle className="w-3.5 h-3.5 text-amber-500 fill-amber-500/30" />
              <span>{t('action_items_in_progress')} ({pendingTasks.length})</span>
            </div>
          </div>

          <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
            {pendingTasks.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center font-bold">{t('no_pending_tasks')}</p>
            ) : (
              pendingTasks.map((tItem) => (
                <div
                  key={tItem.id}
                  className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#151a30] border border-slate-200 dark:border-white/10 hover:border-purple-400 flex items-start justify-between gap-3 group transition-all"
                >
                  <button
                    onClick={() => toggleTask(tItem)}
                    className="mt-0.5 text-slate-400 hover:text-emerald-500 transition-colors flex-shrink-0"
                  >
                    <Circle className="w-4 h-4" />
                  </button>
                  <div className="flex-1 overflow-hidden">
                    <p className="text-xs text-slate-950 dark:text-slate-100 font-bold leading-snug">{tItem.title}</p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-black ${
                        tItem.priority === 'High' 
                          ? 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300' 
                          : 'bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-300'
                      }`}>
                        {tItem.priority}
                      </span>
                      {tItem.ai_generated && (
                        <span className="text-[10px] font-mono bg-purple-100 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 px-2 py-0.5 rounded flex items-center gap-1 font-bold">
                          <Sparkles className="w-2.5 h-2.5" /> {t('ai_generated')}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => deleteTask(tItem.id)}
                    className="text-slate-400 hover:text-rose-600 opacity-0 group-hover:opacity-100 transition-all p-1 flex-shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Completed Column */}
        <div className="p-5 rounded-3xl glass-panel space-y-3 bg-slate-50 dark:bg-[#0c0f1e] border border-slate-300 dark:border-white/10 shadow-sm">
          <div className="flex items-center justify-between pb-2.5 border-b border-slate-200 dark:border-white/10">
            <div className="flex items-center gap-2 text-xs font-black text-slate-800 dark:text-slate-300">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              <span>{t('completed')} ({completedTasks.length})</span>
            </div>
          </div>

          <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
            {completedTasks.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center font-bold">{t('no_completed_tasks')}</p>
            ) : (
              completedTasks.map((tItem) => (
                <div
                  key={tItem.id}
                  className="p-3.5 rounded-2xl bg-white dark:bg-[#12162a] border border-slate-200 dark:border-white/5 flex items-start justify-between gap-3 group opacity-70 hover:opacity-100 transition-all"
                >
                  <button
                    onClick={() => toggleTask(tItem)}
                    className="mt-0.5 text-emerald-500 hover:text-slate-400 transition-colors flex-shrink-0"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                  <div className="flex-1 overflow-hidden">
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-through leading-snug font-bold">{tItem.title}</p>
                  </div>
                  <button
                    onClick={() => deleteTask(tItem.id)}
                    className="text-slate-400 hover:text-rose-600 opacity-0 group-hover:opacity-100 transition-all p-1 flex-shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
