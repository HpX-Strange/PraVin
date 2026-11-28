import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCorrelation } from '../../api/useCorrelation'
import { useRiskMetrics } from '../../api/useRiskMetrics'
import type { RiskRange } from '../../api/useRiskMetrics'
import { useStressTests } from '../../api/useStressTests'
import DrawdownChart from '../../components/charts/DrawdownChart'
import Heatmap from '../../components/charts/Heatmap'
import Card from '../../components/ui/Card'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import SegmentedTabs from '../../components/ui/SegmentedTabs'
import Skeleton from '../../components/ui/Skeleton'
import StatTile from '../../components/ui/StatTile'
import { formatPct } from '../../lib/format'

const portfolioId = 'long-term-growth'
const ranges: readonly RiskRange[] = ['1Y', '3Y', '5Y']

function AnalyticsLoading() {
  return (
    <div aria-label="Loading analytics" className="flex flex-col gap-4" role="status">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton className="h-[74px]" key={index} />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {Array.from({ length: 2 }, (_, index) => (
          <Skeleton className="h-[276px]" key={index} />
        ))}
      </div>
      <Skeleton className="h-[177px]" />
      <span className="sr-only">Loading portfolio analytics</span>
    </div>
  )
}

export default function AnalyticsPage() {
  const [range, setRange] = useState<RiskRange>('1Y')
  const navigate = useNavigate()
  const riskQuery = useRiskMetrics(portfolioId, range)
  const correlationQuery = useCorrelation(portfolioId)
  const stressQuery = useStressTests(portfolioId)

  if (riskQuery.isPending || correlationQuery.isPending || stressQuery.isPending) {
    return <AnalyticsLoading />
  }

  if (riskQuery.isError || correlationQuery.isError || stressQuery.isError) {
    return (
      <Card>
        <ErrorState
          message="Analytics could not be loaded."
          onRetry={() => {
            void Promise.all([
              riskQuery.refetch(),
              correlationQuery.refetch(),
              stressQuery.refetch(),
            ])
          }}
        />
      </Card>
    )
  }

  const { volatility, sharpe, sortino, beta, maxDrawdown, var95 } = riskQuery.data
  const { labels, matrix } = correlationQuery.data

  return (
    <div className="flex flex-col gap-4">
      <header className="flex min-h-11 flex-col items-start justify-between gap-4 sm:flex-row">
        <div>
          <h1 className="m-0 text-[22px] leading-7 font-semibold text-ink" id="page-title">
            Analytics
          </h1>
          <p className="mt-1 mb-0 text-sm leading-5 text-muted">
            Risk, drawdown and diversification, explained.
          </p>
        </div>
        <SegmentedTabs
          label="Analytics range"
          onChange={setRange}
          options={ranges}
          value={range}
        />
      </header>

      <section aria-label="Risk metrics" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <StatTile label="Volatility" note="Annualized" value={formatPct(volatility)} />
        <StatTile label="Sharpe" note="Risk-adjusted return" value={sharpe.toFixed(2)} />
        <StatTile label="Sortino" note="Downside risk only" value={sortino.toFixed(2)} />
        <StatTile label="Beta" note="vs Nifty 50" value={beta.toFixed(2)} />
        <StatTile label="Max drawdown" note="Peak to trough" value={formatPct(maxDrawdown)} />
        <StatTile label="VaR 95%" note="One-day estimate" value={formatPct(var95)} />
      </section>

      <section aria-label="Portfolio risk and diversification" className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <Card className="min-w-0">
          <h2 className="m-0 text-[15px] leading-5 font-semibold text-ink">Drawdown</h2>
          <div className="mt-2">
            <DrawdownChart />
          </div>
        </Card>

        <Card className="min-w-0">
          <h2 className="m-0 text-[15px] leading-5 font-semibold text-ink">
            Correlation between holdings
          </h2>
          {labels.length > 0 && matrix.length > 0 ? (
            <div className="mt-2">
              <Heatmap labels={labels} matrix={matrix} />
            </div>
          ) : (
            <EmptyState
              actionLabel="Add transaction"
              className="my-4"
              message="No correlation data available."
              onAction={() => navigate('/transactions')}
            />
          )}
          <p className="mt-2 mb-0 text-xs leading-4 text-muted">
            TCS and INFY move together (0.81), so they add little diversification. Gold is the best
            diversifier.
          </p>
        </Card>
      </section>

      <Card className="min-w-0 overflow-hidden">
        <h2 className="m-0 text-[15px] leading-5 font-semibold text-ink">Stress tests</h2>
        {stressQuery.data.length > 0 ? (
          <div className="mt-1 overflow-x-auto">
            <table aria-label="Stress test scenarios" className="w-full min-w-[560px] text-left text-xs">
              <thead className="text-muted">
                <tr>
                  <th className="py-2 font-normal" scope="col">
                    Scenario
                  </th>
                  <th className="py-2 text-right font-normal" scope="col">
                    Estimated portfolio impact
                  </th>
                  <th className="py-2 pl-6 text-right font-normal" scope="col">
                    Nifty 50
                  </th>
                </tr>
              </thead>
              <tbody>
                {stressQuery.data.map((scenario) => (
                  <tr className="border-t border-divider" key={scenario.scenario}>
                    <th className="py-2 font-normal text-ink-2" scope="row">
                      {scenario.scenario}
                    </th>
                    <td className="py-2 text-right text-loss">
                      ▼ {formatPct(scenario.portfolioPct)}
                    </td>
                    <td className="py-2 pl-6 text-right text-ink-2">
                      ▼ {formatPct(scenario.benchmarkPct)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            actionLabel="Review holdings"
            className="mt-3"
            message="No stress test scenarios available."
            onAction={() => navigate('/holdings')}
          />
        )}
      </Card>
    </div>
  )
}
