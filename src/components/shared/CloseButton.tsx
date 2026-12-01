import { useRef } from "react";
import { useButtonSfx } from "./SoundEffects";


export function CloseButton({ onClick }: { onClick?: () => void }) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  useButtonSfx(buttonRef);

    return (
      <button
        type="button"
        ref={buttonRef}
        className="absolute top-2 right-2 aspect-square w-8 h-8 bg-theme-bg-secondary hover:bg-theme-bg-accent text-theme-text-primary rounded-full flex justify-center items-center"
        onClick={onClick}
        aria-label="Close"
      >
        X
      </button>
    )
}
