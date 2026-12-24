
export function getStorageItem<T>(
  key: string
): T | null {
  try {
    const value = localStorage.getItem(key);

    if (value === null) {
      return null;
    }

    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

export function setStorageItem<T>(
  key: string,
  value: T
): boolean {
  try {
    localStorage.setItem(
      key,
      JSON.stringify(value)
    );

    return true;
  } catch {
    return false;
  }
}

export function removeStorageItem(
  key: string
): boolean {
  try {
    localStorage.removeItem(key);

    return true;
  } catch {
    return false;
  }
}
