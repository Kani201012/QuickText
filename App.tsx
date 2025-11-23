import React, { useState, useEffect } from 'react';
import { getShortcuts, addShortcut, removeShortcut } from './services/storage';
import { ShortcutMap } from './types';
import { Button } from './components/Button';
import { Trash2, Zap, Save, Search, Copy, Edit2, Plus, List, HelpCircle, Lightbulb, CheckCircle2 } from 'lucide-react';

type Tab = 'create' | 'list' | 'help';

const App: React.FC = () => {
  const [shortcuts, setShortcuts] = useState<ShortcutMap>({});
  const [activeTab, setActiveTab] = useState<Tab>('list');
  
  // Form State
  const [keyInput, setKeyInput] = useState('');
  const [valueInput, setValueInput] = useState('');
  const [editingKey, setEditingKey] = useState<string | null>(null);
  
  // List State
  const [searchQuery, setSearchQuery] = useState('');
  
  // UI State
  const [toast, setToast] = useState<{ msg: string, type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    loadShortcuts();
  }, []);

  const loadShortcuts = async () => {
    const data = await getShortcuts();
    setShortcuts(data);
  };

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyInput.trim() || !valueInput.trim()) return;

    try {
      // If editing and key changed, delete old key first
      if (editingKey && editingKey !== keyInput.trim()) {
        await removeShortcut(editingKey);
      }

      const updated = await addShortcut(keyInput.trim(), valueInput);
      setShortcuts(updated);
      
      setKeyInput('');
      setValueInput('');
      setEditingKey(null);
      setActiveTab('list');
      showToast(editingKey ? 'Shortcut updated' : 'Shortcut created');
    } catch (error) {
      console.error(error);
      showToast('Failed to save', 'error');
    }
  };

  const handleDelete = async (key: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm(`Delete shortcut "${key}"?`)) {
      try {
        const updated = await removeShortcut(key);
        setShortcuts(updated);
        showToast('Shortcut deleted');
      } catch (error) {
        showToast('Failed to delete', 'error');
      }
    }
  };

  const handleEdit = (key: string, value: string) => {
    setKeyInput(key);
    setValueInput(value);
    setEditingKey(key);
    setActiveTab('create');
  };

  const handleCopy = (text: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    showToast('Copied to clipboard');
  };

  const resetForm = () => {
    setKeyInput('');
    setValueInput('');
    setEditingKey(null);
  };

  const filteredShortcuts = (Object.entries(shortcuts) as [string, string][]).filter(([key, value]) => {
    const searchLower = searchQuery.toLowerCase();
    return key.toLowerCase().includes(searchLower) || value.toLowerCase().includes(searchLower);
  });

  return (
    <div className="w-full h-screen flex flex-col bg-slate-50 text-slate-800 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-5 py-4 flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg shadow-lg shadow-indigo-200">
            <Zap className="w-5 h-5 text-white fill-current" />
          </div>
          <div>
            <h1 className="text-lg font-bold leading-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
              QuickText
            </h1>
            <p className="text-[10px] text-slate-400 font-medium tracking-wide uppercase">Productivity Booster</p>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="flex p-1 mx-4 mt-4 bg-slate-200 rounded-xl gap-1">
        <button
          onClick={() => { setActiveTab('list'); resetForm(); }}
          className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-lg transition-all ${
            activeTab === 'list' 
              ? 'bg-white text-indigo-600 shadow-sm' 
              : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
          }`}
          title="My Shortcuts"
        >
          <List className="w-4 h-4" />
        </button>
        <button
          onClick={() => setActiveTab('create')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-lg transition-all ${
            activeTab === 'create' 
              ? 'bg-white text-indigo-600 shadow-sm' 
              : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
          }`}
          title={editingKey ? "Edit Shortcut" : "Create Shortcut"}
        >
          {editingKey ? <Edit2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
        </button>
        <button
          onClick={() => { setActiveTab('help'); resetForm(); }}
          className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-lg transition-all ${
            activeTab === 'help' 
              ? 'bg-white text-indigo-600 shadow-sm' 
              : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
          }`}
          title="Help & Tips"
        >
          <HelpCircle className="w-4 h-4" />
        </button>
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 custom-scrollbar">
        
        {activeTab === 'create' && (
          <form onSubmit={handleSave} className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider ml-1">Trigger</label>
              <div className="relative">
                <input
                  type="text"
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value)}
                  placeholder="e.g. ;email"
                  className="w-full pl-4 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all font-mono text-sm shadow-sm"
                  autoFocus
                />
              </div>
              <p className="text-[10px] text-slate-400 ml-1">Type this text to trigger the expansion automatically.</p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider ml-1">Expansion</label>
              <textarea
                value={valueInput}
                onChange={(e) => setValueInput(e.target.value)}
                placeholder="The long text you want to insert..."
                rows={6}
                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-sm shadow-sm resize-none"
              />
            </div>

            <div className="flex gap-3 pt-2">
              {editingKey && (
                <Button 
                  type="button" 
                  variant="ghost" 
                  onClick={() => { resetForm(); setActiveTab('list'); }}
                  className="flex-1"
                >
                  Cancel
                </Button>
              )}
              <Button type="submit" fullWidth disabled={!keyInput || !valueInput} className="shadow-lg shadow-indigo-200">
                <span className="flex items-center justify-center gap-2">
                  <Save className="w-4 h-4" /> {editingKey ? 'Update Shortcut' : 'Save Shortcut'}
                </span>
              </Button>
            </div>
          </form>
        )}

        {activeTab === 'list' && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
            {/* Search */}
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search shortcuts..."
                className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-sm shadow-sm"
              />
            </div>

            {/* List */}
            {Object.keys(shortcuts).length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center opacity-60">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                  <Plus className="w-8 h-8 text-slate-400" />
                </div>
                <p className="text-slate-900 font-medium">No shortcuts yet</p>
                <p className="text-xs text-slate-500 mt-1 max-w-[200px]">Create your first shortcut to start saving time.</p>
                <button 
                  onClick={() => setActiveTab('create')}
                  className="mt-4 text-indigo-600 text-xs font-semibold hover:underline"
                >
                  Create New
                </button>
              </div>
            ) : filteredShortcuts.length === 0 ? (
               <div className="text-center py-10 text-slate-500 text-sm">
                 No results found for "{searchQuery}"
               </div>
            ) : (
              <ul className="space-y-3 pb-4">
                {filteredShortcuts.map(([key, value]) => (
                  <li 
                    key={key} 
                    onClick={() => handleEdit(key, value)}
                    className="group bg-white border border-slate-200 p-3.5 rounded-xl hover:border-indigo-300 hover:shadow-md transition-all cursor-pointer relative overflow-hidden"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-100 font-mono">
                            {key}
                          </span>
                        </div>
                        <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                          {value}
                        </p>
                      </div>
                      
                      <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity absolute right-2 top-2 bg-white/80 backdrop-blur-sm p-1 rounded-lg border border-slate-100 shadow-sm">
                        <button
                          onClick={(e) => handleCopy(value, e)}
                          className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
                          title="Copy expansion"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => handleDelete(key, e)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {activeTab === 'help' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300 pb-4">
            
            {/* Intro */}
            <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
              <h3 className="font-bold text-indigo-900 flex items-center gap-2">
                <Zap className="w-4 h-4 fill-indigo-600 text-indigo-600" />
                How it Works
              </h3>
              <p className="text-sm text-indigo-800 mt-2 leading-relaxed">
                QuickText saves you time by automatically replacing short codes with long text while you type.
              </p>
              <div className="mt-3 flex items-center justify-center gap-3 text-sm font-mono bg-white/50 p-2 rounded-lg border border-indigo-100">
                <span className="text-slate-500">Type:</span>
                <span className="font-bold text-indigo-600">;hi</span>
                <span className="text-slate-400">→</span>
                <span className="text-slate-700">Hello there!</span>
              </div>
            </div>

            {/* Steps */}
            <div>
              <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-3 ml-1">Quick Start Guide</h4>
              <div className="space-y-4">
                
                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">1</div>
                  <div className="text-sm text-slate-600">
                    <strong className="text-slate-800 block mb-0.5">Create a Shortcut</strong>
                    Click the <span className="inline-flex items-center justify-center w-5 h-5 bg-slate-200 rounded align-middle mx-1"><Plus className="w-3 h-3" /></span> button above.
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">2</div>
                  <div className="text-sm text-slate-600">
                    <strong className="text-slate-800 block mb-0.5">Define Trigger & Text</strong>
                    Enter a short trigger (e.g. <code className="bg-slate-100 px-1 py-0.5 rounded text-indigo-600 font-bold">;email</code>) and the long text you want it to become.
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">3</div>
                  <div className="text-sm text-slate-600">
                    <strong className="text-slate-800 block mb-0.5">Use it anywhere</strong>
                    Go to any website and type your trigger. It will instantly expand into your long text!
                  </div>
                </div>

              </div>
            </div>

            {/* Tips */}
            <div className="bg-amber-50 p-4 rounded-xl border border-amber-100">
              <h4 className="font-bold text-amber-900 flex items-center gap-2 mb-2 text-sm">
                <Lightbulb className="w-4 h-4 text-amber-600" />
                Pro Tips
              </h4>
              <ul className="space-y-2 text-xs text-amber-800">
                <li className="flex gap-2 items-start">
                  <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0 text-amber-600" />
                  <span>Use special characters (like <b>;</b> or <b>/</b>) in your triggers so you don't trigger them by accident. (e.g. use <b>;date</b> instead of <b>date</b>).</span>
                </li>
                <li className="flex gap-2 items-start">
                  <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0 text-amber-600" />
                  <span>If a shortcut isn't working, try refreshing the webpage.</span>
                </li>
              </ul>
            </div>

          </div>
        )}
      </main>

      {/* Toast Notification */}
      {toast && (
        <div className={`fixed bottom-4 left-4 right-4 p-3 rounded-lg shadow-xl text-center text-sm font-medium animate-in slide-in-from-bottom-5 fade-in duration-300 z-50 ${
          toast.type === 'success' ? 'bg-slate-800 text-white' : 'bg-red-500 text-white'
        }`}>
          {toast.msg}
        </div>
      )}
    </div>
  );
};

export default App;