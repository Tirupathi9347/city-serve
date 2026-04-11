import { useState } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { UserPlus } from 'lucide-react';
import { toast } from 'sonner';

import { triggerSuccessConfetti } from '../../lib/utils/confetti';
import API from '../../lib/api';

export function Signup() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [isError, setIsError] = useState(false);

  const handleSignup = async (role: 'customer' | 'provider') => {
    if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
      toast.error('Please fill in all fields');
      setIsError(true);
      setTimeout(() => setIsError(false), 500);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      setIsError(true);
      setTimeout(() => setIsError(false), 500);
      return;
    }

    const backendRole = role === 'customer' ? 'user' : 'provider';

    setLoading(true);
    setIsError(false);
    try {
      const { data } = await API.post('/auth/signup', {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: backendRole
      });

      localStorage.setItem('userInfo', JSON.stringify(data));
      toast.success(`Account created successfully!`);
      triggerSuccessConfetti();
      
      setTimeout(() => {
        navigate(`/${role}`);
      }, 800);
    } catch (error: any) {
      console.error('Signup Error:', error);
      const message = error.response?.data?.message || 'Signup failed. Please ensure the backend is connected to the database.';
      toast.error(message);
      setIsError(true);
      setTimeout(() => setIsError(false), 500);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-background flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <motion.h1 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-4xl font-bold text-blue-600 mb-2"
          >
            CityServe
          </motion.h1>
          <p className="text-gray-600">Join our service platform today</p>
        </div>

        <Card className={`shadow-premium border bg-card/40 backdrop-blur-2xl rounded-[2.5rem] overflow-hidden transition-all duration-300 ${isError ? 'animate-shake border-destructive/50' : ''}`}>
          <CardHeader>
            <CardTitle className="text-2xl">Create Account</CardTitle>
            <CardDescription>Sign up to get started with CityServe</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="customer" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="customer">Customer</TabsTrigger>
                <TabsTrigger value="provider">Provider</TabsTrigger>
              </TabsList>

              <TabsContent value="customer">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="customer-name">Full Name</Label>
                    <Input
                      id="customer-name"
                      placeholder="John Doe"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="customer-email">Email</Label>
                    <Input
                      id="customer-email"
                      type="email"
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="customer-password">Password</Label>
                    <Input
                      id="customer-password"
                      type="password"
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="customer-confirm-password">Confirm Password</Label>
                    <Input
                      id="customer-confirm-password"
                      type="password"
                      placeholder="••••••••"
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    />
                  </div>
                  <Button
                    className="w-full bg-blue-600 hover:bg-blue-700"
                    onClick={() => handleSignup('customer')}
                  >
                    <UserPlus className="mr-2 h-4 w-4" />
                    Sign Up as Customer
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="provider">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="provider-name">Full Name / Business Name</Label>
                    <Input
                      id="provider-name"
                      placeholder="John's Services"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="provider-email">Email</Label>
                    <Input
                      id="provider-email"
                      type="email"
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="provider-password">Password</Label>
                    <Input
                      id="provider-password"
                      type="password"
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="provider-confirm-password">Confirm Password</Label>
                    <Input
                      id="provider-confirm-password"
                      type="password"
                      placeholder="••••••••"
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    />
                  </div>
                  <Button
                    className="w-full bg-blue-600 hover:bg-blue-700"
                    onClick={() => handleSignup('provider')}
                  >
                    <UserPlus className="mr-2 h-4 w-4" />
                    Sign Up as Provider
                  </Button>
                </div>
              </TabsContent>
            </Tabs>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                Already have an account?{' '}
                <button
                  onClick={() => navigate('/login')}
                  className="text-blue-600 hover:underline font-medium"
                >
                  Sign in
                </button>
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
