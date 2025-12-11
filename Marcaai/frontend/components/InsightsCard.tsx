'use client'

import { LightbulbIcon, TrendingUp, TrendingDown, AlertTriangle, Award } from 'lucide-react'

export interface Insight {
  id: string
  type: 'tip' | 'warning' | 'achievement' | 'trend'
  title: string
  description: string
  value?: string
}

interface InsightsCardProps {
  insights: Insight[]
}

export default function InsightsCard({ insights }: InsightsCardProps) {
  const getIcon = (type: string) => {
    switch (type) {
      case 'tip':
        return <LightbulbIcon className="h-5 w-5" />
      case 'warning':
        return <AlertTriangle className="h-5 w-5" />
      case 'achievement':
        return <Award className="h-5 w-5" />
      case 'trend':
        return <TrendingUp className="h-5 w-5" />
      default:
        return <LightbulbIcon className="h-5 w-5" />
    }
  }

  const getColors = (type: string) => {
    switch (type) {
      case 'tip':
        return {
          bg: 'bg-blue-50 dark:bg-blue-900/20',
          border: 'border-blue-200 dark:border-blue-800',
          icon: 'text-blue-600 dark:text-blue-400',
          iconBg: 'bg-blue-100 dark:bg-blue-900/30'
        }
      case 'warning':
        return {
          bg: 'bg-yellow-50 dark:bg-yellow-900/20',
          border: 'border-yellow-200 dark:border-yellow-800',
          icon: 'text-yellow-600 dark:text-yellow-400',
          iconBg: 'bg-yellow-100 dark:bg-yellow-900/30'
        }
      case 'achievement':
        return {
          bg: 'bg-green-50 dark:bg-green-900/20',
          border: 'border-green-200 dark:border-green-800',
          icon: 'text-green-600 dark:text-green-400',
          iconBg: 'bg-green-100 dark:bg-green-900/30'
        }
      case 'trend':
        return {
          bg: 'bg-purple-50 dark:bg-purple-900/20',
          border: 'border-purple-200 dark:border-purple-800',
          icon: 'text-purple-600 dark:text-purple-400',
          iconBg: 'bg-purple-100 dark:bg-purple-900/30'
        }
      default:
        return {
          bg: 'bg-gray-50 dark:bg-gray-900/20',
          border: 'border-gray-200 dark:border-gray-800',
          icon: 'text-gray-600 dark:text-gray-400',
          iconBg: 'bg-gray-100 dark:bg-gray-900/30'
        }
    }
  }

  if (insights.length === 0) {
    return null
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
          <LightbulbIcon className="h-5 w-5 text-purple-600 dark:text-purple-400" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
          Insights Financeiros
        </h2>
      </div>

      <div className="space-y-4">
        {insights.map((insight) => {
          const colors = getColors(insight.type)
          return (
            <div
              key={insight.id}
              className={`${colors.bg} ${colors.border} border rounded-lg p-4 hover:shadow-md transition-all duration-200`}
            >
              <div className="flex items-start gap-3">
                <div className={`${colors.iconBg} p-2 rounded-lg flex-shrink-0`}>
                  <div className={colors.icon}>
                    {getIcon(insight.type)}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                    {insight.title}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {insight.description}
                  </p>
                  {insight.value && (
                    <p className="text-sm font-semibold text-gray-900 dark:text-white mt-2">
                      {insight.value}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
