import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface Transaction {
  data: string;
  descrição: string;
  categoria: string;
  valor: number;
}

interface ExportOptions {
  transactions: Transaction[];
  periodo: string;
  stats?: {
    saldo: number;
    entradas: number;
    saidas: number;
  };
}

export const exportTransactionsToPDF = (options: ExportOptions) => {
  const { transactions, periodo, stats } = options;
  const doc = new jsPDF();

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('Relatório Financeiro', pageWidth / 2, 20, { align: 'center' });

  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text(`Período: ${periodo}`, pageWidth / 2, 30, { align: 'center' });
  doc.text(`Gerado em: ${format(new Date(), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}`, pageWidth / 2, 37, { align: 'center' });

  if (stats) {
    const startY = 50;
    doc.setFillColor(240, 240, 240);
    doc.rect(15, startY, pageWidth - 30, 30, 'F');
    
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    const thirdWidth = (pageWidth - 30) / 3;
    
    doc.text('Total Entradas', 15 + thirdWidth / 2, startY + 10, { align: 'center' });
    doc.text('Total Saídas', 15 + thirdWidth + thirdWidth / 2, startY + 10, { align: 'center' });
    doc.text('Saldo Final', 15 + 2 * thirdWidth + thirdWidth / 2, startY + 10, { align: 'center' });
    
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 150, 0);
    doc.text(`R$ ${stats.entradas.toFixed(2)}`, 15 + thirdWidth / 2, startY + 20, { align: 'center' });
    
    doc.setTextColor(220, 0, 0);
    doc.text(`R$ ${stats.saidas.toFixed(2)}`, 15 + thirdWidth + thirdWidth / 2, startY + 20, { align: 'center' });
    
    doc.setTextColor(stats.saldo >= 0 ? 0 : 220, stats.saldo >= 0 ? 150 : 0, 0);
    doc.text(`R$ ${stats.saldo.toFixed(2)}`, 15 + 2 * thirdWidth + thirdWidth / 2, startY + 20, { align: 'center' });
    
    doc.setTextColor(0, 0, 0);
  }

  const tableData = transactions.map(t => [
    format(new Date(t.data), 'dd/MM/yyyy'),
    t.descrição || '-',
    t.categoria.charAt(0).toUpperCase() + t.categoria.slice(1),
    t.valor > 0 
      ? `+ R$ ${t.valor.toFixed(2)}`
      : `- R$ ${Math.abs(t.valor).toFixed(2)}`
  ]);

  autoTable(doc, {
    startY: stats ? 90 : 50,
    head: [['Data', 'Descrição', 'Categoria', 'Valor']],
    body: tableData,
    theme: 'striped',
    headStyles: {
      fillColor: [37, 99, 235],
      textColor: 255,
      fontStyle: 'bold'
    },
    styles: {
      fontSize: 9,
      cellPadding: 3
    },
    columnStyles: {
      0: { cellWidth: 25 },
      1: { cellWidth: 70 },
      2: { cellWidth: 40 },
      3: { cellWidth: 35, halign: 'right' }
    },
    didParseCell: function(data) {
      if (data.column.index === 3 && data.section === 'body') {
        const value = transactions[data.row.index].valor;
        if (value > 0) {
          data.cell.styles.textColor = [0, 150, 0];
        } else {
          data.cell.styles.textColor = [220, 0, 0];
        }
      }
    },
    didDrawPage: function(data) {
      doc.setFontSize(8);
      doc.setTextColor(150);
      doc.text(
        `Página ${doc.getCurrentPageInfo().pageNumber}`,
        pageWidth / 2,
        pageHeight - 10,
        { align: 'center' }
      );
    }
  });

  const fileName = `relatorio-financeiro-${format(new Date(), 'yyyy-MM-dd-HHmm')}.pdf`;
  doc.save(fileName);
  
  return fileName;
};

export const exportCategoriesToPDF = (categories: { name: string; value: number }[], periodo: string) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('Relatório por Categorias', pageWidth / 2, 20, { align: 'center' });

  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text(`Período: ${periodo}`, pageWidth / 2, 30, { align: 'center' });
  doc.text(`Gerado em: ${format(new Date(), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}`, pageWidth / 2, 37, { align: 'center' });

  const total = categories.reduce((sum, cat) => sum + cat.value, 0);

  const tableData = categories.map(cat => [
    cat.name,
    `R$ ${cat.value.toFixed(2)}`,
    `${((cat.value / total) * 100).toFixed(1)}%`
  ]);

  tableData.push([
    'TOTAL',
    `R$ ${total.toFixed(2)}`,
    '100%'
  ]);

  autoTable(doc, {
    startY: 50,
    head: [['Categoria', 'Valor', 'Percentual']],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: [37, 99, 235],
      textColor: 255,
      fontStyle: 'bold'
    },
    styles: {
      fontSize: 10,
      cellPadding: 4
    },
    columnStyles: {
      0: { cellWidth: 70 },
      1: { cellWidth: 50, halign: 'right' },
      2: { cellWidth: 40, halign: 'center' }
    },
    didParseCell: function(data) {
      if (data.row.index === tableData.length - 1) {
        data.cell.styles.fontStyle = 'bold';
        data.cell.styles.fillColor = [240, 240, 240];
      }
    },
    didDrawPage: function(data) {
      doc.setFontSize(8);
      doc.setTextColor(150);
      doc.text(
        `Página ${doc.getCurrentPageInfo().pageNumber}`,
        pageWidth / 2,
        pageHeight - 10,
        { align: 'center' }
      );
    }
  });

  const fileName = `relatorio-categorias-${format(new Date(), 'yyyy-MM-dd-HHmm')}.pdf`;
  doc.save(fileName);
  
  return fileName;
};
