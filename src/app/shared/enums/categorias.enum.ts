export enum CategoriaEnum {
  PAPELERIA    = 'Papeleria',
  DROGUERIA    = 'Drogueria',
  SUPERMERCADO = 'Supermercado',
  ASEO         = 'Aseo'
}

export const IMPUESTOS: Record<string, number> = {
  papeleria:    0.07,
  drogueria:    0.03,
  aseo:         0.05,
  supermercado: 0.00,
};