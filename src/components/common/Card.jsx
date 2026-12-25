export default function Card({
  children,
  className = '',
  ...props
}) {
  return (
    <div
      className={`
        rounded-[6px]
        border border-border
        bg-card
        text-card-foreground
        p-5
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  )
}