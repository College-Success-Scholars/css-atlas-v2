/**
 * Starts a read before an auth check or redirect without risking an unhandled
 * rejection if the page leaves early. Await the result, then call it to get
 * the value or rethrow the error.
 */
export function settle<T>(read: Promise<T>): Promise<() => T> {
  return read.then(
    (value) => () => value,
    (error: unknown) => () => {
      throw error;
    },
  );
}
