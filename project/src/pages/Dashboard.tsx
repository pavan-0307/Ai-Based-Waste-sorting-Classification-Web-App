import React from 'react';
import { Link } from 'react-router-dom';
import { Camera, MapPin, Clock, Recycle, Leaf, TrendingUp, Award } from 'lucide-react';

interface DashboardProps {
  user: { id: string; name: string; email: string };
}

interface Stats {
  total_items: number;
  recycled_items: number;
  co2_saved: number;
  eco_score: number;
  recent_activity: any[];
}

const Dashboard: React.FC<DashboardProps> = ({ user }) => {
  const [stats, setStats] = React.useState<Stats>({
    total_items: 0,
    recycled_items: 0,
    co2_saved: 0,
    eco_score: 0,
    recent_activity: []
  });

  React.useEffect(() => {
    fetch(`http://localhost:5000/api/stats?user_id=${user.id}`)
      .then(res => res.json())
      .then(data => {
        if (data.recent_activity) {
          setStats(data);
        }
      })
      .catch(err => console.error("Error fetching stats:", err));
  }, [user.id]);

  const quickStats = [
    {
      label: 'Items Classified',
      value: stats.total_items.toString(),
      icon: Camera,
      color: 'text-emerald-600 bg-emerald-50',
      trend: '+12%'
    },
    {
      label: 'Recycled Items',
      value: stats.recycled_items.toString(),
      icon: Recycle,
      color: 'text-blue-600 bg-blue-50',
      trend: '+8%'
    },
    {
      label: 'CO₂ Saved (kg)',
      value: stats.co2_saved.toString(),
      icon: Leaf,
      color: 'text-green-600 bg-green-50',
      trend: '+15%'
    },
    {
      label: 'Eco Score',
      value: stats.eco_score.toString(),
      icon: Award,
      color: 'text-purple-600 bg-purple-50',
      trend: '+23'
    }
  ];

  const recentActivity = stats.recent_activity.map((activity, index) => ({
    id: index,
    type: 'classification',
    item: activity.item,
    category: activity.category,
    time: new Date(activity.time).toLocaleDateString() + ' ' + new Date(activity.time).toLocaleTimeString(),
    icon: Camera,
    color: 'bg-emerald-100 text-emerald-600'
  }));

  const quickActions = [
    {
      title: 'Classify Waste',
      description: 'Upload a photo to identify waste type',
      link: '/classify',
      icon: Camera,
      color: 'bg-emerald-600 hover:bg-emerald-700'
    },
    {
      title: 'Find Centers',
      description: 'Locate nearby disposal facilities',
      link: '/maps',
      icon: MapPin,
      color: 'bg-blue-600 hover:bg-blue-700'
    },
    {
      title: 'View History',
      description: 'Check your classification history',
      link: '/history',
      icon: Clock,
      color: 'bg-purple-600 hover:bg-purple-700'
    }
  ];

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {user.name}! 👋
          </h1>
          <p className="text-gray-600">
            Your sustainable impact is growing. Here's your environmental dashboard.
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {quickStats.map((stat, index) => (
            <div key={index} className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300">
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <stat.icon className="h-6 w-6" />
                </div>
                <span className="text-sm font-medium text-green-600 bg-green-50 px-2 py-1 rounded">
                  {stat.trend}
                </span>
              </div>
              <div className="mb-2">
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-sm text-gray-600">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Quick Actions */}
          <div className="lg:col-span-2">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {quickActions.map((action, index) => (
                <Link
                  key={index}
                  to={action.link}
                  className={`${action.color} text-white p-6 rounded-xl hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 group`}
                >
                  <action.icon className="h-8 w-8 mb-4 group-hover:scale-110 transition-transform duration-300" />
                  <h3 className="text-lg font-semibold mb-2">{action.title}</h3>
                  <p className="text-white/80 text-sm">{action.description}</p>
                </Link>
              ))}
            </div>

            {/* Environmental Impact Chart */}
            <div className="bg-white p-6 rounded-xl shadow-lg">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Environmental Impact</h3>
                <TrendingUp className="h-5 w-5 text-green-600" />
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Weekly Recycling Rate</span>
                  <div className="flex items-center">
                    <div className="w-32 bg-gray-200 rounded-full h-2 mr-3">
                      <div className="bg-emerald-600 h-2 rounded-full" style={{ width: '78%' }}></div>
                    </div>
                    <span className="text-sm font-medium text-gray-900">78%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Classification Accuracy</span>
                  <div className="flex items-center">
                    <div className="w-32 bg-gray-200 rounded-full h-2 mr-3">
                      <div className="bg-blue-600 h-2 rounded-full" style={{ width: '94%' }}></div>
                    </div>
                    <span className="text-sm font-medium text-gray-900">94%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Sustainable Actions</span>
                  <div className="flex items-center">
                    <div className="w-32 bg-gray-200 rounded-full h-2 mr-3">
                      <div className="bg-green-600 h-2 rounded-full" style={{ width: '86%' }}></div>
                    </div>
                    <span className="text-sm font-medium text-gray-900">86%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Recent Activity</h2>
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="space-y-4">
                {recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className={`p-2 rounded-lg ${activity.color}`}>
                      <activity.icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {activity.item}
                      </p>
                      <p className="text-xs text-gray-600">{activity.category}</p>
                      <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-4 border-t border-gray-200">
                <Link
                  to="/history"
                  className="text-sm font-medium text-emerald-600 hover:text-emerald-700 transition-colors"
                >
                  View all activity →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;