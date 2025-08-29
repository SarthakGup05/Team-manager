import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  MessageSquare, 
  BarChart3, 
  Clock, 
  Shield, 
  Zap,
  Target,
  Bell,
  FileText,
  Settings
} from 'lucide-react';

const Features = () => {
  const features = [
    {
      icon: Users,
      title: "Smart Team Formation",
      description: "Create or join teams with intelligent matching. Maximum 4 members per team for optimal collaboration.",
      color: "from-orange-500 to-orange-600",
      badge: "Core Feature"
    },
    {
      icon: MessageSquare,
      title: "Notice Board System",
      description: "Admin-controlled announcements and updates. Keep your team informed with important notices and project updates.",
      color: "from-orange-600 to-orange-700",
      badge: "Communication"
    },
    {
      icon: Clock,
      title: "Application Management",
      description: "Apply to join teams with 2-day withdrawal window. Streamlined approval process for team admins.",
      color: "from-orange-400 to-orange-500",
      badge: "Smart Process"
    },
    {
      icon: BarChart3,
      title: "Activity Tracking",
      description: "Comprehensive activity logs for both users and groups. Monitor team progress and individual contributions.",
      color: "from-orange-700 to-orange-800",
      badge: "Analytics"
    },
    {
      icon: Shield,
      title: "Role-Based Access",
      description: "Secure permission system with admin controls. Manage team members and maintain project integrity.",
      color: "from-orange-500 to-orange-700",
      badge: "Security"
    },
    {
      icon: Target,
      title: "Project Management",
      description: "Organize cohort projects efficiently. Track deadlines, milestones, and team deliverables seamlessly.",
      color: "from-orange-600 to-orange-800",
      badge: "Productivity"
    }
  ];

  return (
    <section className="bg-black text-white py-24 px-6">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-16">
          <Badge variant="outline" className="border-orange-500 text-orange-500 px-6 py-2 text-sm font-semibold uppercase tracking-wide mb-6">
            ⚡ Powerful Features
          </Badge>
          
          <h2 className="text-5xl lg:text-6xl font-black leading-tight mb-6">
            Everything You Need for
            <span className="text-transparent bg-gradient-to-r from-orange-400 to-orange-600 bg-clip-text block">
              Team Success
            </span>
          </h2>
          
          <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
            Our platform provides all the essential tools to form, manage, and collaborate with your dream team effectively.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card 
              key={index} 
              className="bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 hover:border-orange-600/50 transition-all duration-300 transform hover:scale-105 group"
            >
              <CardContent className="p-8">
                <div className="flex items-start justify-between mb-6">
                  <div className={`w-16 h-16 bg-gradient-to-br ${feature.color} rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                    <feature.icon className="w-8 h-8 text-white" />
                  </div>
                  <Badge variant="outline" className="border-orange-500/30 text-orange-500 text-xs">
                    {feature.badge}
                  </Badge>
                </div>
                
                <h3 className="text-2xl font-bold text-white mb-4 group-hover:text-orange-400 transition-colors duration-300">
                  {feature.title}
                </h3>
                
                <p className="text-gray-400 leading-relaxed group-hover:text-gray-300 transition-colors duration-300">
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Additional Features */}
        <div className="mt-20 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          {/* Left Side - Feature Highlights */}
          <div className="space-y-8">
            <div className="space-y-4">
              <Badge variant="outline" className="border-orange-500 text-orange-500 px-4 py-1">
                🎯 Built for Students
              </Badge>
              <h3 className="text-4xl font-bold leading-tight">
                Designed for Your
                <span className="text-orange-500 block">Academic Success</span>
              </h3>
            </div>

            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-orange-600/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                  <Bell className="w-6 h-6 text-orange-500" />
                </div>
                <div>
                  <h4 className="text-xl font-semibold text-white mb-2">Real-time Notifications</h4>
                  <p className="text-gray-400">Stay updated with instant notifications for team activities, applications, and important announcements.</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-orange-600/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                  <FileText className="w-6 h-6 text-orange-500" />
                </div>
                <div>
                  <h4 className="text-xl font-semibold text-white mb-2">Comprehensive Documentation</h4>
                  <p className="text-gray-400">Maintain detailed project documentation and team history for better organization and reference.</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-orange-600/20 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                  <Settings className="w-6 h-6 text-orange-500" />
                </div>
                <div>
                  <h4 className="text-xl font-semibold text-white mb-2">Customizable Workflows</h4>
                  <p className="text-gray-400">Adapt the platform to your cohort's specific needs with flexible configuration options.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Stats */}
          <div className="lg:pl-12">
            <Card className="bg-gradient-to-br from-orange-600 to-orange-800 border-orange-500 p-8 text-white">
              <CardContent className="p-0">
                <div className="grid grid-cols-2 gap-8">
                  <div className="text-center">
                    <Zap className="w-12 h-12 mx-auto mb-4 text-white" />
                    <div className="text-4xl font-bold mb-2">10x</div>
                    <div className="text-orange-100">Faster Team Formation</div>
                  </div>
                  
                  <div className="text-center">
                    <Users className="w-12 h-12 mx-auto mb-4 text-white" />
                    <div className="text-4xl font-bold mb-2">4</div>
                    <div className="text-orange-100">Max Team Size</div>
                  </div>
                  
                  <div className="text-center">
                    <Clock className="w-12 h-12 mx-auto mb-4 text-white" />
                    <div className="text-4xl font-bold mb-2">2</div>
                    <div className="text-orange-100">Day Withdrawal Window</div>
                  </div>
                  
                  <div className="text-center">
                    <BarChart3 className="w-12 h-12 mx-auto mb-4 text-white" />
                    <div className="text-4xl font-bold mb-2">100%</div>
                    <div className="text-orange-100">Activity Tracking</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Features;
