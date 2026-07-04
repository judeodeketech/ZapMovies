import { Link, useNavigate } from "@tanstack/react-router";
import { User as UserIcon, LogOut, Bookmark, LayoutDashboard } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { isAdminQuery } from "@/lib/api/admin.functions";

export function AuthMenu() {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: adminInfo } = useQuery({ ...isAdminQuery(user?.id), enabled: !!user });
  const isAdmin = !!adminInfo?.isAdmin;

  if (loading) return <div className="h-9 w-9" />;

  if (!user) {
    return (
      <Button asChild size="sm" variant="secondary" className="font-semibold">
        <Link to="/auth">Sign in</Link>
      </Button>
    );
  }

  const name = (user.user_metadata?.full_name as string) || user.email || "Account";
  const avatar = user.user_metadata?.avatar_url as string | undefined;
  const initial = name.charAt(0).toUpperCase();

  const handleSignOut = async () => {
    await qc.cancelQueries();
    qc.clear();
    await signOut();
    navigate({ to: "/", replace: true });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="rounded-full ring-2 ring-transparent hover:ring-primary/40 transition" aria-label="Account menu">
          <Avatar className="h-9 w-9">
            {avatar && <AvatarImage src={avatar} alt="" />}
            <AvatarFallback className="bg-primary/20 text-primary font-bold">{initial}</AvatarFallback>
          </Avatar>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="truncate">{name}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/profile"><UserIcon className="h-4 w-4 mr-2" /> Profile</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/watchlist"><Bookmark className="h-4 w-4 mr-2" /> Watchlist</Link>
        </DropdownMenuItem>
        {isAdmin && (
          <DropdownMenuItem asChild>
            <Link to="/admin"><LayoutDashboard className="h-4 w-4 mr-2" /> Admin Dashboard</Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleSignOut} className="text-destructive focus:text-destructive">
          <LogOut className="h-4 w-4 mr-2" /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
