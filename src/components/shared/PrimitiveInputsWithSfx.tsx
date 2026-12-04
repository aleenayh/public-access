import { useRef, type ReactElement } from "react";
import { useButtonSfx } from "./SoundEffects";

export function ButtonWithSfx({ className, onClick, disabled = false, children }: { className: string, onClick?: () => void, disabled?: boolean;  children: ReactElement }) {
    const buttonRef = useRef<HTMLButtonElement>(null);
    useButtonSfx(buttonRef);
    
    return <button type="button" disabled={disabled} ref={buttonRef} className={className} onClick={onClick}>
        {children}
    </button>
}

export function SubmitButtonWithSfx({ className, children }: { className: string, children: ReactElement }) {
    const buttonRef = useRef<HTMLButtonElement>(null);
    useButtonSfx(buttonRef);
    
    return <button type="submit" ref={buttonRef} className={className}>
        {children}
    </button>
}

export function CheckboxWithSfx() {

}