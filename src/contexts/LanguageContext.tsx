import React, { createContext, useContext, useState, ReactNode } from 'react';

type Language = 'pt' | 'en' | 'es';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const translations = {
  pt: {
    // Header
    'nav.music': 'MÚSICA',
    'nav.artists': 'ARTISTAS',
    'nav.shop': 'LOJA',
    'nav.radio': 'RÁDIO',
    'nav.playlist': 'PLAYLIST',
    'nav.contact': 'CONTATO',
    'header.login': 'Entrar',
    'header.cart': 'Carrinho',
    
    // Music Section
    'music.title': 'MÚSICA',
    'music.seeAll': 'Ver todos',
    'music.listenNow': 'Escutar Agora',
    'music.buy': 'Comprar',
    
    // Footer
    'footer.newsletter.title': 'MANTENHA-SE ATUALIZADO',
    'footer.newsletter.subtitle': 'Receba as últimas novidades e lançamentos da ASTRAL WAVE',
    'footer.newsletter.placeholder': 'Digite seu e-mail',
    'footer.newsletter.button': 'INSCREVER-SE',
    'footer.music': 'Música',
    'footer.artists': 'Artistas',
    'footer.support': 'Suporte',
    'footer.copyright': '© 2025 ASTRAL WAVE Records. Todos os direitos reservados.',
    
    // Contact
    'contact.title': 'CONTATO',
    'contact.name': 'Nome',
    'contact.email': 'E-mail',
    'contact.subject': 'Assunto',
    'contact.message': 'Mensagem',
    'contact.whatsapp': 'WhatsApp',
    'contact.whatsappPlaceholder': '+55 (11) 99999-9999',
    'contact.instagram': 'Instagram',
    'contact.instagramPlaceholder': 'https://instagram.com/seu_perfil',
    'contact.spotify': 'Spotify',
    'contact.spotifyPlaceholder': 'https://open.spotify.com/artist/seu_perfil',
    'contact.youtube': 'YouTube',
    'contact.youtubePlaceholder': 'https://youtube.com/seu_canal',
    'contact.audioFile': 'Arquivo de Áudio',
    'contact.audioFileNote': 'Só aceitamos arquivos .wav',
    'contact.send': 'ENVIAR',
    'contact.demoSubmit': 'ENVIAR DEMO',
    'contact.backHome': 'Voltar ao Início',
    'contact.emailUs': 'MANDE UM EMAIL',
    'contact.wantToSend': 'QUER NOS ENVIAR SUAS MÚSICAS?',
    
    // Login Modal
    'login.signIn': 'Entrar',
    'login.signUp': 'Cadastrar',
    'login.email': 'E-mail',
    'login.password': 'Senha',
    'login.name': 'Nome',
    'login.confirmPassword': 'Confirmar Senha',
    'login.forgotPassword': 'Esqueceu a senha?',
    'login.noAccount': 'Não tem uma conta?',
    'login.haveAccount': 'Já tem uma conta?',
    'login.createAccount': 'Criar conta',
    'login.signInGoogle': 'Entrar com Google',
    'login.signInFacebook': 'Entrar com Facebook',
    
    // Cart
    'cart.title': 'Carrinho de Compras',
    'cart.empty': 'Seu carrinho está vazio',
    'cart.subtotal': 'Subtotal',
    'cart.tax': 'Impostos',
    'cart.total': 'Total',
    'cart.checkout': 'Finalizar Compra',
    'cart.remove': 'Remover',
    
    // Artists Page
    'artists.title': 'ARTISTAS',
    'artists.breadcrumb': 'Artistas',
    
    // Music Detail
    'musicDetail.title': 'Detalhes da Música',
    'musicDetail.artist': 'Artista',
    'musicDetail.releaseDate': 'Data de Lançamento',
    'musicDetail.genre': 'Gênero',
    'musicDetail.duration': 'Duração',
    'musicDetail.label': 'Gravadora',
    'musicDetail.description': 'Descrição',
    'musicDetail.backToMusic': 'Voltar para Música',
    
    // Newsletter
    'newsletter.title': 'Nunca Perca uma Track',
    'newsletter.description': 'Receba as últimas faixas, lançamentos exclusivos e atualizações da ASTRAL WAVE Records diretamente na sua caixa de entrada.',
    'newsletter.placeholder': 'Digite seu endereço de e-mail',
    'newsletter.button': 'Receber Atualizações',
    'newsletter.privacy': 'Respeitamos sua privacidade. Cancele a inscrição a qualquer momento.',
    'newsletter.subscribing': 'Inscrevendo...',
    
    // Artist Detail
    'artist.biography': 'BIOGRAFIA',
    'artist.spotify': 'Spotify',
    'artist.releasedBy': 'Lançado pela Astral Wave',
    'artist.contact': 'CONTATO & BOOKING',
    'artist.bookings': 'BOOKINGS',
    'artist.management': 'MANAGEMENT',
    'artist.astralWave': 'ASTRAL WAVE RECORDS',
    'artist.presskit': 'DOWNLOAD PRESSKIT',
    'artist.share': 'COMPARTILHAR',

    // Favorites and Purchases
    'favorites.title': 'Meus Favoritos',
    'favorites.empty': 'Você ainda não tem favoritos',
    'favorites.addToFavorites': 'Adicionar aos Favoritos',
    'favorites.removeFromFavorites': 'Remover dos Favoritos',
    'purchases.title': 'Minhas Compras',
    'purchases.empty': 'Você ainda não fez nenhuma compra',
    'purchases.download': 'Download',
    'purchases.status': 'Status',
    'toast.addedToCart': 'Adicionado ao carrinho!',
    'toast.addedToFavorites': 'Adicionado aos favoritos!',
    'toast.removedFromFavorites': 'Removido dos favoritos!',

    // Admin
    'admin.registrations': 'Cadastros',
    'admin.exportCsv': 'Exportar CSV',
    'admin.registrationType': 'Tipo',
    'admin.email': 'E-mail',
    'admin.date': 'Data',
    'admin.source': 'Origem',

    // Demo Section
    'demo.title': 'ENVIE SUA DEMO',
    'demo.description': 'Compartilhe sua música conosco e tenha a chance de fazer parte do catálogo da ASTRAL WAVE Records.',
    'demo.formTitle': 'Enviar Demo',
    'demo.submit': 'Enviar Demo',
    'demo.contactTitle': 'Outras Formas de Contato',
    'demo.contactDescription': 'Você também pode entrar em contato conosco diretamente ou usar nosso formulário completo.',
    'demo.fullForm': 'Formulário Completo',
  },
  en: {
    // Header
    'nav.music': 'MUSIC',
    'nav.artists': 'ARTISTS',
    'nav.shop': 'SHOP',
    'nav.radio': 'RADIO',
    'nav.playlist': 'PLAYLIST',
    'nav.contact': 'CONTACT',
    'header.login': 'Login',
    'header.cart': 'Cart',
    
    // Music Section
    'music.title': 'MUSIC',
    'music.seeAll': 'See all',
    'music.listenNow': 'Listen Now',
    'music.buy': 'Buy',
    
    // Footer
    'footer.newsletter.title': 'STAY UPDATED',
    'footer.newsletter.subtitle': 'Get the latest news and releases from ASTRAL WAVE',
    'footer.newsletter.placeholder': 'Enter your email',
    'footer.newsletter.button': 'JOIN US',
    'footer.music': 'Music',
    'footer.artists': 'Artists',
    'footer.support': 'Support',
    'footer.copyright': '© 2025 ASTRAL WAVE Records. All rights reserved.',
    
    // Contact
    'contact.title': 'CONTACT',
    'contact.name': 'Name',
    'contact.email': 'Email',
    'contact.subject': 'Subject',
    'contact.message': 'Message',
    'contact.whatsapp': 'WhatsApp',
    'contact.whatsappPlaceholder': '+1 (555) 123-4567',
    'contact.instagram': 'Instagram',
    'contact.instagramPlaceholder': 'https://instagram.com/your_profile',
    'contact.spotify': 'Spotify',
    'contact.spotifyPlaceholder': 'https://open.spotify.com/artist/your_profile',
    'contact.youtube': 'YouTube',
    'contact.youtubePlaceholder': 'https://youtube.com/your_channel',
    'contact.audioFile': 'Audio File',
    'contact.audioFileNote': 'We only accept .wav files',
    'contact.send': 'SEND',
    'contact.demoSubmit': 'DEMO SUBMIT',
    'contact.backHome': 'Back to Home',
    'contact.emailUs': 'EMAIL US',
    'contact.wantToSend': 'WANT TO SEND US YOUR TUNES?',
    
    // Login Modal
    'login.signIn': 'Sign In',
    'login.signUp': 'Sign Up',
    'login.email': 'Email',
    'login.password': 'Password',
    'login.name': 'Name',
    'login.confirmPassword': 'Confirm Password',
    'login.forgotPassword': 'Forgot password?',
    'login.noAccount': "Don't have an account?",
    'login.haveAccount': 'Already have an account?',
    'login.createAccount': 'Create account',
    'login.signInGoogle': 'Sign in with Google',
    'login.signInFacebook': 'Sign in with Facebook',
    
    // Cart
    'cart.title': 'Shopping Cart',
    'cart.empty': 'Your cart is empty',
    'cart.subtotal': 'Subtotal',
    'cart.tax': 'Tax',
    'cart.total': 'Total',
    'cart.checkout': 'Checkout',
    'cart.remove': 'Remove',
    
    // Artists Page
    'artists.title': 'ARTISTS',
    'artists.breadcrumb': 'Artists',
    
    // Music Detail
    'musicDetail.title': 'Music Details',
    'musicDetail.artist': 'Artist',
    'musicDetail.releaseDate': 'Release Date',
    'musicDetail.genre': 'Genre',
    'musicDetail.duration': 'Duration',
    'musicDetail.label': 'Label',
    'musicDetail.description': 'Description',
    'musicDetail.backToMusic': 'Back to Music',
    
    // Newsletter
    'newsletter.title': 'Never Miss a Track',
    'newsletter.description': 'Get the latest tracks, exclusive releases, and updates from ASTRAL WAVE Records delivered straight to your inbox.',
    'newsletter.placeholder': 'Enter your email address',
    'newsletter.button': 'Get Updates',
    'newsletter.privacy': 'We respect your privacy. Unsubscribe at any time.',
    'newsletter.subscribing': 'Subscribing...',
    
    // Artist Detail
    'artist.biography': 'BIOGRAPHY',
    'artist.spotify': 'Spotify',
    'artist.releasedBy': 'Released by Astral Wave',
    'artist.contact': 'CONTACT & BOOKING',
    'artist.bookings': 'BOOKINGS',
    'artist.management': 'MANAGEMENT',
    'artist.astralWave': 'ASTRAL WAVE RECORDS',
    'artist.presskit': 'DOWNLOAD PRESSKIT',
    'artist.share': 'SHARE',

    // Favorites and Purchases
    'favorites.title': 'My Favorites',
    'favorites.empty': "You don't have any favorites yet",
    'favorites.addToFavorites': 'Add to Favorites',
    'favorites.removeFromFavorites': 'Remove from Favorites',
    'purchases.title': 'My Purchases',
    'purchases.empty': "You haven't made any purchases yet",
    'purchases.download': 'Download',
    'purchases.status': 'Status',
    'toast.addedToCart': 'Added to cart!',
    'toast.addedToFavorites': 'Added to favorites!',
    'toast.removedFromFavorites': 'Removed from favorites!',

    // Admin
    'admin.registrations': 'Registrations',
    'admin.exportCsv': 'Export CSV',
    'admin.registrationType': 'Type',
    'admin.email': 'Email',
    'admin.date': 'Date',
    'admin.source': 'Source',

    // Demo Section
    'demo.title': 'SUBMIT YOUR DEMO',
    'demo.description': 'Share your music with us and have the chance to become part of ASTRAL WAVE Records catalog.',
    'demo.formTitle': 'Submit Demo',
    'demo.submit': 'Submit Demo',
    'demo.contactTitle': 'Other Contact Methods',
    'demo.contactDescription': 'You can also contact us directly or use our complete form.',
    'demo.fullForm': 'Complete Form',
  },
  es: {
    // Header
    'nav.music': 'MÚSICA',
    'nav.artists': 'ARTISTAS',
    'nav.shop': 'TIENDA',
    'nav.radio': 'RADIO',
    'nav.playlist': 'PLAYLIST',
    'nav.contact': 'CONTACTO',
    'header.login': 'Iniciar Sesión',
    'header.cart': 'Carrito',
    
    // Music Section
    'music.title': 'MÚSICA',
    'music.seeAll': 'Ver todos',
    'music.listenNow': 'Escuchar Ahora',
    'music.buy': 'Comprar',
    
    // Footer
    'footer.newsletter.title': 'MANTENTE ACTUALIZADO',
    'footer.newsletter.subtitle': 'Recibe las últimas noticias y lanzamientos de ASTRAL WAVE',
    'footer.newsletter.placeholder': 'Ingresa tu email',
    'footer.newsletter.button': 'ÚNETE',
    'footer.music': 'Música',
    'footer.artists': 'Artistas',
    'footer.support': 'Soporte',
    'footer.copyright': '© 2025 ASTRAL WAVE Records. Todos los derechos reservados.',
    
    // Contact
    'contact.title': 'CONTACTO',
    'contact.name': 'Nombre',
    'contact.email': 'Email',
    'contact.subject': 'Asunto',
    'contact.message': 'Mensaje',
    'contact.whatsapp': 'WhatsApp',
    'contact.whatsappPlaceholder': '+34 123 456 789',
    'contact.instagram': 'Instagram',
    'contact.instagramPlaceholder': 'https://instagram.com/tu_perfil',
    'contact.spotify': 'Spotify',
    'contact.spotifyPlaceholder': 'https://open.spotify.com/artist/tu_perfil',
    'contact.youtube': 'YouTube',
    'contact.youtubePlaceholder': 'https://youtube.com/tu_canal',
    'contact.audioFile': 'Archivo de Audio',
    'contact.audioFileNote': 'Solo aceptamos archivos .wav',
    'contact.send': 'ENVIAR',
    'contact.demoSubmit': 'ENVIAR DEMO',
    'contact.backHome': 'Volver al Inicio',
    'contact.emailUs': 'ENVÍANOS UN EMAIL',
    'contact.wantToSend': '¿QUIERES ENVIARNOS TUS CANCIONES?',
    
    // Login Modal
    'login.signIn': 'Iniciar Sesión',
    'login.signUp': 'Registrarse',
    'login.email': 'Email',
    'login.password': 'Contraseña',
    'login.name': 'Nombre',
    'login.confirmPassword': 'Confirmar Contraseña',
    'login.forgotPassword': '¿Olvidaste tu contraseña?',
    'login.noAccount': '¿No tienes una cuenta?',
    'login.haveAccount': '¿Ya tienes una cuenta?',
    'login.createAccount': 'Crear cuenta',
    'login.signInGoogle': 'Iniciar sesión con Google',
    'login.signInFacebook': 'Iniciar sesión con Facebook',
    
    // Cart
    'cart.title': 'Carrito de Compras',
    'cart.empty': 'Tu carrito está vacío',
    'cart.subtotal': 'Subtotal',
    'cart.tax': 'Impuestos',
    'cart.total': 'Total',
    'cart.checkout': 'Finalizar Compra',
    'cart.remove': 'Eliminar',
    
    // Artists Page
    'artists.title': 'ARTISTAS',
    'artists.breadcrumb': 'Artistas',
    
    // Music Detail
    'musicDetail.title': 'Detalles de la Música',
    'musicDetail.artist': 'Artista',
    'musicDetail.releaseDate': 'Fecha de Lanzamiento',
    'musicDetail.genre': 'Género',
    'musicDetail.duration': 'Duración',
    'musicDetail.label': 'Disquera',
    'musicDetail.description': 'Descripción',
    'musicDetail.backToMusic': 'Volver a Música',
    
    // Newsletter
    'newsletter.title': 'Nunca Te Pierdas una Track',
    'newsletter.description': 'Obtén las últimas pistas, lanzamientos exclusivos y actualizaciones de ASTRAL WAVE Records directamente en tu bandeja de entrada.',
    'newsletter.placeholder': 'Ingresa tu dirección de email',
    'newsletter.button': 'Obtener Actualizaciones',
    'newsletter.privacy': 'Respetamos tu privacidad. Cancela suscripción en cualquier momento.',
    'newsletter.subscribing': 'Suscribiendo...',
    
    // Artist Detail
    'artist.biography': 'BIOGRAFÍA',
    'artist.spotify': 'Spotify',
    'artist.releasedBy': 'Lanzado por Astral Wave',
    'artist.contact': 'CONTACTO & BOOKING',
    'artist.bookings': 'BOOKINGS',
    'artist.management': 'MANAGEMENT',
    'artist.astralWave': 'ASTRAL WAVE RECORDS',
    'artist.presskit': 'DESCARGAR PRESSKIT',
    'artist.share': 'COMPARTIR',

    // Favorites and Purchases
    'favorites.title': 'Mis Favoritos',
    'favorites.empty': 'Aún no tienes favoritos',
    'favorites.addToFavorites': 'Agregar a Favoritos',
    'favorites.removeFromFavorites': 'Quitar de Favoritos',
    'purchases.title': 'Mis Compras',
    'purchases.empty': 'Aún no has hecho ninguna compra',
    'purchases.download': 'Descargar',
    'purchases.status': 'Estado',
    'toast.addedToCart': '¡Agregado al carrito!',
    'toast.addedToFavorites': '¡Agregado a favoritos!',
    'toast.removedFromFavorites': '¡Quitado de favoritos!',

    // Admin
    'admin.registrations': 'Registros',
    'admin.exportCsv': 'Exportar CSV',
    'admin.registrationType': 'Tipo',
    'admin.email': 'Correo',
    'admin.date': 'Fecha',
    'admin.source': 'Origen',

    // Demo Section
    'demo.title': 'ENVÍA TU DEMO',
    'demo.description': 'Comparte tu música con nosotros y ten la oportunidad de formar parte del catálogo de ASTRAL WAVE Records.',
    'demo.formTitle': 'Enviar Demo',
    'demo.submit': 'Enviar Demo',
    'demo.contactTitle': 'Otros Métodos de Contacto',
    'demo.contactDescription': 'También puedes contactarnos directamente o usar nuestro formulario completo.',
    'demo.fullForm': 'Formulario Completo',
  },
};

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState<Language>('pt');

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};