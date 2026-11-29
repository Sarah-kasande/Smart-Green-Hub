// A white rounded box used to group content on every page.
export default function Card({ as: Tag = 'section', className = '', children, ...props }) {
  return (
    <Tag className={`rounded-2xl border border-line bg-surface p-4 shadow-xs sm:p-5 ${className}`} {...props}>
      {children}
    </Tag>
  )
}
