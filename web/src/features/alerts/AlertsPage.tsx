import { useState, type FormEvent } from 'react'
import { useAlerts, useCreateAlert, useSetAlertEnabled } from '../../api/useAlerts'
import type { AlertType, NewAlertInput } from '../../api/types'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Chip from '../../components/ui/Chip'
import EmptyState from '../../components/ui/EmptyState'
import ErrorState from '../../components/ui/ErrorState'
import Skeleton from '../../components/ui/Skeleton'
import Toggle from '../../components/ui/Toggle'

const alertTypes: readonly AlertType[] = [
  'Price',
  'Concentration',
  'Drawdown',
  'Rebalance drift',
]

const emptyForm: NewAlertInput = {
  type: 'Price',
  appliesTo: '',
  triggerWhen: '',
  notifyInApp: true,
  notifyEmail: false,
}

function AlertsLoading() {
  return (
    <div aria-label="Loading alerts" className="flex flex-col gap-4" role="status">
      <Skeleton className="h-11 rounded-lg" />
      <div className="grid gap-3 lg:grid-cols-[2fr_1fr]">
        <Skeleton className="h-[402px]" />
        <Skeleton className="h-[402px]" />
      </div>
      <Skeleton className="h-32" />
      <span className="sr-only">Loading alerts data</span>
    </div>
  )
}

