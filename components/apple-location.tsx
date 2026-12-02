interface AppleLocationProps {
  text: string;
}

export default function AppleLocation({ text }: AppleLocationProps) {
  return (
    <a
      className="inline-flex min-h-11 w-fit items-center rounded-md bg-yellow-100 px-4 py-2 text-sm font-medium text-yellow-800 shadow-[var(--elevation-raised)] transition-transform duration-150 ease-out hover:-translate-y-0.5 active:scale-[0.96] dark:bg-yellow-900/30 dark:text-yellow-300"
      href="https://developeracademy.apps.binus.ac.id/"
      target="_blank"
      rel="noopener noreferrer"
    >
      🍎 {text}
    </a>
  );
}
