import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { UserRole } from '@/types/fleet';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Truck, Eye, EyeOff, Shield, BarChart3, Route, Zap, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { motion } from 'framer-motion';

const roles: UserRole[] = ['Fleet Manager', 'Dispatcher', 'Safety Officer', 'Financial Analyst'];

const features = [
  { icon: Truck, title: 'Fleet Tracking', desc: 'Real-time vehicle monitoring & management' },
  { icon: Route, title: 'Smart Dispatch', desc: 'AI-powered trip planning & optimization' },
  { icon: Shield, title: 'Compliance', desc: 'Automated license & safety checks' },
  { icon: BarChart3, title: 'Analytics', desc: 'Deep insights & ROI calculations' },
];

const Login = () => {
  const { login, register } = useAuth();
  const { toast } = useToast();

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginShowPw, setLoginShowPw] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPw, setRegConfirmPw] = useState('');
  const [regRole, setRegRole] = useState<UserRole>('Fleet Manager');
  const [regShowPw, setRegShowPw] = useState(false);
  const [regLoading, setRegLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword.trim()) {
      toast({ title: 'Error', description: 'Email aur password dono required hain.', variant: 'destructive' });
      return;
    }
    setLoginLoading(true);
    const result = await login(loginEmail.trim(), loginPassword);
    setLoginLoading(false);
    if (!result.success) {
      toast({ title: 'Login Failed', description: result.error || 'Invalid credentials', variant: 'destructive' });
    } else {
      toast({ title: 'Welcome!', description: 'Login successful.' });
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim() || !regPassword.trim()) {
      toast({ title: 'Error', description: 'Sabhi fields fill karein.', variant: 'destructive' });
      return;
    }
    if (regPassword.length < 6) {
      toast({ title: 'Error', description: 'Password minimum 6 characters ka hona chahiye.', variant: 'destructive' });
      return;
    }
    if (regPassword !== regConfirmPw) {
      toast({ title: 'Error', description: 'Passwords match nahi kar rahe.', variant: 'destructive' });
      return;
    }
    setRegLoading(true);
    const result = await register(regEmail.trim(), regPassword, regName.trim(), regRole);
    setRegLoading(false);
    if (!result.success) {
      toast({ title: 'Registration Failed', description: result.error || 'Registration error', variant: 'destructive' });
    } else {
      toast({ title: 'Registration Successful!', description: 'Please check your email to verify your account before logging in.' });
    }
  };

  return (
    <div className="min-h-screen flex bg-background gradient-mesh">
      {/* Hero Section - Left */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-[55%] relative overflow-hidden">
        <div className="absolute inset-0">
          <motion.div
            className="absolute top-20 left-20 w-72 h-72 rounded-full bg-primary/5 blur-3xl"
            animate={{ scale: [1, 1.2, 1], x: [0, 30, 0], y: [0, -20, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute bottom-32 right-20 w-96 h-96 rounded-full bg-accent/5 blur-3xl"
            animate={{ scale: [1.2, 1, 1.2], x: [0, -20, 0] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute top-1/2 left-1/3 w-48 h-48 rounded-full bg-chart-5/5 blur-3xl"
            animate={{ y: [0, 40, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>

        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: 'linear-gradient(hsl(var(--foreground)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--foreground)) 1px, transparent 1px)',
          backgroundSize: '60px 60px'
        }} />

        <div className="relative z-10 flex flex-col justify-center px-12 xl:px-20 w-full">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <div className="flex items-center gap-3 mb-8">
              <div className="p-3 rounded-2xl bg-primary/10 glow-primary">
                <Truck className="h-8 w-8 text-primary" />
              </div>
              <span className="text-sm font-medium text-primary tracking-widest uppercase">FleetFlow</span>
            </div>
            <h1 className="text-5xl xl:text-6xl font-bold tracking-tight leading-[1.1] mb-6">
              <span className="text-foreground">Manage Your</span><br />
              <span className="text-primary glow-text">Entire Fleet</span><br />
              <span className="text-foreground">From One Place</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-md mb-12 leading-relaxed">
              Replace manual logbooks with a centralized, rule-based digital system.
              Track vehicles, drivers, trips, and expenses — all in real-time.
            </p>
          </motion.div>

          <motion.div className="grid grid-cols-2 gap-4 max-w-lg" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.3 }}>
            {features.map((f, i) => (
              <motion.div key={f.title} className="glass rounded-xl p-4 group hover:border-primary/30 transition-all duration-300" whileHover={{ y: -2, scale: 1.02 }} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + i * 0.1 }}>
                <f.icon className="h-5 w-5 text-primary mb-2 group-hover:scale-110 transition-transform" />
                <p className="text-sm font-semibold text-foreground">{f.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{f.desc}</p>
              </motion.div>
            ))}
          </motion.div>

          <motion.div className="flex gap-8 mt-12 pt-8 border-t border-border/50 max-w-lg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}>
            {[{ value: '99.9%', label: 'Uptime' }, { value: '500+', label: 'Vehicles' }, { value: '24/7', label: 'Monitoring' }].map(s => (
              <div key={s.label}>
                <p className="text-2xl font-bold text-primary">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Form Section - Right */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <motion.div className="w-full max-w-md" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.2 }}>
          <div className="lg:hidden text-center mb-8">
            <div className="inline-flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-xl bg-primary/10">
                <Truck className="h-7 w-7 text-primary" />
              </div>
              <span className="text-2xl font-bold tracking-tight">FleetFlow</span>
            </div>
            <p className="text-sm text-muted-foreground">Fleet & Logistics Management</p>
          </div>

          <Card className="border-border/30 glass shadow-2xl shadow-primary/5">
            <CardContent className="p-8">
              <div className="mb-6">
                <h2 className="text-2xl font-bold tracking-tight">Welcome back</h2>
                <p className="text-sm text-muted-foreground mt-1">Sign in to your account or create a new one</p>
              </div>

              <Tabs defaultValue="login" className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-6 bg-muted/50">
                  <TabsTrigger value="login">Login</TabsTrigger>
                  <TabsTrigger value="register">Register</TabsTrigger>
                </TabsList>

                <TabsContent value="login">
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Email</label>
                      <Input type="email" placeholder="you@example.com" value={loginEmail} onChange={e => setLoginEmail(e.target.value)} className="h-11 bg-muted/30 border-border/50 focus:border-primary/50" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Password</label>
                      <div className="relative">
                        <Input type={loginShowPw ? 'text' : 'password'} placeholder="Enter password" value={loginPassword} onChange={e => setLoginPassword(e.target.value)} className="h-11 bg-muted/30 border-border/50 focus:border-primary/50" />
                        <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" onClick={() => setLoginShowPw(!loginShowPw)}>
                          {loginShowPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                    <Button type="submit" className="w-full h-11 text-base font-semibold glow-primary" disabled={loginLoading}>
                      {loginLoading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Zap className="h-4 w-4 mr-2" />}
                      Sign In
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="register">
                  <form onSubmit={handleRegister} className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Full Name</label>
                      <Input placeholder="Enter your name" value={regName} onChange={e => setRegName(e.target.value)} className="h-11 bg-muted/30 border-border/50" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Email</label>
                      <Input type="email" placeholder="you@example.com" value={regEmail} onChange={e => setRegEmail(e.target.value)} className="h-11 bg-muted/30 border-border/50" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Role</label>
                      <Select value={regRole} onValueChange={v => setRegRole(v as UserRole)}>
                        <SelectTrigger className="h-11 bg-muted/30 border-border/50"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {roles.map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Password</label>
                      <div className="relative">
                        <Input type={regShowPw ? 'text' : 'password'} placeholder="Min 6 characters" value={regPassword} onChange={e => setRegPassword(e.target.value)} className="h-11 bg-muted/30 border-border/50" />
                        <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" onClick={() => setRegShowPw(!regShowPw)}>
                          {regShowPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Confirm Password</label>
                      <Input type="password" placeholder="Re-enter password" value={regConfirmPw} onChange={e => setRegConfirmPw(e.target.value)} className="h-11 bg-muted/30 border-border/50" />
                    </div>
                    <Button type="submit" className="w-full h-11 text-base font-semibold glow-primary" disabled={regLoading}>
                      {regLoading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                      Create Account
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          <p className="text-center text-xs text-muted-foreground mt-6">
            Built with ❤️ for modern fleet operations
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
