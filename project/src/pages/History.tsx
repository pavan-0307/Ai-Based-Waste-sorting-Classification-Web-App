import React, { useState } from 'react';
import { Calendar, Camera, MapPin, Filter, Download, Search, Trash2, RotateCcw } from 'lucide-react';

interface HistoryItem {
  id: string;
  date: Date;
  type: 'classification' | 'disposal';
  itemName: string;
  category: string;
  confidence?: number;
  location?: string;
  imageUrl?: string;
  disposalMethod: string;
  status: 'completed' | 'pending';
}

const History: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [selectedPeriod, setSelectedPeriod] = useState('all');

  const [historyItems, setHistoryItems] = useState<HistoryItem[]>([]);

  React.useEffect(() => {
    let userId = '';
    try {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        userId = JSON.parse(storedUser).id;
      }
    } catch (_) { }

    fetch(`http://localhost:5000/api/history?user_id=${userId}`)
      .then(res => res.json())
      .then(data => {
        const mappedItems = data.map((item: any) => ({
          id: item.id,
          date: new Date(item.timestamp),
          type: 'classification',
          itemName: `${item.category.charAt(0).toUpperCase() + item.category.slice(1)} Item`,
          category: item.category.charAt(0).toUpperCase() + item.category.slice(1),
          confidence: item.confidence,
          disposalMethod: ['paper', 'cardboard', 'glass', 'metal', 'plastic'].includes(item.category.toLowerCase()) ? 'Recycling Bin' : 'Trash Bin',
          status: 'completed'
        }));
        setHistoryItems(mappedItems);
      })
      .catch(err => console.error("Error fetching history:", err));
  }, []);

  const filters = [
    { id: 'all', label: 'All Items' },
    { id: 'classification', label: 'Classifications' },
    { id: 'disposal', label: 'Disposals' },
    { id: 'completed', label: 'Completed' },
    { id: 'pending', label: 'Pending' }
  ];

  const periods = [
    { id: 'all', label: 'All Time' },
    { id: 'today', label: 'Today' },
    { id: 'week', label: 'This Week' },
    { id: 'month', label: 'This Month' }
  ];

  const filteredItems = historyItems.filter(item => {
    const matchesSearch = item.itemName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase());

    let matchesFilter = true;
    if (selectedFilter === 'classification') matchesFilter = item.type === 'classification';
    else if (selectedFilter === 'disposal') matchesFilter = item.type === 'disposal';
    else if (selectedFilter === 'completed') matchesFilter = item.status === 'completed';
    else if (selectedFilter === 'pending') matchesFilter = item.status === 'pending';

    let matchesPeriod = true;
    const now = new Date();
    const itemDate = item.date;

    if (selectedPeriod === 'today') {
      matchesPeriod = itemDate.toDateString() === now.toDateString();
    } else if (selectedPeriod === 'week') {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      matchesPeriod = itemDate >= weekAgo;
    } else if (selectedPeriod === 'month') {
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      matchesPeriod = itemDate >= monthAgo;
    }

    return matchesSearch && matchesFilter && matchesPeriod;
  });

  const getCategoryColor = (category: string) => {
    const colors = {
      'Recyclable Plastic': 'bg-blue-100 text-blue-800',
      'Glass Recycling': 'bg-green-100 text-green-800',
      'Organic Waste': 'bg-emerald-100 text-emerald-800',
      'Electronic Waste': 'bg-orange-100 text-orange-800',
      'Recyclable Paper': 'bg-yellow-100 text-yellow-800',
      'Metal Recycling': 'bg-gray-100 text-gray-800'
    };
    return colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getStatusColor = (status: string) => {
    return status === 'completed'
      ? 'bg-green-100 text-green-800'
      : 'bg-yellow-100 text-yellow-800';
  };

  const formatDate = (date: Date) => {
    const now = new Date();
    const diffTime = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return `Today at ${date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
    } else if (diffDays === 1) {
      return `Yesterday at ${date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  };

  const exportHistory = () => {
    const csvContent = "data:text/csv;charset=utf-8,"
      + "Date,Type,Item,Category,Disposal Method,Status\n"
      + filteredItems.map(item =>
        `${item.date.toLocaleDateString()},${item.type},${item.itemName},${item.category},${item.disposalMethod},${item.status}`
      ).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "waste_history.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Classification History
            </h1>
            <p className="text-gray-600">
              Track your waste sorting activities and environmental impact
            </p>
          </div>
          <button
            onClick={exportHistory}
            className="mt-4 sm:mt-0 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center"
          >
            <Download className="h-4 w-4 mr-2" />
            Export History
          </button>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Search */}
            <div className="lg:col-span-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <input
                  type="text"
                  placeholder="Search items or categories..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Type Filter */}
            <div>
              <select
                value={selectedFilter}
                onChange={(e) => setSelectedFilter(e.target.value)}
                className="w-full py-2 px-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              >
                {filters.map(filter => (
                  <option key={filter.id} value={filter.id}>{filter.label}</option>
                ))}
              </select>
            </div>

            {/* Period Filter */}
            <div>
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="w-full py-2 px-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              >
                {periods.map(period => (
                  <option key={period.id} value={period.id}>{period.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {historyItems.length}
                </p>
                <p className="text-sm text-gray-600">Total Items</p>
              </div>
              <div className="p-3 bg-emerald-100 rounded-lg">
                <Camera className="h-6 w-6 text-emerald-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {historyItems.filter(item => item.type === 'classification').length}
                </p>
                <p className="text-sm text-gray-600">Classifications</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <Camera className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {historyItems.filter(item => item.status === 'completed').length}
                </p>
                <p className="text-sm text-gray-600">Completed</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <RotateCcw className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {Math.round(historyItems.filter(item => item.confidence).reduce((acc, item) => acc + (item.confidence || 0), 0) / historyItems.filter(item => item.confidence).length || 0)}%
                </p>
                <p className="text-sm text-gray-600">Avg. Accuracy</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <Filter className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* History Items */}
        <div className="bg-white rounded-xl shadow-lg">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">
              {filteredItems.length} items found
            </h2>
          </div>

          <div className="divide-y divide-gray-200">
            {filteredItems.map((item) => (
              <div key={item.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-start space-x-4">
                  {/* Image/Icon */}
                  <div className="flex-shrink-0">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.itemName}
                        className="w-16 h-16 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                        {item.type === 'classification' ? (
                          <Camera className="h-8 w-8 text-gray-400" />
                        ) : (
                          <MapPin className="h-8 w-8 text-gray-400" />
                        )}
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-1">
                          {item.itemName}
                        </h3>
                        <div className="flex items-center space-x-2 mb-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(item.category)}`}>
                            {item.category}
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                            {item.status}
                          </span>
                        </div>
                      </div>
                      <div className="text-right text-sm text-gray-500">
                        <p>{formatDate(item.date)}</p>
                        {item.confidence && (
                          <p className="text-emerald-600 font-medium">
                            {item.confidence}% confident
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">Type:</span> {item.type === 'classification' ? 'AI Classification' : 'Manual Disposal'}
                      </div>
                      <div>
                        <span className="font-medium">Method:</span> {item.disposalMethod}
                      </div>
                      {item.location && (
                        <div>
                          <span className="font-medium">Location:</span> {item.location}
                        </div>
                      )}
                    </div>

                    {item.status === 'pending' && (
                      <div className="mt-3 flex space-x-3">
                        <button className="text-emerald-600 hover:text-emerald-700 text-sm font-medium">
                          Mark as Completed
                        </button>
                        <button className="text-red-600 hover:text-red-700 text-sm font-medium flex items-center">
                          <Trash2 className="h-3 w-3 mr-1" />
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredItems.length === 0 && (
            <div className="p-12 text-center">
              <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No items found</h3>
              <p className="text-gray-600">
                Try adjusting your search criteria or add some waste classifications.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default History;