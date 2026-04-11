import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { CheckCircle, XCircle, Plus, Loader2, FolderTree, Pencil, Trash2 } from 'lucide-react';
import API from '../../lib/api';
import { toast } from 'sonner';

const containerVariants: any = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants: any = {
  hidden: { opacity: 0, scale: 0.95, y: 20 },
  visible: { 
    opacity: 1, 
    scale: 1, 
    y: 0,
    transition: {
      duration: 0.4,
      ease: [0.22, 1, 0.36, 1]
    }
  }
};

export function CategoryManagement() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [editName, setEditName] = useState('');
  const [newCategory, setNewCategory] = useState({
    name: '',
    description: '',
    icon: '📦',
  });

  const fetchCategories = async () => {
    try {
      const allRes = await API.get('/categories');
      const pendingRes = await API.get('/admin/pending-categories');
      setCategories([...allRes.data, ...pendingRes.data]);
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleApprove = async (categoryId: string) => {
    try {
      await API.put(`/admin/approve-category/${categoryId}`);
      toast.success('Category approved successfully!');
      fetchCategories();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Approval failed');
    }
  };

  const handleReject = async (categoryId: string) => {
    try {
      await API.delete(`/categories/${categoryId}`);
      toast.error('Category request rejected');
      fetchCategories();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Rejection failed');
    }
  };

  const handleAddCategory = async () => {
    if (!newCategory.name) {
      toast.error('Please fill in the category name');
      return;
    }
    try {
      await API.post('/categories', { name: newCategory.name, status: 'approved' });
      toast.success('Category added successfully!');
      setIsDialogOpen(false);
      setNewCategory({ name: '', description: '', icon: '📦' });
      fetchCategories();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Add failed.');
    }
  };

  const handleEdit = (category: any) => {
    setEditingCategory(category);
    setEditName(category.name);
    setIsEditDialogOpen(true);
  };

  const handleUpdateCategory = async () => {
    if (!editName.trim()) return toast.error('Name cannot be empty');
    try {
      await API.put(`/categories/${editingCategory._id}`, { name: editName });
      toast.success('Category updated!');
      setIsEditDialogOpen(false);
      fetchCategories();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Update failed');
    }
  };

  const handleDelete = async (categoryId: string) => {
    if (!confirm('Are you sure you want to delete this category?')) return;
    try {
      await API.delete(`/categories/${categoryId}`);
      toast.success('Category deleted');
      fetchCategories();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Delete failed');
    }
  };

  const pendingCategories = categories.filter((c) => c.status === 'pending');
  const approvedCategories = categories.filter((c) => c.status === 'approved');

  return (
    <div className="space-y-10 pb-16">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="flex items-end justify-between px-2"
      >
        <div>
          <h1 className="text-4xl font-heading font-black tracking-tight mb-2">Category Studio</h1>
          <p className="text-muted-foreground font-medium">Organize and curate service taxonomies for the marketplace</p>
        </div>
        <Button
          className="bg-primary text-primary-foreground font-black rounded-xl h-12 px-6 shadow-xl"
          onClick={() => setIsDialogOpen(true)}
        >
          <Plus className="h-4 w-4 mr-2" />
          Create Class
        </Button>
      </motion.div>

      {loading ? (
        <div className="flex justify-center p-24">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      ) : (
        <div className="space-y-12">
          {/* Pending Section */}
          <AnimatePresence>
            {pendingCategories.length > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <h2 className="text-xl font-heading font-black mb-6 px-2 flex items-center gap-2">
                  <span className="size-2 bg-amber-500 rounded-full animate-pulse" />
                  Category Proposals
                </h2>
                <motion.div 
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  className="grid md:grid-cols-2 gap-6"
                >
                  {pendingCategories.map((category) => (
                    <motion.div key={category._id} variants={itemVariants}>
                      <Card className="border-amber-200/50 bg-amber-500/5 backdrop-blur-sm rounded-[2rem] overflow-hidden shadow-none hover:shadow-premium transition-all duration-500 group">
                        <CardContent className="p-8">
                          <div className="flex items-start justify-between mb-6">
                            <div className="flex items-start gap-4">
                              <div className="size-14 rounded-2xl bg-amber-500 text-white flex items-center justify-center text-3xl shadow-lg shadow-amber-500/20">
                                📦
                              </div>
                              <div>
                                <h3 className="font-heading font-black text-xl leading-tight">
                                  {category.name}
                                </h3>
                                <Badge className="bg-amber-100 text-amber-800 border-amber-200 mt-1 pointer-events-none">
                                  Taxonomy Review
                                </Badge>
                              </div>
                            </div>
                            <span className="text-[10px] font-mono font-black text-amber-700/50 uppercase tracking-widest pt-1">
                              ID: {category._id.slice(-6).toUpperCase()}
                            </span>
                          </div>

                          <div className="flex gap-3 pt-4 border-t border-amber-200/20">
                            <Button
                              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl h-12 shadow-lg shadow-emerald-500/20"
                              onClick={() => handleApprove(category._id)}
                            >
                              <CheckCircle className="h-4 w-4 mr-2" />
                              Validate
                            </Button>
                            <Button
                              variant="ghost"
                              className="flex-1 text-rose-600 hover:bg-rose-500/10 font-bold rounded-xl h-12"
                              onClick={() => handleReject(category._id)}
                            >
                              <XCircle className="h-4 w-4 mr-2" />
                              Dismiss
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Active Section */}
          <section>
            <h2 className="text-xl font-heading font-black mb-6 px-2 flex items-center gap-2 text-muted-foreground">
              Marketplace Taxonomy ({approvedCategories.length})
            </h2>
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {approvedCategories.map((category) => (
                <motion.div key={category._id} variants={itemVariants}>
                  <Card key={category._id} className="hover:shadow-premium transition-all duration-300 rounded-[2rem] border bg-card/50 group overflow-hidden h-full">
                    <CardContent className="p-6 text-center flex flex-col items-center">
                      <div className="size-16 rounded-[1.5rem] bg-secondary/50 mb-4 flex items-center justify-center text-3xl group-hover:scale-110 group-hover:bg-primary/10 transition-all duration-300">
                         📦
                      </div>
                      <h3 className="font-heading font-black text-lg mb-2">{category.name}</h3>
                      <Badge className="bg-emerald-500/10 text-emerald-600 border-none text-[10px] font-black uppercase tracking-tighter">Active</Badge>
                      <div className="mt-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                         <Button size="icon" variant="ghost" className="size-8 rounded-lg" onClick={() => handleEdit(category)}>
                           <Pencil className="size-3.5" />
                         </Button>
                         <Button size="icon" variant="ghost" className="size-8 rounded-lg text-destructive hover:text-destructive" onClick={() => handleDelete(category._id)}>
                           <Trash2 className="size-3.5" />
                         </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </section>
        </div>
      )}

      {/* Add Category Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-md bg-card border shadow-premium rounded-[2.5rem] p-8">
          <DialogHeader className="pt-4 items-center">
            <div className="size-16 rounded-[1.5rem] bg-indigo-500/10 text-indigo-600 flex items-center justify-center mx-auto mb-4">
               <FolderTree className="size-8" />
            </div>
            <DialogTitle className="text-2xl font-heading font-black tracking-tight">Add Category</DialogTitle>
            <p className="text-muted-foreground font-medium pt-2 text-center">Create a new service category</p>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="font-bold text-sm">Category Name *</Label>
              <Input placeholder="e.g., Appliance Repair" className="h-12 rounded-xl" value={newCategory.name} onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })} />
            </div>
          </div>
          <DialogFooter className="flex-col gap-2">
            <Button className="w-full font-black rounded-xl h-12 shadow-xl" onClick={handleAddCategory}>Add Category</Button>
            <Button variant="ghost" className="w-full font-bold rounded-xl h-11" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Category Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-md bg-card border shadow-premium rounded-[2.5rem] p-8">
          <DialogHeader className="items-center text-center">
            <div className="size-16 rounded-[1.5rem] bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
              <Pencil className="size-8" />
            </div>
            <DialogTitle className="text-2xl font-heading font-black">Edit Category</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="font-bold text-sm">Category Name</Label>
              <Input className="h-12 rounded-xl" value={editName} onChange={(e) => setEditName(e.target.value)} />
            </div>
          </div>
          <DialogFooter className="flex-col gap-2">
            <Button className="w-full font-black rounded-xl h-12 shadow-xl" onClick={handleUpdateCategory}>Save Changes</Button>
            <Button variant="ghost" className="w-full font-bold rounded-xl h-11" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
