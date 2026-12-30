// src/components/ai/PriceSuggestion.jsx

import React, { useState, useEffect } from 'react';
import aiService from '../../api/aiService';
import apiClient from '../../api/apiClient';
import { TrendingUp, RefreshCw, CheckCircle, AlertCircle, DollarSign, Edit2 } from 'lucide-react';
import { Skeleton } from '../ui/Skeleton';

const PriceSuggestion = ({ providerId, serviceCategory, location, currentRate, onPriceUpdate }) => {
  const [suggestion, setSuggestion] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [error, setError] = useState(null);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [providerData, setProviderData] = useState(null);
  const [hourlyRate, setHourlyRate] = useState(null);
  const [isEditingRate, setIsEditingRate] = useState(false);
  const [editRateValue, setEditRateValue] = useState('');
  const [isSavingRate, setIsSavingRate] = useState(false);

  // Fetch provider's current rate + saved AI suggestion on mount
  useEffect(() => {
    const fetchProviderAndSaved = async () => {
      if (!providerId) return;

      setIsFetching(true);
      try {
        const [providerRes, insightsRes] = await Promise.all([
          apiClient.get(`/providers/${providerId}`),
          aiService.getSavedInsights(providerId),
        ]);

        const data = providerRes.data;
        setProviderData(data);

        if (data.hourly_rate) {
          setHourlyRate(data.hourly_rate);
          setEditRateValue(data.hourly_rate.toString());
        } else {
          setHourlyRate(null);
          setEditRateValue('');
        }

        const saved = insightsRes?.price;
        if (saved?.suggestion) {
          setSuggestion({
            suggestion: saved.suggestion,
            updated_at: saved.updated_at,
            uses: saved.uses,
            market_avg: null,
            in_range: null,
            market_low: null,
            market_high: null,
            proposed_price: data.hourly_rate,
          });
          setHasLoaded(true);
        }
      } catch (err) {
        console.warn('Failed to fetch provider rate:', err);
        setError('Could not load your current rate. You can still check market rates.');
      } finally {
        setIsFetching(false);
      }
    };

    fetchProviderAndSaved();
  }, [providerId]);

  const handleGetSuggestion = async () => {
    if (!hourlyRate || hourlyRate === 0) {
      setError('Please set your hourly rate first before checking market rates.');
      setIsEditingRate(true);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await aiService.getPriceSuggestion(
        providerId,
        serviceCategory,
        location
      );
      setSuggestion(result);
      setHasLoaded(true);
    } catch (err) {
      setError(err.detail || 'Failed to get price suggestion. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateRate = async () => {
    const newRate = parseFloat(editRateValue);
    if (isNaN(newRate) || newRate <= 0) {
      setError('Please enter a valid rate (must be greater than 0).');
      return;
    }

    setIsSavingRate(true);
    setError(null);

    try {
      const response = await apiClient.patch(`/providers/${providerId}`, {
        hourly_rate: newRate,
      });

      if (response.data) {
        setHourlyRate(newRate);
        setIsEditingRate(false);
        setError(null);
        if (onPriceUpdate) onPriceUpdate(newRate);
      }
    } catch (err) {
      console.error('Failed to update rate:', err);
      setError('Failed to save your rate. Please try again.');
    } finally {
      setIsSavingRate(false);
    }
  };

  const handleEditRate = () => {
    setIsEditingRate(true);
    setEditRateValue(hourlyRate ? hourlyRate.toString() : '');
    setError(null);
  };

  const handleCancelEdit = () => {
    setIsEditingRate(false);
    setEditRateValue(hourlyRate ? hourlyRate.toString() : '');
    setError(null);
  };

  const handleAcceptSuggestion = (rate) => {
    if (onPriceUpdate) onPriceUpdate(rate);
    setHourlyRate(rate);
    setEditRateValue(rate.toString());
  };

  if (isFetching) {
    return (
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center gap-2 mb-2">
          <TrendingUp className="h-5 w-5" style={{ color: '#056db3' }} />
          <h3 className="text-xl font-bold text-gray-800">💰 Price Optimization</h3>
        </div>
        <div>
          <Skeleton className="h-4 w-2/3" />
          <div className="mt-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-2 h-7 w-40" />
          </div>
          <Skeleton className="mt-4 h-4 w-1/2" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5" style={{ color: '#056db3' }} />
          <h3 className="text-xl font-bold text-gray-800">💰 Price Optimization</h3>
        </div>
        <button
          onClick={handleGetSuggestion}
          disabled={isLoading || !hourlyRate || hourlyRate === 0}
          className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#045a94] disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ backgroundColor: '#056db3' }}
        >
          {isLoading ? (
            <>
              <RefreshCw className="h-4 w-4 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <DollarSign className="h-4 w-4" />
              Check Market Rate
            </>
          )}
        </button>
      </div>
      <p className="text-sm text-gray-500 mb-4">
        Compare your pricing against real market data to ensure you're competitive.
      </p>

      <div className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-sm text-gray-500">Your Current Rate:</span>
            {isEditingRate ? (
              <div className="flex items-center gap-2 mt-1">
                <span className="text-sm text-gray-600">KES</span>
                <input
                  type="number"
                  value={editRateValue}
                  onChange={(e) => setEditRateValue(e.target.value)}
                  className="w-32 px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#056db3] focus:border-transparent"
                  placeholder="Enter rate"
                  min="0"
                  step="100"
                  disabled={isSavingRate}
                />
                <button
                  onClick={handleUpdateRate}
                  disabled={isSavingRate}
                  className="px-3 py-1 bg-[#056db3] text-white text-sm rounded-lg hover:bg-[#045a94] transition-colors disabled:opacity-50"
                >
                  {isSavingRate ? 'Saving...' : 'Save'}
                </button>
                <button
                  onClick={handleCancelEdit}
                  disabled={isSavingRate}
                  className="px-3 py-1 bg-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-400 transition-colors"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3 mt-1">
                <p className="text-xl font-bold text-gray-800">
                  {hourlyRate && hourlyRate > 0
                    ? `KES ${hourlyRate.toLocaleString()}/hour`
                    : 'Not set yet'}
                </p>
                <button
                  onClick={handleEditRate}
                  className="text-[#056db3] hover:text-[#045a94] transition-colors"
                  title="Edit rate"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
          {(!hourlyRate || hourlyRate === 0) && (
            <div className="flex items-center gap-2 text-amber-600 bg-amber-50 px-3 py-1 rounded-lg">
              <AlertCircle className="h-4 w-4" />
              <span className="text-sm font-medium">No rate set</span>
            </div>
          )}
        </div>
        {(!hourlyRate || hourlyRate === 0) && (
          <p className="text-xs text-amber-600 mt-2">
            Please set your hourly rate to get market comparisons.
          </p>
        )}
      </div>

      {error && (
        <div
          className={`${
            error.includes('Please set your hourly rate')
              ? 'bg-amber-50 text-amber-700 border-amber-200'
              : 'bg-red-50 text-red-700 border-red-200'
          } p-3 rounded-lg border`}
        >
          {error.includes('Please set your hourly rate') ? '⚠️' : '❌'} {error}
        </div>
      )}

      {!hasLoaded && !isLoading && !error && (
        <div className="text-center py-6">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-2xl">
            📊
          </div>
          <p className="mt-3 text-gray-500">
            {hourlyRate && hourlyRate > 0
              ? 'Click "Check Market Rate" to get AI-powered pricing recommendations.'
              : 'Set your rate above first to get market comparisons.'}
          </p>
        </div>
      )}

      {isLoading && (
        <div className="mt-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="space-y-2">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-6 w-28" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-6 w-28" />
            </div>
            <div className="col-span-2 space-y-2">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-6 w-28" />
            </div>
          </div>
          <Skeleton className="h-10 w-full" />
          <div className="flex gap-3 mt-4">
            <Skeleton className="h-9 w-32" rounded="rounded-lg" />
            <Skeleton className="h-9 w-32" rounded="rounded-lg" />
          </div>
        </div>
      )}

      {suggestion && !isLoading && (
        <div
          className={`mt-3 p-4 rounded-lg border ${
            suggestion.in_range === false
              ? 'bg-yellow-50 border-yellow-300'
              : suggestion.in_range === true
              ? 'bg-green-50 border-green-300'
              : 'bg-blue-50 border-blue-200'
          }`}
        >
          {suggestion.market_avg !== null && (
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <span className="text-sm text-gray-500">Your Rate:</span>
                <p className="text-lg font-bold text-gray-800">
                  KES {suggestion.proposed_price?.toLocaleString() || 'N/A'}
                </p>
              </div>
              <div>
                <span className="text-sm text-gray-500">Market Average:</span>
                <p className="text-lg font-bold text-gray-800">
                  {suggestion.market_avg
                    ? `KES ${suggestion.market_avg.toLocaleString()}`
                    : 'No data yet'}
                </p>
              </div>
              <div className="col-span-2">
                <span className="text-sm text-gray-500">Market Range:</span>
                <p className="text-gray-700">
                  {suggestion.market_low && suggestion.market_high
                    ? `KES ${suggestion.market_low.toLocaleString()} - KES ${suggestion.market_high.toLocaleString()}`
                    : 'Not enough market data available yet. Complete more jobs to generate data.'}
                </p>
              </div>
            </div>
          )}

          {suggestion.suggestion && (
            <div>
              <h4 className="font-semibold text-gray-700 mb-2">💡 AI Suggestion:</h4>
              <p className="text-sm text-gray-600 leading-relaxed">{suggestion.suggestion}</p>
            </div>
          )}

          {suggestion.error && (
            <p className="text-sm text-amber-700 mt-2">⚠️ {suggestion.error}</p>
          )}

          {(suggestion.updated_at || suggestion.uses) && (
            <p className="text-xs text-gray-400 mt-3">
              {suggestion.updated_at && (
                <>Last updated {new Date(suggestion.updated_at).toLocaleString()}</>
              )}
              {suggestion.uses ? ` · ${suggestion.uses} AI run${suggestion.uses > 1 ? 's' : ''}` : ''}
            </p>
          )}

          {suggestion.market_avg && onPriceUpdate && (
            <div className="flex gap-3 mt-4">
              <button
                className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                onClick={() => handleAcceptSuggestion(suggestion.proposed_price)}
              >
                Keep Current Rate
              </button>
              <button
                className="flex-1 flex items-center justify-center gap-2 bg-[#056db3] hover:bg-[#045a94] text-white font-medium py-2 px-4 rounded-lg transition-colors"
                onClick={() => handleAcceptSuggestion(suggestion.market_avg)}
              >
                <DollarSign className="h-4 w-4" />
                Set Market Rate
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PriceSuggestion;
