
import { useState } from 'react';
import { Menu, X, ShoppingCart, User, Settings, LogOut, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useNavigate, useLocation } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { useExternalLinks } from '@/hooks/useExternalLinks';

interface HeaderProps {
  onLoginClick: () => void;
  onCartClick: () => void;
  cartItemCount?: number;
}

export const Header = ({ onLoginClick, onCartClick, cartItemCount = 0 }: HeaderProps) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();
  const { user, isAdmin, signOut } = useAuth();
  const { links } = useExternalLinks();

  const scrollToMusic = () => {
    const musicSection = document.getElementById('music-section');
    if (musicSection) {
      musicSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleNavClick = (item: any) => {
    if (item.external && item.url) {
      window.open(item.url, '_blank');
    } else if (item.action) {
      // Se é o item música, sempre navega para a home e faz scroll
      if (item.name === t('nav.music')) {
        if (location.pathname !== '/') {
          navigate('/');
          // Aguarda um pouco para a página carregar antes de fazer scroll
          setTimeout(() => {
            const musicSection = document.getElementById('music-section');
            if (musicSection) {
              musicSection.scrollIntoView({ behavior: 'smooth' });
            }
          }, 100);
        } else {
          item.action();
        }
      } else {
        item.action();
      }
    } else {
      navigate(item.path);
    }
  };

  const navItems = [
    { name: t('nav.music'), path: '/', action: scrollToMusic },
    { name: t('nav.artists'), path: '/artists' },
    { 
      name: t('nav.shop'), 
      path: '/shop',
      external: true,
      url: links.store?.url
    },
    { 
      name: t('nav.radio'), 
      path: '/radio',
      external: true,
      url: links.radio?.url
    },
    { 
      name: t('nav.playlist'), 
      path: '/playlist',
      external: true,
      url: links.playlist?.url
    },
    { name: t('nav.contact'), path: '/contact' },
  ];

  const isActive = (path: string) => {
    if (path === '/') {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
      {/* Top marquee strip */}
      <div className="bg-foreground text-background py-1 overflow-hidden">
        <div className="marquee text-xs font-medium tracking-widest">
          <span className="mx-8">ASTRAL WAVE RECORDS</span>
          <span className="mx-8">ELECTRONIC MUSIC LABEL</span>
          <span className="mx-8">ASTRAL WAVE RECORDS</span>
          <span className="mx-8">PUSHING BOUNDARIES</span>
          <span className="mx-8">ASTRAL WAVE RECORDS</span>
          <span className="mx-8">SOUND & CREATIVITY</span>
        </div>
      </div>

      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div 
            className="flex items-center space-x-3 cursor-pointer group"
            onClick={() => navigate('/')}
          >
            <img 
              src="/lovable-uploads/2e82b0ae-4011-4b9d-9052-c6a4bc0e2a97.png" 
              alt="ASTRAL WAVE" 
              className="h-8 w-auto group-hover:scale-110 transition-transform duration-200"
            />
            <div className="text-xl font-bold text-glow">ASTRAL WAVE</div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            {navItems.map((item) => (
              <button
                key={item.name}
                onClick={() => handleNavClick(item)}
                className={`nav-link text-sm font-medium tracking-wide ${
                  isActive(item.path) ? 'active' : ''
                }`}
              >
                {item.name}
              </button>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center space-x-4">
            <LanguageSwitcher />
            <Button
              variant="ghost"
              size="sm"
              onClick={onCartClick}
              className="relative"
            >
              <ShoppingCart className="h-5 w-5" />
              {cartItemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground rounded-full text-xs w-5 h-5 flex items-center justify-center">
                  {cartItemCount}
                </span>
              )}
            </Button>
            
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="btn-outline">
                    <User className="h-4 w-4 mr-2" />
                    {user.email}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => navigate('/favorites')}>
                    <Heart className="h-4 w-4 mr-2" />
                    Meus Favoritos
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/purchases')}>
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    Minhas Compras
                  </DropdownMenuItem>
                  {isAdmin && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => navigate('/admin')}>
                        <Settings className="h-4 w-4 mr-2" />
                        Painel Admin
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={signOut}>
                    <LogOut className="h-4 w-4 mr-2" />
                    Sair
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={onLoginClick}
                className="btn-outline"
              >
                <User className="h-4 w-4 mr-2" />
                {t('header.login')}
              </Button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="lg:hidden"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden py-4 border-t border-border">
            <nav className="flex flex-col space-y-4">
              {navItems.map((item) => (
                <button
                  key={item.name}
                  onClick={() => {
                    handleNavClick(item);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`nav-link text-left ${
                    isActive(item.path) ? 'active' : ''
                  }`}
                >
                  {item.name}
                </button>
              ))}
              <div className="flex flex-col space-y-2 pt-4 border-t border-border">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    onCartClick();
                    setIsMobileMenuOpen(false);
                  }}
                  className="relative justify-start"
                  >
                    <ShoppingCart className="h-5 w-5 mr-2" />
                    {t('header.cart')}
                  {cartItemCount > 0 && (
                    <span className="ml-2 bg-primary text-primary-foreground rounded-full text-xs px-2 py-1">
                      {cartItemCount}
                    </span>
                  )}
                </Button>
                
                {user ? (
                  <>
                    {isAdmin && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          navigate('/admin');
                          setIsMobileMenuOpen(false);
                        }}
                        className="justify-start"
                      >
                        <Settings className="h-4 w-4 mr-2" />
                        Painel Admin
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        signOut();
                        setIsMobileMenuOpen(false);
                      }}
                      className="justify-start"
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      Sair ({user.email})
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      onLoginClick();
                      setIsMobileMenuOpen(false);
                    }}
                    className="btn-outline justify-start"
                  >
                    <User className="h-4 w-4 mr-2" />
                    {t('header.login')}
                  </Button>
                )}
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};
