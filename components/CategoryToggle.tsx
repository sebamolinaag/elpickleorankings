'use client'

import Link from 'next/link'
import type { Route } from 'next'

interface CategoryToggleProps {
  options: { value: string; label: string; href: Route }[]
  value: string
}

export default function CategoryToggle({ options, value }: CategoryToggleProps) {
  return (
    <div className="flex gap-0 overflow-x-auto">
      {options.map((opt) => {
        const active = value === opt.value
        return (
          <Link
            key={opt.value}
            href={opt.href}
            className={[
              'px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors border-b-2 no-underline',
              active
                ? 'border-[#C5F230] text-[#0F1F00]'
                : 'border-[#E5E7EB] text-[#6B7280] hover:text-[#0F1F00]',
            ].join(' ')}
            style={{ fontFamily: 'var(--font-inter), system-ui, sans-serif' }}
          >
            {opt.label}
          </Link>
        )
      })}
    </div>
  )
}