export default function AlertsPage() {
  const alertsQuery = useAlerts()
  const toggleAlert = useSetAlertEnabled()
  const createAlert = useCreateAlert()
  const [form, setForm] = useState<NewAlertInput>(emptyForm)
  const [notifyError, setNotifyError] = useState(false)
  const [fieldError, setFieldError] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (createAlert.isPending) {
      return
    }

    const appliesTo = form.appliesTo.trim()
    const triggerWhen = form.triggerWhen.trim()
    if (!appliesTo || !triggerWhen) {
      setFieldError(true)
      return
    }

    if (!form.notifyInApp && !form.notifyEmail) {
      setNotifyError(true)
      return
    }

    setFieldError(false)
    setNotifyError(false)
    createAlert.mutate({ ...form, appliesTo, triggerWhen }, {
      onSuccess: () => setForm(emptyForm),
    })
  }

  if (alertsQuery.isPending) {
    return <AlertsLoading />
  }

  if (alertsQuery.isError) {
    return (
      <Card>
        <ErrorState
          message="Alerts could not be loaded."
          onRetry={() => void alertsQuery.refetch()}
        />
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-4 lg:mt-[7px]">
      <header className="min-h-11">
        <h1 className="m-0 text-[22px] leading-7 font-semibold text-ink" id="page-title">
          Alerts
        </h1>
        <p className="mt-1 mb-0 text-sm leading-5 text-muted">
          Get told when something needs your attention.
        </p>
      </header>

      <div className="grid items-stretch gap-3 lg:grid-cols-[2fr_1fr]">
        <Card className="min-h-[402px]">
          <h2 className="m-0 border-b border-divider pb-3 text-[15px] leading-5 font-semibold text-ink">
            Active alerts
          </h2>
          <ul aria-label="Active alerts" className="m-0 list-none p-0">
            {alertsQuery.data.alerts.length > 0 ? alertsQuery.data.alerts.map((alert) => (
              <li
                className="flex min-h-[73px] flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-divider py-2 last:border-b-0"
                key={alert.id}
              >
                <div className="min-w-0 flex-1">
                  <p className="m-0 text-sm leading-5 font-medium text-ink">{alert.title}</p>
                  <p className="m-0 text-xs leading-4 text-muted">{alert.description}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Chip variant={alert.status === 'Triggered' ? 'loss' : 'neutral'}>
                    {alert.status === 'Triggered'
                      ? `${alert.status}: ${alert.detail ?? ''}`
                      : alert.status}
                  </Chip>
                  <Toggle
                    ariaLabel={`${alert.title} on`}
                    checked={alert.enabled}
                    disabled={toggleAlert.isPending}
                    onChange={(enabled) => toggleAlert.mutate({ id: alert.id, enabled })}
                  />
                </div>
              </li>
            )) : (
              <li className="py-3">
                <EmptyState
                  actionLabel="Create alert"
                  message="You do not have any alerts yet."
                  onAction={() => document.getElementById('new-alert-applies-to')?.focus()}
                />
              </li>
            )}
          </ul>
          {toggleAlert.isError && (
            <ErrorState
              message="Alert setting could not be updated."
              onRetry={() => {
                if (toggleAlert.variables) {
                  toggleAlert.mutate(toggleAlert.variables)
                }
              }}
            />
          )}
        </Card>

        <Card className="min-h-[402px]">
          <h2 className="m-0 mb-4 text-[15px] leading-5 font-semibold text-ink">New alert</h2>
          <form className="flex flex-col gap-2.5" onSubmit={handleSubmit}>
            <label className="flex flex-col gap-1 text-sm leading-5 text-ink">
              Type
              <select
                className="min-h-[44px] rounded-lg border border-input-border bg-card px-3 text-sm text-ink"
                onChange={(event) => {
                  const value = event.currentTarget.value
                  setForm((current) => {
                    const type = alertTypes.find((option) => option === value)
                    return type ? { ...current, type } : current
                  })
                }}
                value={form.type}
              >
                {alertTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm leading-5 text-ink">
              Applies to
              <input
                className="min-h-[44px] rounded-lg border border-input-border bg-card px-3 text-sm text-ink placeholder:text-muted"
                id="new-alert-applies-to"
                onChange={(event) => {
                  const appliesTo = event.currentTarget.value
                  setForm((current) => ({ ...current, appliesTo }))
                  setFieldError(false)
                }}
                aria-describedby={fieldError ? 'alert-field-error' : undefined}
                aria-invalid={fieldError && !form.appliesTo.trim()}
                required
                value={form.appliesTo}
              />
            </label>
            <label className="flex flex-col gap-1 text-sm leading-5 text-ink">
              Trigger when
              <input
                className="min-h-[44px] rounded-lg border border-input-border bg-card px-3 text-sm text-ink placeholder:text-muted"
                onChange={(event) => {
                  const triggerWhen = event.currentTarget.value
                  setForm((current) => ({ ...current, triggerWhen }))
                  setFieldError(false)
                }}
                aria-describedby={fieldError ? 'alert-field-error' : undefined}
                aria-invalid={fieldError && !form.triggerWhen.trim()}
                required
                value={form.triggerWhen}
              />
            </label>
            <fieldset
              aria-describedby={notifyError ? 'notify-error' : undefined}
              className="m-0 min-w-0 border-0 p-0"
            >
              <legend className="mb-0 text-sm leading-5 text-ink">Notify by</legend>
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex min-h-[44px] items-center gap-2 rounded-md px-1 text-sm text-ink">
                  <input
                    checked={form.notifyInApp}
                    className="h-4 w-4 accent-brand"
                    onChange={(event) => {
                      const notifyInApp = event.currentTarget.checked
                      setForm((current) => ({
                        ...current,
                        notifyInApp,
                      }))
                      setNotifyError(false)
                    }}
                    type="checkbox"
                  />
                  In-app
                </label>
                <label className="inline-flex min-h-[44px] items-center gap-2 rounded-md px-1 text-sm text-ink">
                  <input
                    checked={form.notifyEmail}
                    className="h-4 w-4 accent-brand"
                    onChange={(event) => {
                      const notifyEmail = event.currentTarget.checked
                      setForm((current) => ({
                        ...current,
                        notifyEmail,
                      }))
                      setNotifyError(false)
                    }}
                    type="checkbox"
                  />
                  Email
                </label>
              </div>
              {notifyError && (
                <p className="m-0 text-xs text-loss" id="notify-error" role="alert">
                  Select at least one notification method.
                </p>
              )}
            </fieldset>
            {fieldError && (
              <p className="m-0 text-xs text-loss" id="alert-field-error" role="alert">
                Enter a value for both Applies to and Trigger when.
              </p>
            )}
            <Button className="w-full" disabled={createAlert.isPending} type="submit">
              {createAlert.isPending ? 'Creating…' : 'Create alert'}
            </Button>
            {createAlert.isError && (
              <ErrorState
                message="Alert could not be created."
                onRetry={() =>
                  createAlert.mutate({
                    ...form,
                    appliesTo: form.appliesTo.trim(),
                    triggerWhen: form.triggerWhen.trim(),
                  })
                }
              />
            )}
          </form>
        </Card>
      </div>

      <Card>
        <h2 className="m-0 border-b border-divider pb-2 text-[15px] leading-5 font-semibold text-ink">
          Recent triggers
        </h2>
        <ul aria-label="Recent alert triggers" className="m-0 list-none p-0">
          {alertsQuery.data.recentTriggers.length > 0 ? alertsQuery.data.recentTriggers.map((trigger) => (
            <li
              className="border-b border-divider py-2 text-sm leading-5 text-ink last:border-b-0"
              key={trigger.id}
            >
              <time>{trigger.date}</time>: {trigger.message}
            </li>
          )) : (
            <li className="py-3">
              <EmptyState
                actionLabel="Create alert"
                message="No alert triggers yet."
                onAction={() => document.getElementById('new-alert-applies-to')?.focus()}
              />
            </li>
          )}
        </ul>
      </Card>
    </div>
  )
}
