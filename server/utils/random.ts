export function pickRandom<T>(items: T[], count: number) {
  const pool = [...items]
  const chosen: T[] = []
  const max = Math.min(count, pool.length)
  for (let i = 0; i < max; i += 1) {
    const index = Math.floor(Math.random() * pool.length)
    chosen.push(pool.splice(index, 1)[0] as T)
  }
  return chosen
}

export function randomBetween(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}
