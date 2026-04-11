import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import {
  Plus, Edit, Trash2, DollarSign, Loader2, MapPin,
  Clock, CheckCircle, XCircle, Briefcase, RefreshCw
} from 'lucide-react';
import API from '../../lib/api';
import { toast } from 'sonner';

const STATUS_CONFIG: Record<string, {
  label: string;
  badgeClass: string;
  icon: React.ReactNode;
  cardBorder: string;
  headerGradient: string;
  tab: string;
}> = {
  pending: {
    label: 'Pending Approval',
    badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 border-amber-200 dark:border-amber-700',
    icon: <Clock className="h-3 w-3" />,
    cardBorder: 'border-amber-200 dark:border-amber-800/60',
    headerGradient: 'from-amber-400 to-orange-400',
    tab: 'Pending',
  },
  approved: {
    label: 'Approved & Live',
    badgeClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300 border-emerald-200 dark:border-emerald-700',
    icon: <CheckCircle className="h-3 w-3" />,
    cardBorder: 'border-emerald-200 dark:border-emerald-800/60',
    headerGradient: 'from-emerald-400 to-teal-400',
    tab: 'Approved',
  },
  rejected: {
    label: 'Rejected',
    badgeClass: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 border-red-200 dark:border-red-700',
    icon: <XCircle className="h-3 w-3" />,
    cardBorder: 'border-red-200 dark:border-red-800/60',
    headerGradient: 'from-red-400 to-rose-400',
    tab: 'Rejected',
  },
};

