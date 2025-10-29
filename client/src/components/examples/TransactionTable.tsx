import TransactionTable from '../TransactionTable'

export default function TransactionTableExample() {
  const mockTransactions = [
    { id: '1', date: '2025-10-28', type: 'deposit' as const, amount: 5000, balance: 124532 },
    { id: '2', date: '2025-10-27', type: 'trade' as const, symbol: 'AAPL', amount: -2500, balance: 119532 },
    { id: '3', date: '2025-10-25', type: 'withdrawal' as const, amount: -1000, balance: 122032 },
    { id: '4', date: '2025-10-24', type: 'trade' as const, symbol: 'GOOGL', amount: -3200, balance: 123032 },
  ];

  return (
    <div className="p-8 bg-background">
      <TransactionTable transactions={mockTransactions} />
    </div>
  )
}
