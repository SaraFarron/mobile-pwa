import type { ComponentChildren } from 'preact'

export interface MenuItem {
  label: string
  onSelect: () => void
}

interface LayoutProps {
  menuOpen: boolean
  menuItems: MenuItem[]
  onMenuToggle: () => void
  children: ComponentChildren
}

export function Layout({ menuOpen, menuItems, onMenuToggle, children }: LayoutProps) {
  return (
    <>
      <button type="button" class="menu-button" aria-label="Меню" aria-expanded={menuOpen} onClick={onMenuToggle}>
        <span />
        <span />
        <span />
      </button>
      <nav class={menuOpen ? 'drawer drawer-open' : 'drawer'}>
        {menuItems.map((item) => (
          <button key={item.label} type="button" class="tile tile-action" onClick={item.onSelect}>
            {item.label}
          </button>
        ))}
      </nav>
      {menuOpen && <div class="backdrop" onClick={onMenuToggle} />}
      <main class="screen">{children}</main>
    </>
  )
}
