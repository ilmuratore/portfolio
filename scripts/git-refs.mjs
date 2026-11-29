/** Estrae e verifica lo SHA dal formato di output di git ls-remote. */
export function parseRemoteSha(output) {
  const sha = output.trim().split(/\s+/)[0] ?? "";
  if (sha && !/^[0-9a-f]{40}$/.test(sha)) {
    throw new Error("Output git ls-remote non valido: SHA atteso.");
  }
  return sha;
}
