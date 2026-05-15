import { normalizeCocBrand } from "@/lib/coc-pricing"

type CocSupplierConfig = {
  primarySupplier: string
  backupSupplier: string
  supplierUrl: string
  backupSupplierUrl: string
  estimatedSupplierCostCents: number
}

const defaultSupplierByGroup: Record<string, CocSupplierConfig> = {
  A: {
    primarySupplier: "MonCOC",
    backupSupplier: "FlashCOC",
    supplierUrl: "https://www.moncoc.fr/",
    backupSupplierUrl: "https://www.flashcoc.com/fr",
    estimatedSupplierCostCents: 9000,
  },
  B: {
    primarySupplier: "FlashCOC",
    backupSupplier: "MonCOC",
    supplierUrl: "https://www.flashcoc.com/fr",
    backupSupplierUrl: "https://www.moncoc.fr/",
    estimatedSupplierCostCents: 14000,
  },
  C: {
    primarySupplier: "CocAutoMoto",
    backupSupplier: "FlashCOC",
    supplierUrl: "https://www.cocautomoto.com/",
    backupSupplierUrl: "https://www.flashcoc.com/fr",
    estimatedSupplierCostCents: 17500,
  },
  D: {
    primarySupplier: "CocAutoMoto",
    backupSupplier: "MonCOC",
    supplierUrl: "https://www.cocautomoto.com/",
    backupSupplierUrl: "https://www.moncoc.fr/",
    estimatedSupplierCostCents: 19500,
  },
  E: {
    primarySupplier: "CocAutoMoto",
    backupSupplier: "Euro-Conformité",
    supplierUrl: "https://www.cocautomoto.com/certificat-de-conformite-porsche-33",
    backupSupplierUrl: "https://www.euro-conformite.com/certificat-de-conformite-porsche",
    estimatedSupplierCostCents: 25000,
  },
  F: {
    primarySupplier: "FlashCOC",
    backupSupplier: "CocAutoMoto",
    supplierUrl: "https://www.flashcoc.com/fr",
    backupSupplierUrl: "https://www.cocautomoto.com/",
    estimatedSupplierCostCents: 35000,
  },
}

export const cocInternalSupplierConfig: Record<string, CocSupplierConfig> = {
  audi: {
    ...defaultSupplierByGroup.A,
    supplierUrl: "https://www.moncoc.fr/certificat-de-conformite-audi",
  },
  volkswagen: {
    ...defaultSupplierByGroup.A,
    supplierUrl: "https://www.moncoc.fr/certificat-de-conformite-volkswagen",
  },
  bmw: {
    ...defaultSupplierByGroup.A,
    supplierUrl: "https://www.moncoc.fr/certificat-de-conformite-bmw",
  },
  peugeot: {
    ...defaultSupplierByGroup.C,
    supplierUrl: "https://www.cocautomoto.com/",
  },
  citroen: defaultSupplierByGroup.C,
  renault: {
    primarySupplier: "FlashCOC",
    backupSupplier: "CocAutoMoto",
    supplierUrl: "https://www.flashcoc.com/fr",
    backupSupplierUrl: "https://www.cocautomoto.com/",
    estimatedSupplierCostCents: 18000,
  },
  fiat: {
    primarySupplier: "FlashCOC",
    backupSupplier: "CocAutoMoto",
    supplierUrl: "https://www.flashcoc.com/fr",
    backupSupplierUrl: "https://www.cocautomoto.com/",
    estimatedSupplierCostCents: 18000,
  },
  mercedes: {
    primarySupplier: "FlashCOC",
    backupSupplier: "CocAutoMoto",
    supplierUrl: "https://www.flashcoc.com/fr",
    backupSupplierUrl: "https://www.cocautomoto.com/",
    estimatedSupplierCostCents: 18000,
  },
  nissan: defaultSupplierByGroup.D,
  porsche: defaultSupplierByGroup.E,
}

export function getCocInternalSupplierData(brand: string, group?: string) {
  const key = normalizeCocBrand(brand)

  return cocInternalSupplierConfig[key] || (group ? defaultSupplierByGroup[group] : null) || null
}
