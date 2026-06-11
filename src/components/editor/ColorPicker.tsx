'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Check, Palette, Highlighter, X } from 'lucide-react'

// ─── Color Data ────────────────────────────────────────────────

interface ColorSwatch {
  label: string
  value: string
}

// Text color palette — 40 rich colors organized in rows
export const textColorPalette: ColorSwatch[][] = [
  // Row 1: Dark neutrals
  [
    { label: 'مشکی', value: '#000000' },
    { label: 'خاکستری تیره', value: '#374151' },
    { label: 'خاکستری', value: '#6b7280' },
    { label: 'خاکستری روشن', value: '#9ca3af' },
    { label: 'نقره‌ای', value: '#d1d5db' },
  ],
  // Row 2: Reds
  [
    { label: 'قرمز تیره', value: '#991b1b' },
    { label: 'قرمز', value: '#dc2626' },
    { label: 'قرمز', value: '#ef4444' },
    { label: 'قرمز روشن', value: '#f87171' },
    { label: 'قرمز ملایم', value: '#fca5a5' },
  ],
  // Row 3: Oranges
  [
    { label: 'نارنجی تیره', value: '#9a3412' },
    { label: 'نارنجی', value: '#ea580c' },
    { label: 'نارنجی', value: '#f97316' },
    { label: 'نارنجی روشن', value: '#fb923c' },
    { label: 'نارنجی ملایم', value: '#fdba74' },
  ],
  // Row 4: Ambers & Yellows
  [
    { label: 'کهربایی تیره', value: '#92400e' },
    { label: 'کهربایی', value: '#d97706' },
    { label: 'زرد', value: '#eab308' },
    { label: 'زرد روشن', value: '#facc15' },
    { label: 'زرد ملایم', value: '#fde047' },
  ],
  // Row 5: Limes & Greens
  [
    { label: 'آهکی تیره', value: '#3f6212' },
    { label: 'آهکی', value: '#65a30d' },
    { label: 'سبز روشن', value: '#84cc16' },
    { label: 'سبز ملایم', value: '#a3e635' },
    { label: 'سبز شیرین', value: '#d9f99d' },
  ],
  // Row 6: Greens
  [
    { label: 'سبز تیره', value: '#166534' },
    { label: 'سبز', value: '#16a34a' },
    { label: 'سبز', value: '#22c55e' },
    { label: 'سبز روشن', value: '#4ade80' },
    { label: 'سبز ملایم', value: '#86efac' },
  ],
  // Row 7: Teals
  [
    { label: 'سبزآبی تیره', value: '#115e59' },
    { label: 'سبزآبی', value: '#0d9488' },
    { label: 'سبزآبی', value: '#14b8a6' },
    { label: 'سبزآبی روشن', value: '#2dd4bf' },
    { label: 'سبزآبی ملایم', value: '#99f6e4' },
  ],
  // Row 8: Cyans
  [
    { label: 'فیروزه‌ای تیره', value: '#155e75' },
    { label: 'فیروزه‌ای', value: '#0891b2' },
    { label: 'فیروزه‌ای', value: '#06b6d4' },
    { label: 'فیروزه‌ای روشن', value: '#22d3ee' },
    { label: 'فیروزه‌ای ملایم', value: '#a5f3fc' },
  ],
  // Row 9: Blues
  [
    { label: 'آبی تیره', value: '#1e3a8a' },
    { label: 'آبی', value: '#1d4ed8' },
    { label: 'آبی', value: '#3b82f6' },
    { label: 'آبی روشن', value: '#60a5fa' },
    { label: 'آبی ملایم', value: '#93c5fd' },
  ],
  // Row 10: Indigos
  [
    { label: 'نیلی تیره', value: '#312e81' },
    { label: 'نیلی', value: '#4338ca' },
    { label: 'نیلی', value: '#6366f1' },
    { label: 'نیلی روشن', value: '#818cf8' },
    { label: 'نیلی ملایم', value: '#a5b4fc' },
  ],
  // Row 11: Violets
  [
    { label: 'بنفش تیره', value: '#5b21b6' },
    { label: 'بنفش', value: '#7c3aed' },
    { label: 'بنفش', value: '#8b5cf6' },
    { label: 'بنفش روشن', value: '#a78bfa' },
    { label: 'بنفش ملایم', value: '#c4b5fd' },
  ],
  // Row 12: Purples & Fuchsias
  [
    { label: 'ارجوانی تیره', value: '#86198f' },
    { label: 'ارجوانی', value: '#a21caf' },
    { label: 'سرخابی', value: '#c026d3' },
    { label: 'سرخابی روشن', value: '#d946ef' },
    { label: 'سرخابی ملایم', value: '#e879f9' },
  ],
  // Row 13: Pinks
  [
    { label: 'صورتی تیره', value: '#9d174d' },
    { label: 'صورتی', value: '#db2777' },
    { label: 'صورتی', value: '#ec4899' },
    { label: 'صورتی روشن', value: '#f472b6' },
    { label: 'صورتی ملایم', value: '#f9a8d4' },
  ],
  // Row 14: Roses
  [
    { label: 'گل‌رز تیره', value: '#9f1239' },
    { label: 'گل‌رز', value: '#e11d48' },
    { label: 'گل‌رز', value: '#f43f5e' },
    { label: 'گل‌رز روشن', value: '#fb7185' },
    { label: 'گل‌رز ملایم', value: '#fda4af' },
  ],
  // Row 15: Browns & Warm neutrals
  [
    { label: 'قهوه‌ای تیره', value: '#78350f' },
    { label: 'قهوه‌ای', value: '#92400e' },
    { label: 'قهوه‌ای', value: '#a16207' },
    { label: 'کرم', value: '#d4a574' },
    { label: 'کرم روشن', value: '#e8d5b7' },
  ],
]

