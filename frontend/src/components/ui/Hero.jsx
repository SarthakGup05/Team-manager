import React, { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Users, MessageSquare, BarChart3, ArrowRight, Zap, Target, Sparkles, Layers, Rocket, Star } from 'lucide-react';
import { gsap } from 'gsap';

const Hero = () => {
  const containerRef = useRef(null);
  const animationBoxesRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Main timeline for floating elements
      const mainTl = gsap.timeline({ repeat: -1 });
      
      // Floating animation for boxes
      mainTl.to(".floating-1", { 
        y: -30, 
        rotation: 15, 
        duration: 3,
        ease: "power2.inOut"
      })
      .to(".floating-2", { 
        y: -40, 
        rotation: -10, 
        duration: 2.5,
        ease: "power2.inOut"
      }, "-=2.5")
      .to(".floating-3", { 
        y: -25, 
        rotation: 8, 
        duration: 2.8,
        ease: "power2.inOut"
      }, "-=2.3");

      // Pulse animation for icons
      gsap.to(".pulse-icon", {
        scale: 1.3,
        duration: 1.5,
        ease: "power2.inOut",
        stagger: 0.3,
        repeat: -1,
        yoyo: true
      });

      // Glow effect animation
      gsap.to(".glow-card", {
        boxShadow: "0 0 40px rgba(249, 115, 22, 0.4)",
        duration: 2,
        ease: "power2.inOut",
        stagger: 0.2,
        repeat: -1,
        yoyo: true
      });

      // Central element rotation
      gsap.to(".central-element", {
        rotation: 360,
        duration: 20,
        ease: "none",
        repeat: -1
      });

      // Stats counter animation
      gsap.fromTo(".stat-number", 
        { textContent: 0 },
        { 
          textContent: (i, target) => target.getAttribute('data-value'),
          duration: 2,
          ease: "power2.out",
          snap: { textContent: 1 },
          stagger: 0.2
        }
      );

    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className="relative bg-black text-white min-h-screen flex items-center overflow-hidden pt-16 md:pt-24" ref={containerRef}>
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-orange-900/10 via-black to-orange-800/5"></div>
      
      {/* Animated background particles */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-1 h-1 md:w-2 md:h-2 bg-orange-500 rounded-full animate-pulse"></div>
        <div className="absolute top-3/4 right-1/3 w-0.5 h-0.5 md:w-1 md:h-1 bg-orange-400 rounded-full animate-pulse delay-1000"></div>
        <div className="absolute bottom-1/4 left-1/2 w-1 h-1 md:w-1.5 md:h-1.5 bg-orange-600 rounded-full animate-pulse delay-2000"></div>
      </div>

      <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-14 py-8 sm:py-12 md:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 lg:gap-16 items-center">
          
          {/* Left Content */}
          <div className="order-2 lg:order-1 space-y-6 sm:space-y-8 text-center lg:text-left">
            <div className="space-y-4 sm:space-y-6">
              <Badge variant="outline" className="border-orange-500 text-orange-500 px-3 sm:px-4 md:px-6 py-1 sm:py-1.5 md:py-2 text-xs sm:text-sm font-medium uppercase tracking-wide">
                🚀 Team Management Platform
              </Badge>
              
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-black leading-tight">
                Build Your
                <span className="text-transparent bg-gradient-to-r from-orange-400 to-orange-600 bg-clip-text block">
                  Dream Team
                </span>
                <span className="text-white block">Seamlessly</span>
              </h1>
              
              <p className="text-base sm:text-lg md:text-xl text-gray-300 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                Connect with your cohort, form project teams, and collaborate effortlessly. 
                Our platform transforms how students work together on projects.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 max-w-md mx-auto lg:mx-0">
              <Button 
                size="lg" 
                className="bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white px-6 sm:px-8 md:px-10 py-3 sm:py-4 md:py-6 text-sm sm:text-base md:text-xl font-semibold shadow-2xl transform hover:scale-105 transition-all duration-300 w-full sm:w-auto"
              >
                Start Building Teams
                <ArrowRight className="ml-2 md:ml-3 h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6" />
              </Button>
              <Button 
                variant="outline" 
                size="lg"
                className="border-2 border-orange-600 text-orange-600 hover:bg-orange-600 hover:text-black px-6 sm:px-8 md:px-10 py-3 sm:py-4 md:py-6 text-sm sm:text-base md:text-xl font-semibold transform hover:scale-105 transition-all duration-300 w-full sm:w-auto"
              >
                Explore Features
              </Button>
            </div>

            {/* Enhanced Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mt-8 sm:mt-12 max-w-2xl mx-auto lg:mx-0">
              <Card className="bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 glow-card">
                <CardContent className="p-3 sm:p-4 md:p-6 text-center">
                  <Users className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 text-orange-500 mx-auto mb-2 sm:mb-3 pulse-icon" />
                  <div className="text-xl sm:text-2xl md:text-3xl font-bold text-orange-500 stat-number" data-value="500">0</div>
                  <div className="text-gray-400 text-xs sm:text-sm font-medium">Teams Created</div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 glow-card">
                <CardContent className="p-3 sm:p-4 md:p-6 text-center">
                  <MessageSquare className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 text-orange-500 mx-auto mb-2 sm:mb-3 pulse-icon" />
                  <div className="text-xl sm:text-2xl md:text-3xl font-bold text-orange-500 stat-number" data-value="2000">0</div>
                  <div className="text-gray-400 text-xs sm:text-sm font-medium">Active Users</div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 glow-card">
                <CardContent className="p-3 sm:p-4 md:p-6 text-center">
                  <BarChart3 className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 text-orange-500 mx-auto mb-2 sm:mb-3 pulse-icon" />
                  <div className="text-xl sm:text-2xl md:text-3xl font-bold text-orange-500 stat-number" data-value="50">0</div>
                  <div className="text-gray-400 text-xs sm:text-sm font-medium">Projects Done</div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Right Content - Enhanced Animation */}
          <div className="order-1 lg:order-2 relative w-full flex justify-center lg:justify-end" ref={animationBoxesRef}>
            <div className="relative w-full max-w-md sm:max-w-lg lg:max-w-none h-[250px] sm:h-[300px] md:h-[400px] lg:h-[500px] flex items-center justify-center">
              
              {/* Central rotating element */}
              <div className="central-element absolute">
                <Card className="bg-gradient-to-br from-orange-500 via-orange-600 to-orange-700 border-orange-400 w-20 h-20 sm:w-24 sm:h-24 md:w-32 md:h-32 lg:w-40 lg:h-40 flex items-center justify-center shadow-2xl">
                  <CardContent className="p-0 text-center">
                    <Rocket className="w-8 h-8 sm:w-10 sm:h-10 md:w-14 md:h-14 lg:w-16 lg:h-16 text-white mb-1 pulse-icon" />
                    <div className="text-white font-bold text-xs sm:text-sm md:text-base lg:text-lg">Team Up</div>
                  </CardContent>
                </Card>
              </div>

              {/* Floating elements with icons */}
              <div className="floating-1 absolute top-2 sm:top-4 md:top-8 left-4 sm:left-6 md:left-8 lg:left-12">
                <Card className="bg-gradient-to-br from-orange-600 to-orange-700 border-orange-500 w-12 h-12 sm:w-14 sm:h-14 md:w-20 md:h-20 lg:w-24 lg:h-24 flex items-center justify-center shadow-xl">
                  <CardContent className="p-0">
                    <Users className="w-6 h-6 sm:w-7 sm:h-7 md:w-9 md:h-9 lg:w-10 lg:h-10 text-white pulse-icon" />
                  </CardContent>
                </Card>
              </div>
              
              <div className="floating-2 absolute top-8 sm:top-10 md:top-16 right-3 sm:right-4 md:right-6 lg:right-8">
                <Card className="bg-gradient-to-br from-orange-500 to-orange-600 border-orange-400 w-10 h-10 sm:w-12 sm:h-12 md:w-16 md:h-16 lg:w-20 lg:h-20 flex items-center justify-center shadow-xl">
                  <CardContent className="p-0">
                    <MessageSquare className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 lg:w-8 lg:h-8 text-white pulse-icon" />
                  </CardContent>
                </Card>
              </div>
              
              <div className="floating-3 absolute bottom-8 sm:bottom-10 md:bottom-16 left-3 sm:left-4 md:left-6 lg:left-8">
                <Card className="bg-gradient-to-br from-orange-700 to-orange-800 border-orange-600 w-14 h-14 sm:w-16 sm:h-16 md:w-24 md:h-24 lg:w-28 lg:h-28 flex items-center justify-center shadow-xl">
                  <CardContent className="p-0">
                    <BarChart3 className="w-7 h-7 sm:w-8 sm:h-8 md:w-10 md:h-10 lg:w-12 lg:h-12 text-white pulse-icon" />
                  </CardContent>
                </Card>
              </div>

              <div className="floating-1 absolute bottom-4 sm:bottom-6 md:bottom-8 right-8 sm:right-10 md:right-12 lg:right-16">
                <Card className="bg-gradient-to-br from-orange-400 to-orange-500 border-orange-300 w-8 h-8 sm:w-10 sm:h-10 md:w-14 md:h-14 lg:w-18 lg:h-18 flex items-center justify-center shadow-xl">
                  <CardContent className="p-0">
                    <Target className="w-4 h-4 sm:w-5 sm:h-5 md:w-7 md:h-7 lg:w-8 lg:h-8 text-white pulse-icon" />
                  </CardContent>
                </Card>
              </div>
              
              <div className="floating-2 absolute top-16 sm:top-20 md:top-32 left-16 sm:left-20 md:left-24 lg:left-32">
                <Card className="bg-gradient-to-br from-orange-800 to-orange-900 border-orange-700 w-8 h-8 sm:w-10 sm:h-10 md:w-14 md:h-14 lg:w-16 lg:h-16 flex items-center justify-center shadow-xl">
                  <CardContent className="p-0">
                    <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-white pulse-icon" />
                  </CardContent>
                </Card>
              </div>

              <div className="floating-3 absolute bottom-16 sm:bottom-20 md:bottom-32 right-16 sm:right-20 md:right-24 lg:right-32">
                <Card className="bg-gradient-to-br from-orange-300 to-orange-400 border-orange-200 w-6 h-6 sm:w-8 sm:h-8 md:w-12 md:h-12 lg:w-14 lg:h-14 flex items-center justify-center shadow-xl">
                  <CardContent className="p-0">
                    <Star className="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 text-white pulse-icon" />
                  </CardContent>
                </Card>
              </div>

              {/* Enhanced decorative elements */}
              <div className="absolute top-1/4 -right-4 sm:-right-6 md:-right-8 w-16 h-16 sm:w-24 sm:h-24 md:w-32 md:h-32 bg-gradient-to-r from-orange-600/20 to-transparent rounded-full blur-xl sm:blur-2xl"></div>
              <div className="absolute bottom-1/4 -left-4 sm:-left-6 md:-left-8 w-20 h-20 sm:w-32 sm:h-32 md:w-40 md:h-40 bg-gradient-to-l from-orange-500/15 to-transparent rounded-full blur-xl sm:blur-2xl"></div>
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-32 h-32 sm:w-48 sm:h-48 md:w-64 md:h-64 bg-gradient-to-br from-orange-600/10 to-orange-400/5 rounded-full blur-2xl sm:blur-3xl"></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
