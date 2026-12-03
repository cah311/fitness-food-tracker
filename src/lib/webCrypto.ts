import * as ExpoCrypto from 'expo-crypto';

type DigestAlgorithm = string | { name: string };

function digestName(algorithm: DigestAlgorithm): string {
  return typeof algorithm === 'string' ? algorithm : algorithm.name;
}

function bytesFrom(data: BufferSource): Uint8Array {
  if (data instanceof ArrayBuffer) {
    return new Uint8Array(data);
  }

  return new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
}

/**
 * Phone runtimes in Expo Go have no Web Crypto digest. Supabase then sends a
 * plain code challenge, which the project can reject. SHA-256 comes from
 * expo-crypto, which Expo Go includes.
 */
export function installWebCrypto(): void {
  const scope = globalThis as {
    crypto?: {
      subtle?: { digest?: unknown };
      getRandomValues?: (typedArray: Uint8Array) => Uint8Array;
    };
  };

  if (typeof scope.crypto?.subtle?.digest === 'function') {
    return;
  }

  const subtle = {
    async digest(algorithm: DigestAlgorithm, data: BufferSource) {
      const name = digestName(algorithm);

      if (name !== 'SHA-256') {
        throw new Error(`Unsupported digest ${name}`);
      }

      const bytes = bytesFrom(data);
      const copy = new Uint8Array(bytes.byteLength);
      copy.set(bytes);

      return ExpoCrypto.digest(
        ExpoCrypto.CryptoDigestAlgorithm.SHA256,
        copy.buffer,
      );
    },
  };

  if (scope.crypto) {
    Object.defineProperty(scope.crypto, 'subtle', {
      configurable: true,
      value: subtle,
    });
    return;
  }

  Object.defineProperty(scope, 'crypto', {
    configurable: true,
    value: {
      subtle,
      getRandomValues: ExpoCrypto.getRandomValues,
    },
  });
}
