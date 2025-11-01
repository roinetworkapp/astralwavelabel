import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '@/components/Header';
import { Hero } from '@/components/Hero';
import { MusicSection } from '@/components/MusicSection';
import { Footer } from '@/components/Footer';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { LoginModal } from '@/components/LoginModal';
import { CartModal } from '@/components/CartModal';
import { NewsletterPopup } from '@/components/NewsletterPopup';
import { useAuth } from '@/contexts/AuthContext';

interface CartItem {
  id: string;
  title: string;
  artist: string;
  cover: string;
  price: number;
  quantity: number;
}

const Index = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isCartModalOpen, setIsCartModalOpen] = useState(false);
  const [showNewsletterPopup, setShowNewsletterPopup] = useState(true);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  const handleAddToCart = (track: any) => {
    setCartItems(prev => {
      const existingItem = prev.find(item => item.id === track.id);
      if (existingItem) {
        return prev.map(item =>
          item.id === track.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...track, quantity: 1 }];
    });

    // Mostrar toast de confirmação
    const toast = document.createElement('div');
    toast.className = 'fixed top-4 right-4 bg-primary text-primary-foreground px-4 py-2 rounded-md shadow-lg z-50 transform translate-x-full opacity-0 transition-all duration-300';
    toast.textContent = 'Adicionado ao carrinho!';
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.classList.remove('translate-x-full', 'opacity-0');
    }, 10);
    
    setTimeout(() => {
      toast.classList.add('translate-x-full', 'opacity-0');
      setTimeout(() => document.body.removeChild(toast), 300);
    }, 2000);
  };

  const handleUpdateQuantity = (id: string, quantity: number) => {
    setCartItems(prev =>
      prev.map(item =>
        item.id === id ? { ...item, quantity } : item
      )
    );
  };

  const handleRemoveItem = (id: string) => {
    setCartItems(prev => prev.filter(item => item.id !== id));
  };

  const handleCheckout = () => {
    console.log('Checkout with items:', cartItems);
    // Implement checkout logic
    setIsCartModalOpen(false);
    // Redirect to checkout page or open checkout modal
  };

  return (
    <div className="min-h-screen bg-background">
      <Header 
        onLoginClick={() => setIsLoginModalOpen(true)}
        onCartClick={() => setIsCartModalOpen(true)}
        cartItemCount={cartItems.reduce((sum, item) => sum + item.quantity, 0)}
      />
      
      <main>
        <Hero />
        <MusicSection onAddToCart={handleAddToCart} />
      </main>
      
      <div className="py-12 bg-gradient-subtle">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4 text-glow">
              {t('demo.title')}
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              {t('demo.description')}
            </p>
            <Button
              onClick={() => navigate('/contact')}
              size="lg"
              className="btn-primary px-8 py-3"
            >
              {t('demo.submit')}
            </Button>
          </div>
        </div>
      </div>
      
      <Footer />

      {/* Modals */}
      <LoginModal 
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
      />
      
      <CartModal
        isOpen={isCartModalOpen}
        onClose={() => setIsCartModalOpen(false)}
        items={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onCheckout={handleCheckout}
      />

      {/* Newsletter Popup */}
      {showNewsletterPopup && (
        <NewsletterPopup 
          onClose={() => setShowNewsletterPopup(false)}
        />
      )}
    </div>
  );
};

export default Index;
