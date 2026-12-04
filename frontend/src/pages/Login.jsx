import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import PasswordInput from '../components/PasswordInput.jsx';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useTitre } from '@/lib/useTitre';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  // « Se souvenir de moi » : on garde aussi l'email pour pré-remplir le champ la prochaine fois
  const [email, setEmail] = useState(() => localStorage.getItem('emailMemorise') ?? '');
  useTitre('Connexion');
  const [remember, setRemember] = useState(() => localStorage.getItem('emailMemorise') !== null);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      await login(email, password, remember);
      if (remember) localStorage.setItem('emailMemorise', email);
      else localStorage.removeItem('emailMemorise');
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
    setSending(false);
  }

  if (user) return <Navigate to="/" />;

  return (
    <Card className="mx-auto mt-6 w-full max-w-md rounded-[28px] p-2 shadow-sm sm:mt-12">
      <CardHeader>
        <CardTitle className="text-3xl font-extrabold tracking-tight">Connexion</CardTitle>
        <CardDescription>Connecte-toi pour retrouver tes recettes et tes listes.</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="flex flex-col gap-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">Mot de passe</Label>
            <PasswordInput id="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <label className="flex cursor-pointer items-start gap-3 select-none">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="mt-0.5 size-4 shrink-0 cursor-pointer accent-brand"
            />
            <span>
              <span className="block text-sm font-medium">Se souvenir de moi</span>
              <span className="block text-xs text-muted-foreground">
                Rester connecté 30 jours sur cet appareil. À éviter sur un ordinateur partagé.
              </span>
            </span>
          </label>
        </CardContent>
        <CardFooter className="mt-6 flex-col gap-3">
          <Button type="submit" variant="brand" size="lg" className="w-full" disabled={sending}>
            {sending ? 'Connexion...' : 'Se connecter'}
          </Button>
          <p className="text-sm text-muted-foreground">
            Pas encore de compte ?{' '}
            <Link to="/register" className="font-medium text-foreground underline underline-offset-4">
              Créer un compte
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
