import { useState } from 'preact/hooks'

export function Counter() {
  const [count, setCount] = useState(0)

  return (
    <div class="counter">
      <output class="counter-value">{count}</output>
      <button type="button" onClick={() => setCount((value) => value + 1)}>
        Increment
      </button>
    </div>
  )
}
