import { useCustomCursor } from '../hooks/useCustomCursor'

export default function CustomCursor() {
  const { cursorRef, dotRef, isHovering } = useCustomCursor()

  return (
    <>
      <div
        ref={cursorRef}
        className={`custom-cursor ${isHovering ? 'hovering' : ''}`}
        aria-hidden="true"
      />
      <div
        ref={dotRef}
        className="custom-cursor-dot"
        aria-hidden="true"
      />
    </>
  )
}