// Highlight color palette — soft pastel colors organized in rows
export const highlightColorPalette: ColorSwatch[][] = [
  // Row 1: Yellow highlights
  [
    { label: 'زرد تیره', value: '#fef9c3' },
    { label: 'زرد', value: '#fef08a' },
    { label: 'زرد روشن', value: '#fde047' },
    { label: 'زرد ملایم', value: '#fefce8' },
    { label: 'عسلی', value: '#fff7ed' },
  ],
  // Row 2: Orange highlights
  [
    { label: 'نارنجی تیره', value: '#ffedd5' },
    { label: 'نارنجی', value: '#fed7aa' },
    { label: 'نارنجی روشن', value: '#fdba74' },
    { label: 'هلو', value: '#fed7aa' },
    { label: 'لیمویی', value: '#ecfccb' },
  ],
  // Row 3: Green highlights
  [
    { label: 'سبز تیره', value: '#dcfce7' },
    { label: 'سبز', value: '#bbf7d0' },
    { label: 'سبز روشن', value: '#86efac' },
    { label: 'سبز ملایم', value: '#d1fae5' },
    { label: 'نعنایی', value: '#ccfbf1' },
  ],
  // Row 4: Teal highlights
  [
    { label: 'سبزآبی تیره', value: '#99f6e4' },
    { label: 'سبزآبی', value: '#5eead4' },
    { label: 'فیروزه‌ای', value: '#a7f3d0' },
    { label: 'آبی‌سبز', value: '#cffafe' },
    { label: 'آبی ملایم', value: '#e0f2fe' },
  ],
  // Row 5: Blue highlights
  [
    { label: 'آبی تیره', value: '#dbeafe' },
    { label: 'آبی', value: '#bfdbfe' },
    { label: 'آبی روشن', value: '#93c5fd' },
    { label: 'آبی آسمانی', value: '#bae6fd' },
    { label: 'آبی یخی', value: '#e0f2fe' },
  ],
  // Row 6: Indigo highlights
  [
    { label: 'نیلی تیره', value: '#c7d2fe' },
    { label: 'نیلی', value: '#a5b4fc' },
    { label: 'نیلی روشن', value: '#e0e7ff' },
    { label: 'لاوندر', value: '#e9d5ff' },
    { label: 'بنفش ملایم', value: '#f3e8ff' },
  ],
  // Row 7: Purple highlights
  [
    { label: 'بنفش تیره', value: '#ddd6fe' },
    { label: 'بنفش', value: '#c4b5fd' },
    { label: 'بنفش روشن', value: '#e9d5ff' },
    { label: 'سرخابی ملایم', value: '#f5d0fe' },
    { label: 'ارکیده', value: '#f0abfc' },
  ],
  // Row 8: Pink highlights
  [
    { label: 'صورتی تیره', value: '#fbcfe8' },
    { label: 'صورتی', value: '#f9a8d4' },
    { label: 'صورتی روشن', value: '#fbcfe8' },
    { label: 'گل‌رز ملایم', value: '#fecdd3' },
    { label: 'مرجانی', value: '#ffe4e6' },
  ],
  // Row 9: Rose & Red highlights
  [
    { label: 'قرمز ملایم', value: '#fee2e2' },
    { label: 'قرمز روشن', value: '#fecaca' },
    { label: 'گل‌رز', value: '#fda4af' },
    { label: 'نوک مدادی', value: '#fecdd3' },
    { label: 'سالمونی', value: '#fde2e2' },
  ],
  // Row 10: Warm neutrals
  [
    { label: 'کرم تیره', value: '#f5f0e8' },
    { label: 'کرم', value: '#fef3c7' },
    { label: 'بژ', value: '#fdf6e3' },
    { label: 'عاج', value: '#fffff0' },
    { label: 'سفید دودی', value: '#f8f9fa' },
  ],
]

