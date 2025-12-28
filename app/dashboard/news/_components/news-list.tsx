'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Newspaper, Calendar, ExternalLink, RefreshCw } from 'lucide-react';

interface NewsArticle {
  title: string;
  link: string;
  description?: string;
  pubDate: string;
  source_id: string;
  country?: string[];
  category?: string[];
  language?: string;
}

interface NewsResponse {
  status: string;
  request_id: string;
  data: NewsArticle[];
}

export function NewsList() {
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasFetched, setHasFetched] = useState(false);

  const fetchNews = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/news');
      if (!response.ok) {
        throw new Error('Failed to fetch news');
      }
      const data: NewsResponse = await response.json();
      setNews(data.data || []);
      setHasFetched(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setHasFetched(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Newspaper className="h-6 w-6" />
          <h2 className="text-2xl font-bold">Latest Football News</h2>
        </div>
        <Button
          onClick={fetchNews}
          disabled={loading}
          className="flex items-center gap-2"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Fetching...' : 'Fetch Latest News'}
        </Button>
      </div>

      {loading && (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!loading && error && hasFetched && (
        <Alert>
          <AlertDescription>
            Error loading news: {error}
          </AlertDescription>
        </Alert>
      )}

      {!loading && !error && hasFetched && news.length === 0 && (
        <Alert>
          <AlertDescription>
            No news articles found.
          </AlertDescription>
        </Alert>
      )}

      {!loading && !error && (!hasFetched || news.length > 0) && (
        <div className="space-y-4">
          {!hasFetched && (
            <Alert>
              <AlertDescription>
                Click "Fetch Latest News" to load the latest football news articles.
              </AlertDescription>
            </Alert>
          )}

          {news.map((article, index) => (
            <Card key={index} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg leading-tight mb-2">
                      <a
                        href={article.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-blue-600 transition-colors flex items-center gap-1"
                      >
                        {article.title}
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </CardTitle>
                    <CardDescription className="flex items-center gap-4 text-sm">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(article.pubDate).toLocaleDateString()}
                      </span>
                      {article.source_id && (
                        <Badge variant="secondary">{article.source_id}</Badge>
                      )}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              {article.description && (
                <CardContent>
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {article.description}
                  </p>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
