import { Dropdown as HeroDropdown, Label, Separator } from '@heroui/react'

// Action menu driven by an `items` array:
//   [{ key, label, icon, danger, isDisabled }, { key: 'sep', separator: true }]
// `trigger` is usually a <Button>. `onAction(key)` runs when an item is chosen.
// The popover is aligned to the end edge, so it mirrors automatically in RTL.
export default function Dropdown({
  trigger,
  items,
  onAction,
  placement = 'bottom end',
  'aria-label': ariaLabel,
}) {
  return (
    <HeroDropdown>
      {trigger}
      <HeroDropdown.Popover placement={placement}>
        <HeroDropdown.Menu aria-label={ariaLabel} onAction={(key) => onAction?.(key)}>
          {items.map((item) =>
            item.separator ? (
              <Separator key={item.key} />
            ) : (
              <HeroDropdown.Item
                key={item.key}
                id={item.key}
                textValue={item.label}
                variant={item.danger ? 'danger' : 'default'}
                isDisabled={item.isDisabled}
              >
                {item.icon && (
                  <span
                    className={`flex size-4 shrink-0 items-center justify-center ${
                      item.danger ? 'text-danger' : 'text-muted'
                    }`}
                  >
                    {item.icon}
                  </span>
                )}
                <Label>{item.label}</Label>
              </HeroDropdown.Item>
            ),
          )}
        </HeroDropdown.Menu>
      </HeroDropdown.Popover>
    </HeroDropdown>
  )
}
