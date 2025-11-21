/**
 * Computes the SHA-256 hash of a string.
 * Uses the Web Crypto API for performance.
 */
export const sha256 = async (message: string): Promise<string> => {
  // encode as (utf-8) Uint8Array
  const msgBuffer = new TextEncoder().encode(message);

  // hash the message
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);

  // convert ArrayBuffer to Array
  const hashArray = Array.from(new Uint8Array(hashBuffer));

  // convert bytes to hex string
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hashHex;
};