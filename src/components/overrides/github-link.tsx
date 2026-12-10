import GithubIcon from "~icons/lucide/github";
import { Button } from "@nyanpasu/ui";

export default function GithubLink({ href }: { href: string }) {
  return (
    <Button
      asChild
      variant="basic"
      size="sm"
      icon
      className="text-on-secondary-container hover:bg-on-secondary-container/10 size-9 min-w-0 shrink-0"
    >
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="GitHub"
        className="no-underline"
      >
        <GithubIcon className="size-4" aria-hidden />
      </a>
    </Button>
  );
}
