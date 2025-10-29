import MetricCard from '../MetricCard'
import { Wallet } from 'lucide-react'

export default function MetricCardExample() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-8 bg-background">
      <MetricCard
        label="Portfolio Value"
        value="$124,532.00"
        delta={{ value: "+12.5%", positive: true }}
        icon={Wallet}
      />
      <MetricCard
        label="Total Investments"
        value="$98,240.00"
        delta={{ value: "-2.3%", positive: false }}
        icon={Wallet}
      />
    </div>
  )
}
