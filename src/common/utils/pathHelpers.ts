import path from 'path';

import { REGEX_BACKSLASH } from '../../core/types/Consts';

export function dirNameHelper(p: string): string {
    return path.dirname(p).replace(REGEX_BACKSLASH, '/');
}

export function joinHelper(...paths: string[]): string {
    return path.join(...paths).replace(REGEX_BACKSLASH, '/');
}

export function relativeHelper(from: string, to: string): string {
    // Defensive defaults
    const fromSafe = from || '.';
    const toSafe = to || '.';

    // Get native relative and convert to POSIX separators
    const relativePath = path.relative(fromSafe, toSafe).replace(REGEX_BACKSLASH, '/');

    // If empty -> same path
    if (!relativePath || relativePath === '') {
        return './';
    }

    // If result is absolute (POSIX '/' or Windows 'C:/'), return normalized absolute.
    // path.relative returns an absolute path when `from` and `to` are on different Windows drives.
    if (relativePath.startsWith('/') || /^[A-Za-z]:\//.test(relativePath)) {
        return relativePath;
    }

    // If it already starts with '.' (./ or ../) return as-is
    if (relativePath.startsWith('.')) {
        return relativePath;
    }

    // Otherwise make explicit relative path (./something)
    return `./${relativePath}`;
}

export function resolveHelper(...pathSegments: string[]): string {
    return path.resolve(...pathSegments).replace(REGEX_BACKSLASH, '/');
}

export function normalizeHelper(p: string): string {
    return path.normalize(p).replace(REGEX_BACKSLASH, '/');
}

function isDriveRootPath(targetPath: string): boolean {
    const normalized = normalizeHelper(targetPath).replace(/\/+$/, '');
    if (!normalized || normalized === '/') {
        return true;
    }
    return /^[A-Za-z]:$/.test(normalized);
}

export function assertNotDriveRoot(targetPath: string): void {
    if (isDriveRootPath(targetPath)) {
        throw new Error(`Refusing to mkdir or write the drive root: ${targetPath}`);
    }
}
