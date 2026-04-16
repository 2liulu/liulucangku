'use client'

type GameCardProps = {
  onGuess: (num: number) => void
  tip: string
}

export default function GameCard({ onGuess, tip }: GameCardProps) {
  return (
    <div style={{ padding: '20px', border: '1px solid #ccc', borderRadius: 12 }}>
      <h2>🎮 猜数字 1~10</h2>
      <input
        type="number"
        min={1}
        max={10}
        placeholder="输入数字"
        onChange={(e) => onGuess(Number(e.target.value))}
        style={{ padding: 8, fontSize: 16, width: '100%', marginTop: 10 }}
      />
      <p style={{ fontSize: 18, marginTop: 10 }}>{tip}</p>
    </div>
  )
}