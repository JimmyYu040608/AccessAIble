// Parses a typed URL, adding https when the owner omitted a scheme
function parseUrl(raw: string): URL | null {
  const trimmed = raw.trim()
  if (!trimmed) {
    return null
  }
  try {
    return new URL(trimmed)
  } catch {
    try {
      return new URL(`https://${trimmed}`)
    } catch {
      return null
    }
  }
}

// Returns true when an IPv4 address is loopback, private, or link-local
function isPrivateIpv4(host: string): boolean {
  const parts = host.split(".").map((part) => Number(part))
  if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) {
    return false
  }
  const [a, b] = parts
  if (a === 127 || a === 10 || a === 0) {
    return true
  }
  if (a === 192 && b === 168) {
    return true
  }
  if (a === 172 && b >= 16 && b <= 31) {
    return true
  }
  if (a === 169 && b === 254) {
    return true
  }
  return false
}

// Expands an IPv6 host into eight numeric hextets when the address is valid
function parseIpv6(host: string): number[] | null {
  const bare = host.replace(/^\[|\]$/g, "").toLowerCase()
  if (!bare.includes(":")) {
    return null
  }
  const halves = bare.split("::")
  if (halves.length > 2) {
    return null
  }
  const head = halves[0] ? halves[0].split(":") : []
  const tail = halves.length === 2 && halves[1] ? halves[1].split(":") : []
  if ([...head, ...tail].some((part) => part === "" || Number.isNaN(Number.parseInt(part, 16)))) {
    return null
  }
  const fill = 8 - head.length - tail.length
  if (halves.length === 1 && fill !== 0) {
    return null
  }
  if (halves.length === 2 && fill < 0) {
    return null
  }
  const parts = [
    ...head.map((part) => Number.parseInt(part, 16)),
    ...Array.from({ length: Math.max(fill, 0) }, () => 0),
    ...tail.map((part) => Number.parseInt(part, 16)),
  ]
  return parts.length === 8 ? parts : null
}

// Returns true when an IPv6 address is loopback, unique-local, or link-local
function isPrivateIpv6(host: string): boolean {
  const parts = parseIpv6(host)
  if (!parts) {
    return false
  }
  const [first] = parts
  if (parts.every((part, index) => (index === 7 ? part === 1 : part === 0))) {
    return true
  }
  if ((first & 0xfe00) === 0xfc00) {
    return true
  }
  if ((first & 0xffc0) === 0xfe80) {
    return true
  }
  return false
}

// Returns true when the URL host is localhost or a loopback, private, or link-local address
export function isLocalOrPrivateUrl(raw: string): boolean {
  const parsed = parseUrl(raw)
  if (!parsed) {
    return false
  }
  const host = parsed.hostname.replace(/\.$/, "").toLowerCase()
  if (host === "localhost" || host.endsWith(".localhost")) {
    return true
  }
  if (isPrivateIpv4(host) || isPrivateIpv6(host)) {
    return true
  }
  return false
}
