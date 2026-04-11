import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { 
  ShieldCheck, Plus, Trash2, Edit2, Save, X, 
  Settings2, Info, Loader2, AlertCircle 
} from 'lucide-react';
import { Switch } from '../ui/switch';
import API from '../../lib/api';
import { toast } from 'sonner';

export function VerificationSettings() {
  const [requirements, setRequirements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    isRequired: true
  });

  const fetchRequirements = async () => {
    try {
      setLoading(true);
      const { data } = await API.get('/admin/verification-requirements');
      setRequirements(data);
    } catch (error: any) {
      toast.error('Failed to load requirements');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequirements();
  }, []);

  const handleCreate = async () => {
    if (!formData.name) return toast.error('Name is required');
    try {
      const { data } = await API.post('/admin/verification-requirements', formData);
      setRequirements([...requirements, data]);
      setIsAdding(false);
      setFormData({ name: '', description: '', isRequired: true });
      toast.success('Requirement created');
    } catch (error: any) {
      toast.error('Failed to create requirement');
    }
  };

  const handleUpdate = async (id: string) => {
    try {
      const { data } = await API.put(`/admin/verification-requirements/${id}`, formData);
      setRequirements(requirements.map(r => r._id === id ? data : r));
      setEditingId(null);
      setFormData({ name: '', description: '', isRequired: true });
      toast.success('Requirement updated');
    } catch (error: any) {
      toast.error('Update failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to remove this requirement? Existing submissions will not be deleted but new providers won\'t see this.')) return;
    try {
      await API.delete(`/admin/verification-requirements/${id}`);
      setRequirements(requirements.filter(r => r._id !== id));
      toast.success('Requirement removed');
    } catch (error: any) {
      toast.error('Delete failed');
    }
  };

  const startEdit = (req: any) => {
    setEditingId(req._id);
    setFormData({
      name: req.name,
      description: req.description || '',
      isRequired: req.isRequired
    });
    setIsAdding(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-2">
        <div className="space-y-1">
          <h1 className="text-4xl font-heading font-black tracking-tight">Trust Configuration</h1>
          <p className="text-muted-foreground font-medium">Define which documents providers must submit to earn a verified status</p>
        </div>
        {!isAdding && !editingId && (
          <Button 
            className="rounded-2xl h-12 px-6 font-black bg-primary shadow-lg shadow-primary/20 transition-all active:scale-95"
            onClick={() => setIsAdding(true)}
          >
            <Plus className="size-5 mr-2" /> Add Requirement
          </Button>
        )}
      </header>

      {/* Add / Edit Form */}
      <AnimatePresence mode="wait">
        {(isAdding || editingId) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card className="border-none shadow-premium rounded-[2.5rem] bg-card/50 backdrop-blur-xl overflow-hidden ring-1 ring-white/10">
              <CardHeader className="p-8 pb-4">
                <CardTitle className="text-2xl font-black flex items-center gap-3">
                  <div className="size-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                    {editingId ? <Edit2 className="size-5" /> : <Plus className="size-5" />}
                  </div>
                  {editingId ? 'Edit Requirement' : 'New Identity Document'}
                </CardTitle>
                <CardDescription className="text-sm font-medium">
                  Specify the document name and why it is needed.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-8 pt-4 space-y-6">
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Document Name</Label>
                    <Input 
                      placeholder="e.g., Aadhar Card, Trade License"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="h-12 rounded-xl bg-white/5 border-2 font-bold focus:border-primary transition-all"
                    />
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Requirement Type</Label>
                    <div className="flex items-center justify-between p-3 px-4 rounded-xl bg-white/5 border-2 border-dashed">
                       <span className="text-sm font-bold">Mandatory Document?</span>
                       <Switch 
                        checked={formData.isRequired}
                        onCheckedChange={(val) => setFormData({...formData, isRequired: val})}
                       />
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Description / Instructions</Label>
                  <Input 
                    placeholder="Tell providers exactly what to upload (e.g., Front side only)"
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="h-12 rounded-xl bg-white/5 border-2 font-bold focus:border-primary transition-all"
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <Button 
                    className="flex-1 h-14 rounded-2xl font-black text-lg bg-primary shadow-lg shadow-primary/20"
                    onClick={editingId ? () => handleUpdate(editingId) : handleCreate}
                  >
                    <Save className="size-5 mr-2" /> {editingId ? 'Save Changes' : 'Create Requirement'}
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="size-14 rounded-2xl border-2"
                    onClick={() => { setIsAdding(false); setEditingId(null); setFormData({name:'', description:'', isRequired:true}) }}
                  >
                    <X className="size-6" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid gap-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center p-20 space-y-4">
            <Loader2 className="size-10 animate-spin text-primary opacity-20" />
            <p className="text-xs font-black uppercase tracking-widest text-muted-foreground animate-pulse">Loading Registry...</p>
          </div>
        ) : requirements.length === 0 ? (
          <div className="text-center p-20 rounded-[3rem] border border-dashed bg-secondary/20">
             <div className="size-20 rounded-full bg-secondary flex items-center justify-center mx-auto mb-6 text-3xl">📇</div>
             <h3 className="text-xl font-heading font-black">No documents defined</h3>
             <p className="text-muted-foreground max-w-sm mx-auto mt-2">Start by adding a requirement like "National ID" or "Business Permit".</p>
          </div>
        ) : (
          requirements.map((req) => (
            <motion.div 
              key={req._id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <Card className="group border-none shadow-premium-soft rounded-[2rem] bg-card/40 backdrop-blur-sm hover:bg-white dark:hover:bg-black/40 transition-all duration-300 ring-1 ring-white/5">
                <CardContent className="p-6 flex items-center gap-6">
                  <div className={`size-14 rounded-2xl flex items-center justify-center shrink-0 shadow-inner ${req.isRequired ? 'bg-rose-500/10 text-rose-600' : 'bg-blue-500/10 text-blue-600'}`}>
                    <ShieldCheck className="size-6" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="text-lg font-black tracking-tight">{req.name}</h3>
                      {req.isRequired && (
                        <Badge className="bg-rose-100 text-rose-700 border-rose-200 text-[9px] font-black uppercase px-2 py-0">Mandatory</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground font-medium truncate">{req.description || 'No instructions provided.'}</p>
                  </div>

                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="size-10 rounded-xl hover:bg-primary/10 hover:text-primary transition-colors"
                      onClick={() => startEdit(req)}
                    >
                      <Edit2 className="size-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="size-10 rounded-xl hover:bg-rose-500/10 hover:text-rose-600 transition-colors"
                      onClick={() => handleDelete(req._id)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))
        )}
      </div>

      <div className="p-8 rounded-[2.5rem] bg-indigo-600/5 border border-indigo-600/10 flex items-start gap-4">
        <div className="p-3 rounded-2xl bg-indigo-600/10 text-indigo-600 shadow-sm shrink-0">
          <Info className="size-6" />
        </div>
        <div>
           <h4 className="text-sm font-black uppercase tracking-tight text-indigo-700">How it works</h4>
           <ul className="mt-2 space-y-2">
             <li className="text-sm font-medium text-slate-600 dark:text-slate-400">1. Providers will see these requirements in their <span className="font-black text-indigo-600">Verification Center</span>.</li>
             <li className="text-sm font-medium text-slate-600 dark:text-slate-400">2. They must upload a file link for each mandatory document.</li>
             <li className="text-sm font-medium text-slate-600 dark:text-slate-400">3. You manually review their submissions in the <span className="font-black text-indigo-600">Identity Review</span> portal.</li>
           </ul>
        </div>
      </div>
    </div>
  );
}
