import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { 
  ShieldCheck, ShieldAlert, Clock, ExternalLink, CheckCircle2, XCircle, 
  Search, User, Mail, Calendar, Loader2, AlertCircle, Eye, FileText
} from 'lucide-react';
import API from '../../lib/api';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';

export function IdentityReview() {
  const { t } = useTranslation();
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [selectedProvider, setSelectedProvider] = useState<any>(null);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const { data } = await API.get('/admin/identity-verification');
      setRequests(data);
    } catch (error: any) {
      toast.error('Failed to load verification queue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleProcess = async (providerId: string, status: 'verified' | 'rejected') => {
    try {
      setProcessingId(providerId);
      await API.put(`/admin/identity-verification/${providerId}`, { status });
      setRequests(requests.filter(r => r._id !== providerId));
      setSelectedProvider(null);
      toast.success(status === 'verified' ? 'Provider authenticated!' : 'Application declined');
    } catch (error: any) {
      toast.error('Processing failed');
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-32 space-y-4">
      <Loader2 className="size-12 animate-spin text-primary opacity-20" />
      <p className="text-sm font-black uppercase tracking-[0.2em] text-muted-foreground animate-pulse">Scanning Trust Registry...</p>
    </div>
  );

  return (
    <div className="space-y-10 pb-20">
      <header className="px-2">
        <h1 className="text-4xl font-heading font-black tracking-tight mb-2">{t('identity_review')}</h1>
        <p className="text-muted-foreground font-medium">{t('identity_audit_desc') || 'Manually audit provider identities to maintain platform integrity'}</p>
      </header>

      {requests.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-secondary/20 rounded-[3rem] border border-dashed py-32 text-center"
        >
          <div className="size-24 rounded-full bg-secondary flex items-center justify-center mx-auto mb-8 text-4xl shadow-inner">🔒</div>
          <h2 className="text-3xl font-heading font-black mb-3">{t('queue_empty') || 'Queue Empty'}</h2>
          <p className="text-muted-foreground max-w-sm mx-auto font-medium">{t('stable_trust_desc') || 'Global trust levels are stable. No pending identity verification requests found.'}</p>
        </motion.div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-10">
          {/* List Section */}
          <div className="space-y-6">
            <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground ml-4 mb-4 flex items-center gap-2">
               <Clock className="size-3" /> Pending Review ({requests.length})
            </h2>
            <div className="grid gap-6">
              {requests.map((provider) => (
                <motion.div key={provider._id} layout>
                  <Card 
                    className={`group border-none shadow-premium-soft rounded-[2.5rem] bg-card/40 backdrop-blur-sm cursor-pointer transition-all duration-500 overflow-hidden ring-1 ring-white/10 ${selectedProvider?._id === provider._id ? 'ring-primary/50 bg-white dark:bg-black/40 shadow-premium scale-[1.02]' : 'hover:scale-[1.01]'}`}
                    onClick={() => setSelectedProvider(provider)}
                  >
                    <CardContent className="p-8 flex items-center gap-6">
                       <div className="size-16 rounded-[2rem] bg-indigo-500/10 text-indigo-600 flex items-center justify-center shadow-inner shrink-0 group-hover:scale-110 transition-transform">
                          <User className="size-8" />
                       </div>
                       <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                             <h3 className="text-xl font-black truncate">{provider.user?.name}</h3>
                             <Badge className="bg-amber-100 text-amber-700 border-amber-200 text-[10px] font-black uppercase">Review Required</Badge>
                          </div>
                          <div className="flex items-center gap-4 text-xs font-bold text-muted-foreground">
                             <span className="flex items-center gap-1"><Mail className="size-3" /> {provider.user?.email}</span>
                             <span className="flex items-center gap-1"><Calendar className="size-3" /> {provider.verificationDocs?.length} Files</span>
                          </div>
                       </div>
                       <div className="shrink-0 size-10 rounded-full border-2 border-primary/20 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all">
                          <Eye className="size-5" />
                       </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Details Section */}
          <div className="lg:sticky lg:top-24 h-fit">
            <AnimatePresence mode="wait">
              {selectedProvider ? (
                <motion.div
                  key={selectedProvider._id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                >
                  <Card className="border-none shadow-premium-dark rounded-[3rem] bg-slate-900 text-white overflow-hidden relative ring-1 ring-white/20">
                    <div className="absolute inset-0 bg-primary/20 blur-[120px] -z-10 opacity-30" />
                    <CardHeader className="p-10 pb-4">
                       <CardTitle className="text-2xl font-black uppercase tracking-widest text-primary flex items-center gap-3">
                          <ShieldAlert className="size-6" /> Identity Dossier
                       </CardTitle>
                    </CardHeader>
                    <CardContent className="p-10 pt-4 space-y-10">
                       <div className="space-y-6">
                          <div className="flex justify-between items-center pb-4 border-b border-white/10 group">
                             <span className="text-white/40 text-[10px] uppercase font-black tracking-widest group-hover:text-primary transition-colors">Legal Name</span>
                             <span className="font-black text-lg">{selectedProvider.user?.name}</span>
                          </div>
                          <div className="flex justify-between items-center pb-4 border-b border-white/10 group">
                             <span className="text-white/40 text-[10px] uppercase font-black tracking-widest group-hover:text-primary transition-colors">Specialty</span>
                             <span className="font-black text-primary uppercase text-xs tracking-wider">{selectedProvider.category}</span>
                          </div>
                       </div>

                       <div className="space-y-6">
                           <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40 flex items-center gap-2">
                              <FileText className="size-3 text-primary" /> Submitted Evidence
                           </h4>
                           <div className="grid gap-6">
                              {selectedProvider.verificationDocs?.map((doc: any, i: number) => {
                                 const isImageUrl = (url: string) => {
                                    return url.match(/\.(jpeg|jpg|gif|png|webp)$/i) || url.includes('cityserve-storage.local');
                                 };

                                 return (
                                    <div key={i} className="group/file space-y-3">
                                       <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10 group-hover/file:border-primary/30 transition-all">
                                          <div className="flex items-center gap-4">
                                             <div className="size-10 rounded-xl bg-white/10 flex items-center justify-center text-primary group-hover/file:bg-primary group-hover/file:text-white transition-all">
                                                <ShieldCheck className="size-5" />
                                             </div>
                                             <div>
                                                <p className="font-black text-sm">{doc.requirement?.name || 'Document'}</p>
                                                <p className="text-[9px] font-bold text-white/30 uppercase tracking-widest">{doc.url.includes('cityserve-storage') ? 'Uploaded File' : 'External Link'}</p>
                                             </div>
                                          </div>
                                          <Button 
                                             variant="ghost" 
                                             size="icon" 
                                             className="size-10 rounded-xl hover:bg-white/10"
                                             onClick={() => window.open(doc.url, '_blank')}
                                          >
                                             <ExternalLink className="size-4 text-white/40 group-hover/file:text-primary transition-all" />
                                          </Button>
                                       </div>
                                       
                                       {isImageUrl(doc.url) && (
                                          <div className="relative aspect-video rounded-3xl overflow-hidden border border-white/10 bg-black/40 group/img shadow-2xl">
                                             {doc.url.includes('cityserve-storage.local') ? (
                                                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8 space-y-4">
                                                   <div className="size-16 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                                      <FileText className="size-8" />
                                                   </div>
                                                   <div>
                                                      <p className="text-sm font-black text-white/80">{doc.url.split('/').pop()}</p>
                                                      <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mt-1">Local Secure Upload</p>
                                                   </div>
                                                   <Badge className="bg-emerald-500/20 text-emerald-400 border-none text-[9px] font-black uppercase tracking-widest">Integrity Verified</Badge>
                                                </div>
                                             ) : (
                                                <img 
                                                   src={doc.url} 
                                                   alt={doc.requirement?.name}
                                                   className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-700"
                                                   onError={(e: any) => {
                                                      e.target.style.display = 'none';
                                                      e.target.nextSibling.style.display = 'flex';
                                                   }}
                                                />
                                             )}
                                             <div className="hidden absolute inset-0 flex flex-col items-center justify-center bg-rose-500/5 text-rose-500/50 p-6 text-center">
                                                <XCircle className="size-8 mb-2" />
                                                <p className="text-[10px] font-black uppercase tracking-widest">Preview Unavailable</p>
                                             </div>
                                             <div className="absolute top-4 right-4 animate-in fade-in zoom-in duration-500">
                                                <Badge className="bg-black/60 backdrop-blur-md border-white/10 text-[9px] font-black uppercase tracking-widest px-3 py-1">
                                                   {t('preview') || 'Preview'}
                                                </Badge>
                                             </div>
                                          </div>
                                       )}
                                    </div>
                                 );
                              })}
                           </div>
                        </div>

                       <div className="flex gap-4 pt-6">
                          <Button 
                            className="flex-1 h-16 rounded-[2rem] bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xl shadow-2xl active:scale-95 transition-all"
                            onClick={() => handleProcess(selectedProvider._id, 'verified')}
                            disabled={!!processingId}
                          >
                             {processingId === selectedProvider._id ? <Loader2 className="size-6 animate-spin" /> : <>{t('verify')} <CheckCircle2 className="size-6 ml-2" /></>}
                          </Button>
                          <Button 
                            variant="ghost"
                            className="flex-1 h-16 rounded-[2rem] border-2 border-white/10 text-rose-500 hover:bg-rose-500/10 font-bold hover:border-rose-500/50"
                            onClick={() => handleProcess(selectedProvider._id, 'rejected')}
                            disabled={!!processingId}
                          >
                             {t('decline')} <XCircle className="size-5 ml-2" />
                          </Button>
                       </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ) : (
                <div className="h-[400px] flex flex-col items-center justify-center border-2 border-dashed rounded-[3rem] text-center p-12 space-y-4">
                   <div className="size-16 rounded-full bg-secondary flex items-center justify-center text-2xl">☝️</div>
                   <h3 className="text-xl font-heading font-black">Selection Required</h3>
                   <p className="text-sm text-muted-foreground font-medium">Choose a provider from the queue to start the identity auditing process.</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}
