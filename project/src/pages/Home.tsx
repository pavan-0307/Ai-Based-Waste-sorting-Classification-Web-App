import React from 'react';
import { Link } from 'react-router-dom';
import { Camera, MapPin, MessageCircle, BarChart3, Leaf, Recycle, Globe, Users } from 'lucide-react';

const Home: React.FC = () => {
  const features = [
    {
      icon: Camera,
      title: 'AI Classification',
      description: 'Upload a photo and let our AI instantly identify waste types and sorting instructions.',
      color: 'text-emerald-600 bg-emerald-50'
    },
    {
      icon: MapPin,
      title: 'Disposal Centers',
      description: 'Find nearby recycling and disposal centers with real-time availability and accepted materials.',
      color: 'text-blue-600 bg-blue-50'
    },
    {
      icon: MessageCircle,
      title: 'Smart Assistant',
      description: 'Get instant answers about waste disposal, recycling guidelines, and environmental tips.',
      color: 'text-orange-600 bg-orange-50'
    },
    {
      icon: BarChart3,
      title: 'Impact Tracking',
      description: 'Monitor your environmental impact with detailed analytics and sustainability insights.',
      color: 'text-purple-600 bg-purple-50'
    }
  ];

  const [realTimeStats, setRealTimeStats] = React.useState({
    total_items: 0,
    recycled_items: 0,
    co2_saved: 0,
    eco_score: 0
  });

  React.useEffect(() => {
    fetch('http://localhost:5000/api/stats')
      .then(res => res.json())
      .then(data => {
        if (data) {
          setRealTimeStats(data);
        }
      })
      .catch(err => console.error("Error fetching stats:", err));
  }, []);

  const stats = [
    { value: realTimeStats.total_items.toString(), label: 'Items Classified' },
    { value: realTimeStats.recycled_items.toString(), label: 'Recycled Items' },
    { value: '98.7%', label: 'Accuracy Rate' },
    { value: `${realTimeStats.co2_saved}kg`, label: 'CO₂ Saved' }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-emerald-600 via-emerald-700 to-blue-800 text-white overflow-hidden">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="relative max-w-7xl mx-auto text-center">
          <div className="mb-8">
            <div className="inline-flex items-center px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-sm font-medium mb-6">
              <Leaf className="h-4 w-4 mr-2" />
              AI-Powered Waste Management
            </div>
            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
              Sort Smarter,
              <br />
              <span className="text-emerald-300">Live Greener</span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto text-emerald-50">
              Revolutionary AI technology that instantly identifies waste types and provides precise disposal instructions. Join the movement toward sustainable waste management.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Link
              to="/register"
              className="bg-white text-emerald-700 hover:bg-emerald-50 px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-300 transform hover:scale-105 shadow-lg"
            >
              Start Sorting Now
            </Link>
            <Link
              to="/about"
              className="border-2 border-white text-white hover:bg-white hover:text-emerald-700 px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-300"
            >
              Learn More
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-emerald-300 mb-2">
                  {stat.value}
                </div>
                <div className="text-emerald-100">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Intelligent Waste Management
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Harness the power of artificial intelligence to revolutionize how you handle waste.
              Our comprehensive platform makes sustainable living simple and rewarding.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group p-8 bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2"
              >
                <div className={`inline-flex p-4 rounded-xl ${feature.color} mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  <feature.icon className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Three Simple Steps
            </h2>
            <p className="text-xl text-gray-600">
              From photo to proper disposal in seconds
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="text-center group">
              <div className="relative mb-8">
                <div className="bg-emerald-600 text-white rounded-full w-20 h-20 flex items-center justify-center mx-auto text-2xl font-bold group-hover:scale-110 transition-transform duration-300">
                  1
                </div>
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-emerald-300 rounded-full animate-ping"></div>
              </div>
              <Camera className="h-12 w-12 text-emerald-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Capture</h3>
              <p className="text-gray-600">
                Take a clear photo of your waste item using your device's camera or upload from gallery.
              </p>
            </div>

            <div className="text-center group">
              <div className="relative mb-8">
                <div className="bg-blue-600 text-white rounded-full w-20 h-20 flex items-center justify-center mx-auto text-2xl font-bold group-hover:scale-110 transition-transform duration-300">
                  2
                </div>
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-blue-300 rounded-full animate-ping"></div>
              </div>
              <Globe className="h-12 w-12 text-blue-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Analyze</h3>
              <p className="text-gray-600">
                Our advanced AI instantly identifies the material, composition, and proper disposal method.
              </p>
            </div>

            <div className="text-center group">
              <div className="relative mb-8">
                <div className="bg-orange-600 text-white rounded-full w-20 h-20 flex items-center justify-center mx-auto text-2xl font-bold group-hover:scale-110 transition-transform duration-300">
                  3
                </div>
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-orange-300 rounded-full animate-ping"></div>
              </div>
              <Recycle className="h-12 w-12 text-orange-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Sort</h3>
              <p className="text-gray-600">
                Follow detailed instructions and find nearby disposal centers for responsible waste management.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-emerald-600 to-blue-600 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <Users className="h-16 w-16 mx-auto mb-6 text-emerald-200" />
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Join the Green Revolution
          </h2>
          <p className="text-xl mb-8 text-emerald-100">
            Be part of a community that's making a real difference. Every sorted item contributes to a cleaner, more sustainable world.
          </p>
          <Link
            to="/register"
            className="inline-flex items-center bg-white text-emerald-700 hover:bg-emerald-50 px-8 py-4 rounded-lg font-semibold text-lg transition-all duration-300 transform hover:scale-105 shadow-lg"
          >
            Get Started Free
            <Leaf className="ml-2 h-5 w-5" />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;