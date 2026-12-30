// src/components/ai/ReviewAnalysis.jsx

import React, { useState, useEffect } from 'react';
import aiService from '../../api/aiService';
import { RefreshCw, TrendingUp, Star } from 'lucide-react';
import MarkdownRenderer from '../MarkdownRenderer';
import { Skeleton, SkeletonText } from '../ui/Skeleton';

const ReviewLoadingSkeleton = () => (
  <>
    <div className="flex flex-wrap gap-3 mb-4">
      {Array.from({ length: 3 }).map((_, index) => (
        <Skeleton key={index} className="h-7 w-24" rounded="rounded-full" />
      ))}
    </div>
    <div className="rounded-lg bg-gray-50 p-4">
      <Skeleton className="h-4 w-32 mb-3" />
      <SkeletonText lines={4} />
    </div>
    <Skeleton className="h-3 w-48 mt-2" />
  </>
);

const ReviewAnalysis = ({ providerId }) => {
  const [analysis, setAnalysis] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isHydrating, setIsHydrating] = useState(true);
  const [error, setError] = useState(null);
  const [hasLoaded, setHasLoaded] = useState(false);

  // Hydrate on mount — read saved analysis + raw reviews from DB
  useEffect(() => {
    if (!providerId) {
      setIsHydrating(false);
      return;
    }

    let active = true;
    Promise.all([
      aiService.getSavedInsights(providerId),
      aiService.getProviderReviews(providerId),
    ])
      .then(([insights, reviewList]) => {
        if (!active) return;
        const saved = insights?.review;
        if (saved?.analysis) {
          setAnalysis({
            analysis: saved.analysis,
            total_reviews: reviewList.length,
            average_rating: null,
            total_jobs_completed: null,
            updated_at: saved.updated_at,
            uses: saved.uses,
          });
          setHasLoaded(true);
        }
        setReviews(reviewList);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setIsHydrating(false);
      });

    return () => {
      active = false;
    };
  }, [providerId]);

  const loadAnalysis = async () => {
    if (!providerId) {
      setError('Provider ID is missing. Please try again.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const [result, reviewList] = await Promise.all([
        aiService.getReviewAnalysis(providerId),
        aiService.getProviderReviews(providerId),
      ]);
      setAnalysis(result);
      setReviews(reviewList);
      setHasLoaded(true);
    } catch (err) {
      setError(err.detail || 'Failed to load review analysis.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isHydrating) {
    return (
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-2xl">⭐</span>
          <h3 className="text-xl font-bold text-gray-800">Review Insights</h3>
        </div>
        <ReviewLoadingSkeleton />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl">⭐</span>
            <h3 className="text-xl font-bold text-gray-800">Review Insights</h3>
          </div>
          <button
            onClick={loadAnalysis}
            disabled={isLoading}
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
                <TrendingUp className="h-4 w-4" />
                Generate Insights
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 p-3 rounded-lg border border-red-200">
            ❌ {error}
          </div>
        )}

        {!hasLoaded && !isLoading && !error && (
          <div className="text-center py-8">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-3xl">
              ⭐
            </div>
            <p className="mt-4 text-gray-500">
              {reviews.length > 0
                ? 'Click "Generate Insights" to analyze your client reviews and get AI-powered feedback.'
                : 'You have no reviews yet. When clients review you, you can analyze them here.'}
            </p>
          </div>
        )}

        {isLoading && (
          <ReviewLoadingSkeleton />
        )}

        {analysis && !isLoading && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <span className="bg-gray-100 px-3 py-1 rounded-full flex items-center gap-1">
                📝 <strong>{analysis.total_reviews ?? reviews.length}</strong> Reviews
              </span>
              {analysis.average_rating && analysis.average_rating > 0 && (
                <span className="bg-yellow-100 px-3 py-1 rounded-full flex items-center gap-1">
                  ⭐ {analysis.average_rating.toFixed(1)} / 5.0
                </span>
              )}
              {analysis.total_jobs_completed !== undefined &&
                analysis.total_jobs_completed > 0 && (
                  <span className="bg-blue-100 px-3 py-1 rounded-full flex items-center gap-1">
                    🏆 {analysis.total_jobs_completed} Jobs
                  </span>
                )}
            </div>

            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              <h4 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <span>💡</span> AI Feedback:
              </h4>
              <MarkdownRenderer content={analysis.analysis} />
            </div>

            {(analysis.updated_at || analysis.uses) && (
              <p className="text-xs text-gray-400">
                {analysis.updated_at && (
                  <>Last updated {new Date(analysis.updated_at).toLocaleString()}</>
                )}
                {analysis.uses
                  ? ` · ${analysis.uses} AI run${analysis.uses > 1 ? 's' : ''}`
                  : ''}
              </p>
            )}

            {analysis.total_reviews > 0 && analysis.total_reviews < 3 && (
              <div className="p-4 bg-amber-50 rounded-lg text-amber-700 text-sm border border-amber-200">
                💡 <strong>Tip:</strong> You have {analysis.total_reviews} review
                {analysis.total_reviews > 1 ? 's' : ''}. Ask your clients to leave
                reviews after each completed job to build more social proof!
              </div>
            )}

            {analysis.total_reviews >= 3 && analysis.total_reviews < 10 && (
              <div className="p-4 bg-green-50 rounded-lg text-green-700 text-sm border border-green-200">
                ✅ <strong>Great start!</strong> You have {analysis.total_reviews}{' '}
                reviews. Keep up the good work and maintain your high standards!
              </div>
            )}

            {analysis.total_reviews >= 10 && (
              <div className="p-4 bg-purple-50 rounded-lg text-purple-700 text-sm border border-purple-200">
                🎉 <strong>Excellent!</strong> You have {analysis.total_reviews}{' '}
                reviews. You're building a strong reputation on Sasafix!
              </div>
            )}
          </div>
        )}
      </div>

      {reviews.length > 0 && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-800">
              Client Reviews ({reviews.length})
            </h3>
          </div>
          <ul className="space-y-3">
            {reviews.map((r) => (
              <li
                key={r.id}
                className="rounded-lg border border-gray-100 bg-gray-50 p-3"
              >
                <div className="flex items-center gap-2 text-sm">
                  {r.rating && (
                    <span className="inline-flex items-center gap-1 text-yellow-600 font-semibold">
                      <Star className="h-3.5 w-3.5 fill-yellow-500 text-yellow-500" />
                      {r.rating}
                    </span>
                  )}
                  <span className="text-gray-400 text-xs">
                    {r.created_at ? new Date(r.created_at).toLocaleDateString() : ''}
                  </span>
                </div>
                <p className="mt-1 text-sm text-gray-700">{r.comment}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default ReviewAnalysis;
