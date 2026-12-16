import { readFileSync } from "node:fs";
import { resolve } from "node:path";

export interface CatalogProduct {
  name: string;
  priceInCents: number;
}

export function readCheckoutSeed(value = process.env.SAUCE_SEED): number {
  const raw = value === undefined ? "20261215" : value.trim();
  const seed = Number(raw);
  if (!/^\d+$/.test(raw) || !Number.isSafeInteger(seed) || seed < 0 || seed > 0xffffffff) {
    throw new Error("SAUCE_SEED debe ser un entero entre 0 y 4294967295.");
  }
  return seed;
}

export function loadProductCatalog(): CatalogProduct[] {
  const file = resolve(process.cwd(), "data", "saucedemo-product-catalog.json");
  const parsed: unknown = JSON.parse(readFileSync(file, "utf8"));
  if (!Array.isArray(parsed) || parsed.length < 2) {
    throw new Error("El catálogo debe incluir al menos dos productos.");
  }
  const names = new Set<string>();
  return parsed.map((entry, index) => {
    if (typeof entry !== "object" || entry === null || Array.isArray(entry)) {
      throw new Error(`Producto ${index + 1}: debe ser un objeto.`);
    }
    const product = entry as Record<string, unknown>;
    if (typeof product.name !== "string" || !product.name.trim() || names.has(product.name)) {
      throw new Error(`Producto ${index + 1}: nombre vacío o duplicado.`);
    }
    if (typeof product.priceInCents !== "number" || !Number.isSafeInteger(product.priceInCents) || product.priceInCents <= 0) {
      throw new Error(`Producto ${index + 1}: precio en centavos inválido.`);
    }
    names.add(product.name);
    return { name: product.name, priceInCents: product.priceInCents };
  });
}

export function selectSeededProducts(
  catalog: readonly CatalogProduct[],
  count: number,
  seed: number,
): CatalogProduct[] {
  if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff) {
    throw new Error("La semilla debe ser un entero de 32 bits sin signo.");
  }
  if (!Number.isInteger(count) || count < 1 || count > catalog.length) {
    throw new Error("La cantidad debe estar entre 1 y el tamaño del catálogo.");
  }
  // Orden canónico: la selección no depende del orden del DOM ni del JSON.
  const products = [...catalog].sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
  let state = seed >>> 0;
  const random = () => {
    // Mulberry32: una misma semilla produce la misma secuencia.
    state = (state + 0x6d2b79f5) >>> 0;
    let value = Math.imul(state ^ (state >>> 15), state | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
  // Fisher-Yates sobre una copia: no repite productos ni modifica el catálogo.
  for (let index = products.length - 1; index > 0; index--) {
    const chosen = Math.floor(random() * (index + 1));
    [products[index], products[chosen]] = [products[chosen], products[index]];
  }
  return products.slice(0, count);
}
