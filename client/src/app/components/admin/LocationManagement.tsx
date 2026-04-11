import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { CheckCircle, XCircle, MapPin, Plus, Pencil, Trash2, Loader2 } from 'lucide-react';
import API from '../../lib/api';
import { toast } from 'sonner';

export function LocationManagement() {
  const [locations, setLocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingLocation, setEditingLocation] = useState<any>(null);
  const [newLocation, setNewLocation] = useState({ city: '', state: '' });
  const [editName, setEditName] = useState('');

  const fetchLocations = async () => {
    try {
      const { data } = await API.get('/locations');
      let allLocations = [...data];
      try {
        const pendingRes = await API.get('/admin/pending-locations');
        allLocations = [...allLocations, ...pendingRes.data];
      } catch (_) {}
      setLocations(allLocations);
    } catch (error) {
      console.error('Error fetching locations:', error);
      toast.error('Failed to load locations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLocations(); }, []);

  const handleApprove = async (locationId: string) => {
    try {
      await API.put(`/admin/approve-location/${locationId}`);
      toast.success('Location approved!');
      fetchLocations();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Approval failed');
    }
  };

  const handleReject = async (locationId: string) => {
    try {
      await API.delete(`/locations/${locationId}`);
      toast.info('Location request rejected');
      fetchLocations();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Rejection failed');
    }
  };

  const handleDelete = async (locationId: string) => {
    if (!confirm('Are you sure you want to delete this location?')) return;
    try {
      await API.delete(`/locations/${locationId}`);
      toast.success('Location deleted');
      fetchLocations();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Delete failed');
    }
  };

  const handleEdit = (location: any) => {
    setEditingLocation(location);
    setEditName(location.city_name);
    setIsEditDialogOpen(true);
  };

  const handleUpdateLocation = async () => {
    if (!editName.trim()) return toast.error('Location name cannot be empty');
    try {
      await API.put(`/locations/${editingLocation._id}`, { city_name: editName });
      toast.success('Location updated!');
      setIsEditDialogOpen(false);
      fetchLocations();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Update failed');
    }
  };

  const handleAddLocation = async () => {
    if (!newLocation.city || !newLocation.state) {
      return toast.error('Please fill in all fields');
    }
    try {
      await API.post('/locations', {
        city_name: `${newLocation.city}, ${newLocation.state}`,
        status: 'approved'
      });
      toast.success('New location added successfully!');
      setIsAddDialogOpen(false);
      setNewLocation({ city: '', state: '' });
      fetchLocations();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Add failed');
    }
  };

  const pendingLocations = locations.filter((l) => l.status === 'pending');
  const approvedLocations = locations.filter((l) => l.status === 'approved');

  return (
    <div className="space-y-10 pb-16">
      <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex items-end justify-between px-2">
        <div>
          <h1 className="text-4xl font-heading font-black tracking-tight mb-2">Location Hub</h1>
          <p className="text-muted-foreground font-medium">Manage and verify service zones across your network</p>
        </div>
        <Button className="bg-primary text-primary-foreground font-black rounded-xl h-12 px-6 shadow-xl" onClick={() => setIsAddDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" /> Map New Zone
        </Button>
      </motion.div>

      {loading ? (
        <div className="flex justify-center p-24"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>
      ) : (
        <div className="space-y-12">
          {/* Pending Section */}
          <AnimatePresence>
            {pendingLocations.length > 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <h2 className="text-xl font-heading font-black mb-6 px-2 flex items-center gap-2">
                  <span className="size-2 bg-amber-500 rounded-full animate-pulse" /> Deployment Requests ({pendingLocations.length})
                </h2>
                <div className="grid md:grid-cols-2 gap-6">
                  {pendingLocations.map((location) => (
                    <Card key={location._id} className="border-amber-200/50 bg-amber-500/5 rounded-[2rem] overflow-hidden">
                      <CardContent className="p-8">
                        <div className="flex items-center gap-4 mb-6">
                          <div className="bg-amber-500 text-white p-3 rounded-2xl"><MapPin className="h-6 w-6" /></div>
                          <div>
                            <h3 className="font-heading font-black text-xl">{location.city_name}</h3>
                            <Badge className="bg-amber-100 text-amber-800 border-amber-200 mt-1">Review Required</Badge>
                          </div>
                        </div>
                        <div className="flex gap-3 pt-4 border-t border-amber-200/20">
                          <Button className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl h-11" onClick={() => handleApprove(location._id)}>
                            <CheckCircle className="h-4 w-4 mr-2" /> Approve
                          </Button>
                          <Button variant="ghost" className="flex-1 text-rose-600 hover:bg-rose-500/10 font-bold rounded-xl h-11" onClick={() => handleReject(location._id)}>
                            <XCircle className="h-4 w-4 mr-2" /> Reject
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Active Locations */}
          <section>
            <h2 className="text-xl font-heading font-black mb-6 px-2 text-muted-foreground">
              Active Network ({approvedLocations.length})
            </h2>
            {approvedLocations.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">
                <MapPin className="h-12 w-12 mx-auto mb-4 opacity-20" />
                <p className="font-bold">No active locations yet. Add one above.</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {approvedLocations.map((location) => (
                  <Card key={location._id} className="hover:shadow-premium transition-all duration-300 rounded-[2rem] border bg-card/50 group">
                    <CardContent className="p-6">
                      <div className="flex items-center gap-4">
                        <div className="bg-primary/10 text-primary p-3 rounded-2xl group-hover:scale-110 transition-transform">
                          <MapPin className="h-5 w-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-heading font-black text-lg truncate">{location.city_name}</h3>
                          <Badge className="bg-emerald-500/10 text-emerald-600 border-none text-[10px] font-black uppercase tracking-tighter">Live Zone</Badge>
                        </div>
                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button size="icon" variant="ghost" className="size-8 rounded-lg" onClick={() => handleEdit(location)}>
                            <Pencil className="size-3.5" />
                          </Button>
                          <Button size="icon" variant="ghost" className="size-8 rounded-lg text-destructive hover:text-destructive" onClick={() => handleDelete(location._id)}>
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Add Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="sm:max-w-md bg-card border shadow-premium rounded-[2.5rem] p-8">
          <DialogHeader className="items-center text-center">
            <div className="size-16 rounded-[1.5rem] bg-blue-500/10 text-blue-600 flex items-center justify-center mx-auto mb-4">
              <MapPin className="size-8" />
            </div>
            <DialogTitle className="text-2xl font-heading font-black">Deploy New Zone</DialogTitle>
            <p className="text-muted-foreground font-medium pt-1">Map a new operational city to the platform</p>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="font-bold text-sm">City Name</Label>
              <Input placeholder="e.g., Delhi" className="h-12 rounded-xl" value={newLocation.city} onChange={(e) => setNewLocation({ ...newLocation, city: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label className="font-bold text-sm">State / Region</Label>
              <Input placeholder="e.g., NCR" className="h-12 rounded-xl" value={newLocation.state} onChange={(e) => setNewLocation({ ...newLocation, state: e.target.value })} />
            </div>
          </div>
          <DialogFooter className="flex-col gap-2">
            <Button className="w-full font-black rounded-xl h-12 shadow-xl" onClick={handleAddLocation}>Verify & Add Zone</Button>
            <Button variant="ghost" className="w-full font-bold rounded-xl h-11" onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-md bg-card border shadow-premium rounded-[2.5rem] p-8">
          <DialogHeader className="items-center text-center">
            <div className="size-16 rounded-[1.5rem] bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
              <Pencil className="size-8" />
            </div>
            <DialogTitle className="text-2xl font-heading font-black">Edit Location</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="font-bold text-sm">Location Name</Label>
              <Input className="h-12 rounded-xl" value={editName} onChange={(e) => setEditName(e.target.value)} />
            </div>
          </div>
          <DialogFooter className="flex-col gap-2">
            <Button className="w-full font-black rounded-xl h-12 shadow-xl" onClick={handleUpdateLocation}>Save Changes</Button>
            <Button variant="ghost" className="w-full font-bold rounded-xl h-11" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
