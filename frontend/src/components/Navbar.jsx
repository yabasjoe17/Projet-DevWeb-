import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ChefHat, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { majuscule } from '@/lib/format';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

// Liens du menu (Admin seulement pour les administrateurs)
function liensPour(user) {
  const liens = [
    { to: '/', label: 'Accueil', end: true },
    { to: '/recipes', label: 'Recettes' },
    { to: '/ingredients', label: 'Ingrédients' },
    { to: '/lists', label: 'Mes listes' },
  ];
  if (user.role === 'admin') liens.push({ to: '/admin', label: 'Admin' });
  return liens;
}

// Lien en forme de pilule : fond blanc quand la page est active
function NavItem({ to, end, children }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(
          'rounded-full px-4 py-1.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground',
          isActive && 'bg-background text-foreground shadow-sm'
        )
      }
    >
      {children}
    </NavLink>
  );
}

// Logo « Ma Cuisine » : carré rouge arrondi avec une toque
function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight">
      <span className="flex size-9 items-center justify-center rounded-xl bg-brand text-brand-foreground">
        <ChefHat className="size-5" />
      </span>
      Ma Cuisine
    </Link>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
        <Logo />
        {user ? (
          <>
            {/* Menu en pilules (écran large) */}
            <div className="mx-auto hidden items-center gap-1 rounded-full bg-muted p-1 md:flex">
              {liensPour(user).map((l) => (
                <NavItem key={l.to} to={l.to} end={l.end}>
                  {l.label}
                </NavItem>
              ))}
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label="Mon compte"
                  className="ml-auto flex size-10 items-center justify-center rounded-full bg-foreground text-sm font-bold text-background outline-none transition-transform hover:scale-105 focus-visible:ring-3 focus-visible:ring-ring/50 md:ml-0"
                >
                  {user.username?.[0]?.toUpperCase()}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel className="flex items-center justify-between gap-2">
                  <span className="truncate">{majuscule(user.username)}</span>
                  {user.role === 'admin' && <Badge variant="secondary">admin</Badge>}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {/* Sur petit écran, le menu passe dans la liste déroulante */}
                <div className="md:hidden">
                  {liensPour(user).map((l) => (
                    <DropdownMenuItem key={l.to} onClick={() => navigate(l.to)}>
                      {l.label}
                    </DropdownMenuItem>
                  ))}
                  <DropdownMenuSeparator />
                </div>
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut />
                  Déconnexion
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        ) : (
          <div className="ml-auto flex items-center gap-2">
            <Button variant="ghost" asChild>
              <Link to="/login">Connexion</Link>
            </Button>
            <Button variant="brand" asChild>
              <Link to="/register">Inscription</Link>
            </Button>
          </div>
        )}
      </nav>
    </header>
  );
}
