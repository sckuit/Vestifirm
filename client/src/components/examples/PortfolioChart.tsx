import PortfolioChart from '../PortfolioChart'

export default function PortfolioChartExample() {
  const mockData = [
    { date: 'Oct 1', value: 110000 },
    { date: 'Oct 8', value: 115000 },
    { date: 'Oct 15', value: 112000 },
    { date: 'Oct 22', value: 120000 },
    { date: 'Oct 29', value: 124532 },
  ];

  return (
    <div className="p-8 bg-background">
      <PortfolioChart data={mockData} />
    </div>
  )
}
