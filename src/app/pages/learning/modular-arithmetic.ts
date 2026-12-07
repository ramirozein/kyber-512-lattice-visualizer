export function modulo(value: number, modulus: number): number {
  return ((value % modulus) + modulus) % modulus;
}
