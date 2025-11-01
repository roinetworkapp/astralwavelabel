// Função para converter nomes em slugs para URLs amigáveis
export const slugify = (text: string): string => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')        // Substitui espaços por hífens
    .replace(/[àáâãäå]/g, 'a')   // Substitui acentos a
    .replace(/[èéêë]/g, 'e')     // Substitui acentos e
    .replace(/[ìíîï]/g, 'i')     // Substitui acentos i
    .replace(/[òóôõö]/g, 'o')    // Substitui acentos o
    .replace(/[ùúûü]/g, 'u')     // Substitui acentos u
    .replace(/ç/g, 'c')          // Substitui ç
    .replace(/ñ/g, 'n')          // Substitui ñ
    .replace(/[^a-z0-9-]/g, '')  // Remove caracteres especiais
    .replace(/-+/g, '-')         // Remove hífens duplos
    .replace(/^-|-$/g, '');      // Remove hífens do início e fim
};

// Função para reverter slug para busca no banco (case insensitive)
export const unslugify = (slug: string): string => {
  return slug
    .replace(/-/g, ' ')
    .toLowerCase();
};