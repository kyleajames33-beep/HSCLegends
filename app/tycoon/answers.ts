// Keep longer explanations and formatted maths on full-width rows on phones.
export function answerGrid(options: string[]) {
  return options.every(text => text.length <= 11 && !/[\\$]/.test(text))
    ? 'mt-3 grid gap-2.5 grid-cols-2 max-sm:[&>button]:flex-col max-sm:[&>button]:gap-1 max-sm:[&>button]:p-2 max-sm:[&>button]:text-center'
    : 'mt-3 grid gap-2.5 sm:grid-cols-2 max-sm:[&>button]:min-h-12 max-sm:[&>button]:p-2';
}
