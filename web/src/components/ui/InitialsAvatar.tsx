type InitialsAvatarProps = {
  initials: string
  size?: 28 | 32
}

export default function InitialsAvatar({ initials, size = 28 }: InitialsAvatarProps) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-divider text-xs leading-none font-semibold text-ink-2"
      style={{ height: size, width: size }}
    >
      {initials}
    </span>
  )
}
