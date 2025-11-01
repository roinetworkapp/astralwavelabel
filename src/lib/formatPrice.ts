/**
 * Formata um preço em reais brasileiros (BRL)
 * @param price - Preço em número
 * @returns String formatada como moeda brasileira
 */
export const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(price);
};