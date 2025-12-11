export function exportToCSV(data: any[], filename: string) {
  if (data.length === 0) {
    alert('Não há dados para exportar');
    return;
  }

  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row =>
      headers.map(header => {
        const value = row[header];
        if (value === null || value === undefined) return '';
        if (typeof value === 'string' && value.includes(',')) {
          return `"${value}"`;
        }
        return value;
      }).join(',')
    )
  ].join('\n');

  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function formatTransactionsForExport(transactions: any[]) {
  return transactions.map(t => ({
    Data: new Date(t.data).toLocaleDateString('pt-BR'),
    Categoria: t.categoria,
    Descrição: t.texto || '',
    Valor: t.valor,
    Tipo: t.valor > 0 ? 'Entrada' : 'Saída',
    Status: t.status === 'confirmado' ? 'Confirmado' : 'Aguardando',
    Origem: t.origem || 'manual'
  }));
}
