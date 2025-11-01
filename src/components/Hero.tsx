import { useState } from 'react';
import { Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useFeaturedTrack } from '@/hooks/useFeaturedTrack';
import { PreSaveModal } from '@/components/PreSaveModal';
import loveMachineCover from '@/assets/love-machine-cover.jpg';
export const Hero = () => {
  const { featuredTrack, isLoading } = useFeaturedTrack();
  const [isPreSaveModalOpen, setIsPreSaveModalOpen] = useState(false);

  const getBadgeColor = (type: string) => {
    switch (type) {
      case 'release':
        return 'bg-[#f60a0a]/45 text-primary border-primary/30';
      case 'hit':
        return 'bg-blue-500/45 text-blue-400 border-blue-500/30';
      case 'pre-save':
        return 'bg-green-500/45 text-green-400 border-green-500/30';
      default:
        return 'bg-[#f60a0a]/45 text-primary border-primary/30';
    }
  };

  const getBadgeText = (type: string) => {
    switch (type) {
      case 'release':
        return 'LATEST RELEASE';
      case 'hit':
        return 'HIT';
      case 'pre-save':
        return 'PRÉ-SAVE';
      default:
        return 'LATEST RELEASE';
    }
  };

  const getButtonText = (type: string) => {
    return type === 'pre-save' ? 'PRÉ-SAVE NOW' : 'LISTEN NOW';
  };

  const getButtonAction = () => {
    if (featuredTrack?.badge_type === 'pre-save' && featuredTrack.pre_save_url) {
      return () => setIsPreSaveModalOpen(true);
    }
    // For other track types, navigate to the music detail page
    if (featuredTrack?.track_id) {
      return () => {
        window.location.href = `/music/${featuredTrack.track_id}`;
      };
    }
    return () => {}; // Default fallback
  };

  // Fallback content when no featured track or loading
  const fallbackTitle = "CHANGE";
  const fallbackArtist = "Black Muffin";
  const fallbackCover = loveMachineCover;
  const fallbackBadgeType = "release";

  const displayTitle = featuredTrack?.tracks?.title || fallbackTitle;
  const displayArtist = featuredTrack?.tracks?.artists?.name || fallbackArtist;
  const displayCover = featuredTrack?.tracks?.cover_url || fallbackCover;
  const displayBadgeType = featuredTrack?.badge_type || fallbackBadgeType;

  if (isLoading) {
    return (
      <section className="relative min-h-screen flex items-center justify-center bg-gradient-hero overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48Y2lyY2xlIGN4PSIyIiBjeT0iMiIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] bg-repeat"></div>
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content - Loading */}
            <div className="text-center lg:text-left">
              <Skeleton className="h-8 w-48 mb-6 mx-auto lg:mx-0" />
              <Skeleton className="h-16 w-full max-w-md mb-4 mx-auto lg:mx-0" />
              <Skeleton className="h-8 w-64 mb-8 mx-auto lg:mx-0" />
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Skeleton className="h-12 w-48" />
                <Skeleton className="h-12 w-48" />
              </div>
            </div>

            {/* Right Content - Loading Cover */}
            <div className="relative">
              <div className="relative group">
                <Skeleton className="rounded-2xl w-full max-w-md mx-auto aspect-square" />
              </div>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
          <div className="animate-bounce">
            <div className="w-6 h-10 border-2 border-primary/50 rounded-full flex justify-center">
              <div className="w-1 h-3 bg-primary rounded-full mt-2"></div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return <section className="relative min-h-screen flex items-center justify-center bg-gradient-hero overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48Y2lyY2xlIGN4PSIyIiBjeT0iMiIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] bg-repeat"></div>
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="text-center lg:text-left">
            <div className={`inline-block px-4 py-2 rounded-full text-sm font-medium mb-6 border ${getBadgeColor(displayBadgeType)}`}>
              {getBadgeText(displayBadgeType)}
            </div>
            
            <h1 className="text-5xl lg:text-7xl font-bold mb-4 text-glow leading-tight">{displayTitle}</h1>
            
            <h2 className="text-2xl lg:text-3xl text-muted-foreground mb-8 font-light">{displayArtist}</h2>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Button 
                className="btn-primary group" 
                size="lg"
                onClick={getButtonAction()}
              >
                <Play className="h-5 w-5 mr-2 group-hover:scale-110 transition-transform" />
                {getButtonText(displayBadgeType)}
              </Button>
              <Button 
                variant="outline" 
                size="lg" 
                className="btn-outline"
                onClick={() => {
                  const musicSection = document.getElementById('music-section');
                  if (musicSection) {
                    musicSection.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
              >
                VIEW ALL RELEASES
              </Button>
            </div>
          </div>

          {/* Right Content - Album Cover */}
          <div className="relative">
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-primary rounded-2xl blur-xl opacity-30 group-hover:opacity-50 transition-opacity duration-500"></div>
              <img 
                src={displayCover} 
                alt={`${displayTitle} - ${displayArtist}`} 
                className="relative rounded-2xl shadow-elevated w-full max-w-md mx-auto group-hover:scale-105 transition-transform duration-500" 
              />
              
              {/* Floating Play Button */}
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <Button 
                  size="lg" 
                  className="rounded-full w-16 h-16 bg-primary/90 hover:bg-primary glow-primary"
                  onClick={getButtonAction()}
                >
                  <Play className="h-6 w-6 fill-current" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
        <div className="animate-bounce">
          <div className="w-6 h-10 border-2 border-primary/50 rounded-full flex justify-center">
            <div className="w-1 h-3 bg-primary rounded-full mt-2"></div>
          </div>
        </div>
      </div>

      {/* Pre-Save Modal */}
      {featuredTrack?.badge_type === 'pre-save' && featuredTrack.pre_save_url && (
        <PreSaveModal
          isOpen={isPreSaveModalOpen}
          onClose={() => setIsPreSaveModalOpen(false)}
          preSaveUrl={featuredTrack.pre_save_url}
          trackTitle={displayTitle}
          artistName={displayArtist}
        />
      )}
    </section>;
};