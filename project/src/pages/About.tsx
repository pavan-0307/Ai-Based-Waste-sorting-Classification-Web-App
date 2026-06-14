import React from 'react';
import { Link } from 'react-router-dom';
import { Leaf, Zap, Globe, Users, Target, Heart, Award, TrendingUp, Recycle } from 'lucide-react';

const About: React.FC = () => {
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

  const features = [
    {
      icon: Zap,
      title: 'AI-Powered Recognition',
      description: 'Advanced machine learning models trained on millions of waste images provide 98%+ accuracy in material identification.'
    },
    {
      icon: Globe,
      title: 'Global Impact',
      description: 'Part of a worldwide movement to reduce waste misclassification and increase recycling rates across communities.'
    },
    {
      icon: Users,
      title: 'Community Driven',
      description: 'Join thousands of users contributing to a cleaner planet through smart waste management practices.'
    }
  ];

  const stats = [
    { value: realTimeStats.total_items.toString(), label: 'Items Classified', icon: Target },
    { value: realTimeStats.recycled_items.toString(), label: 'Recycled Items', icon: Recycle },
    { value: '98.7%', label: 'Accuracy Rate', icon: Award },
    { value: `${realTimeStats.co2_saved} kg`, label: 'CO₂ Saved', icon: Leaf }
  ];



  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-emerald-600 via-emerald-700 to-blue-800 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full text-sm font-medium mb-6">
            <Heart className="h-4 w-4 mr-2" />
            Built with Purpose
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
            Revolutionizing Waste Management Through
            <span className="text-emerald-300"> Artificial Intelligence</span>
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-emerald-50">
            EcoSort AI empowers individuals and communities to make informed decisions about waste disposal,
            creating a sustainable future through intelligent technology.
          </p>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl font-bold text-gray-900 mb-6">
                Our Mission
              </h2>
              <p className="text-lg text-gray-600 mb-6 leading-relaxed">
                We believe that proper waste classification is the foundation of effective environmental stewardship.
                Our mission is to democratize access to accurate waste identification technology, making sustainable
                practices simple and accessible for everyone.
              </p>
              <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                By combining cutting-edge AI with user-friendly design, we're building the tools needed to
                significantly reduce contamination in recycling streams and increase overall waste diversion rates.
              </p>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <div className="text-3xl font-bold text-emerald-600 mb-2">45%</div>
                  <p className="text-gray-600">Reduction in misclassified waste</p>
                </div>
                <div>
                  <div className="text-3xl font-bold text-blue-600 mb-2">3x</div>
                  <p className="text-gray-600">Faster sorting decisions</p>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-blue-500 rounded-2xl transform rotate-3"></div>
              <div className="relative bg-white p-8 rounded-2xl shadow-xl">
                <div className="text-center">
                  <TrendingUp className="h-16 w-16 text-emerald-600 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">
                    Environmental Impact
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Every correctly sorted item contributes to a cleaner environment and more efficient recycling processes.
                  </p>
                  <div className="bg-emerald-50 p-4 rounded-lg">
                    <p className="text-emerald-800 font-medium">
                      "Small actions, when multiplied by millions of people, can transform the world."
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Technology That Makes a Difference
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Our platform combines advanced AI, comprehensive databases, and intuitive design
              to deliver the most accurate waste classification system available.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300">
                <div className="inline-flex p-4 bg-emerald-100 rounded-xl mb-6">
                  <feature.icon className="h-8 w-8 text-emerald-600" />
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

      {/* Stats Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Impact by the Numbers
            </h2>
            <p className="text-xl text-gray-600">
              Real results from our community of environmental champions
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center group">
                <div className="inline-flex p-4 bg-emerald-100 rounded-xl mb-4 group-hover:scale-110 transition-transform duration-300">
                  <stat.icon className="h-8 w-8 text-emerald-600" />
                </div>
                <div className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                  {stat.value}
                </div>
                <p className="text-gray-600 font-medium">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>



      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-emerald-600 to-blue-600 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-6">
            Ready to Make a Difference?
          </h2>
          <p className="text-xl mb-8 text-emerald-100">
            Join our community of environmental champions and start making smarter waste disposal decisions today.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/classify"
              className="bg-white text-emerald-700 hover:bg-emerald-50 px-8 py-4 rounded-lg font-semibold text-lg transition-colors inline-block"
            >
              Start Classifying Waste
            </Link>
            <Link
              to="/"
              className="border-2 border-white text-white hover:bg-white hover:text-emerald-700 px-8 py-4 rounded-lg font-semibold text-lg transition-colors inline-block"
            >
              Learn More
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;