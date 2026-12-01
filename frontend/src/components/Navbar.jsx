import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ChefHat, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

// Lien de navigation : fond grisé quand la page est active
function NavItem({ to, children }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cn(
          'rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
          isActive && 'bg-muted text-foreground'
        )
      }
    >
      {children}
    </NavLink>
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
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <nav className="mx-auto flex h-14 max-w-5xl items-center gap-1 px-4">
        <Link to="/" className="mr-auto flex items-center gap-2 font-semibold">
          <ChefHat className="size-5" />
          Recettes
        </Link>
        {user ? (
          <>
            <NavItem to="/recipes">Recettes</NavItem>
            <NavItem to="/ingredients">Ingrédients</NavItem>
            <NavItem to="/lists">Mes listes</NavItem>
            {user.role === 'admin' && <NavItem to="/admin">Admin</NavItem>}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="ml-2 rounded-full" aria-label="Mon compte">
                  <Avatar>
                    <AvatarFallback>{user.username?.[0]?.toUpperCase()}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuLabel className="flex items-center justify-between gap-2">
                  <span className="truncate">{user.username}</span>
                  {user.role === 'admin' && <Badge variant="secondary">admin</Badge>}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut />
                  Déconnexion
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        ) : (
          <>
            <Button variant="ghost" asChild>
              <Link to="/login">Connexion</Link>
            </Button>
            <Button asChild>
              <Link to="/register">Inscription</Link>
            </Button>
          </>
        )}
      </nav>
    </header>
  );
}
