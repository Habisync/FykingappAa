"use client";

import { useEffect, useState, ReactNode } from 'react';
import { useAdvancedToast } from '../lib/hooks/use-toast-advanced';

interface PerformanceMetrics {
  fcp: number | null;
  lcp: number | null;
  fid: number | null;
  cls: number | null;
  ttfb: number | null;
}

interface PerformanceMonitorProps {
  children: ReactNode;
  enableLogging?: boolean;
  reportToAnalytics?: boolean;
}

export function PerformanceMonitor({
  children,
  enableLogging = true,
  reportToAnalytics = true
}: PerformanceMonitorProps) {
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    fcp: null,
    lcp: null,
    fid: null,
    cls: null,
    ttfb: null,
  });
  const { info } = useAdvancedToast();

  useEffect(() => {
    // Web Vitals monitoring
    const reportWebVitals = (metric: any) => {
      const value = Math.round(metric.value * 100) / 100;

      setMetrics(prev => ({
        ...prev,
        [metric.name.toLowerCase()]: value,
      }));

      if (enableLogging) {
        console.log(`${metric.name}:`, value, metric);
      }

      // Report to analytics if enabled
      if (reportToAnalytics && typeof window !== 'undefined') {
        // Send to analytics service
        try {
          // This would integrate with your analytics provider
          if ((window as any).gtag) {
            (window as any).gtag('event', 'web_vitals', {
              event_category: 'Web Vitals',
              event_label: metric.name,
              value: Math.round(metric.value),
              custom_map: { metric_value: metric.value }
            });
          }
        } catch (error) {
          console.error('Failed to report web vitals:', error);
        }
      }
    };

    // Dynamically import web-vitals
    import('web-vitals').then(({ getCLS, getFID, getFCP, getLCP, getTTFB }) => {
      getCLS(reportWebVitals);
      getFID(reportWebVitals);
      getFCP(reportWebVitals);
      getLCP(reportWebVitals);
      getTTFB(reportWebVitals);
    }).catch(error => {
      console.error('Failed to load web-vitals:', error);
    });

    // Performance observer for additional metrics
    if ('PerformanceObserver' in window) {
      try {
        // Largest Contentful Paint
        const lcpObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const lastEntry = entries[entries.length - 1];
          if (enableLogging) {
            console.log('LCP:', lastEntry.startTime);
          }
        });
        lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });

        // First Input Delay
        const fidObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach((entry: any) => {
            if (enableLogging) {
              console.log('FID:', entry.processingStart - entry.startTime);
            }
          });
        });
        fidObserver.observe({ entryTypes: ['first-input'] });

        // Cumulative Layout Shift
        const clsObserver = new PerformanceObserver((list) => {
          let clsValue = 0;
          const entries = list.getEntries();
          entries.forEach((entry: any) => {
            if (!entry.hadRecentInput) {
              clsValue += entry.value;
            }
          });
          if (enableLogging) {
            console.log('CLS:', clsValue);
          }
        });
        clsObserver.observe({ entryTypes: ['layout-shift'] });

        return () => {
          lcpObserver.disconnect();
          fidObserver.disconnect();
          clsObserver.disconnect();
        };
      } catch (error) {
        console.error('Performance observer error:', error);
      }
    }
  }, [enableLogging, reportToAnalytics, info]);

  // Memory usage monitoring
  useEffect(() => {
    const checkMemoryUsage = () => {
      if ('memory' in performance) {
        const memory = (performance as any).memory;
        const usedPercent = Math.round((memory.usedJSHeapSize / memory.totalJSHeapSize) * 100);

        if (usedPercent > 80 && enableLogging) {
          console.warn('High memory usage detected:', usedPercent + '%');
          info(
            'Performance Warning',
            `High memory usage detected (${usedPercent}%). Consider refreshing the page.`
          );
        }
      }
    };

    const interval = setInterval(checkMemoryUsage, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, [enableLogging, info]);

  // Network information
  useEffect(() => {
    if ('connection' in navigator) {
      const connection = (navigator as any).connection;
      if (enableLogging) {
        console.log('Network type:', connection.effectiveType);
        console.log('Downlink:', connection.downlink + ' Mbps');
      }
    }
  }, [enableLogging]);

  return <>{children}</>;
}

// Performance reporting hook
export function usePerformanceReport() {
  const [report, setReport] = useState<{
    metrics: PerformanceMetrics;
    navigation: PerformanceNavigationTiming | null;
    resources: PerformanceResourceTiming[];
  }>({
    metrics: { fcp: null, lcp: null, fid: null, cls: null, ttfb: null },
    navigation: null,
    resources: [],
  });

  useEffect(() => {
    // Get navigation timing
    if ('getEntriesByType' in performance) {
      const navigationEntries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
      if (navigationEntries.length > 0) {
        setReport(prev => ({
          ...prev,
          navigation: navigationEntries[0],
        }));
      }
    }

    // Get resource timing
    const resourceObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries() as PerformanceResourceTiming[];
      setReport(prev => ({
        ...prev,
        resources: [...prev.resources, ...entries],
      }));
    });

    try {
      resourceObserver.observe({ entryTypes: ['resource'] });
    } catch (error) {
      console.error('Resource timing observer error:', error);
    }

    return () => resourceObserver.disconnect();
  }, []);

  return report;
}

// Performance budget checker
export function usePerformanceBudget(budgets: {
  fcp?: number;
  lcp?: number;
  fid?: number;
  cls?: number;
}) {
  const [violations, setViolations] = useState<string[]>([]);
  const { error } = useAdvancedToast();

  useEffect(() => {
    const checkBudgets = (metric: any) => {
      const name = metric.name.toLowerCase();
      const value = metric.value;
      const budget = budgets[name as keyof typeof budgets];

      if (budget && value > budget) {
        const violation = `${metric.name} exceeded budget: ${value.toFixed(2)} > ${budget}`;
        setViolations(prev => [...prev, violation]);

        error(
          'Performance Budget Exceeded',
          violation
        );
      }
    };

    import('web-vitals').then(({ getCLS, getFID, getFCP, getLCP }) => {
      getCLS(checkBudgets);
      getFID(checkBudgets);
      getFCP(checkBudgets);
      getLCP(checkBudgets);
    }).catch(console.error);
  }, [budgets, error]);

  return violations;
}