// ─── Color Picker Props ────────────────────────────────────────

interface ColorPickerProps {
  type: 'text' | 'highlight'
  currentColor?: string
  onColorSelect: (color: string) => void
  onRemoveColor: () => void
  trigger?: React.ReactNode
}

// ─── Color Picker Component ────────────────────────────────────

export default function ColorPicker({
  type,
  currentColor,
  onColorSelect,
  onRemoveColor,
  trigger,
}: ColorPickerProps) {
  const [customColor, setCustomColor] = useState(currentColor || '#000000')
  const [searchQuery, setSearchQuery] = useState('')
  const [recentColors, setRecentColors] = useState<string[]>([])
  const inputRef = useRef<HTMLInputElement>(null)

  const palette = type === 'text' ? textColorPalette : highlightColorPalette
  const label = type === 'text' ? 'رنگ متن' : 'رنگ پس‌زمینه'
  const removeLabel = type === 'text' ? 'حذف رنگ متن' : 'حذف هایلایت'

  // Save recently used colors
  const handleColorSelect = useCallback(
    (color: string) => {
      onColorSelect(color)
      setRecentColors((prev) => {
        const filtered = prev.filter((c) => c !== color)
        return [color, ...filtered].slice(0, 10)
      })
    },
    [onColorSelect]
  )

  // Filter palette by search
  const filteredPalette = searchQuery
    ? palette
        .flat()
        .filter((c) => c.label.includes(searchQuery) || c.value.includes(searchQuery))
    : null

  // Flatten for filtered display
  const filteredSwatches = filteredPalette

  return (
    <Popover>
      <PopoverTrigger asChild>
        {trigger || (
          <Button variant="ghost" size="icon" className="h-8 w-8">
            {type === 'text' ? (
              <div className="relative">
                <Palette className="h-4 w-4" />
                {currentColor && currentColor !== '#000000' && (
                  <div
                    className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-1 w-3 rounded-full"
                    style={{ backgroundColor: currentColor }}
                  />
                )}
              </div>
            ) : (
              <div className="relative">
                <Highlighter className="h-4 w-4" />
                {currentColor && (
                  <div
                    className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-1 w-3 rounded-full"
                    style={{ backgroundColor: currentColor }}
                  />
                )}
              </div>
            )}
          </Button>
        )}
      </PopoverTrigger>
      <PopoverContent
        className="w-[280px] p-0"
        dir="rtl"
        align="start"
        sideOffset={5}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-3 py-2 border-b">
          <span className="text-sm font-medium">{label}</span>
          {currentColor && (
            <div className="flex items-center gap-1.5">
              <div
                className="h-4 w-4 rounded border"
                style={{ backgroundColor: currentColor }}
              />
              <span className="text-xs text-muted-foreground font-mono">{currentColor}</span>
            </div>
          )}
        </div>

        {/* Current color preview + custom picker */}
        <div className="px-3 py-2 border-b bg-muted/30">
          <div className="flex items-center gap-2">
            <div className="relative">
              <input
                ref={inputRef}
                type="color"
                value={customColor}
                onChange={(e) => {
                  setCustomColor(e.target.value)
                  handleColorSelect(e.target.value)
                }}
                className="absolute inset-0 opacity-0 cursor-pointer w-8 h-8"
              />
              <div
                className="h-8 w-8 rounded-md border-2 border-dashed border-muted-foreground/30 flex items-center justify-center cursor-pointer hover:border-foreground/50 transition-colors"
                style={{ backgroundColor: customColor }}
              >
                <span className="text-[9px] text-muted-foreground/70">سفارشی</span>
              </div>
            </div>
            <div className="flex-1">
              <Input
                value={customColor}
                onChange={(e) => {
                  const val = e.target.value
                  setCustomColor(val)
                  if (/^#[0-9a-fA-F]{6}$/.test(val)) {
                    handleColorSelect(val)
                  }
                }}
                placeholder="#000000"
                className="h-7 text-xs font-mono"
              />
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="px-3 py-1.5 border-b">
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="جستجوی رنگ..."
            className="h-7 text-xs"
          />
        </div>

        <div className="max-h-[320px] overflow-y-auto p-3 space-y-3">
          {/* Recent colors */}
          {recentColors.length > 0 && !searchQuery && (
            <div>
              <div className="text-[10px] text-muted-foreground mb-1.5">اخیراً استفاده شده</div>
              <div className="flex gap-1 flex-wrap">
                {recentColors.map((color) => (
                  <SwatchButton
                    key={color}
                    color={color}
                    isSelected={currentColor === color}
                    onClick={() => handleColorSelect(color)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Filtered view */}
          {filteredSwatches ? (
            <div>
              <div className="text-[10px] text-muted-foreground mb-1.5">
                نتایج جستجو ({filteredSwatches.length})
              </div>
              <div className="flex gap-1 flex-wrap">
                {filteredSwatches.map((c) => (
                  <SwatchButton
                    key={c.value}
                    color={c.value}
                    label={c.label}
                    isSelected={currentColor === c.value}
                    onClick={() => handleColorSelect(c.value)}
                  />
                ))}
              </div>
            </div>
          ) : (
            /* Full palette view with category labels */
            palette.map((row, rowIdx) => {
              // Category headers
              const categories = [
                'خاکستری و سیاه',
                'قرمز',
                'نارنجی',
                'کهربایی و زرد',
                'آهکی و سبز روشن',
                'سبز',
                'سبزآبی',
                'فیروزه‌ای',
                'آبی',
                'نیلی',
                'بنفش',
                'سرخابی',
                'صورتی',
                'گل‌رز',
                'قهوه‌ای و گرم',
              ]
              const highlightCategories = [
                'زرد',
                'نارنجی',
                'سبز',
                'سبزآبی',
                'آبی',
                'نیلی و لاوندر',
                'بنفش و سرخابی',
                'صورتی',
                'گل‌رز و قرمز',
                'خنثی گرم',
              ]
              const categoryList =
                type === 'text' ? categories : highlightCategories

              return (
                <div key={rowIdx}>
                  <div className="text-[10px] text-muted-foreground mb-1">
                    {categoryList[rowIdx] || ''}
                  </div>
                  <div className="flex gap-1">
                    {row.map((c) => (
                      <SwatchButton
                        key={c.value}
                        color={c.value}
                        label={c.label}
                        isSelected={currentColor === c.value}
                        onClick={() => handleColorSelect(c.value)}
                      />
                    ))}
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Footer - Remove color */}
        <div className="px-3 py-2 border-t">
          <Button
            variant="ghost"
            size="sm"
            className="w-full h-7 text-xs text-destructive hover:text-destructive"
            onClick={onRemoveColor}
          >
            <X className="h-3 w-3 ml-1" />
            {removeLabel}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}

// ─── Swatch Button ─────────────────────────────────────────────

function SwatchButton({
  color,
  label,
  isSelected,
  onClick,
}: {
  color: string
  label?: string
  isSelected: boolean
  onClick: () => void
}) {
  return (
    <button
      className="relative h-6 w-6 rounded-md border border-gray-200 dark:border-gray-700 hover:scale-125 transition-transform flex items-center justify-center group"
      style={{ backgroundColor: color }}
      title={label || color}
      onClick={onClick}
    >
      {isSelected && (
        <Check
          className="h-3 w-3"
          style={{
            color: isLightColor(color) ? '#000000' : '#ffffff',
          }}
        />
      )}
    </button>
  )
}

// ─── Utility ───────────────────────────────────────────────────

function isLightColor(hex: string): boolean {
  const c = hex.replace('#', '')
  if (c.length !== 6) return true
  const r = parseInt(c.substring(0, 2), 16)
  const g = parseInt(c.substring(2, 4), 16)
  const b = parseInt(c.substring(4, 6), 16)
  // Relative luminance
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.5
}