export function ServiceManagement() {
  const [myServices, setMyServices] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingService, setEditingService] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [formData, setFormData] = useState({
    title: '', category: '', location: '', price: '', description: '',
    covered_areas: '', landmark: '', distance_from_landmark: '', estimated_time: '', map_link: ''
  });

  const fetchServices = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const { data } = await API.get('/services/provider');
      setMyServices(data);
    } catch (error) {
      console.error('Error fetching services:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const { data } = await API.get('/categories');
      setCategories(data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchLocations = async () => {
    try {
      const { data } = await API.get('/locations');
      setLocations(data);
    } catch (error) {
      console.error('Error fetching locations:', error);
    }
  };

  useEffect(() => {
    const init = async () => {
      await Promise.all([fetchServices(), fetchCategories(), fetchLocations()]);
    };
    init();
  }, []);

  const handleAddService = () => {
    setEditingService(null);
    setFormData({ title: '', category: '', location: '', price: '', description: '' });
    setIsDialogOpen(true);
  };

  const handleEditService = (service: any) => {
    setEditingService(service);
    setFormData({
      title: service.title,
      category: service.category,
      location: service.location,
      price: service.price.toString(),
      description: service.description,
      covered_areas: service.covered_areas ? service.covered_areas.join(', ') : '',
      landmark: service.landmark || '',
      distance_from_landmark: service.distance_from_landmark?.toString() || '',
      estimated_time: service.estimated_time || '',
      map_link: service.map_link || '',
    });
    setIsDialogOpen(true);
  };

  const handleDeleteService = async (serviceId: string) => {
    if (!confirm('Are you sure you want to delete this service?')) return;
    try {
      await API.delete(`/services/${serviceId}`);
      toast.success('Service deleted');
      setMyServices(prev => prev.filter(s => s._id !== serviceId));
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Delete failed');
    }
  };

  const handleSubmit = async () => {
    if (!formData.title || !formData.category || !formData.price || !formData.location || !formData.landmark || !formData.distance_from_landmark || !formData.estimated_time) {
      toast.error('Please fill in all required fields including location details');
      return;
    }
    try {
      const payload = { 
        ...formData, 
        price: parseFloat(formData.price),
        distance_from_landmark: parseFloat(formData.distance_from_landmark),
        covered_areas: formData.covered_areas.split(',').map(s => s.trim()).filter(Boolean)
      };
      if (editingService) {
        const { data } = await API.put(`/services/${editingService._id}`, payload);
        setMyServices(prev => prev.map(s => s._id === editingService._id ? data : s));
        toast.success('Service updated & re-submitted for approval');
      } else {
        const { data } = await API.post('/services', payload);
        // Optimistically add to the list immediately so provider sees it right away
        setMyServices(prev => [data, ...prev]);
        toast.success('Service submitted for approval! It appears below as Pending.');
        setActiveTab('pending');
      }
      setIsDialogOpen(false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const counts = {
    all: myServices.length,
    pending: myServices.filter(s => (s.status || 'pending') === 'pending').length,
    approved: myServices.filter(s => s.status === 'approved').length,
    rejected: myServices.filter(s => s.status === 'rejected').length,
  };

  const displayedServices = activeTab === 'all'
    ? myServices
    : myServices.filter(s => (s.status || 'pending') === activeTab);

  const tabs: { key: typeof activeTab; label: string; count: number; color: string }[] = [
    { key: 'all', label: 'All Services', count: counts.all, color: 'text-blue-600 dark:text-blue-400' },
    { key: 'pending', label: 'Pending', count: counts.pending, color: 'text-amber-600 dark:text-amber-400' },
    { key: 'approved', label: 'Approved', count: counts.approved, color: 'text-emerald-600 dark:text-emerald-400' },
    { key: 'rejected', label: 'Rejected', count: counts.rejected, color: 'text-red-600 dark:text-red-400' },
  ];

  return (
    <div className="p-4 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold dark:text-white flex items-center gap-3">
            <Briefcase className="h-8 w-8 text-blue-600" />
            My Services
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Add services and track their approval status
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="dark:border-gray-700 dark:text-gray-300"
            onClick={() => fetchServices(true)}
            disabled={refreshing}
          >
            <RefreshCw className={`h-4 w-4 mr-1 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button className="bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-500/20" onClick={handleAddService}>
            <Plus className="h-4 w-4 mr-2" />
            Add Service
          </Button>
        </div>
      </motion.div>

      {/* Status Summary Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-2 md:grid-cols-4 gap-4"
      >
        {[
          { label: 'Total Services', count: counts.all, icon: <Briefcase className="h-5 w-5" />, color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20 dark:text-blue-400' },
          { label: 'Pending Review', count: counts.pending, icon: <Clock className="h-5 w-5" />, color: 'text-amber-600 bg-amber-50 dark:bg-amber-900/20 dark:text-amber-400' },
          { label: 'Live & Approved', count: counts.approved, icon: <CheckCircle className="h-5 w-5" />, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 dark:text-emerald-400' },
          { label: 'Rejected', count: counts.rejected, icon: <XCircle className="h-5 w-5" />, color: 'text-red-600 bg-red-50 dark:bg-red-900/20 dark:text-red-400' },
        ].map((stat) => (
          <Card key={stat.label} className="border dark:border-gray-800 dark:bg-gray-900/50">
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`p-2 rounded-xl ${stat.color}`}>{stat.icon}</div>
              <div>
                <div className="text-2xl font-bold dark:text-white">{stat.count}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">{stat.label}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 dark:bg-gray-800/60 p-1 rounded-xl w-fit">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
              activeTab === tab.key
                ? 'bg-white dark:bg-gray-900 shadow-sm dark:text-white'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            }`}
          >
            {tab.label}
            {tab.count > 0 && (
              <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 ${activeTab === tab.key ? tab.color : ''}`}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Service Grid */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      ) : displayedServices.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
          <div className="text-6xl mb-4">
            {activeTab === 'pending' ? '⏳' : activeTab === 'approved' ? '✅' : activeTab === 'rejected' ? '❌' : '🛠️'}
          </div>
          <p className="text-lg font-medium dark:text-white mb-1">
            {activeTab === 'all' ? 'No services yet' : `No ${activeTab} services`}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {activeTab === 'all' ? 'Add your first service using the button above.' : `You have no ${activeTab} services at the moment.`}
          </p>
        </motion.div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {displayedServices.map((service, index) => {
              const status = service.status || 'pending';
              const cfg = STATUS_CONFIG[status];
              return (
                <motion.div
                  key={service._id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.25, delay: index * 0.04 }}
                >
                  <Card className={`h-full flex flex-col border-2 ${cfg.cardBorder} dark:bg-gray-900/60 overflow-hidden group hover:shadow-xl transition-all duration-300`}>
                    {/* Color top bar */}
                    <div className={`h-1.5 bg-gradient-to-r ${cfg.headerGradient} w-full`} />

                    <CardContent className="p-5 flex-1 flex flex-col">
                      {/* Title + Actions */}
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <h3 className="font-bold text-lg dark:text-white leading-tight line-clamp-2">
                          {service.title}
                        </h3>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                          <button
                            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white transition-colors"
                            onClick={() => handleEditService(service)}
                            title="Edit"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 transition-colors"
                            onClick={() => handleDeleteService(service._id)}
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      {/* Status Badge */}
                      <Badge className={`${cfg.badgeClass} flex items-center gap-1.5 w-fit mb-3 border text-xs font-semibold px-2.5 py-1`}>
                        {cfg.icon}
                        {cfg.label}
                      </Badge>

                      {/* Description */}
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2 flex-1">
                        {service.description}
                      </p>

                      {/* Meta info */}
                      <div className="space-y-2 text-sm border-t dark:border-gray-800 pt-3">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-500 dark:text-gray-400">Category</span>
                          <span className="font-semibold capitalize dark:text-gray-200 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded text-xs">
                            {service.category || '—'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-500 dark:text-gray-400">Location</span>
                          <span className="font-medium dark:text-gray-200 flex items-center gap-1 text-xs">
                            <MapPin className="h-3 w-3 text-blue-500" />
                            {service.location}
                          </span>
                        </div>
                        <div className="flex items-center justify-between pt-1 border-t dark:border-gray-800">
                          <span className="text-gray-500 dark:text-gray-400">Price</span>
                          <span className="text-xl font-bold text-blue-600 dark:text-blue-400 flex items-center">
                            <DollarSign className="h-4 w-4" />{service.price}
                          </span>
                        </div>
                      </div>

                      {/* Rejection help message */}
                      {status === 'rejected' && (
                        <div className="mt-3 text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 rounded-lg px-3 py-2">
                          This service was rejected. Edit and resubmit for admin review.
                        </div>
                      )}
                      {status === 'pending' && (
                        <div className="mt-3 text-xs text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 rounded-lg px-3 py-2">
                          Awaiting admin approval. Visible only to you for now.
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </motion.div>
        </AnimatePresence>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto dark:bg-gray-950 dark:border-gray-800">
          <DialogHeader>
            <DialogTitle className="dark:text-white text-xl">
              {editingService ? 'Edit Service' : 'Add New Service'}
            </DialogTitle>
          </DialogHeader>

          {!editingService && (
            <div className="flex items-start gap-3 bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-300 rounded-xl px-4 py-3 text-sm border border-amber-200 dark:border-amber-800">
              <Clock className="h-4 w-4 mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold">Approval required</p>
                <p className="text-xs mt-0.5 opacity-80">Your service will be visible to you immediately as <strong>Pending</strong>. It goes live after admin approval.</p>
              </div>
            </div>
          )}

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="service-title">Service Title *</Label>
              <Input
                id="service-title"
                placeholder="e.g., Professional Home Cleaning"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="dark:bg-gray-900 dark:border-gray-700"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Category *</Label>
                <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
                  <SelectTrigger className="dark:bg-gray-900 dark:border-gray-700">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.length === 0 ? (
                      <SelectItem value="none" disabled>No categories available</SelectItem>
                    ) : categories.map((cat) => (
                      <SelectItem key={cat._id} value={cat.name}>{cat.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Location *</Label>
                <Select value={formData.location} onValueChange={(v) => setFormData({ ...formData, location: v })}>
                  <SelectTrigger className="dark:bg-gray-900 dark:border-gray-700">
                    <SelectValue placeholder="Select location" />
                  </SelectTrigger>
                  <SelectContent>
                    {locations.length === 0 ? (
                      <SelectItem value="none" disabled>No locations available</SelectItem>
                    ) : locations.map((loc) => (
                      <SelectItem key={loc._id} value={loc.city_name}>{loc.city_name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="price">Price (in $) *</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  id="price"
                  type="number"
                  placeholder="50"
                  className="pl-9 dark:bg-gray-900 dark:border-gray-700"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                placeholder="Describe your service in detail..."
                rows={4}
                className="dark:bg-gray-900 dark:border-gray-700 resize-none"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            {/* Service Location Details */}
            <div className="pt-4 border-t dark:border-gray-800 space-y-4">
              <h3 className="text-sm font-black uppercase text-blue-600 tracking-wider">Service Location Details</h3>
              
              <div className="space-y-1.5">
                <Label htmlFor="covered-areas">Covered Areas (comma-separated) *</Label>
                <Input
                  id="covered-areas"
                  placeholder="e.g., Downtown, Uptown, Silicon Valley"
                  value={formData.covered_areas}
                  onChange={(e) => setFormData({ ...formData, covered_areas: e.target.value })}
                  className="dark:bg-gray-900 dark:border-gray-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="landmark">Landmark *</Label>
                  <Input
                    id="landmark"
                    placeholder="e.g., Central Park"
                    value={formData.landmark}
                    onChange={(e) => setFormData({ ...formData, landmark: e.target.value })}
                    className="dark:bg-gray-900 dark:border-gray-700"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="distance">Distance from Landmark (km) *</Label>
                  <Input
                    id="distance"
                    type="number"
                    placeholder="e.g., 2.5"
                    value={formData.distance_from_landmark}
                    onChange={(e) => setFormData({ ...formData, distance_from_landmark: e.target.value })}
                    className="dark:bg-gray-900 dark:border-gray-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="time">Estimated Arrival Time *</Label>
                  <Input
                    id="time"
                    placeholder="e.g., 20 mins"
                    value={formData.estimated_time}
                    onChange={(e) => setFormData({ ...formData, estimated_time: e.target.value })}
                    className="dark:bg-gray-900 dark:border-gray-700"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="map-link">Google Maps Link</Label>
                  <Input
                    id="map-link"
                    type="url"
                    placeholder="https://goo.gl/maps/..."
                    value={formData.map_link}
                    onChange={(e) => setFormData({ ...formData, map_link: e.target.value })}
                    className="dark:bg-gray-900 dark:border-gray-700"
                  />
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setIsDialogOpen(false)} className="dark:border-gray-700 dark:text-gray-300">
              Cancel
            </Button>
            <Button className="bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-500/20" onClick={handleSubmit}>
              {editingService ? 'Update & Resubmit' : 'Submit for Approval'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
