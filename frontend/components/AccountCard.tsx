'use client';

interface AccountCardProps {
  account: {
    id: string;
    nome: string;
    tipo: string;
    saldo: number;
  };
}

const accountIcons: Record<string, string> = {
  'corrente': '🏦',
  'poupanca': '💰',
  'carteira': '💵',
  'investimentos': '📈',
  'outros': '📦'
};

const accountColors: Record<string, string> = {
  'corrente': '#3b82f6',
  'poupanca': '#10b981',
  'carteira': '#f59e0b',
  'investimentos': '#8b5cf6',
  'outros': '#6b7280'
};

export default function AccountCard({ account }: AccountCardProps) {
  const icon = accountIcons[account.tipo] || '📦';
  const color = accountColors[account.tipo] || '#6b7280';
  const isPositive = account.saldo >= 0;
  
  return (
    <div 
      className="bg-white dark:bg-gray-800 rounded-lg border-2 p-6 hover:shadow-xl hover:scale-105 transition-all duration-200 cursor-pointer group"
      style={{ borderColor: color + '40' }}
    >
      <div className="flex items-start justify-between mb-4">
        <div
          className="w-12 h-12 rounded-full flex items-center justify-center text-2xl"
          style={{ backgroundColor: color + '20' }}
        >
          {icon}
        </div>
        <span 
          className="px-3 py-1 text-xs font-medium rounded-full"
          style={{ 
            backgroundColor: color + '20',
            color: color
          }}
        >
          {account.tipo.charAt(0).toUpperCase() + account.tipo.slice(1)}
        </span>
      </div>
      
      <h3 className="font-semibold text-gray-900 dark:text-white text-lg mb-4">
        {account.nome}
      </h3>
      
      <div>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Saldo</p>
        <p className={`text-2xl font-bold ${
          isPositive ? 'text-green-600' : 'text-red-600'
        }`}>
          R$ {Math.abs(account.saldo).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
        </p>
      </div>
    </div>
  );
}
