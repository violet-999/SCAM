export const formatCurrency = (amount: number): string => {
  if (amount === undefined || amount === null) return '0 RWF';
  
  return new Intl.NumberFormat('en-RW', {
    style: 'currency',
    currency: 'RWF',
    minimumFractionDigits: 0,
  })
    .format(amount)
    .replace('RWF', '')
    .trim() + ' RWF';
};

export const formatNumber = (amount: number): string => {
  return new Intl.NumberFormat('en-RW').format(amount);
};

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-RW', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
};