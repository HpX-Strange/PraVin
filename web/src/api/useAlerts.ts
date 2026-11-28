import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { AlertPageData, NewAlertInput } from './types'
import { addMockAlert, getMockAlerts, setMockAlertEnabled } from '../mocks/alerts'
import { withMockDelay } from './mockDelay'

const alertsQueryKey = ['alerts']

export function useAlerts() {
  return useQuery({
    queryKey: alertsQueryKey,
    queryFn: () => withMockDelay(getMockAlerts(), 350),
  })
}

export function useSetAlertEnabled() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, enabled }: { id: string; enabled: boolean }) =>
      withMockDelay(null, 250).then(() => setMockAlertEnabled(id, enabled)),
    onSuccess: (updatedAlert) => {
      queryClient.setQueryData<AlertPageData>(alertsQueryKey, (data) =>
        data
          ? {
              ...data,
              alerts: data.alerts.map((alert) =>
                alert.id === updatedAlert.id ? updatedAlert : alert,
              ),
            }
          : data,
      )
    },
  })
}

export function useCreateAlert() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: NewAlertInput) =>
      withMockDelay(null, 250).then(() => addMockAlert(input)),
    onSuccess: (newAlert) => {
      queryClient.setQueryData<AlertPageData>(alertsQueryKey, (data) =>
        data ? { ...data, alerts: [newAlert, ...data.alerts] } : data,
      )
    },
  })
}
