
import {
  Dropdown as HeroDropdown,
  Label,
  Separator,
} from '@heroui/react'

export default function Dropdown({
  trigger,
  items = [],
  onAction,
  placement = 'bottom end',
  'aria-label': ariaLabel,
}) {
  return (
    <HeroDropdown>
      {/* Dropdown Trigger */}
      {trigger}

      {/* Dropdown Menu */}
      <HeroDropdown.Popover
        placement={placement}
        className="rounded-[2px]"
      >
        <HeroDropdown.Menu
          aria-label={ariaLabel}
          onAction={(key) => onAction?.(key)}
          className="rounded-[2px]"
        >
          {items.map((item) => {
            // Separator between menu items
            if (item.separator) {
              return <Separator key={item.key} />
            }

            return (
              <HeroDropdown.Item
                key={item.key}
                id={item.key}
                textValue={item.label}
                variant={item.danger ? 'danger' : 'default'}
                isDisabled={item.isDisabled}
                className="rounded-[2px]"
              >
                {/* Item Icon */}
                {item.icon && (
                  <span
                    className={`
                      flex size-4 shrink-0 items-center justify-center
                      ${item.danger ? 'text-danger' : 'text-muted'}
                    `}
                  >
                    {item.icon}
                  </span>
                )}

                {/* Item Label */}
                <Label>{item.label}</Label>
              </HeroDropdown.Item>
            )
          })}
        </HeroDropdown.Menu>
      </HeroDropdown.Popover>
    </HeroDropdown>
  )
}
