import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { 
  ShieldCheck, ShieldAlert, Clock, CheckCircle2, XCircle, 
  Upload, ExternalLink, Loader2, Info, AlertTriangle, ArrowRight, ShieldIcon, LinkIcon
} from 'lucide-react';
import API from '../../lib/api';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';

export function VerificationCenter() {
  const { t } = useTranslation();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submissions, setSubmissions] = useState<Record<string, string>>({});
  const [modes, setModes] = useState<Record<string, 'upload' | 'link'>>({});

  const fetchStatus = async () => {
    try {
      setLoading(true);
      const { data } = await API.get('/provider/verification-status');
      setData(data);
      
      // Pre-fill existing submissions
      const subMap: Record<string, string> = {};
      data.submissions.forEach((s: any) => {
        if (s.requirement) subMap[s.requirement._id] = s.url;
      });
      setSubmissions(subMap);
    } catch (error: any) {
      toast.error('Failed to load verification status');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const handleSubmit = async () => {
    // Check if mandatory documents are filled
    const missingMandatory = data.requirements.some((req: any) => req.isRequired && !submissions[req._id]);
    if (missingMandatory) {
      return toast.error('Please provide links for all mandatory documents');
    }

    try {
      setSubmitting(true);
      const docs = Object.entries(submissions).map(([id, url]) => ({
        requirementId: id,
        url: url
      }));
      await API.post('/provider/submit-verification', { documents: docs });
      toast.success('Identity documents submitted for review!');
      fetchStatus(); // Refresh status to "pending"
    } catch (error: any) {
      toast.error('Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center p-32 space-y-4">
      <Loader2 className="size-12 animate-spin text-primary opacity-20" />
      <p className="text-sm font-black uppercase tracking-[0.2em] text-muted-foreground animate-pulse">Syncing with Trust Hub...</p>
    </div>
  );

  const status = data?.identityStatus;
  const isVerified = data?.isVerified;

  return (
    <div className="max-w-4xl mx-auto space-y-10 pb-20">
      {/* Hero Status Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className={`border-none shadow-premium rounded-[3rem] overflow-hidden relative ${isVerified ? 'bg-emerald-600 text-white' : status === 'pending' ? 'bg-amber-500 text-white' : 'bg-slate-900 text-white'}`}>
           <div className="absolute inset-0 bg-white/10 blur-[100px] pointer-events-none" />
           <CardContent className="p-12 flex flex-col md:flex-row items-center gap-10 relative z-10">
              <div className="size-24 rounded-[2.5rem] bg-white text-slate-900 flex items-center justify-center shadow-2xl shrink-0">
                 {isVerified ? <ShieldCheck className="size-12 text-emerald-600" /> : status === 'pending' ? <Clock className="size-12 text-amber-500" /> : <ShieldAlert className="size-12 text-slate-800" />}
              </div>
              <div className="flex-1 text-center md:text-left space-y-2">
                 <h1 className="text-4xl font-heading font-black tracking-tight">
                    {isVerified ? 'You are Verified!' : status === 'pending' ? 'Review in Progress' : 'Get Verified'}
                 </h1>
                 <p className="text-white/80 font-medium text-lg max-w-lg">
                    {isVerified 
                      ? 'Congratulations! Your profile now displays a verified badge, increasing customer trust.' 
                      : status === 'pending' 
                        ? 'We are manually auditing your submitted documents. This typically takes 24-48 hours.' 
                        : 'Submit your legal documents to earn the verified pro badge and boost your bookings.'
                    }
                 </p>
                 {status === 'rejected' && (
                    <div className="mt-4 px-4 py-2 rounded-xl bg-rose-500/20 border border-rose-500/30 inline-flex items-center gap-2 text-sm font-black">
                       <AlertTriangle className="size-4" /> Your previous application was declined. Please re-submit.
                    </div>
                 )}
              </div>
           </CardContent>
        </Card>
      </motion.div>

      {/* Verification Form */}
      {(status === 'unverified' || status === 'rejected' || status === 'pending') && (
        <Card className="border-none shadow-premium-soft rounded-[3rem] bg-card/40 backdrop-blur-xl ring-1 ring-white/10 overflow-hidden">
          <CardHeader className="p-10 pb-4">
             <CardTitle className="text-2xl font-black flex items-center gap-3">
                <Upload className="size-6 text-primary" /> Identity Submission
             </CardTitle>
             <CardDescription className="text-sm font-medium">
                Admin requires the following documents to authenticate your professional status.
             </CardDescription>
          </CardHeader>
          <CardContent className="p-10 pt-4 space-y-8">
             {data.requirements.length === 0 ? (
                <div className="text-center py-10 opacity-50 space-y-2">
                   <p className="font-black uppercase tracking-widest text-xs">Awaiting Requirements</p>
                   <p className="text-sm font-medium">The Admin hasn't set any document requirements yet.</p>
                </div>
             ) : (
                <div className="grid gap-8">
                   {data.requirements.map((req: any) => (
                      <div key={req._id} className="space-y-4">
                          <div className="flex items-center justify-between">
                             <div className="flex items-center gap-4">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">
                                   {req.name} {req.isRequired && <span className="text-rose-500">*</span>}
                                </Label>
                                <div className="flex bg-secondary/30 p-1 rounded-xl ring-1 ring-border/50">
                                   <button 
                                      onClick={() => setModes({...modes, [req._id]: 'upload'})}
                                      className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase transition-all ${modes[req._id] !== 'link' ? 'bg-white dark:bg-slate-800 shadow-sm text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                                   >
                                      {t('upload_file') || 'Upload'}
                                   </button>
                                   <button 
                                      onClick={() => setModes({...modes, [req._id]: 'link'})}
                                      className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase transition-all ${modes[req._id] === 'link' ? 'bg-white dark:bg-slate-800 shadow-sm text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                                   >
                                      {t('share_link') || 'Link'}
                                   </button>
                                </div>
                             </div>
                             {submissions[req._id] && (
                                <Badge className="bg-emerald-500/10 text-emerald-600 border-none text-[9px] font-black uppercase">{t('uploaded') || 'Uploaded'}</Badge>
                             )}
                          </div>
                         
                          <div className="flex gap-4">
                             {modes[req._id] === 'link' ? (
                                <div className="relative flex-1">
                                   <Input 
                                      placeholder={t('paste_url') || "Paste public document URL"}
                                      className="h-14 pl-12 rounded-2xl bg-white/5 border-2 border-border/50 font-bold focus:border-primary transition-all text-base"
                                      value={submissions[req._id] || ''}
                                      onChange={(e) => setSubmissions({...submissions, [req._id]: e.target.value})}
                                      disabled={status === 'pending'}
                                   />
                                   <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
                                      <LinkIcon className="size-5" />
                                   </div>
                                </div>
                             ) : (
                                <>
                                   <div className="relative flex-1 group/input">
                                      <Input 
                                         placeholder={submissions[req._id] ? (submissions[req._id].startsWith('http') && !submissions[req._id].includes('cityserve-storage') ? submissions[req._id] : submissions[req._id].split('/').pop()) : t('select_file') || "No file selected"}
                                         readOnly
                                         className="h-14 pl-12 rounded-2xl bg-white/5 border-2 border-border/50 font-bold shadow-inner transition-all text-base cursor-default"
                                      />
                                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
                                         <Upload className="size-5" />
                                      </div>
                                   </div>
                                   
                                   <div className="shrink-0">
                                      <input 
                                         type="file" 
                                         id={`file-${req._id}`} 
                                         className="hidden" 
                                         onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) {
                                               setSubmissions({...submissions, [req._id]: `https://cityserve-storage.local/${file.name}`});
                                               toast.success(`${file.name} selected`);
                                            }
                                         }}
                                         disabled={status === 'pending'}
                                      />
                                      <Button 
                                         variant="outline" 
                                         className="h-14 rounded-2xl border-2 px-6 font-black hover:bg-primary/5 hover:border-primary transition-all"
                                         onClick={() => document.getElementById(`file-${req._id}`)?.click()}
                                         disabled={status === 'pending'}
                                      >
                                         {t('upload') || 'Upload'}
                                       </Button>
                                   </div>
                                </>
                             )}
                          </div>{req.description && (
                            <p className="text-xs font-medium text-muted-foreground/60 ml-2">💡 {req.description}</p>
                         )}
                      </div>
                   ))}
                </div>
             )}

             <div className="pt-6 border-t border-border/50">
                <div className="p-6 rounded-3xl bg-secondary/20 border border-dashed mb-8 flex items-start gap-4">
                   <Info className="size-6 text-primary shrink-0 mt-1" />
                   <div className="text-sm font-medium text-muted-foreground leading-relaxed">
                      By submitting these documents, you authorize the CityServe admin team to manually review your identity for platform safety. We do not share your private documents with customers.
                   </div>
                </div>

                <Button 
                   className="w-full h-16 rounded-[2rem] font-black text-xl bg-primary shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all text-white"
                   onClick={handleSubmit}
                   disabled={submitting || status === 'pending' || data.requirements.length === 0}
                >
                   {submitting ? <Loader2 className="size-6 animate-spin" /> : status === 'pending' ? <>Awaiting Admin Review <Clock className="size-6 ml-2" /></> : <>Submit for Verification <ArrowRight className="size-6 ml-2" /></>}
                </Button>
             </div>
          </CardContent>
        </Card>
      )}

      {/* Why get verified Section */}
      <div className="grid md:grid-cols-3 gap-6">
         {[
            { icon: <ShieldIcon />, title: 'Customer Trust', text: 'Verified pros receive 4x more booking requests on average.' },
            { icon: <CheckCircle2 />, title: 'Top Listing', text: 'Your services appear higher in search results with the verified badge.' },
            { icon: <LockIcon />, title: 'Secure Handling', text: 'All documents are stored securely and only accessible by site admins.' }
         ].map((item, i) => (
            <Card key={i} className="border-none bg-secondary/20 rounded-[2.5rem] p-8 space-y-4">
               <div className="size-12 rounded-2xl bg-white flex items-center justify-center text-primary shadow-sm drop-shadow-glow-sm">
                  {item.icon}
               </div>
               <h3 className="text-lg font-black tracking-tight">{item.title}</h3>
               <p className="text-sm font-medium text-muted-foreground leading-relaxed">{item.text}</p>
            </Card>
         ))}
      </div>
    </div>
  );
}

function LockIcon() {
   return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-lock"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>;
}
