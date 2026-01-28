import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Eye, EyeOff, AlertCircle, Shield, Users, User } from 'lucide-react';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import levoLogoFull from '@/assets/levo-logo-full.png';
import levoLogoIcon from '@/assets/levo-logo-icon.png';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please enter both email and password');
      return;
    }

    const success = await login(email, password);
    if (success) {
      navigate('/');
    } else {
      setError('Invalid email or password');
    }
  };

  const handleDemoLogin = async (role: 'super' | 'admin' | 'user') => {
    const credentials = {
      super: { email: 'super@levohub.com', password: 'super123' },
      admin: { email: 'admin@levohub.com', password: 'admin123' },
      user: { email: 'user@levohub.com', password: 'user123' },
    };

    const { email, password } = credentials[role];
    setEmail(email);
    setPassword(password);
    
    const success = await login(email, password);
    if (success) {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background via-background to-accent/20">
      {/* Header */}
      <header className="flex items-center justify-between p-4 lg:p-6">
        <div className="flex items-center gap-3">
          <img 
            src={levoLogoIcon} 
            alt="LEVO Design" 
            className="h-10 w-10 object-contain"
          />
          <span className="text-xl font-bold text-foreground">LevoHub</span>
        </div>
        <ThemeToggle />
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md space-y-6">
          <Card className="border-border/50 shadow-xl">
            <CardHeader className="space-y-4 text-center">
              <div className="flex justify-center">
                <img 
                  src={levoLogoFull} 
                  alt="LEVO Design" 
                  className="h-16 object-contain dark:brightness-0 dark:invert"
                />
              </div>
              <div className="space-y-1">
                <CardTitle className="text-2xl font-bold">Welcome back</CardTitle>
                <CardDescription>
                  Sign in to your account to continue
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <Alert variant="destructive" className="py-2">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isLoading}
                    className="h-11"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={isLoading}
                      className="h-11 pr-10"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 h-11 w-11 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <Eye className="h-4 w-4 text-muted-foreground" />
                      )}
                    </Button>
                  </div>
                </div>

                <Button 
                  type="submit" 
                  className="w-full h-11" 
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <div className="flex items-center gap-2">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      Signing in...
                    </div>
                  ) : (
                    'Sign in'
                  )}
                </Button>
              </form>
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
              <div className="relative w-full">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">
                    Demo Accounts
                  </span>
                </div>
              </div>

              <div className="grid gap-2 w-full">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full justify-start gap-3 h-12"
                  onClick={() => handleDemoLogin('super')}
                  disabled={isLoading}
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-destructive/10">
                    <Shield className="h-4 w-4 text-destructive" />
                  </div>
                  <div className="flex flex-col items-start">
                    <span className="font-medium">Super Admin</span>
                    <span className="text-xs text-muted-foreground">Full system access</span>
                  </div>
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  className="w-full justify-start gap-3 h-12"
                  onClick={() => handleDemoLogin('admin')}
                  disabled={isLoading}
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                    <Users className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex flex-col items-start">
                    <span className="font-medium">Admin</span>
                    <span className="text-xs text-muted-foreground">Team management access</span>
                  </div>
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  className="w-full justify-start gap-3 h-12"
                  onClick={() => handleDemoLogin('user')}
                  disabled={isLoading}
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-success/10">
                    <User className="h-4 w-4 text-success" />
                  </div>
                  <div className="flex flex-col items-start">
                    <span className="font-medium">Employee</span>
                    <span className="text-xs text-muted-foreground">Personal tasks only</span>
                  </div>
                </Button>
              </div>
            </CardFooter>
          </Card>

          <p className="text-center text-sm text-muted-foreground">
            LEVO Design – Construction Workflow Management
          </p>
        </div>
      </main>
    </div>
  );
};

export default Login;
