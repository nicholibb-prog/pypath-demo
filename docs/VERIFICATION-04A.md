# Verification 04A — storage integrity folded onto #14

Complementary to the persistence pass already on master (export envelope, origin banner, dual-copy recovery, quarantine, backup-before-replace). This fold does not replace that work.

## Kept from master

- Export file shape stays `{ pypath, exportedAt, canonicalOrigin, model }`. Legacy raw learner JSON still imports.
- Origin warning and storage banners are unchanged.
- Import and reset still keep the previous progress until the learner restores it. A later save of that same import does not erase the backup.
- Unreadable copies are quarantined. A failed read is not overwritten. Both copies corrupt still leaves progress unreadable instead of silently promoting a backup.

## Folded from the storage-integrity assist

- On-device snapshots are checksummed envelopes. Legacy raw learner JSON still loads.
- New writes sort strictly after the newest intact `savedAt`, including when the clock steps backward.
- Saves run one at a time, including the page-hide flush, so an older write cannot finish last.
- IndexedDB reuses one connection, waits for the transaction to complete, and closes on `versionchange`.
- Export downloads revoke the object URL immediately. Import still clears the file input so the same file can be chosen again.
