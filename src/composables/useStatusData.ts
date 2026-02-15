export const useStatusData = () => {
  const { data, refresh, pending, error } = useAsyncData("status-state", () =>
    $fetch("/api/state"),
  )

  return { data, refresh, pending, error }
}
