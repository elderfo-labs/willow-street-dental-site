export const fictionalNotice =
  'Willow Street Dental is a fictional practice, for demonstration. It is not a real dental office, and its people, address and phone number are made up.'

export function FictionalNotice() {
  return (
    <aside role="note" data-fictional-notice className="bg-willow-900 px-4 py-2 text-center text-sm text-willow-50">
      {fictionalNotice}
    </aside>
  )
}
