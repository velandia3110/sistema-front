export enum TipoEmpaqueEnum {
  CARTON   = 'cartón',
  PLASTICO = 'plástico',
  OTRO     = 'otro'
}

export const EMPAQUES: { valor: TipoEmpaqueEnum; label: string }[] = [
  { valor: TipoEmpaqueEnum.CARTON,   label: 'Cartón' },
  { valor: TipoEmpaqueEnum.PLASTICO, label: 'Plástico' },
  { valor: TipoEmpaqueEnum.OTRO,     label: 'Otro' },
];