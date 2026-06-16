const links = [
  { href: '/gerar', label: 'Gerar' },
  { href: '/corrigir', label: 'Corrigir' },
  { href: '/gabarito', label: 'Gabarito' },
  { href: '/resultados', label: 'Resultados' },
  { href: '/config', label: 'Config' },
]

export default function Navbar() {
  return (
    <nav className="border-b bg-white shadow-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <a href="/" className="text-lg font-bold text-blue-600">G Instant</a>
        <label htmlFor="menu-toggle" className="flex size-8 cursor-pointer items-center justify-center md:hidden">
          <svg className="size-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </label>
        <div className="hidden gap-4 text-sm font-medium text-gray-600 md:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="hover:text-blue-600">{l.label}</a>
          ))}
        </div>
      </div>
      <input type="checkbox" id="menu-toggle" className="peer hidden" />
      <div className="hidden border-t px-4 py-2 peer-checked:block md:hidden">
        <div className="flex flex-col gap-2 text-sm font-medium text-gray-600">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="block rounded px-2 py-1 hover:bg-gray-100">{l.label}</a>
          ))}
        </div>
      </div>
    </nav>
  )
}
