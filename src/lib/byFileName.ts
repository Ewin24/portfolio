/** The files an `import.meta.glob` found, by name: no folder, no extension. Folders are only for people. */
export const byFileName = <T>(files: Record<string, T>): Map<string, T> =>
  new Map(Object.entries(files).map(([path, file]) => [path.slice(path.lastIndexOf('/') + 1, path.lastIndexOf('.')), file]))
