import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import './StockChart.css';

const StockChart = ({ symbol, symbolType, timeframe }) => {
  const [chartData, setChartData] = useState([]);
  const [movingAverages, setMovingAverages] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showMAs, setShowMAs] = useState(true);

  useEffect(() => {
    const fetchChartData = async () => {
      setLoading(true);
      setError(null);
      try {
        const endpoint = symbolType === 'stock'
          ? `/api/${timeframe}/${symbol}`
          : `/api/crypto/${symbol}`;
        
        const response = await axios.get(endpoint);
        
        if (response.data.data) {
          const data = response.data.data.slice(-100); // Last 100 data points
          setChartData(data);
          setMovingAverages(response.data.movingAverages || {});
        } else {
          setError('No data available');
        }
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to fetch chart data');
      } finally {
        setLoading(false);
      }
    };

    if (symbol) {
      fetchChartData();
      const interval = setInterval(fetchChartData, 60000); // Update every minute
      return () => clearInterval(interval);
    }
  }, [symbol, symbolType, timeframe]);

  const formatChartData = () => {
    return chartData.map((item, index) => {
      const dataPoint = {
        time: timeframe === 'daily' 
          ? new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
          : new Date(item.time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        close: item.close,
        open: item.open,
        high: item.high,
        low: item.low,
        volume: item.volume
      };

      // Add moving averages
      if (showMAs) {
        Object.keys(movingAverages).forEach(maKey => {
          const maValues = movingAverages[maKey];
          if (maValues && maValues[index]) {
            dataPoint[maKey] = parseFloat(maValues[index]);
          }
        });
      }

      return dataPoint;
    });
  };

  if (loading) {
    return (
      <div className="card chart-container">
        <div className="loading">Loading chart data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card chart-container">
        <div className="error">{error}</div>
      </div>
    );
  }

  const data = formatChartData();
  const maColors = {
    MA5: '#ff6b6b',
    MA10: '#4ecdc4',
    MA20: '#45b7d1',
    MA50: '#f9ca24'
  };

  return (
    <div className="card chart-container">
      <div className="chart-header">
        <h2>📊 Price Chart</h2>
        <div className="chart-controls">
          <label className="ma-toggle">
            <input
              type="checkbox"
              checked={showMAs}
              onChange={(e) => setShowMAs(e.target.checked)}
            />
            Show Moving Averages
          </label>
        </div>
      </div>

      <div className="chart-wrapper">
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
            <XAxis 
              dataKey="time" 
              stroke="#666"
              tick={{ fontSize: 12 }}
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis 
              stroke="#666"
              tick={{ fontSize: 12 }}
              domain={['auto', 'auto']}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                border: '1px solid #ccc',
                borderRadius: '8px'
              }}
              formatter={(value) => `$${value.toFixed(2)}`}
            />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="close" 
              stroke="#667eea" 
              strokeWidth={2}
              dot={false}
              name="Close Price"
            />
            {showMAs && Object.keys(movingAverages).map(maKey => (
              <Line
                key={maKey}
                type="monotone"
                dataKey={maKey}
                stroke={maColors[maKey] || '#999'}
                strokeWidth={1.5}
                dot={false}
                strokeDasharray="5 5"
                name={maKey}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {showMAs && Object.keys(movingAverages).length > 0 && (
        <div className="ma-legend">
          <h3>Moving Averages:</h3>
          <div className="ma-items">
            {Object.keys(movingAverages).map(maKey => (
              <div key={maKey} className="ma-item">
                <div 
                  className="ma-color" 
                  style={{ backgroundColor: maColors[maKey] || '#999' }}
                ></div>
                <span>{maKey}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default StockChart;

