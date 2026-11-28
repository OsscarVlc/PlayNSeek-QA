import { isValidObjectId } from 'mongoose';

// Lectura segura de datos que llegan del cliente (req.body, req.query, req.params).
//
// Express entrega lo que el cliente mande: si en vez de un texto llega un objeto como
// {"$ne": null}, y ese objeto se usa tal cual en un filtro de Mongoose, la consulta cambia
// de significado (inyección NoSQL). Estas funciones solo dejan pasar el tipo esperado y
// devuelven null en cualquier otro caso, para que el controller responda 400.

/** Devuelve el texto (sin espacios a los lados) solo si es un string no vacío. */
export function leerTexto(valor: unknown): string | null {
    if (typeof valor !== 'string') return null;
    const texto = valor.trim();
    return texto === '' ? null : texto;
}

/** Devuelve el ObjectId como texto si tiene un formato válido. */
export function leerObjectId(valor: unknown): string | null {
    const texto = leerTexto(valor);
    return texto !== null && isValidObjectId(texto) ? texto : null;
}

/**
 * Devuelve un entero positivo; acepta number o texto numérico ("42").
 * El resultado sale de Number.parseInt, nunca es el valor que mandó el cliente:
 * así el análisis de flujo de SonarCloud reconoce que el dato ya está limpio.
 */
export function leerEnteroPositivo(valor: unknown): number | null {
    const texto = typeof valor === 'number' ? String(valor) : valor;
    if (typeof texto !== 'string' || !/^\d+$/.test(texto.trim())) return null;
    const numero = Number.parseInt(texto.trim(), 10);
    return Number.isSafeInteger(numero) && numero > 0 ? numero : null;
}

/**
 * Devuelve el valor solo si es uno de los permitidos (por ejemplo, los de un enum).
 * Regresa la constante de la lista, no el texto del cliente, por la misma razón que arriba.
 */
export function leerOpcion<T extends string>(valor: unknown, permitidos: readonly T[]): T | null {
    return permitidos.find((permitido) => permitido === valor) ?? null;
}
