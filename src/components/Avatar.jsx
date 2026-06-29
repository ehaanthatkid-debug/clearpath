// Deterministic initials avatar with a subtle per-owner hue.
const HUES = [210, 260, 330, 20, 150, 190, 290, 45]

function hueFor(name) {
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0
  return HUES[h % HUES.length]
}

export default function Avatar({ name = '', size = 28 }) {
  const initials = name
    .split(' ')
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()
  const hue = hueFor(name || '?')
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-full border font-semibold"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.38,
        color: `hsl(${hue} 70% 78%)`,
        background: `hsl(${hue} 60% 50% / 0.16)`,
        borderColor: `hsl(${hue} 60% 60% / 0.28)`,
      }}
    >
      {initials || '?'}
    </span>
  )
}
